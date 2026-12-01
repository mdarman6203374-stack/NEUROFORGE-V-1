import React, { useState, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  Circle,
  ArrowRight,
  Award,
  CalendarRange,
  Play,
  ExternalLink,
  FileText,
  GitBranch,
  Calculator,
  Brain,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  Save
} from 'lucide-react';
import {
  TIMELINE_TRACK_CONFIGS,
  generateMasterPlanForMonths
} from '../data/twentyMonthMasterPlanData';
import {
  MATH_STEP_CHECKER_CHALLENGES,
  SYSTEM_DESIGN_TRADEOFF_PROMPTS
} from '../data/masterPlanPrepData';
import { Language, MasterPlanMonths, SchedulePace } from '../types';
import { StudyCountdownTimer, RoutineBlockId } from './StudyCountdownTimer';
import { MasterPlanPrepSuite, PrepSuiteMode } from './MasterPlanPrepSuite';
import {
  DeliverableProofRecord,
  loadDeliverableProofs,
  saveDeliverableProof,
  sanitizeExternalUrl
} from '../utils/workflowFeatures';

interface TwentyMonthMasterPlanViewProps {
  language: Language;
  pace?: SchedulePace;
  completedDays?: number[];
  onSelectPace?: (pace: SchedulePace) => void;
  onNavigateToDay: (dayNumber: number, targetPace?: SchedulePace) => void;
}

type PlanTabMode = 'plan' | PrepSuiteMode;

