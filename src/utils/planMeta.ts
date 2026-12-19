import { MasterPlanMonths, SchedulePace } from '../types';

/**
 * Shared YouTube search URL builder used across roadmaps, playlists, and daily tasks.
 */
export function buildYoutubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/**
 * Maps a SchedulePace to its corresponding Master Plan month count (20/16/14/12),
 * or null when a shorter/custom pace (10/6/3 months or 2-hours-daily) is selected.
 */
export function getMasterPlanMonths(pace: SchedulePace): MasterPlanMonths | null {
  switch (pace) {
    case '20-months':
      return 20;
    case '16-months':
      return 16;
    case '14-months':
      return 14;
    case '12-months':
      return 12;
    default:
      return null;
  }
}

const PACE_MONTHS_MAP: Record<SchedulePace, number | null> = {
  '20-months': 20,
  '16-months': 16,
  '14-months': 14,
  '12-months': 12,
  '10-months': 10,
  '6-months': 6,
  '3-months': 3,
  '2-hours-daily': null
};

/**
 * Returns a consistent human-readable label for any SchedulePace (e.g., "20-Month Plan" / "10-Month Track").
 */
export function getPaceLabel(
  pace: SchedulePace,
  suffix: 'Plan' | 'Track' = 'Plan'
): string {
  const months = PACE_MONTHS_MAP[pace];
  return months ? `${months}-Month ${suffix}` : `20-Month ${suffix}`;
}
