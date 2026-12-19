import { ROADMAP_PHASES } from '../data/roadmapData';

export type SRSRating = 'again' | 'hard' | 'good' | 'easy';

export interface SRSCard {
  id: string;
  conceptId: string;
  phaseNumber: number;
  conceptTitle: string;
  source: 'milestone' | 'weak-quiz';
  milestoneStage: number; // 3, 7, 21, 60
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueDate: string; // YYYY-MM-DD
  completedOnDate?: string;
  lastReviewedAt?: string;
  lapseCount: number;
  prompt: string;
  answer: string;
  hinglishAnswer?: string;
}

export interface FeynmanAttemptRecord {
  id: string;
  conceptId: string;
  conceptTitle: string;
  mode: 'voice' | 'text';
  durationSecondsUsed: number;
  clarityScore: number;
  intuitionScore: number;
  simplicityScore: number;
  accuracyScore?: number;
  verdictHeadline: string;
  transcript: string;
  simplifiedAnalogy: string;
  strengths: string[];
  missingIntuition: string[];
  jargonTraps: string[];
  accuracyNotes?: string[];
  createdAt: string;
}

const SRS_CARDS_KEY = 'ai_mastery_srs_cards_v1';
const CONCEPT_TIMESTAMPS_KEY = 'ai_mastery_concept_timestamps_v1';
const FEYNMAN_HISTORY_KEY = 'ai_mastery_feynman_history_v1';
const WARMUP_DONE_KEY = 'ai_mastery_warmup_done_date_v1';

