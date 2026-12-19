export type RoutineBlockId = 'prime' | 'concept' | 'rest' | 'coding' | 'recall';

export type LegacyRoutineBlockId = RoutineBlockId | 'quiz';

export interface RoutineBlockPreset {
  id: RoutineBlockId;
  stepNumber: string; // '01'..'05'
  label: string;
  shortLabel: string;
  description: string;
  hinglishDescription: string;
  minutes: number;
  countsTowardStudy: boolean;
}

export function normalizeBlockId(id: LegacyRoutineBlockId): RoutineBlockId {
  return id === 'quiz' ? 'recall' : id;
}

/**
 * Single source of truth for the daily retention-optimized study loop.
 * For a 150m session this returns exact splits: 5m Prime · 45m Concept · 10m Rest · 60m Code · 30m Recall.
 */
export function buildRoutineBlockPresets(dailyTargetMins: number): RoutineBlockPreset[] {
  const safeTarget = Math.max(60, Math.round(dailyTargetMins || 150));

  let primeMins = 5;
  let conceptMins = 45;
  let restMins = 10;
  let codingMins = 60;
  let recallMins = 30;

  if (safeTarget !== 150) {
    primeMins = 5;
    restMins = safeTarget >= 180 ? 15 : 10;
    const pool = Math.max(30, safeTarget - primeMins - restMins);
    conceptMins = Math.round(pool * (45 / 135));
    codingMins = Math.round(pool * (60 / 135));
    recallMins = Math.max(10, pool - conceptMins - codingMins);
  }

  return [
    {
      id: 'prime',
      stepNumber: '01',
      label: 'Prime',
      shortLabel: 'Prime',
      description: 'Read the retention question first to focus attention',
      hinglishDescription: 'Lecture se pehle retention question padhein',
      minutes: primeMins,
      countsTowardStudy: true
    },
    {
      id: 'concept',
      stepNumber: '02',
      label: 'Concept + Micro-Check',
      shortLabel: 'Concept',
      description: 'Watch/read core idea, then write a 2–3 sentence check',
      hinglishDescription: 'Concept padhein aur 2–3 lines mein explain karein',
      minutes: conceptMins,
      countsTowardStudy: true
    },
    {
      id: 'rest',
      stepNumber: '03',
      label: 'Active Rest',
      shortLabel: 'Rest',
      description: 'Step away from the screen — hydrate, no scrolling',
      hinglishDescription: 'Screen se door rahein, stretch aur paani lein',
      minutes: restMins,
      countsTowardStudy: false
    },
    {
      id: 'coding',
      stepNumber: '04',
      label: 'Hands-On Code',
      shortLabel: 'Code',
      description: 'Implement without peeking; look up only blockers',
      hinglishDescription: 'Notes dekhe bina code try karein, sirf blocker search karein',
      minutes: codingMins,
      countsTowardStudy: true
    },
    {
      id: 'recall',
      stepNumber: '05',
      label: 'Spaced Recall & Wrap-Up',
      shortLabel: 'Recall',
      description: 'Quiz, 3/7/21d review, 1 coding mistake & tomorrow preview',
      hinglishDescription: 'Quiz, purane review questions, 1 galti note aur kal ka preview',
      minutes: recallMins,
      countsTowardStudy: true
    }
  ];
}

export function formatClockMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
