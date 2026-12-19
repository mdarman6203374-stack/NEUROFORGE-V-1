import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CalendarCheck2,
  CalendarRange,
  CheckCircle2,
  Circle,
  Clock,
  Database,
  Flame,
  Map,
  Rocket,
  Youtube
} from 'lucide-react';
import { Language, SchedulePace, StreakState } from '../types';
import { ROADMAP_PHASES } from '../data/roadmapData';
import { generateDailySchedule } from '../data/dailyScheduleData';
import {
  generateCareerDailySchedule,
  generateCareerRoadmapPhases,
  getCareerTrackById
} from '../data/techCareersCatalog';
import { TIMELINE_TRACK_CONFIGS } from '../data/twentyMonthMasterPlanData';

interface HomeDashboardViewProps {
  language: Language;
  pace: SchedulePace;
  selectedCareerId: string;
  completedConcepts: string[];
  completedDays: number[];
  streakState: StreakState;
  isTodayCompleted: boolean;
  onToggleTodayGoal: () => void;
  onToggleDay: (dayNumber: number) => void;
  onOpenPlannerDay: (dayNumber: number) => void;
  onNavigateTab: (tabId: string) => void;
}

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  language,
  pace,
  selectedCareerId,
  completedConcepts,
  completedDays,
  streakState,
  isTodayCompleted,
  onToggleTodayGoal,
  onToggleDay,
  onOpenPlannerDay,
  onNavigateTab
}) => {
  const isMasterAi = !selectedCareerId || selectedCareerId === 'master-ai';
  const activeCareer = useMemo(
    () => (isMasterAi ? null : getCareerTrackById(selectedCareerId)),
    [isMasterAi, selectedCareerId]
  );

  const phases = useMemo(
    () => (isMasterAi ? ROADMAP_PHASES : generateCareerRoadmapPhases(selectedCareerId)),
    [isMasterAi, selectedCareerId]
  );

  const schedule = useMemo(
    () =>
      isMasterAi
        ? generateDailySchedule(pace)
        : generateCareerDailySchedule(selectedCareerId, pace),
    [isMasterAi, selectedCareerId, pace]
  );

  const trackConfig = useMemo(() => {
    const months =
      pace === '12-months'
        ? 12
        : pace === '14-months'
        ? 14
        : pace === '16-months'
        ? 16
        : 20;
    return TIMELINE_TRACK_CONFIGS.find((t) => t.months === months) || TIMELINE_TRACK_CONFIGS[0];
  }, [pace]);

  const paceLabel =
    pace === '3-months'
      ? '3-Month Track'
      : pace === '6-months'
      ? '6-Month Track'
      : pace === '10-months'
      ? '10-Month Track'
      : `${trackConfig.months}-Month Track`;

  const allConcepts = useMemo(() => phases.flatMap((p) => p.concepts), [phases]);
  const doneConceptsCount = useMemo(
    () => allConcepts.filter((c) => completedConcepts.includes(c.id)).length,
    [allConcepts, completedConcepts]
  );
  const conceptPct = Math.round((doneConceptsCount / Math.max(1, allConcepts.length)) * 100);
  const dayPct = Math.round((completedDays.length / Math.max(1, schedule.length)) * 100);

  const nextTask = useMemo(() => {
    const firstOpen = schedule.find((t) => !completedDays.includes(t.dayNumber));
    return firstOpen || schedule[schedule.length - 1] || schedule[0];
  }, [schedule, completedDays]);

  const isNextTaskDone = nextTask ? completedDays.includes(nextTask.dayNumber) : false;

  const coreShortcuts = useMemo(
    () => [
      {
        id: 'twenty-month-plan',
        label: 'Master Plan',
        desc: isMasterAi
          ? `${paceLabel} timeline & daily blocks`
          : 'Switch between 12–20 month study tracks',
        icon: CalendarRange
      },
      {
        id: 'hindi-playlists',
        label: 'YouTube Playlists',
        desc: 'Curated Hindi & Hinglish lecture paths',
        icon: Youtube
      },
      {
        id: 'dataset-lab',
        label: 'Dataset & Leakage',
        desc: 'Clean ML datasets & fix data leakage in Python',
        icon: Database
      },
      {
        id: 'gemini-copilot',
        label: '24/7 AI Tutor',
        desc: 'Ask questions or practice with voice mentor',
        icon: Bot
      },
      {
        id: 'future-projects',
        label: 'Future Projects',
        desc: 'Production & visionary capstone specs',
        icon: Rocket
      },
      {
        id: 'careers',
        label: '40 Tech Careers',
        desc: 'Explore roles, skill radar & mock interviews',
        icon: Briefcase
      }
    ],
    [isMasterAi, paceLabel]
  );

  return (
    <div className="space-y-6">
      {/* Focused Hero Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {activeCareer
              ? `Career Track · #${String(activeCareer.rank).padStart(2, '0')} ${activeCareer.title}`
              : `AI Engineering · ${paceLabel}`}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            {language === 'hinglish'
              ? 'Aaj ka Study Focus aur Roadmap Overview'
              : 'Your unified study dashboard'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {language === 'hinglish'
              ? 'Roadmap milestones aur Daily Planner ek hi clean workspace mein — seedha aaj ke task se shuru karein.'
              : 'Track your roadmap progress and jump directly into today’s study block in one place.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('roadmap')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Map className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Open Roadmap</span>
          </button>
          {nextTask && (
            <button
              type="button"
              onClick={() => onOpenPlannerDay(nextTask.dayNumber)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {language === 'hinglish'
                  ? `Resume Day ${nextTask.dayNumber}`
                  : `Resume Day ${nextTask.dayNumber}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Focused Daily Progress Summary Bar (Single Flat Surface with Hairline Dividers) */}
      <section
        aria-label="Daily progress summary"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Metric 1: Concepts Mastered */}
          <div className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Concepts mastered</span>
              <span className="font-mono tabular-nums font-medium text-indigo-600 dark:text-indigo-400">
                {conceptPct}%
              </span>
            </div>
            <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums">
              {doneConceptsCount}{' '}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                / {allConcepts.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                style={{ width: `${Math.min(100, conceptPct)}%` }}
              />
            </div>
          </div>

          {/* Metric 2: Study Days Completed */}
          <div className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Schedule days completed</span>
              <span className="font-mono tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
                {dayPct}%
              </span>
            </div>
            <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums">
              {completedDays.length}{' '}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                / {schedule.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.min(100, dayPct)}%` }}
              />
            </div>
          </div>

          {/* Metric 3: Study Streak */}
          <div className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Active streak</span>
              <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                Best {streakState.longestStreak}d
              </span>
            </div>
            <div className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums">
              <Flame className="w-5 h-5 text-amber-500 shrink-0" />
              <span>{streakState.currentStreak} days</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isMasterAi ? `${trackConfig.dailyHoursLabel} pace` : `${schedule.length}-day career track`}
            </p>
          </div>

          {/* Metric 4: Today's Daily Goal Toggle */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Today’s goal</span>
              <span
                className={`font-medium ${
                  isTodayCompleted
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isTodayCompleted ? 'Completed' : 'Pending'}
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleTodayGoal}
              className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                isTodayCompleted
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                  : 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
              }`}
            >
              {isTodayCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Done for today</span>
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5 shrink-0" />
                  <span>Mark today done</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Unified 2-Column Workspace Split: Daily Planner + Roadmap Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Today's Study Session (Links into Daily Planner) */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col justify-between gap-6">
          {nextTask ? (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <CalendarCheck2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Next study session</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      Day {nextTask.dayNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{nextTask.durationMins} mins</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Phase {String(nextTask.phaseNumber).padStart(2, '0')}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {nextTask.focusArea}
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                    {language === 'hinglish' ? nextTask.hinglishTitle : nextTask.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {language === 'hinglish' ? nextTask.hinglishGoal : nextTask.learningGoal}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Hands-on practice
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {nextTask.handsOnTask}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onToggleDay(nextTask.dayNumber)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    isNextTaskDone
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {isNextTaskDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                  <span>{isNextTaskDone ? `Day ${nextTask.dayNumber} completed` : `Complete Day ${nextTask.dayNumber}`}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenPlannerDay(nextTask.dayNumber)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Open in Daily Planner</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No study tasks found for the current track.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('daily-planner')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                <span>Open Daily Planner</span>
              </button>
            </div>
          )}
        </section>

        {/* Right: Roadmap Phases Progress Overview (Links into Roadmap) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Roadmap phases</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('roadmap')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer whitespace-nowrap"
            >
              View full roadmap
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1 overflow-y-auto max-h-[310px] pr-1">
            {phases.map((phase) => {
              const total = phase.concepts.length;
              const done = phase.concepts.filter((c) => completedConcepts.includes(c.id)).length;
              const pct = Math.round((done / Math.max(1, total)) * 100);

              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => onNavigateTab('roadmap')}
                  className="w-full py-3 text-left group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-lg transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                      {phase.phaseNumber}. {phase.title}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {done}/{total}
                    </span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct === 100
                          ? 'bg-emerald-500'
                          : 'bg-indigo-500 dark:bg-indigo-400'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Streamlined Core Workspace Shortcuts */}
      <section aria-label="Core study tools" className="space-y-3 pt-1">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Explore the rest of your workspace
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {coreShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateTab(item.id)}
                className="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-left transition-colors cursor-pointer flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                      {item.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
