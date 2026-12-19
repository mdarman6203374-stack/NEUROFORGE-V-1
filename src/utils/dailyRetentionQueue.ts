export interface RetentionReviewItem {
  key: string; // `${careerId}:day-${dayNumber}`
  careerId: string;
  dayNumber: number;
  phaseNumber: number;
  topicTitle: string;
  question: string;
  answer: string;
  stageIndex: number; // 0 => 3d, 1 => 7d, 2 => 21d, 3 => mastered
  dueDate: string; // YYYY-MM-DD local date key
  lastReviewedAt: string;
}

export interface DayReflectionNotes {
  microCheck: string;
  mistakeNote: string;
  updatedAt: string;
}

export const SRS_INTERVAL_DAYS = [3, 7, 21] as const;

const SRS_STORAGE_KEY = 'tensorplay_srs_retention_queue_v1';
const NOTES_STORAGE_KEY = 'tensorplay_daily_reflection_notes_v1';

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, daysToAdd: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + daysToAdd);
  return getLocalDateKey(dt);
}

export function daysUntilDateKey(dueDateKey: string): number {
  const today = getLocalDateKey();
  const [ty, tm, td] = today.split('-').map(Number);
  const [dy, dm, dd] = dueDateKey.split('-').map(Number);
  const todayMs = new Date(ty, (tm || 1) - 1, td || 1).getTime();
  const dueMs = new Date(dy, (dm || 1) - 1, dd || 1).getTime();
  return Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24));
}

export function getStageLabel(stageIndex: number): string {
  if (stageIndex <= 0) return '3d review';
  if (stageIndex === 1) return '7d review';
  if (stageIndex === 2) return '21d review';
  return 'Mastered';
}

export function makeRetentionKey(careerId: string, dayNumber: number): string {
  return `${careerId || 'master-ai'}:day-${dayNumber}`;
}

export function loadRetentionQueue(): RetentionReviewItem[] {
  try {
    const raw = localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRetentionQueue(items: RetentionReviewItem[]): void {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function scheduleRetentionItem(params: {
  careerId: string;
  dayNumber: number;
  phaseNumber: number;
  topicTitle: string;
  question: string;
  answer: string;
  rating: 'got-it' | 'needs-review';
}): RetentionReviewItem[] {
  const queue = loadRetentionQueue();
  const key = makeRetentionKey(params.careerId, params.dayNumber);
  const todayKey = getLocalDateKey();
  const existingIdx = queue.findIndex((item) => item.key === key);
  const nowIso = new Date().toISOString();

  if (existingIdx >= 0) {
    const existing = queue[existingIdx];
    const nextStage =
      params.rating === 'got-it'
        ? Math.min(SRS_INTERVAL_DAYS.length, existing.stageIndex + 1)
        : 0;
    const interval =
      params.rating === 'got-it'
        ? SRS_INTERVAL_DAYS[Math.min(existing.stageIndex, SRS_INTERVAL_DAYS.length - 1)]
        : 1;

    queue[existingIdx] = {
      ...existing,
      topicTitle: params.topicTitle,
      question: params.question,
      answer: params.answer,
      stageIndex: nextStage,
      dueDate:
        nextStage >= SRS_INTERVAL_DAYS.length
          ? addDaysToDateKey(todayKey, 60)
          : addDaysToDateKey(todayKey, interval),
      lastReviewedAt: nowIso
    };
  } else {
    const initialInterval = params.rating === 'got-it' ? SRS_INTERVAL_DAYS[0] : 1;
    queue.push({
      key,
      careerId: params.careerId || 'master-ai',
      dayNumber: params.dayNumber,
      phaseNumber: params.phaseNumber,
      topicTitle: params.topicTitle,
      question: params.question,
      answer: params.answer,
      stageIndex: 0,
      dueDate: addDaysToDateKey(todayKey, initialInterval),
      lastReviewedAt: nowIso
    });
  }

  saveRetentionQueue(queue);
  return queue;
}

export function reviewExistingItem(
  key: string,
  rating: 'got-it' | 'needs-review'
): RetentionReviewItem[] {
  const queue = loadRetentionQueue();
  const idx = queue.findIndex((item) => item.key === key);
  if (idx < 0) return queue;

  const existing = queue[idx];
  const todayKey = getLocalDateKey();
  const nextStage =
    rating === 'got-it'
      ? Math.min(SRS_INTERVAL_DAYS.length, existing.stageIndex + 1)
      : 0;
  const intervalDays =
    rating === 'got-it'
      ? SRS_INTERVAL_DAYS[Math.min(existing.stageIndex, SRS_INTERVAL_DAYS.length - 1)]
      : 1;

  queue[idx] = {
    ...existing,
    stageIndex: nextStage,
    dueDate:
      nextStage >= SRS_INTERVAL_DAYS.length
        ? addDaysToDateKey(todayKey, 60)
        : addDaysToDateKey(todayKey, intervalDays),
    lastReviewedAt: new Date().toISOString()
  };

  saveRetentionQueue(queue);
  return queue;
}

export function getDueReviewItems(
  queue: RetentionReviewItem[],
  excludeCareerId: string,
  excludeDayNumber: number,
  limit = 2
): RetentionReviewItem[] {
  const todayKey = getLocalDateKey();
  const excludeKey = makeRetentionKey(excludeCareerId, excludeDayNumber);

  return queue
    .filter(
      (item) =>
        item.key !== excludeKey &&
        item.stageIndex < SRS_INTERVAL_DAYS.length &&
        item.dueDate <= todayKey
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);
}

export function loadDayReflectionNotes(careerId: string, dayNumber: number): DayReflectionNotes {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return { microCheck: '', mistakeNote: '', updatedAt: '' };
    const map = JSON.parse(raw) as Record<string, DayReflectionNotes>;
    const key = makeRetentionKey(careerId, dayNumber);
    return map[key] || { microCheck: '', mistakeNote: '', updatedAt: '' };
  } catch {
    return { microCheck: '', mistakeNote: '', updatedAt: '' };
  }
}

export function saveDayReflectionNotes(
  careerId: string,
  dayNumber: number,
  partial: Partial<Pick<DayReflectionNotes, 'microCheck' | 'mistakeNote'>>
): DayReflectionNotes {
  const key = makeRetentionKey(careerId, dayNumber);
  let map: Record<string, DayReflectionNotes> = {};
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (raw) map = JSON.parse(raw) || {};
  } catch {}

  const current = map[key] || { microCheck: '', mistakeNote: '', updatedAt: '' };
  const next: DayReflectionNotes = {
    microCheck: partial.microCheck !== undefined ? partial.microCheck : current.microCheck,
    mistakeNote: partial.mistakeNote !== undefined ? partial.mistakeNote : current.mistakeNote,
    updatedAt: new Date().toISOString()
  };

  map[key] = next;
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(map));
  } catch {}
  return next;
}
