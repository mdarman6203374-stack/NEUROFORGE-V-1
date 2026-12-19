import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Layers,
  Youtube
} from 'lucide-react';
import { Language, SchedulePace, TechCareerTrack } from '../types';
import { generateCareerDailySchedule } from '../data/techCareersCatalog';
import { ROADMAP_PHASES } from '../data/roadmapData';
import { generateDailySchedule } from '../data/dailyScheduleData';

export interface UnifiedPhasePlaylist {
  serialNumber: number;
  channelName: string;
  playlistTitle: string;
  languageTag: string;
  whyRecommended: string;
  searchQuery: string;
  url: string;
}

export interface UnifiedPhaseItem {
  phaseNumber: number;
  phaseLabel: string;
  title: string;
  durationWeeks: number;
  overview: string;
  startDay: number | null;
  endDay: number | null;
  concepts: Array<{
    id: string;
    serial: string;
    title: string;
    estHours: number;
  }>;
  playlists: UnifiedPhasePlaylist[];
}

export const buildYoutubeSearchUrl = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export function buildCareerPhaseItems(
  career: TechCareerTrack,
  pace: SchedulePace,
  language: Language
): UnifiedPhaseItem[] {
  const schedule = generateCareerDailySchedule(career.id, pace);
  const sortedPlaylists = [...career.youtubePlaylists].sort(
    (a, b) => a.phaseMapped - b.phaseMapped
  );

  return career.phases.map((phase) => {
    const phaseDays = schedule.filter((d) => d.phaseNumber === phase.phaseNumber);
    const startDay = phaseDays.length > 0 ? phaseDays[0].dayNumber : null;
    const endDay = phaseDays.length > 0 ? phaseDays[phaseDays.length - 1].dayNumber : null;

    const playlists: UnifiedPhasePlaylist[] = sortedPlaylists
      .filter((yt) => yt.phaseMapped === phase.phaseNumber)
      .map((yt) => ({
        serialNumber: sortedPlaylists.indexOf(yt) + 1,
        channelName: yt.channelName,
        playlistTitle: yt.playlistTitle,
        languageTag: yt.languageTag,
        whyRecommended: yt.whyRecommended,
        searchQuery: yt.playlistSearchQuery,
        url: buildYoutubeSearchUrl(yt.playlistSearchQuery)
      }));

    return {
      phaseNumber: phase.phaseNumber,
      phaseLabel: `Phase ${String(phase.phaseNumber).padStart(2, '0')}`,
      title: language === 'hinglish' ? phase.hinglishTitle : phase.title,
      durationWeeks: phase.durationWeeks,
      overview: phase.overview,
      startDay,
      endDay,
      concepts: phase.concepts.map((c, idx) => ({
        id: c.id,
        serial: `${phase.phaseNumber}.${idx + 1}`,
        title: c.title,
        estHours: c.estHours
      })),
      playlists
    };
  });
}

export function buildMasterAiPhaseItems(
  pace: SchedulePace,
  language: Language
): UnifiedPhaseItem[] {
  const schedule = generateDailySchedule(pace);
  let playlistCounter = 0;

  return ROADMAP_PHASES.map((phase) => {
    const phaseDays = schedule.filter((d) => d.phaseNumber === phase.phaseNumber);
    const startDay = phaseDays.length > 0 ? phaseDays[0].dayNumber : null;
    const endDay = phaseDays.length > 0 ? phaseDays[phaseDays.length - 1].dayNumber : null;

    const playlists: UnifiedPhasePlaylist[] = phase.hindiResources.map((res) => {
      playlistCounter += 1;
      const searchQuery = `${res.hostName || res.channelName} ${res.playlistTitle}`;
      return {
        serialNumber: playlistCounter,
        channelName: res.channelName,
        playlistTitle: res.playlistTitle,
        languageTag: res.tags?.[1] || 'Hindi / Hinglish',
        whyRecommended: res.whyRecommended,
        searchQuery,
        url: res.playlistUrl || buildYoutubeSearchUrl(searchQuery)
      };
    });

    return {
      phaseNumber: phase.phaseNumber,
      phaseLabel: `Phase ${String(phase.phaseNumber).padStart(2, '0')}`,
      title: language === 'hinglish' ? phase.hinglishTitle : phase.title,
      durationWeeks: phase.durationWeeks,
      overview: language === 'hinglish' ? phase.hinglishOverview : phase.overview,
      startDay,
      endDay,
      concepts: phase.concepts.map((c, idx) => ({
        id: c.id,
        serial: `${phase.phaseNumber}.${idx + 1}`,
        title: c.title,
        estHours: c.estHours
      })),
      playlists
    };
  });
}

interface CareerPhasePlanPanelProps {
  careerId: string;
  careerTitle: string;
  phases: UnifiedPhaseItem[];
  completedConcepts: string[];
  language: Language;
  onOpenPlannerDay?: (careerId: string, dayNumber: number) => void;
  onOpenRoadmap?: (careerId: string) => void;
  onOpenPlaylists?: (careerId: string) => void;
}

