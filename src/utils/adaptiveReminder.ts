import { Language } from '../types';
import { formatReminderTime12h } from './studyNotifications';

export type AdaptiveConfidence = 'none' | 'early' | 'moderate' | 'high';

export interface AdaptiveCompletionSample {
  iso: string;
  dateLabel: string;
  time12h: string;
  minutesOfDay: number;
}

export interface AdaptiveReminderAnalysis {
  hasSuggestion: boolean;
  suggestedTime24h: string; // HH:MM
  suggestedTime12h: string;
  peakCompletionTime24h: string;
  peakCompletionTime12h: string;
  windowLabel: string;
  confidence: AdaptiveConfidence;
  sampleCount: number;
  consistencyMinutes: number;
  rationale: string;
  recentSamples: AdaptiveCompletionSample[];
}

const MAX_TIMESTAMPS = 90;

export function sanitizeCompletionTimestamps(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid: Array<{ iso: string; ms: number }> = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > 40) continue;
    const ms = Date.parse(trimmed);
    if (!Number.isFinite(ms)) continue;
    valid.push({ iso: new Date(ms).toISOString(), ms });
  }
  valid.sort((a, b) => a.ms - b.ms);
  const deduped: string[] = [];
  for (const entry of valid) {
    if (deduped.length === 0 || deduped[deduped.length - 1] !== entry.iso) {
      deduped.push(entry.iso);
    }
  }
  return deduped.slice(-MAX_TIMESTAMPS);
}

export function mergeCompletionTimestamps(localRaw?: string[], remoteRaw?: string[]): string[] {
  return sanitizeCompletionTimestamps([...(localRaw || []), ...(remoteRaw || [])]);
}

export function appendCompletionTimestamp(existing: string[] | undefined, date: Date = new Date()): string[] {
  const clean = sanitizeCompletionTimestamps(existing || []);
  const iso = date.toISOString();
  const ms = date.getTime();
  // Avoid adding duplicate timestamps within 60 seconds
  if (clean.length > 0) {
    const lastMs = Date.parse(clean[clean.length - 1]);
    if (Number.isFinite(lastMs) && Math.abs(ms - lastMs) < 60_000) {
      return clean;
    }
  }
  return [...clean, iso].slice(-MAX_TIMESTAMPS);
}

export function removeTodayCompletionTimestamps(
  existing: string[] | undefined,
  todayYYYYMMDD: string
): string[] {
  const clean = sanitizeCompletionTimestamps(existing || []);
  return clean.filter((iso) => {
    const d = new Date(iso);
    const localDay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const utcDay = iso.slice(0, 10);
    return localDay !== todayYYYYMMDD && utcDay !== todayYYYYMMDD;
  });
}