export const TwentyMonthMasterPlanView: React.FC<TwentyMonthMasterPlanViewProps> = ({
  language,
  pace = '20-months',
  completedDays = [],
  onSelectPace,
  onNavigateToDay
}) => {
  const initialMonths: MasterPlanMonths =
    pace === '16-months'
      ? 16
      : pace === '14-months'
      ? 14
      : pace === '12-months'
      ? 12
      : 20;

  const [selectedMonths, setSelectedMonths] = useState<MasterPlanMonths>(initialMonths);
  const [selectedPhaseSection, setSelectedPhaseSection] = useState<string>('All');
  const [activeViewMode, setActiveViewMode] = useState<PlanTabMode>('plan');
  const [prepMonthFocus, setPrepMonthFocus] = useState<number | null>(null);
  const [timerBlockRequest, setTimerBlockRequest] = useState<{
    blockId: RoutineBlockId;
    nonce: number;
  } | null>(null);

  const [proofRecords, setProofRecords] = useState<Record<string, DeliverableProofRecord>>(() =>
    loadDeliverableProofs()
  );
  const [expandedProofKey, setExpandedProofKey] = useState<string | null>(null);
  const [draftGithub, setDraftGithub] = useState<string>('');
  const [draftDemo, setDraftDemo] = useState<string>('');
  const [draftNote, setDraftNote] = useState<string>('');
  const [savedToastKey, setSavedToastKey] = useState<string | null>(null);

  const activeTrack =
    TIMELINE_TRACK_CONFIGS.find((t) => t.months === selectedMonths) || TIMELINE_TRACK_CONFIGS[0];

  const monthlyPlan = useMemo(
    () => generateMasterPlanForMonths(selectedMonths),
    [selectedMonths]
  );

  // Compute completed month numbers from checked deliverables OR completed daily schedule days
  const completedMonthNumbers = useMemo(() => {
    const completedSet = new Set<number>();
    monthlyPlan.forEach((m) => {
      const startDay = (m.monthNumber - 1) * 30 + 1;
      const endDay = startDay + 29;
      const daysInMonthDone = completedDays.filter((d) => d >= startDay && d <= endDay).length;
      const deliverablesDone = m.deliverables.filter((_, idx) => {
        const key = `${selectedMonths}:m${m.monthNumber}:${idx}`;
        return Boolean(proofRecords[key]?.completed);
      }).length;
      if (daysInMonthDone >= 15 || (m.deliverables.length > 0 && deliverablesDone === m.deliverables.length)) {
        completedSet.add(m.monthNumber);
      }
    });
    return Array.from(completedSet).sort((a, b) => a - b);
  }, [monthlyPlan, completedDays, selectedMonths, proofRecords]);

  const totalDeliverablesCount = useMemo(
    () => monthlyPlan.reduce((sum, m) => sum + m.deliverables.length, 0),
    [monthlyPlan]
  );
  const completedDeliverablesCount = useMemo(
    () =>
      monthlyPlan.reduce(
        (sum, m) =>
          sum +
          m.deliverables.filter((_, idx) => proofRecords[`${selectedMonths}:m${m.monthNumber}:${idx}`]?.completed).length,
        0
      ),
    [monthlyPlan, selectedMonths, proofRecords]
  );

  // Dynamically build 4 milestone quarter sections for 12, 14, 16, or 20 months
  const sectionRanges = useMemo(() => {
    const q1End = Math.ceil(selectedMonths * 0.25);
    const q2End = Math.ceil(selectedMonths * 0.5);
    const q3End = Math.ceil(selectedMonths * 0.75);
    return [
      { label: `All ${selectedMonths} Months`, value: 'All', min: 1, max: selectedMonths },
      { label: `Months 1–${q1End} (Foundations & PyTorch)`, value: 'S1', min: 1, max: q1End },
      { label: `Months ${q1End + 1}–${q2End} (ML & Deep Learning)`, value: 'S2', min: q1End + 1, max: q2End },
      { label: `Months ${q2End + 1}–${q3End} (Transformers & LLMs)`, value: 'S3', min: q2End + 1, max: q3End },
      { label: `Months ${q3End + 1}–${selectedMonths} (RAG, Agents & Frontier)`, value: 'S4', min: q3End + 1, max: selectedMonths }
    ];
  }, [selectedMonths]);

  const filteredMonths = useMemo(() => {
    const activeSec = sectionRanges.find((s) => s.value === selectedPhaseSection);
    if (!activeSec || activeSec.value === 'All') return monthlyPlan;
    return monthlyPlan.filter(
      (m) => m.monthNumber >= activeSec.min && m.monthNumber <= activeSec.max
    );
  }, [monthlyPlan, sectionRanges, selectedPhaseSection]);

  const handleSwitchTimeline = (months: MasterPlanMonths) => {
    setSelectedMonths(months);
    setSelectedPhaseSection('All');
    const track = TIMELINE_TRACK_CONFIGS.find((t) => t.months === months);
    if (track && onSelectPace) {
      onSelectPace(track.paceId);
    }
  };

  const handleToggleDeliverable = (key: string) => {
    const prev = proofRecords[key];
    const next = saveDeliverableProof({
      key,
      completed: !prev?.completed,
      githubUrl: prev?.githubUrl || '',
      demoUrl: prev?.demoUrl || '',
      reflectionNote: prev?.reflectionNote || '',
      updatedAt: new Date().toISOString()
    });
    setProofRecords({ ...next });
  };

  const handleOpenProofEditor = (key: string) => {
    if (expandedProofKey === key) {
      setExpandedProofKey(null);
      return;
    }
    const existing = proofRecords[key];
    setDraftGithub(existing?.githubUrl || '');
    setDraftDemo(existing?.demoUrl || '');
    setDraftNote(existing?.reflectionNote || '');
    setExpandedProofKey(key);
  };

  const handleSaveProofEditor = (key: string) => {
    const prev = proofRecords[key];
    const safeGithub = sanitizeExternalUrl(draftGithub);
    const safeDemo = sanitizeExternalUrl(draftDemo);
    const next = saveDeliverableProof({
      key,
      completed: Boolean(prev?.completed || safeGithub || safeDemo || draftNote.trim()),
      githubUrl: safeGithub || draftGithub.trim(),
      demoUrl: safeDemo || draftDemo.trim(),
      reflectionNote: draftNote.trim(),
      updatedAt: new Date().toISOString()
    });
    setProofRecords({ ...next });
    setSavedToastKey(key);
    setExpandedProofKey(null);
    window.setTimeout(() => setSavedToastKey(null), 2200);
  };

  // Dynamic time-box split in minutes for the selected duration
  const totalMins = activeTrack.dailyMins;
  const conceptMins = Math.round(totalMins * 0.42);
  const breakMins = totalMins >= 160 ? 15 : 10;
  const codingMins = Math.round(totalMins * 0.42);
  const quizMins = Math.max(10, totalMins - conceptMins - breakMins - codingMins);

  return (
    <div className="space-y-8">
      {/* Hero Banner with Flexible Completion Timeline Selector (20 / 16 / 14 / 12 Months) */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 text-white rounded-2xl border border-indigo-900/40 shadow-xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
              <Award className="w-4 h-4 text-amber-400" />
              <span>FLEXIBLE AI MASTER PLANS · {selectedMonths} MONTHS TRACK</span>
              <span aria-hidden="true">·</span>
              <span>{activeTrack.totalDays} DAYS · 1,200 HOURS TOTAL</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {language === 'hinglish'
                ? `${selectedMonths} Months AI Mastery Roadmap (${activeTrack.dailyHoursLabel})`
                : `${selectedMonths}-Month AI Engineering Master Plan`}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {language === 'hinglish' ? activeTrack.hinglishDesc : activeTrack.description}
            </p>
          </div>

          <div className="shrink-0 bg-white/5 border border-white/10 rounded-xl p-3 space-y-2 lg:min-w-[260px]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-indigo-300">
              <CalendarRange className="w-3.5 h-3.5" />
              <span>Choose Target Completion Time</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {TIMELINE_TRACK_CONFIGS.map((track) => {
                const isActive = track.months === selectedMonths;
                return (
                  <button
                    key={track.months}
                    type="button"
                    onClick={() => handleSwitchTimeline(track.months)}
                    className={`px-3 py-2 rounded-lg text-left transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm font-bold'
                        : 'bg-slate-900/60 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{track.months} Months</div>
                    <div className={`text-[10px] ${isActive ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {track.dailyHoursLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Comparison Overview Cards for 20, 16, 14, 12 Month Tracks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-indigo-900/40 text-xs">
          {TIMELINE_TRACK_CONFIGS.map((track) => {
            const isSelected = track.months === selectedMonths;
            return (
              <button
                key={track.months}
                type="button"
                onClick={() => handleSwitchTimeline(track.months)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                  isSelected
                    ? 'bg-indigo-600/20 border-indigo-400 ring-1 ring-indigo-400/50'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-white text-sm">
                    {track.months} Months Plan
                  </span>
                  <span className={`text-[10px] font-mono font-semibold ${isSelected ? 'text-emerald-300' : 'text-slate-400'}`}>
                    {track.dailyHoursLabel}
                  </span>
                </div>
                <div className="text-[11px] text-indigo-300 font-medium">{track.tag}</div>
                <div className="text-[11px] text-slate-300 leading-snug">
                  {track.totalDays} Days · {track.hoursPerMonth}h / month
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Workspace Switcher: Monthly Plan & Deliverables vs Interview & Math Prep Suite */}
      <div className="p-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveViewMode('plan')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeViewMode === 'plan'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Master Plan & Deliverables</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveViewMode('math-checker')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeViewMode === 'math-checker'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Math & Tensor Step-Checker</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveViewMode('system-design')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeViewMode === 'system-design'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>System Design Trade-Offs</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveViewMode('mock-drill')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeViewMode === 'mock-drill'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Mock Interview Drill</span>
          </button>
        </div>

        <div className="px-3 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Proofs: <strong className="text-slate-900 dark:text-white">{completedDeliverablesCount}</strong> / {totalDeliverablesCount} deliverables
        </div>
      </div>

      {activeViewMode !== 'plan' ? (
        <MasterPlanPrepSuite
          language={language}
          activeMode={activeViewMode}
          onChangeMode={(mode) => setActiveViewMode(mode)}
          completedMonthNumbers={completedMonthNumbers}
          initialMonthFilter={prepMonthFocus}
        />
      ) : (
        <>
          {/* Daily Structured Habit Blueprint + Synced Focus Timer */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    Daily Routine for {selectedMonths}-Month Track ({totalMins} Mins / Day)
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Launch any routine block directly into the synced focus timer with optional completion chimes
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 shrink-0 tabular-nums">
                {activeTrack.hoursPerMonth}h / Month Pace
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    <span>BLOCK 01</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">{conceptMins} MINS</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-xs">
                    01. Concept & Lecture
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                    Watch curated lecture modules and capture crisp derivation notes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTimerBlockRequest({ blockId: 'concept', nonce: Date.now() })}
                  className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px] cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start Concept Block</span>
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    <span>REST</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{breakMins} MINS</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-xs">
                    Active Rest
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                    Step away from screen, stretch, and hydrate so concepts consolidate properly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTimerBlockRequest({ blockId: 'rest', nonce: Date.now() })}
                  className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px] cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start Active Rest</span>
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    <span>BLOCK 02</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">{codingMins} MINS</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-xs">
                    02. Hands-on Coding
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                    Implement daily math, autograd, tensor, or agent deliverable in code.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTimerBlockRequest({ blockId: 'coding', nonce: Date.now() })}
                  className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px] cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start Coding Block</span>
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    <span>BLOCK 03</span>
                    <span className="font-bold text-purple-600 dark:text-purple-400 tabular-nums">{quizMins} MINS</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-xs">
                    03. Quiz & Spaced Review
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                    Drill recall checkpoints, check derivations, and log deliverable progress.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTimerBlockRequest({ blockId: 'quiz', nonce: Date.now() })}
                  className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-semibold text-[11px] cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start Review Block</span>
                </button>
              </div>
            </div>

            <StudyCountdownTimer
              language={language}
              dayNumber={1}
              taskTitle={`${selectedMonths}-Month Master Plan Routine`}
              dailyTargetMins={totalMins}
              externalPresetRequest={timerBlockRequest}
            />
          </div>

          {/* Section Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {sectionRanges.map((sec) => (
              <button
                key={sec.value}
                onClick={() => setSelectedPhaseSection(sec.value)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  selectedPhaseSection === sec.value
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          {/* Month-by-Month Master Plan Grid with Interactive Deliverables & Proof-of-Work Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMonths.map((m) => {
              const startDayNumber = (m.monthNumber - 1) * 30 + 1;
              const hasMathChecker = MATH_STEP_CHECKER_CHALLENGES.some(
                (c) => c.monthNumber === m.monthNumber
              );
              const hasTradeoffPrompt = SYSTEM_DESIGN_TRADEOFF_PROMPTS.some(
                (p) => p.monthNumber === m.monthNumber
              );
              const monthDoneCount = m.deliverables.filter(
                (_, idx) => proofRecords[`${selectedMonths}:m${m.monthNumber}:${idx}`]?.completed
              ).length;

              return (
                <div
                  key={`${selectedMonths}-${m.monthNumber}`}
                  className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-5 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {m.monthLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          Phase 0{m.phaseNumber}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-slate-400">
                        {monthDoneCount}/{m.deliverables.length} deliverables · {m.totalStudyHours}h
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {language === 'hinglish' ? m.hinglishTitle : m.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {m.focusSummary}
                    </p>

                    {/* Interactive Milestone Deliverable Cards with Proof-of-Work Links */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Interactive Deliverables & Proof-of-Work:
                      </span>
                      <div className="space-y-2">
                        {m.deliverables.map((item, idx) => {
                          const proofKey = `${selectedMonths}:m${m.monthNumber}:${idx}`;
                          const rec = proofRecords[proofKey];
                          const isChecked = Boolean(rec?.completed);
                          const isExpanded = expandedProofKey === proofKey;
                          const safeRepo = rec?.githubUrl ? sanitizeExternalUrl(rec.githubUrl) : '';
                          const safeDemo = rec?.demoUrl ? sanitizeExternalUrl(rec.demoUrl) : '';

                          return (
                            <div
                              key={proofKey}
                              className={`p-3 rounded-xl border text-xs transition-colors space-y-2 ${
                                isChecked
                                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/70'
                                  : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleDeliverable(proofKey)}
                                  className="flex items-start gap-2 text-left flex-1 min-w-0 cursor-pointer"
                                  aria-label={`Toggle deliverable: ${item}`}
                                >
                                  {isChecked ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-slate-400 hover:text-indigo-500 shrink-0 mt-0.5" />
                                  )}
                                  <span
                                    className={`leading-relaxed ${
                                      isChecked
                                        ? 'text-slate-700 dark:text-slate-200 font-medium'
                                        : 'text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {item}
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleOpenProofEditor(proofKey)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 shrink-0 cursor-pointer"
                                >
                                  <FileText className="w-3 h-3" />
                                  <span>{rec?.githubUrl || rec?.demoUrl || rec?.reflectionNote ? 'Edit Proof' : 'Add Proof'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3 h-3" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3" />
                                  )}
                                </button>
                              </div>

                              {/* Display attached Proof-of-Work Links & Reflection */}
                              {(safeRepo || safeDemo || rec?.reflectionNote || savedToastKey === proofKey) && !isExpanded && (
                                <div className="pl-6 space-y-1 text-[11px]">
                                  <div className="flex flex-wrap items-center gap-3">
                                    {safeRepo && (
                                      <a
                                        href={safeRepo}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                                      >
                                        <span>GitHub Repo</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                    {safeDemo && (
                                      <a
                                        href={safeDemo}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                                      >
                                        <span>Live Demo</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                    {savedToastKey === proofKey && (
                                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                        Saved ✓
                                      </span>
                                    )}
                                  </div>
                                  {rec?.reflectionNote && (
                                    <p className="text-slate-600 dark:text-slate-400 italic">
                                      &ldquo;{rec.reflectionNote}&rdquo;
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* Inline Proof-of-Work Editor */}
                              {isExpanded && (
                                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <input
                                      type="url"
                                      value={draftGithub}
                                      onChange={(e) => setDraftGithub(e.target.value)}
                                      placeholder="GitHub repo URL (https://github.com/...)"
                                      className="px-2.5 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                    <input
                                      type="url"
                                      value={draftDemo}
                                      onChange={(e) => setDraftDemo(e.target.value)}
                                      placeholder="Live demo or Colab URL (optional)"
                                      className="px-2.5 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={draftNote}
                                    onChange={(e) => setDraftNote(e.target.value)}
                                    placeholder="Short reflection: benchmark metric, key bug solved, or takeaway..."
                                    className="w-full px-2.5 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setExpandedProofKey(null)}
                                      className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveProofEditor(proofKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer"
                                    >
                                      <Save className="w-3 h-3" />
                                      <span>Save Proof</span>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Contextual Month Action Strip */}
                  <div className="space-y-2">
                    {(hasMathChecker || hasTradeoffPrompt) && (
                      <div className="flex flex-wrap gap-2">
                        {hasMathChecker && (
                          <button
                            type="button"
                            onClick={() => {
                              setPrepMonthFocus(m.monthNumber);
                              setActiveViewMode('math-checker');
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-[11px] font-semibold rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            <span>Check Derivation / Shape</span>
                          </button>
                        )}
                        {hasTradeoffPrompt && (
                          <button
                            type="button"
                            onClick={() => {
                              setPrepMonthFocus(m.monthNumber);
                              setActiveViewMode('system-design');
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-[11px] font-semibold rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <GitBranch className="w-3.5 h-3.5" />
                            <span>System Design Trade-Off</span>
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      onClick={() => onNavigateToDay(startDayNumber, activeTrack.paceId)}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-xl border border-indigo-200 dark:border-indigo-800/80 transition-colors cursor-pointer"
                    >
                      <span>Jump to Day {startDayNumber} ({selectedMonths}-Month Track)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