const MILESTONE_STAGES = [3, 7, 21, 60];

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function loadSrsCards(): SRSCard[] {
  try {
    const raw = localStorage.getItem(SRS_CARDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSrsCards(cards: SRSCard[]): void {
  try {
    localStorage.setItem(SRS_CARDS_KEY, JSON.stringify(cards));
  } catch {}
}

export function loadConceptTimestamps(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CONCEPT_TIMESTAMPS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadFeynmanHistory(): FeynmanAttemptRecord[] {
  try {
    const raw = localStorage.getItem(FEYNMAN_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function syncCompletedConceptsToSrs(completedConcepts: string[]): SRSCard[] {
  const existing = loadSrsCards();
  const timestamps = loadConceptTimestamps();
  const todayKey = getTodayDateKey();
  const existingIds = new Set(existing.map((c) => c.id));
  let mutated = false;
  let tsMutated = false;

  const conceptLookup = new Map<
    string,
    { title: string; phaseNumber: number; description: string; hinglish?: string }
  >();
  ROADMAP_PHASES.forEach((p) => {
    p.concepts.forEach((c) => {
      conceptLookup.set(c.id, {
        title: c.title,
        phaseNumber: p.phaseNumber,
        description: c.description,
        hinglish: c.hinglishDesc
      });
    });
  });

  completedConcepts.forEach((conceptId) => {
    if (!timestamps[conceptId]) {
      timestamps[conceptId] = todayKey;
      tsMutated = true;
    }
    const cardId = `milestone:${conceptId}`;
    if (!existingIds.has(cardId)) {
      const meta = conceptLookup.get(conceptId);
      if (meta) {
        existing.push({
          id: cardId,
          conceptId,
          phaseNumber: meta.phaseNumber,
          conceptTitle: meta.title,
          source: 'milestone',
          milestoneStage: 3,
          repetitions: 0,
          intervalDays: 3,
          easeFactor: 2.5,
          dueDate: addDays(timestamps[conceptId] || todayKey, 3),
          completedOnDate: timestamps[conceptId] || todayKey,
          lapseCount: 0,
          prompt: `Explain the core intuition and use case of "${meta.title}" in your own words.`,
          answer: meta.description,
          hinglishAnswer: meta.hinglish
        });
        existingIds.add(cardId);
        mutated = true;
      }
    }
  });

  if (tsMutated) {
    try {
      localStorage.setItem(CONCEPT_TIMESTAMPS_KEY, JSON.stringify(timestamps));
    } catch {}
  }
  if (mutated) {
    saveSrsCards(existing);
  }
  return existing;
}

export function enqueueWeakQuizQuestions(
  conceptId: string,
  conceptTitle: string,
  phaseNumber: number,
  questions: Array<{
    id: string;
    question: string;
    correctOption: string;
    explanation: string;
  }>
): SRSCard[] {
  const cards = loadSrsCards();
  const todayKey = getTodayDateKey();

  questions.forEach((q) => {
    const id = `weak:${conceptId}:${q.id}`;
    const existingIdx = cards.findIndex((c) => c.id === id);
    const answerText = q.correctOption
      ? `${q.correctOption}\n\n${q.explanation}`
      : q.explanation;

    if (existingIdx >= 0) {
      cards[existingIdx] = {
        ...cards[existingIdx],
        dueDate: todayKey,
        intervalDays: 1,
        repetitions: 0,
        lapseCount: cards[existingIdx].lapseCount + 1,
        prompt: q.question,
        answer: answerText
      };
    } else {
      cards.push({
        id,
        conceptId,
        phaseNumber,
        conceptTitle,
        source: 'weak-quiz',
        milestoneStage: 3,
        repetitions: 0,
        intervalDays: 1,
        easeFactor: 2.3,
        dueDate: todayKey,
        completedOnDate: todayKey,
        lapseCount: 1,
        prompt: q.question,
        answer: answerText
      });
    }
  });

  saveSrsCards(cards);
  return cards;
}

export function isCardDueToday(card: SRSCard): boolean {
  return card.dueDate <= getTodayDateKey();
}

export function previewNextIntervalDays(card: SRSCard, rating: SRSRating): number {
  if (rating === 'again') return 1;
  if (rating === 'hard') return Math.max(2, Math.round((card.intervalDays || 3) * 1.2));
  if (rating === 'good') {
    const currentStageIdx = MILESTONE_STAGES.indexOf(card.milestoneStage);
    if (currentStageIdx >= 0 && currentStageIdx < MILESTONE_STAGES.length - 1) {
      return MILESTONE_STAGES[currentStageIdx + 1];
    }
    return Math.max(3, Math.round((card.intervalDays || 3) * card.easeFactor));
  }
  return Math.max(7, Math.round((card.intervalDays || 3) * card.easeFactor * 1.35));
}

export function reviewSrsCard(cardId: string, rating: SRSRating): SRSCard[] {
  const cards = loadSrsCards();
  const idx = cards.findIndex((c) => c.id === cardId);
  if (idx < 0) return cards;

  const card = cards[idx];
  const nextInterval = previewNextIntervalDays(card, rating);
  const todayKey = getTodayDateKey();

  const nextEase =
    rating === 'again'
      ? Math.max(1.3, Number((card.easeFactor - 0.2).toFixed(2)))
      : rating === 'hard'
      ? Math.max(1.3, Number((card.easeFactor - 0.1).toFixed(2)))
      : rating === 'easy'
      ? Math.min(3.0, Number((card.easeFactor + 0.15).toFixed(2)))
      : card.easeFactor;

  const nextStage =
    rating === 'again'
      ? 3
      : MILESTONE_STAGES.find((s) => s >= nextInterval) || 60;

  cards[idx] = {
    ...card,
    intervalDays: nextInterval,
    milestoneStage: nextStage,
    easeFactor: nextEase,
    repetitions: rating === 'again' ? 0 : card.repetitions + 1,
    lapseCount: rating === 'again' ? card.lapseCount + 1 : card.lapseCount,
    dueDate: addDays(todayKey, nextInterval),
    lastReviewedAt: new Date().toISOString()
  };

  saveSrsCards(cards);
  return cards;
}

export function getWarmupCompletedToday(): boolean {
  try {
    return localStorage.getItem(WARMUP_DONE_KEY) === getTodayDateKey();
  } catch {
    return false;
  }
}

export function markWarmupCompletedToday(): void {
  try {
    localStorage.setItem(WARMUP_DONE_KEY, getTodayDateKey());
  } catch {}
}