function minutesToHHMM(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function circularDiffMinutes(a: number, b: number): number {
  const diff = Math.abs(a - b) % 1440;
  return Math.min(diff, 1440 - diff);
}

function getWindowLabel(minutes: number, language: Language): string {
  const hour = Math.floor((((minutes % 1440) + 1440) % 1440) / 60);
  if (hour >= 5 && hour < 9) return language === 'hinglish' ? 'Early Morning Habit' : 'Early Morning';
  if (hour >= 9 && hour < 12) return language === 'hinglish' ? 'Morning Focus' : 'Morning';
  if (hour >= 12 && hour < 17) return language === 'hinglish' ? 'Afternoon Session' : 'Afternoon';
  if (hour >= 17 && hour < 21) return language === 'hinglish' ? 'Evening Peak' : 'Evening';
  return language === 'hinglish' ? 'Night Owl Window' : 'Late Night';
}

/**
 * Analyzes historical streak completion timestamps recorded in Firestore using
 * recency-weighted circular kernel clustering (handles midnight wrap-around cleanly)
 * and recommends an optimal start reminder 20 minutes prior to the user's peak completion window.
 */
export function computeAdaptiveReminder(
  timestamps: string[] | undefined,
  language: Language
): AdaptiveReminderAnalysis {
  const clean = sanitizeCompletionTimestamps(timestamps || []);

  if (clean.length === 0) {
    return {
      hasSuggestion: false,
      suggestedTime24h: '20:00',
      suggestedTime12h: '8:00 PM',
      peakCompletionTime24h: '20:00',
      peakCompletionTime12h: '8:00 PM',
      windowLabel: language === 'hinglish' ? 'Data Collect Ho Raha Hai' : 'Awaiting Streak History',
      confidence: 'none',
      sampleCount: 0,
      consistencyMinutes: 0,
      rationale:
        language === 'hinglish'
          ? 'Jab aap apna daily goal ya study day complete karenge, Firestore aapke completion time se best reminder suggest karega.'
          : 'Complete a daily streak goal or study day to record your completion timestamp in Firestore and unlock adaptive timing.',
      recentSamples: [],
    };
  }

  const parsed = clean.map((iso, index) => {
    const d = new Date(iso);
    const minutesOfDay = d.getHours() * 60 + d.getMinutes();
    const recencyRank = clean.length - 1 - index;
    const weight = Math.pow(0.9, recencyRank);
    return {
      iso,
      date: d,
      minutesOfDay,
      weight,
    };
  });

  // 1. Find peak completion cluster on 24-hour circle using Gaussian kernel (sigma = 55 mins)
  let bestCenter = parsed[parsed.length - 1].minutesOfDay;
  let bestDensity = -1;
  for (let candidate = 0; candidate < 1440; candidate += 15) {
    let density = 0;
    for (const p of parsed) {
      const dist = circularDiffMinutes(candidate, p.minutesOfDay);
      density += p.weight * Math.exp(-0.5 * (dist / 55) ** 2);
    }
    if (density > bestDensity) {
      bestDensity = density;
      bestCenter = candidate;
    }
  }

  // 2. Compute circular weighted mean within ±90 minutes of the peak cluster
  const clusterPoints = parsed.filter((p) => circularDiffMinutes(p.minutesOfDay, bestCenter) <= 90);
  const activePoints = clusterPoints.length > 0 ? clusterPoints : parsed;

  let sinSum = 0;
  let cosSum = 0;
  let weightSum = 0;
  for (const p of activePoints) {
    const angle = (p.minutesOfDay / 1440) * 2 * Math.PI;
    sinSum += Math.sin(angle) * p.weight;
    cosSum += Math.cos(angle) * p.weight;
    weightSum += p.weight;
  }

  let meanAngle = Math.atan2(sinSum / (weightSum || 1), cosSum / (weightSum || 1));
  if (meanAngle < 0) meanAngle += 2 * Math.PI;
  const peakMinutesRaw = (meanAngle / (2 * Math.PI)) * 1440;
  const peakMinutesSnapped = (Math.round(peakMinutesRaw / 5) * 5) % 1440;

  // 3. Lead reminder 20 minutes before typical completion peak, snapped to nearest 5 mins
  const leadMinutes = 20;
  const suggestedRaw = (peakMinutesRaw - leadMinutes + 1440) % 1440;
  const suggestedSnapped = (Math.round(suggestedRaw / 5) * 5) % 1440;

  // 4. Consistency spread (weighted mean absolute circular deviation)
  let spreadSum = 0;
  for (const p of activePoints) {
    spreadSum += p.weight * circularDiffMinutes(p.minutesOfDay, peakMinutesRaw);
  }
  const consistencyMinutes = Math.round(spreadSum / (weightSum || 1));

  const suggestedTime24h = minutesToHHMM(suggestedSnapped);
  const suggestedTime12h = formatReminderTime12h(suggestedTime24h);
  const peakCompletionTime24h = minutesToHHMM(peakMinutesSnapped);
  const peakCompletionTime12h = formatReminderTime12h(peakCompletionTime24h);

  const sampleCount = parsed.length;
  const confidence: AdaptiveConfidence =
    sampleCount >= 5 ? 'high' : sampleCount >= 2 ? 'moderate' : 'early';

  const windowLabel = getWindowLabel(suggestedSnapped, language);

  const rationale =
    language === 'hinglish'
      ? `Aapke pichle ${sampleCount} streak completions ka peak ${peakCompletionTime12h} ke aas-paas hai — ${suggestedTime12h} par reminder aapko session start karne ka sahi lead deta hai.`
      : `Based on ${sampleCount} recorded streak ${sampleCount === 1 ? 'completion' : 'completions'} peaking around ${peakCompletionTime12h}, ${suggestedTime12h} gives a 20-min head start for your next session.`;

  const recentSamples: AdaptiveCompletionSample[] = parsed
    .slice(-5)
    .reverse()
    .map((p) => {
      const time24 = minutesToHHMM(p.minutesOfDay);
      return {
        iso: p.iso,
        dateLabel: p.date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        time12h: formatReminderTime12h(time24),
        minutesOfDay: p.minutesOfDay,
      };
    });

  return {
    hasSuggestion: true,
    suggestedTime24h,
    suggestedTime12h,
    peakCompletionTime24h,
    peakCompletionTime12h,
    windowLabel,
    confidence,
    sampleCount,
    consistencyMinutes,
    rationale,
    recentSamples,
  };
}
