import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Code2,
  GitBranch,
  HelpCircle,
  Layers,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Wrench
} from 'lucide-react';
import { Language } from '../types';
import {
  MATH_STEP_CHECKER_CHALLENGES,
  MOCK_INTERVIEW_DRILL_BANK,
  SYSTEM_DESIGN_TRADEOFF_PROMPTS,
  evaluateMathStepsLocally
} from '../data/masterPlanPrepData';
import {
  DrillRatingLevel,
  DrillSelfRatingRecord,
  loadDrillRatings,
  saveDrillRating
} from '../utils/workflowFeatures';

export type PrepSuiteMode = 'math-checker' | 'system-design' | 'mock-drill';

interface MasterPlanPrepSuiteProps {
  language: Language;
  activeMode: PrepSuiteMode;
  onChangeMode: (mode: PrepSuiteMode) => void;
  completedMonthNumbers: number[];
  initialMonthFilter?: number | null;
}

interface StepFeedbackState {
  status: 'on-track' | 'needs-adjustment' | 'incomplete';
  diagnosis: string;
  targetedHints: string[];
  nextCheckQuestion: string;
  sourceLabel: string;
}

export const MasterPlanPrepSuite: React.FC<MasterPlanPrepSuiteProps> = ({
  language,
  activeMode,
  onChangeMode,
  completedMonthNumbers,
  initialMonthFilter
}) => {
  /* ---------------- 1. Math & Tensor Step-Checker ---------------- */
  const [selectedMathId, setSelectedMathId] = useState<string>(() => {
    if (initialMonthFilter) {
      const found = MATH_STEP_CHECKER_CHALLENGES.find(
        (c) => c.monthNumber === initialMonthFilter
      );
      if (found) return found.id;
    }
    return MATH_STEP_CHECKER_CHALLENGES[0].id;
  });
  const [userSteps, setUserSteps] = useState<string>('');
  const [checkingSteps, setCheckingSteps] = useState<boolean>(false);
  const [stepFeedback, setStepFeedback] = useState<StepFeedbackState | null>(null);

  const activeMathChallenge = useMemo(
    () =>
      MATH_STEP_CHECKER_CHALLENGES.find((c) => c.id === selectedMathId) ||
      MATH_STEP_CHECKER_CHALLENGES[0],
    [selectedMathId]
  );

  // Sync month shortcut if parent jumps directly to a math month
  React.useEffect(() => {
    if (!initialMonthFilter) return;
    const matchedMath = MATH_STEP_CHECKER_CHALLENGES.find(
      (c) => c.monthNumber === initialMonthFilter
    );
    if (matchedMath) {
      setSelectedMathId(matchedMath.id);
      setStepFeedback(null);
    }
    const matchedSd = SYSTEM_DESIGN_TRADEOFF_PROMPTS.find(
      (p) => p.monthNumber === initialMonthFilter
    );
    if (matchedSd) {
      setSelectedTradeoffId(matchedSd.id);
      setPickedStance(null);
      setShowTradeoffReveal(false);
    }
  }, [initialMonthFilter]);

  const handleCheckSteps = async () => {
    if (!userSteps.trim()) return;
    setCheckingSteps(true);
    try {
      const res = await fetch('/api/prep/step-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthNumber: activeMathChallenge.monthNumber,
          challengeTitle: activeMathChallenge.title,
          problemPrompt: activeMathChallenge.prompt,
          userSteps,
          language
        })
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data?.ok && data?.feedback) {
        setStepFeedback({
          status: data.feedback.status || 'needs-adjustment',
          diagnosis: data.feedback.diagnosis || '',
          targetedHints: Array.isArray(data.feedback.targetedHints)
            ? data.feedback.targetedHints
            : [],
          nextCheckQuestion: data.feedback.nextCheckQuestion || '',
          sourceLabel: data.modelUsed ? `AI Mentor (${data.modelUsed})` : 'AI Mentor'
        });
        return;
      }
      throw new Error('Unexpected response shape');
    } catch {
      const localEval = evaluateMathStepsLocally(activeMathChallenge, userSteps);
      setStepFeedback({
        ...localEval,
        sourceLabel: 'Offline Step Analyzer'
      });
    } finally {
      setCheckingSteps(false);
    }
  };

  /* ---------------- 2. System Design & Trade-Off Prompts ---------------- */
  const [selectedTradeoffId, setSelectedTradeoffId] = useState<string>(
    SYSTEM_DESIGN_TRADEOFF_PROMPTS[0].id
  );
  const [pickedStance, setPickedStance] = useState<'A' | 'B' | null>(null);
  const [showTradeoffReveal, setShowTradeoffReveal] = useState<boolean>(false);

  const activeTradeoff = useMemo(
    () =>
      SYSTEM_DESIGN_TRADEOFF_PROMPTS.find((p) => p.id === selectedTradeoffId) ||
      SYSTEM_DESIGN_TRADEOFF_PROMPTS[0],
    [selectedTradeoffId]
  );

  /* ---------------- 3. Mock Interview Drill Mode ---------------- */
  const [drillCategoryFilter, setDrillCategoryFilter] = useState<
    'All' | 'Coding' | 'ML Fundamentals' | 'Debugging'
  >('All');
  const [includeAllMonthsFallback, setIncludeAllMonthsFallback] = useState<boolean>(false);
  const [prioritizeShakyOnly, setPrioritizeShakyOnly] = useState<boolean>(false);
  const [ratingsMap, setRatingsMap] = useState<Record<string, DrillSelfRatingRecord>>(() =>
    loadDrillRatings()
  );
  const [activeDrillIdx, setActiveDrillIdx] = useState<number>(0);
  const [drillNotes, setDrillNotes] = useState<string>('');
  const [showDrillRubric, setShowDrillRubric] = useState<boolean>(false);

  const eligibleQuestions = useMemo(() => {
    const hasCompletedMonths = completedMonthNumbers.length > 0;
    const pool =
      hasCompletedMonths && !includeAllMonthsFallback
        ? MOCK_INTERVIEW_DRILL_BANK.filter((q) =>
            completedMonthNumbers.includes(q.monthNumber)
          )
        : MOCK_INTERVIEW_DRILL_BANK;

    const byCat =
      drillCategoryFilter === 'All'
        ? pool
        : pool.filter((q) => q.category === drillCategoryFilter);

    const priorityScore = (qId: string): number => {
      const r = ratingsMap[qId]?.rating;
      if (r === 'Shaky') return 0;
      if (!r) return 1;
      if (r === 'Good') return 2;
      return 3;
    };

    const sorted = [...byCat].sort((a, b) => {
      const diff = priorityScore(a.id) - priorityScore(b.id);
      return diff !== 0 ? diff : a.monthNumber - b.monthNumber;
    });

    if (prioritizeShakyOnly) {
      const shaky = sorted.filter((q) => ratingsMap[q.id]?.rating === 'Shaky');
      return shaky.length > 0 ? shaky : sorted;
    }

    return sorted;
  }, [
    completedMonthNumbers,
    includeAllMonthsFallback,
    drillCategoryFilter,
    ratingsMap,
    prioritizeShakyOnly
  ]);

  const activeDrill =
    eligibleQuestions[Math.min(activeDrillIdx, Math.max(0, eligibleQuestions.length - 1))] ||
    null;

  const shakyCount = useMemo(
    () => Object.values(ratingsMap).filter((r) => r.rating === 'Shaky').length,
    [ratingsMap]
  );
  const solidCount = useMemo(
    () => Object.values(ratingsMap).filter((r) => r.rating === 'Solid').length,
    [ratingsMap]
  );

  const handleRateDrill = (questionId: string, rating: DrillRatingLevel) => {
    const updated = saveDrillRating(questionId, rating);
    setRatingsMap({ ...updated });
    setShowDrillRubric(true);
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Sub-Navigation Bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onChangeMode('math-checker')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeMode === 'math-checker'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Math & Tensor Step-Checker</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('system-design')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeMode === 'system-design'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>System Design Trade-Offs</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('mock-drill')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeMode === 'mock-drill'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Mock Interview Drill</span>
          </button>
        </div>

        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {completedMonthNumbers.length} completed months · {shakyCount} shaky queued · {solidCount} solid
        </div>
      </div>

      {/* Mode 1: Interactive Math & Tensor Step-Checker */}
      {activeMode === 'math-checker' && (
        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left selector */}
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              Math-Heavy Month Prompts
            </div>
            <div className="space-y-1.5">
              {MATH_STEP_CHECKER_CHALLENGES.map((ch) => {
                const isSelected = ch.id === activeMathChallenge.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setSelectedMathId(ch.id);
                      setStepFeedback(null);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600'
                        : 'bg-slate-50/60 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        Month {String(ch.monthNumber).padStart(2, '0')}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{ch.topicTag}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                      {ch.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right derivation workspace */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Month {String(activeMathChallenge.monthNumber).padStart(2, '0')} · {activeMathChallenge.topicTag}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                  Hints-First Mode (No Auto-Spoiler)
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {activeMathChallenge.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeMathChallenge.prompt}
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="math-step-checker-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Paste your intermediate derivation steps or tensor dimensions:
              </label>
              <textarea
                id="math-step-checker-input"
                rows={5}
                value={userSteps}
                onChange={(e) => setUserSteps(e.target.value)}
                placeholder={activeMathChallenge.placeholder}
                className="w-full p-3.5 text-xs sm:text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Evaluates axes, chain-rule terms, and VRAM factors with targeted hints.
                </span>
                <button
                  type="button"
                  onClick={() => void handleCheckSteps()}
                  disabled={checkingSteps || !userSteps.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {checkingSteps ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {checkingSteps ? 'Inspecting Steps...' : 'Check My Derivation / Shape'}
                  </span>
                </button>
              </div>
            </div>

            {stepFeedback && (
              <div
                className={`p-4 sm:p-5 rounded-xl border space-y-3 ${
                  stepFeedback.status === 'on-track'
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    {stepFeedback.status === 'on-track' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    )}
                    <span>
                      {stepFeedback.status === 'on-track'
                        ? 'On Track — Verify Edge Check'
                        : stepFeedback.status === 'incomplete'
                        ? 'Need More Intermediate Steps'
                        : 'Targeted Step Adjustment Needed'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {stepFeedback.sourceLabel}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {stepFeedback.diagnosis}
                </p>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Targeted Hints
                  </div>
                  <ul className="space-y-1.5">
                    {stepFeedback.targetedHints.map((hint, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{hint}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    Next Check:{' '}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {stepFeedback.nextCheckQuestion}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: System Design & Trade-Off Flash Prompts */}
      {activeMode === 'system-design' && (
        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              Architecture Flash Scenarios
            </div>
            <div className="space-y-1.5">
              {SYSTEM_DESIGN_TRADEOFF_PROMPTS.map((item) => {
                const isSelected = item.id === activeTradeoff.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedTradeoffId(item.id);
                      setPickedStance(null);
                      setShowTradeoffReveal(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600'
                        : 'bg-slate-50/60 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        Month {String(item.monthNumber).padStart(2, '0')}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{item.topicTag}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Month {String(activeTradeoff.monthNumber).padStart(2, '0')} · {activeTradeoff.topicTag}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {activeTradeoff.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Production Constraint:</strong> {activeTradeoff.scenario}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['A', 'B'] as const).map((choice) => {
                const opt = choice === 'A' ? activeTradeoff.optionA : activeTradeoff.optionB;
                const isPicked = pickedStance === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => {
                      setPickedStance(choice);
                      setShowTradeoffReveal(true);
                    }}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-3 ${
                      isPicked
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      <span>OPTION {choice}</span>
                      <span>{isPicked ? 'Selected ✓' : 'Pick Stance'}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {opt.name}
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Strengths
                      </div>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                        {opt.strengths.map((s, idx) => (
                          <li key={idx}>+ {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="font-semibold text-amber-700 dark:text-amber-400">
                        Trade-Offs / Risks
                      </div>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                        {opt.weaknesses.map((w, idx) => (
                          <li key={idx}>− {w}</li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>

            {showTradeoffReveal && (
              <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 space-y-2.5 text-xs sm:text-sm">
                <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Principal Architect Decision Rule</span>
                </div>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeTradeoff.decisionRule}
                </p>
                <div className="p-3 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800/70 text-xs font-mono text-slate-700 dark:text-slate-300">
                  Latency vs Cost: {activeTradeoff.latencyVsCostNote}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 3: Mock Interview Drill Mode */}
      {activeMode === 'mock-drill' && (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Controls & Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Coding', 'ML Fundamentals', 'Debugging'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setDrillCategoryFilter(cat);
                    setActiveDrillIdx(0);
                    setShowDrillRubric(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    drillCategoryFilter === cat
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {shakyCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPrioritizeShakyOnly((prev) => !prev);
                    setActiveDrillIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    prioritizeShakyOnly
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  Review Shaky Only ({shakyCount})
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIncludeAllMonthsFallback((prev) => !prev);
                  setActiveDrillIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer whitespace-nowrap"
              >
                {completedMonthNumbers.length > 0 && !includeAllMonthsFallback
                  ? `Scoped to ${completedMonthNumbers.length} Completed Months`
                  : 'All 20 Months Unlocked (Preview)'}
              </button>
            </div>
          </div>

          {completedMonthNumbers.length === 0 && !includeAllMonthsFallback && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
              <span>
                No months are marked fully completed yet — showing full-curriculum drill bank so you can practice immediately, or check off a monthly deliverable above to scope drills strictly to completed months.
              </span>
            </div>
          )}

          {activeDrill ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-4">
                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {activeDrill.category === 'Coding' ? (
                        <Code2 className="w-4 h-4" />
                      ) : activeDrill.category === 'Debugging' ? (
                        <Wrench className="w-4 h-4 text-amber-500" />
                      ) : (
                        <HelpCircle className="w-4 h-4" />
                      )}
                      <span>
                        Month {String(activeDrill.monthNumber).padStart(2, '0')} · {activeDrill.category} · {activeDrill.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      <span>
                        Prompt {activeDrillIdx + 1} of {eligibleQuestions.length}
                      </span>
                      {ratingsMap[activeDrill.id] && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            Last: {ratingsMap[activeDrill.id].rating}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {language === 'hinglish' ? activeDrill.hinglishPrompt : activeDrill.question}
                  </h3>
                  {language === 'hinglish' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      English Prompt: {activeDrill.question}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="mock-drill-scratch-response"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Draft your spoken outline, code sketch, or debugging triage before revealing rubric:
                  </label>
                  <textarea
                    id="mock-drill-scratch-response"
                    rows={4}
                    value={drillNotes}
                    onChange={(e) => setDrillNotes(e.target.value)}
                    placeholder="Outline your approach, complexity, edge cases, or bug diagnosis..."
                    className="w-full p-3.5 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowDrillRubric((prev) => !prev)}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {showDrillRubric ? 'Hide Rubric & Follow-Up' : 'Reveal Key Checkpoints'}
                  </button>

                  {/* Self-Rating Rubric feeding future review queue */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                      Rate Recall:
                    </span>
                    {(['Shaky', 'Good', 'Solid'] as const).map((lvl) => {
                      const isCurrent = ratingsMap[activeDrill.id]?.rating === lvl;
                      const style =
                        lvl === 'Shaky'
                          ? isCurrent
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                          : lvl === 'Good'
                          ? isCurrent
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                          : isCurrent
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100';

                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleRateDrill(activeDrill.id, lvl)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${style}`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showDrillRubric && (
                  <div className="p-4 sm:p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      Senior Interview Rubric Checkpoints
                    </div>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                      {activeDrill.keyCheckpoints.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="p-3 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-indigo-200/80 dark:border-indigo-800/60 text-xs">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        Interviewer Follow-Up:{' '}
                      </span>
                      <span className="text-slate-800 dark:text-slate-200">
                        {activeDrill.followUpProbe}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDrillIdx((idx) =>
                        idx > 0 ? idx - 1 : Math.max(0, eligibleQuestions.length - 1)
                      );
                      setShowDrillRubric(false);
                      setDrillNotes('');
                    }}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    ← Previous Prompt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDrillIdx((idx) => (idx + 1) % eligibleQuestions.length);
                      setShowDrillRubric(false);
                      setDrillNotes('');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    <span>Next Drill Prompt</span>
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Queue Inspector: Prioritized Review Queue */}
              <div className="lg:col-span-4 space-y-2.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Adaptive Review Queue ({eligibleQuestions.length})
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Questions rated <strong className="text-rose-600 dark:text-rose-400">Shaky</strong> automatically float to the top of your future review sessions.
                </p>
                <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                  {eligibleQuestions.map((q, idx) => {
                    const rec = ratingsMap[q.id];
                    const isCurrent = idx === activeDrillIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setActiveDrillIdx(idx);
                          setShowDrillRubric(false);
                          setDrillNotes('');
                        }}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer space-y-1 ${
                          isCurrent
                            ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                            M{String(q.monthNumber).padStart(2, '0')} · {q.category}
                          </span>
                          <span
                            className={`font-bold ${
                              rec?.rating === 'Shaky'
                                ? 'text-rose-600 dark:text-rose-400'
                                : rec?.rating === 'Good'
                                ? 'text-amber-600 dark:text-amber-400'
                                : rec?.rating === 'Solid'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {rec ? rec.rating : 'Unrated'}
                          </span>
                        </div>
                        <div className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
                          {q.question}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              No drill questions match the current filter.
            </div>
          )}
        </div>
      )}
    </section>
  );
};
