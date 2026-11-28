import React, { useMemo, useState } from 'react';
import {
  Compass,
  Sparkles,
  Loader2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Flame,
  Calendar,
} from 'lucide-react';
import { ROADMAP_PHASES } from '../data/roadmapData';
import { Language, SchedulePace, StreakState } from '../types';

interface StudyCoachViewProps {
  language: Language;
  pace: SchedulePace;
  completedConcepts: string[];
  completedDays: number[];
  streakState: StreakState;
  onNavigateTab: (tabId: string) => void;
}

interface CoachDiagnosis {
  readinessHeadline: string;
  overallReadinessScore: number;
  priorityFocusAreas: string[];
  sevenDayPlan: Array<{
    dayLabel: string;
    focusConcept: string;
    actionTask: string;
    recommendedTab: string;
    durationMins: number;
  }>;
  coachAdvice: string;
}

const COACH_PLAN_STORAGE_KEY = 'tensorplay_coach_plan_v1';

export const StudyCoachView: React.FC<StudyCoachViewProps> = ({
  language,
  pace,
  completedConcepts,
  completedDays,
  streakState,
  onNavigateTab,
}) => {
  const isHinglish = language === 'hinglish';

  const [savedDiagnosis, setSavedDiagnosis] = useState<CoachDiagnosis | null>(() => {
    try {
      const raw = localStorage.getItem(COACH_PLAN_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Pull secondary local activity signals (solved tensor drills, SRS cards, Python book chapters)
  const localSignals = useMemo(() => {
    let solvedDrillsCount = 0;
    let bookChaptersReadCount = 0;
    let srsReviewedCount = 0;
    try {
      const drills = JSON.parse(localStorage.getItem('tensorplay_solved_drills_v1') || '[]');
      if (Array.isArray(drills)) solvedDrillsCount = drills.length;
    } catch {}
    try {
      const book = JSON.parse(localStorage.getItem('ai_mastery_python_book_read_v1') || '[]');
      if (Array.isArray(book)) bookChaptersReadCount = book.length;
    } catch {}
    try {
      const srs = JSON.parse(localStorage.getItem('neuroforge_srs_v1') || '[]');
      if (Array.isArray(srs)) srsReviewedCount = srs.filter((c: any) => (c?.reps || 0) > 0).length;
    } catch {}
    return { solvedDrillsCount, bookChaptersReadCount, srsReviewedCount };
  }, []);

  const completedSet = useMemo(() => new Set(completedConcepts), [completedConcepts]);

  const phaseBreakdown = useMemo(() => {
    return ROADMAP_PHASES.map((phase) => {
      const total = phase.concepts.length;
      const done = phase.concepts.filter((c) => completedSet.has(c.id)).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const unstudied = phase.concepts.filter((c) => !completedSet.has(c.id)).map((c) => c.title);
      return {
        phaseId: phase.id,
        phaseNumber: phase.phaseNumber,
        title: isHinglish ? phase.hinglishTitle : phase.title,
        done,
        total,
        pct,
        unstudied,
      };
    });
  }, [completedSet, isHinglish]);

  const totalConceptsCount = useMemo(
    () => ROADMAP_PHASES.reduce((acc, p) => acc + p.concepts.length, 0),
    []
  );

  const deterministicReadiness = useMemo(() => {
    const conceptRatio = totalConceptsCount > 0 ? completedConcepts.length / totalConceptsCount : 0;
    const drillBonus = Math.min(15, localSignals.solvedDrillsCount * 2);
    const streakBonus = Math.min(10, streakState.currentStreak);
    return Math.min(100, Math.round(conceptRatio * 75 + drillBonus + streakBonus));
  }, [completedConcepts.length, totalConceptsCount, localSignals.solvedDrillsCount, streakState.currentStreak]);

  const weakSpots = useMemo(() => {
    const spots: string[] = [];
    for (const ph of phaseBreakdown) {
      if (ph.pct < 50 && ph.unstudied.length > 0) {
        spots.push(`Phase ${ph.phaseNumber} (${ph.pct}%): ${ph.unstudied[0]}`);
      }
      if (spots.length >= 6) break;
    }
    if (localSignals.solvedDrillsCount < 3) {
      spots.push(`Tensor Shape Drills (${localSignals.solvedDrillsCount}/8 solved)`);
    }
    return spots;
  }, [phaseBreakdown, localSignals.solvedDrillsCount]);

  const handleGenerateCoachPlan = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/coach/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pace,
          completedConceptsCount: completedConcepts.length,
          totalConceptsCount,
          completedDaysCount: completedDays.length,
          currentStreak: streakState.currentStreak,
          phaseStats: phaseBreakdown.map((p) => ({
            phase: `Phase ${p.phaseNumber}: ${p.title}`,
            completed: `${p.done}/${p.total}`,
            readinessPct: p.pct,
          })),
          weakSpots,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to run AI Study Coach');
      }
      setSavedDiagnosis(data.diagnosis);
      setModelUsed(data.modelUsed || 'gemini-4-hydrogen');
      try {
        localStorage.setItem(COACH_PLAN_STORAGE_KEY, JSON.stringify(data.diagnosis));
      } catch {}
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to diagnose progress.');
    } finally {
      setIsLoading(false);
    }
  };

  const mapTabLabel = (tabId: string): string => {
    const labels: Record<string, string> = {
      roadmap: 'Roadmap',
      'daily-planner': 'Daily Planner',
      'memory-lab': 'Memory & Feynman Lab',
      'tensor-drills': 'Tensor Drills',
      'code-rag-lab': 'Code & RAG Lab',
      'eval-lab': 'LLM Eval Lab',
      'agent-debugger': 'Agent Debugger',
      'python-ai-book': 'Python & AI Book',
      'paper-deconstructor': 'Paper Deconstructor',
    };
    return labels[tabId] || 'Open Section';
  };

  const safeTabId = (tabId: string): string => {
    const allowed = new Set([
      'roadmap',
      'daily-planner',
      'memory-lab',
      'tensor-drills',
      'code-rag-lab',
      'eval-lab',
      'agent-debugger',
      'python-ai-book',
      'paper-deconstructor',
      'token-economics',
      'twenty-month-plan',
    ]);
    return allowed.has(tabId) ? tabId : 'roadmap';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
              <Compass className="w-4 h-4" />
              <span>Weakness Diagnostic & 7-Day Planner</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Personalized AI Study Coach
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {isHinglish
                ? 'Aapke Roadmap concepts, Streak, Tensor Drills aur Memory Lab retention ko analyze karke next 7 days ka exact revision plan banata hai.'
                : 'Connects your live Roadmap progress, Streak, Tensor Drills, and Memory retention to detect weak phases and generate a 7-day recovery schedule.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateCoachPlan}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {isLoading
                ? 'Analyzing Readiness...'
                : savedDiagnosis
                ? 'Regenerate 7-Day Plan'
                : 'Generate 7-Day Recovery Plan'}
            </span>
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Telemetry Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Readiness Score
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-1">
            {savedDiagnosis ? savedDiagnosis.overallReadinessScore : deterministicReadiness}%
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Track: {pace}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Roadmap Concepts
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {completedConcepts.length} / {totalConceptsCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Days Logged: {completedDays.length}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tensor Drills & SRS
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {localSignals.solvedDrillsCount}/8
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {localSignals.srsReviewedCount} SRS · {localSignals.bookChaptersReadCount} Book Ch.
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Streak
          </div>
          <div className="flex items-center gap-1.5 text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
            <Flame className="w-5 h-5" />
            <span>{streakState.currentStreak}d</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Best: {streakState.longestStreak} days
          </div>
        </div>
      </div>

      {/* Main Split: Phase Mastery Bars vs 7-Day Coach Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Phase-by-Phase Readiness & Detected Weak Spots */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Phase 0–8 Mastery Breakdown
            </h2>
            <div className="space-y-3">
              {phaseBreakdown.map((ph) => (
                <div key={ph.phaseId} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                      P{ph.phaseNumber} · {ph.title}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {ph.done}/{ph.total} ({ph.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        ph.pct >= 75
                          ? 'bg-emerald-500'
                          : ph.pct >= 30
                          ? 'bg-indigo-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${ph.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span>Detected Priority Gaps</span>
            </div>
            {weakSpots.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>All early phases look strong! Keep sharpening Tensor Drills & Eval Lab.</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {weakSpots.map((spot, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-300"
                  >
                    {spot}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: AI Coach Diagnosis & 7-Day Recovery Plan */}
        <div className="lg:col-span-7 space-y-5">
          {!savedDiagnosis ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
              <Calendar className="w-10 h-10 text-indigo-500 mx-auto" />
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Ready to build your custom 7-Day Plan?
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isHinglish
                    ? 'Upar "Generate 7-Day Recovery Plan" par click karein — Gemini aapke unstudied phases aur weak spots ke hisaab se daily actionable tasks banayega.'
                    : 'Click "Generate 7-Day Recovery Plan" above to have Gemini High Thinking synthesize a custom 7-day schedule targeting your exact roadmap gaps.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateCoachPlan}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Run Diagnostic Now</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Coach Headline & Priority Focus */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
                    AI Coach Diagnostic
                  </span>
                  {modelUsed && (
                    <span className="text-[11px] font-mono text-slate-400">{modelUsed}</span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {savedDiagnosis.readinessHeadline}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {savedDiagnosis.coachAdvice}
                </p>
                {savedDiagnosis.priorityFocusAreas.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Top Focus Areas This Week
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {savedDiagnosis.priorityFocusAreas.map((area, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-200"
                        >
                          {area}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 7-Day Action Cards */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  7-Day Catch-Up & Revision Schedule
                </h3>
                <div className="space-y-2.5">
                  {savedDiagnosis.sevenDayPlan.map((day, idx) => {
                    const targetTab = safeTabId(day.recommendedTab);
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              {day.dayLabel}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {day.focusConcept}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              · {day.durationMins}m
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {day.actionTask}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigateTab(targetTab)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                        >
                          <span>{mapTabLabel(targetTab)}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
