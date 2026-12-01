import { DailyTask, SchedulePace } from '../types';

export interface RebalancedWeekendTask {
  weekendIndex: number;
  weekendLabel: string;
  absorbedDays: Array<{ dayNumber: number; title: string; estCatchupMins: number }>;
  totalWeekendMins: number;
}

export interface RebalancePlanState {
  createdAt: string;
  pace: SchedulePace;
  missedDaysCount: number;
  weekendSlots: RebalancedWeekendTask[];
  preservedTimelineLabel: string;
}

export interface YoutubeTimestampBookmark {
  id: string;
  playlistKey: string;
  playlistTitle: string;
  timestamp: string; // e.g. "14:32"
  note: string;
  linkedDay: number;
  createdAt: string;
}

const REBALANCE_PLAN_KEY = 'ai_mastery_rebalance_plan_v1';
const YOUTUBE_BOOKMARKS_KEY = 'ai_mastery_yt_timestamps_v1';
const SCRATCHPAD_PREFIX = 'ai_mastery_scratchpad_day_';

export function loadRebalancePlan(): RebalancePlanState | null {
  try {
    const raw = localStorage.getItem(REBALANCE_PLAN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearRebalancePlan() {
  try {
    localStorage.removeItem(REBALANCE_PLAN_KEY);
  } catch {}
}

/**
 * Generates and persists a catch-up schedule spreading missed day blocks across the next 1-3 weekends
 * without extending the selected master completion timeline (20/16/14/12/6/3 months).
 */
export function computeAndSaveRebalancePlan(
  pace: SchedulePace,
  schedule: DailyTask[],
  completedDays: number[],
  currentDay: number,
  missedDaysCount: number
): RebalancePlanState {
  const safeMissed = Math.min(7, Math.max(1, Math.round(missedDaysCount)));

  // Pick uncompleted days starting near currentDay or behind currentDay
  const uncompleted = schedule.filter((t) => !completedDays.includes(t.dayNumber));
  const candidatePool = uncompleted.filter((t) => t.dayNumber >= Math.max(1, currentDay - safeMissed));
  const toCatchUp = (candidatePool.length >= safeMissed ? candidatePool : uncompleted).slice(0, safeMissed);

  // Compress each missed block to ~65% essentials (concept core + key exercise) across upcoming weekends
  const weekendCount = safeMissed <= 2 ? 1 : safeMissed <= 4 ? 2 : 3;
  const slots: RebalancedWeekendTask[] = Array.from({ length: weekendCount }, (_, idx) => ({
    weekendIndex: idx + 1,
    weekendLabel: idx === 0 ? 'This Weekend (Sat–Sun)' : `Weekend +${idx + 1}`,
    absorbedDays: [],
    totalWeekendMins: 0
  }));

  toCatchUp.forEach((task, i) => {
    const bucket = slots[i % weekendCount];
    const compactMins = Math.max(35, Math.round((task.durationMins || 120) * 0.55));
    bucket.absorbedDays.push({
      dayNumber: task.dayNumber,
      title: task.title,
      estCatchupMins: compactMins
    });
    bucket.totalWeekendMins += compactMins;
  });

  const timelineMap: Record<SchedulePace, string> = {
    '20-months': '20-Month Timeline Preserved',
    '16-months': '16-Month Timeline Preserved',
    '14-months': '14-Month Timeline Preserved',
    '12-months': '12-Month Timeline Preserved',
    '6-months': '6-Month Timeline Preserved',
    '3-months': '3-Month Timeline Preserved',
    '2-hours-daily': 'Target End Date Preserved'
  };

  const plan: RebalancePlanState = {
    createdAt: new Date().toISOString(),
    pace,
    missedDaysCount: toCatchUp.length,
    weekendSlots: slots.filter((s) => s.absorbedDays.length > 0),
    preservedTimelineLabel: timelineMap[pace] || 'Target Timeline Preserved'
  };

  try {
    localStorage.setItem(REBALANCE_PLAN_KEY, JSON.stringify(plan));
  } catch {}

  return plan;
}

export function loadYoutubeBookmarks(): YoutubeTimestampBookmark[] {
  try {
    const raw = localStorage.getItem(YOUTUBE_BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveYoutubeBookmarks(items: YoutubeTimestampBookmark[]) {
  try {
    localStorage.setItem(YOUTUBE_BOOKMARKS_KEY, JSON.stringify(items));
  } catch {}
}

export function addYoutubeTimestampBookmark(params: {
  playlistKey: string;
  playlistTitle: string;
  timestamp: string;
  note: string;
  linkedDay: number;
}): YoutubeTimestampBookmark[] {
  const cleanTs = params.timestamp.trim() || '00:00';
  const cleanNote = params.note.trim() || 'Key timestamp note';
  const safeDay = Math.max(1, Math.round(params.linkedDay) || 1);

  const entry: YoutubeTimestampBookmark = {
    id: `yt-${Date.now()}`,
    playlistKey: params.playlistKey,
    playlistTitle: params.playlistTitle,
    timestamp: cleanTs,
    note: cleanNote,
    linkedDay: safeDay,
    createdAt: new Date().toISOString()
  };

  const existing = loadYoutubeBookmarks();
  const next = [entry, ...existing];
  saveYoutubeBookmarks(next);

  // Append automatically into Study Scratchpad for linkedDay
  try {
    const key = `${SCRATCHPAD_PREFIX}${safeDay}`;
    const prevText = localStorage.getItem(key) || '';
    const noteLine = `[YT ${cleanTs} · ${params.playlistTitle}] ${cleanNote}`;
    const updatedText = prevText.trim() ? `${prevText.trimEnd()}\n${noteLine}` : noteLine;
    localStorage.setItem(key, updatedText);
    window.dispatchEvent(new CustomEvent('neuroforge-scratchpad-updated', { detail: { dayNumber: safeDay } }));
  } catch {}

  return next;
}

export function deleteYoutubeTimestampBookmark(id: string): YoutubeTimestampBookmark[] {
  const next = loadYoutubeBookmarks().filter((b) => b.id !== id);
  saveYoutubeBookmarks(next);
  return next;
}

/* ------------------------------------------------------------------
 * 1. Daily Logged Study Minutes & Automatic Time-Budget Rebalancer
 * ------------------------------------------------------------------ */

export interface DailyStudyLogEntry {
  date: string; // YYYY-MM-DD
  totalMins: number;
  sessionsCount: number;
  lastBlockLabel?: string;
  updatedAt: string;
}

export interface TimeBudgetDeficitReport {
  needsRebalance: boolean;
  reason: 'none' | 'missed-days' | 'short-sessions' | 'both';
  missedDaysEstimate: number;
  todayLoggedMins: number;
  targetDailyMins: number;
  shortfallMins: number;
  recommendedCatchupDays: number;
  headline: string;
  summary: string;
}

const DAILY_STUDY_LOG_KEY = 'ai_mastery_daily_study_log_v1';

export function getPaceDailyTargetMinutes(pace: SchedulePace): number {
  const map: Record<SchedulePace, number> = {
    '20-months': 120,
    '16-months': 150,
    '14-months': 170,
    '12-months': 200,
    '6-months': 240,
    '3-months': 360,
    '2-hours-daily': 120
  };
  return map[pace] || 150;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadDailyStudyLogs(): Record<string, DailyStudyLogEntry> {
  try {
    const raw = localStorage.getItem(DAILY_STUDY_LOG_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function logStudyMinutesForDate(
  minutes: number,
  blockLabel?: string,
  dateKey = getLocalDateKey()
): Record<string, DailyStudyLogEntry> {
  const safeMins = Math.max(1, Math.round(minutes));
  const logs = loadDailyStudyLogs();
  const existing = logs[dateKey];
  logs[dateKey] = {
    date: dateKey,
    totalMins: (existing?.totalMins || 0) + safeMins,
    sessionsCount: (existing?.sessionsCount || 0) + 1,
    lastBlockLabel: blockLabel || existing?.lastBlockLabel,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(DAILY_STUDY_LOG_KEY, JSON.stringify(logs));
    window.dispatchEvent(new CustomEvent('tensorplay-study-log-updated'));
  } catch {}
  return logs;
}

export function computeTimeBudgetDeficit(
  pace: SchedulePace,
  streakCompletionTimestamps: string[],
  completedDaysCount: number,
  currentDay: number
): TimeBudgetDeficitReport {
  const targetDailyMins = getPaceDailyTargetMinutes(pace);
  const logs = loadDailyStudyLogs();
  const todayKey = getLocalDateKey();
  const todayLoggedMins = logs[todayKey]?.totalMins || 0;

  // Check gap since last streak completion timestamp
  let missedDaysEstimate = 0;
  if (streakCompletionTimestamps.length > 0) {
    const sortedDates = [...streakCompletionTimestamps]
      .map((ts) => new Date(ts).getTime())
      .filter((ms) => Number.isFinite(ms))
      .sort((a, b) => b - a);
    if (sortedDates.length > 0) {
      const diffDays = Math.floor((Date.now() - sortedDates[0]) / (1000 * 60 * 60 * 24));
      if (diffDays >= 2) {
        missedDaysEstimate = Math.min(7, diffDays);
      }
    }
  }

  // Also check if user is behind currentDay or logged shorter recent sessions (< 80% of daily target)
  const dayGap = Math.max(0, currentDay - 1 - completedDaysCount);
  if (dayGap >= 2 && missedDaysEstimate < 2) {
    missedDaysEstimate = Math.min(7, dayGap);
  }

  const recentShortDays = Object.values(logs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .filter((entry) => entry.totalMins > 0 && entry.totalMins < Math.round(targetDailyMins * 0.8));

  const hasShortSessions = recentShortDays.length > 0;
  const shortfallFromShortSessions = recentShortDays.reduce(
    (acc, entry) => acc + Math.max(0, targetDailyMins - entry.totalMins),
    0
  );
  const totalShortfallMins =
    missedDaysEstimate * targetDailyMins + shortfallFromShortSessions;

  const hasMissed = missedDaysEstimate >= 2;
  const reason: TimeBudgetDeficitReport['reason'] =
    hasMissed && hasShortSessions
      ? 'both'
      : hasMissed
      ? 'missed-days'
      : hasShortSessions
      ? 'short-sessions'
      : 'none';

  const recommendedCatchupDays = Math.min(
    7,
    Math.max(1, Math.ceil(Math.max(missedDaysEstimate * targetDailyMins, totalShortfallMins) / targetDailyMins))
  );

  let headline = 'On track with your daily study budget';
  let summary = `Target ${targetDailyMins}m/day (${(targetDailyMins / 60).toFixed(1)}h).`;

  if (reason === 'missed-days') {
    headline = `${missedDaysEstimate} missed study days detected — catch-up ready`;
    summary = `Redistribute ~${totalShortfallMins}m across compact weekend blocks without breaking your streak.`;
  } else if (reason === 'short-sessions') {
    headline = `Short study sessions logged (< ${targetDailyMins}m/day target)`;
    summary = `${shortfallFromShortSessions}m shortfall across recent sessions. Rebalance upcoming deliverables to stay on schedule.`;
  } else if (reason === 'both') {
    headline = `${missedDaysEstimate} missed days + short sessions (${totalShortfallMins}m behind)`;
    summary = `Use Rebalance Schedule to absorb priority deliverables across weekend sprints while keeping your streak intact.`;
  }

  return {
    needsRebalance: reason !== 'none',
    reason,
    missedDaysEstimate,
    todayLoggedMins,
    targetDailyMins,
    shortfallMins: totalShortfallMins,
    recommendedCatchupDays,
    headline,
    summary
  };
}

/* ------------------------------------------------------------------
 * 2. Deliverable Checklists & Proof-of-Work Records (Master Plan)
 * ------------------------------------------------------------------ */

export interface DeliverableProofRecord {
  key: string; // e.g. "20:m1:0" (totalMonths:monthNumber:deliverableIdx)
  completed: boolean;
  githubUrl: string;
  demoUrl: string;
  reflectionNote: string;
  updatedAt: string;
}

const DELIVERABLE_PROOFS_KEY = 'tensorplay_deliverable_proofs_v1';

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return '';
}

export function loadDeliverableProofs(): Record<string, DeliverableProofRecord> {
  try {
    const raw = localStorage.getItem(DELIVERABLE_PROOFS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveDeliverableProof(
  record: DeliverableProofRecord
): Record<string, DeliverableProofRecord> {
  const all = loadDeliverableProofs();
  all[record.key] = {
    ...record,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(DELIVERABLE_PROOFS_KEY, JSON.stringify(all));
  } catch {}
  return all;
}

/* ------------------------------------------------------------------
 * 3. Mock Interview Drill Self-Rating Persistence
 * ------------------------------------------------------------------ */

export type DrillRatingLevel = 'Shaky' | 'Good' | 'Solid';

export interface DrillSelfRatingRecord {
  questionId: string;
  rating: DrillRatingLevel;
  attempts: number;
  lastReviewedAt: string;
}

const DRILL_RATINGS_KEY = 'tensorplay_mock_drill_ratings_v1';

export function loadDrillRatings(): Record<string, DrillSelfRatingRecord> {
  try {
    const raw = localStorage.getItem(DRILL_RATINGS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveDrillRating(
  questionId: string,
  rating: DrillRatingLevel
): Record<string, DrillSelfRatingRecord> {
  const all = loadDrillRatings();
  const prev = all[questionId];
  all[questionId] = {
    questionId,
    rating,
    attempts: (prev?.attempts || 0) + 1,
    lastReviewedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(DRILL_RATINGS_KEY, JSON.stringify(all));
  } catch {}
  return all;
}