export const CareerPhasePlanPanel: React.FC<CareerPhasePlanPanelProps> = ({
  careerId,
  careerTitle,
  phases,
  completedConcepts,
  language,
  onOpenPlannerDay,
  onOpenRoadmap,
  onOpenPlaylists
}) => {
  const [selectedPhaseNumber, setSelectedPhaseNumber] = useState<'all' | number>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPhaseNumber('all');
  }, [careerId]);

  const totalWeeks = useMemo(
    () => phases.reduce((acc, p) => acc + p.durationWeeks, 0),
    [phases]
  );
  const totalConcepts = useMemo(
    () => phases.reduce((acc, p) => acc + p.concepts.length, 0),
    [phases]
  );
  const totalPlaylists = useMemo(
    () => phases.reduce((acc, p) => acc + p.playlists.length, 0),
    [phases]
  );
  const visiblePhases = useMemo(
    () =>
      selectedPhaseNumber === 'all'
        ? phases
        : phases.filter((p) => p.phaseNumber === selectedPhaseNumber),
    [phases, selectedPhaseNumber]
  );

  const handleCopyQuery = async (key: string, query: string) => {
    try {
      await navigator.clipboard.writeText(query);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary Header + Phase Filter Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>
            {language === 'hinglish'
              ? 'Phase-wise Roadmap, YouTube Playlists & Daily Schedule'
              : 'Phase-wise Roadmap, YouTube Playlists & Schedule'}
          </span>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {phases.length} phases · {totalWeeks}w · {totalConcepts} topics · {totalPlaylists} playlists
        </span>
      </div>

      {/* Phase Quick Filter Tabs */}
      <div
        role="tablist"
        aria-label={`Filter phases for ${careerTitle}`}
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedPhaseNumber === 'all'}
          onClick={() => setSelectedPhaseNumber('all')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedPhaseNumber === 'all'
              ? 'bg-indigo-600 border-indigo-600 text-white'
              : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          All Phases ({phases.length})
        </button>
        {phases.map((ph) => {
          const isSelected = selectedPhaseNumber === ph.phaseNumber;
          return (
            <button
              key={ph.phaseNumber}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedPhaseNumber(ph.phaseNumber)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                isSelected
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              P{String(ph.phaseNumber).padStart(2, '0')}
            </button>
          );
        })}
      </div>

      {/* Unified Phase-by-Phase Container (Single-elevation, hairline divided) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden bg-slate-50/40 dark:bg-slate-950/35">
        {visiblePhases.map((phase) => {
          const completedCount = phase.concepts.filter((c) =>
            completedConcepts.includes(c.id)
          ).length;
          const dayRangeLabel =
            phase.startDay !== null && phase.endDay !== null
              ? phase.startDay === phase.endDay
                ? `Day ${phase.startDay}`
                : `Days ${phase.startDay}–${phase.endDay}`
              : null;

          return (
            <section
              key={`${careerId}-phase-${phase.phaseNumber}`}
              className="p-4 space-y-3.5"
            >
              {/* Phase Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono tabular-nums">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {phase.phaseLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {phase.durationWeeks} weeks
                    </span>
                    {dayRangeLabel && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          {dayRangeLabel}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {completedCount}/{phase.concepts.length} done
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {phase.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {phase.overview}
                  </p>
                </div>

                {onOpenPlannerDay && phase.startDay !== null && (
                  <button
                    type="button"
                    onClick={() => onOpenPlannerDay(careerId, phase.startDay!)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Start Day {phase.startDay}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Ordered Concepts List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-0.5">
                {phase.concepts.map((concept) => {
                  const isDone = completedConcepts.includes(concept.id);
                  return (
                    <div
                      key={concept.id}
                      className="flex items-start gap-2 text-xs leading-snug"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                      )}
                      <span className="min-w-0">
                        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums mr-1.5">
                          {concept.serial}
                        </span>
                        <span
                          className={
                            isDone
                              ? 'text-slate-500 dark:text-slate-400 line-through'
                              : 'text-slate-800 dark:text-slate-200 font-medium'
                          }
                        >
                          {concept.title}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Phase YouTube Playlists */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <Youtube className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>
                    {phase.playlists.length > 0
                      ? `${phase.phaseLabel} YouTube Playlists`
                      : `No dedicated playlist mapped for ${phase.phaseLabel}`}
                  </span>
                </div>

                {phase.playlists.map((yt) => {
                  const copyId = `${careerId}-${phase.phaseNumber}-${yt.serialNumber}`;
                  const isCopied = copiedKey === copyId;

                  return (
                    <div
                      key={copyId}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="font-mono text-[11px] font-bold tabular-nums text-red-600 dark:text-red-400 shrink-0 mt-0.5">
                          PL {String(yt.serialNumber).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                            {yt.playlistTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {yt.channelName} · {yt.languageTag}
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                            {yt.whyRecommended}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => void handleCopyQuery(copyId, yt.searchQuery)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Copy YouTube search query"
                        >
                          {isCopied ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{isCopied ? 'Copied' : 'Copy'}</span>
                        </button>
                        <a
                          href={yt.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-red-600 hover:bg-red-700 text-white whitespace-nowrap"
                        >
                          <span>YouTube</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Footer Quick Links */}
      {(onOpenRoadmap || onOpenPlaylists) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {onOpenRoadmap && (
            <button
              type="button"
              onClick={() => onOpenRoadmap(careerId)}
              className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer"
            >
              Open full interactive checklist →
            </button>
          )}
          {onOpenPlaylists && (
            <button
              type="button"
              onClick={() => onOpenPlaylists(careerId)}
              className="text-slate-600 dark:text-slate-300 font-medium hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
            >
              View all YouTube playlists →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
