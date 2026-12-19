import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Coffee,
  ExternalLink,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Youtube
} from 'lucide-react';
import { DailyTask, Language } from '../types';
import { SessionTimerController } from '../utils/useSessionTimer';
import { RoutineBlockId } from '../utils/studySessionLoop';
import {
  daysUntilDateKey,
  getDueReviewItems,
  getStageLabel,
  loadDayReflectionNotes,
  loadRetentionQueue,
  makeRetentionKey,
  RetentionReviewItem,
  reviewExistingItem,
  saveDayReflectionNotes,
  scheduleRetentionItem
} from '../utils/dailyRetentionQueue';
import { PyodideSandbox } from './PyodideSandbox';

interface RetentionLoopCardProps {
  activeTask: DailyTask;
  nextTask: DailyTask | null;
  careerId: string;
  isMasterAi: boolean;
  language: Language;
  isFocusMode: boolean;
  timer: SessionTimerController;
  isDayCompleted: boolean;
  onToggleDayComplete: () => void;
  onJumpToDay: (dayNumber: number) => void;
}

const getStepAccent = (id: RoutineBlockId, active: boolean) => {
  if (active) {
    if (id === 'rest') return 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40';
    if (id === 'coding') return 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40';
    if (id === 'recall') return 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/40';
    return 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40';
  }
  return 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700';
};

export const RetentionLoopCard: React.FC<RetentionLoopCardProps> = ({
  activeTask,
  nextTask,
  careerId,
  isMasterAi,
  language,
  isFocusMode,
  timer,
  isDayCompleted,
  onToggleDayComplete,
  onJumpToDay
}) => {
  const [showAllOverride, setShowAllOverride] = useState<boolean>(false);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showPyodideInline, setShowPyodideInline] = useState<boolean>(false);
  const [microCheck, setMicroCheck] = useState<string>('');
  const [mistakeNote, setMistakeNote] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [srsQueue, setSrsQueue] = useState<RetentionReviewItem[]>(() => loadRetentionQueue());
  const [revealedReviewKeys, setRevealedReviewKeys] = useState<Record<string, boolean>>({});
  const [todayRatingFeedback, setTodayRatingFeedback] = useState<string | null>(null);

  // Sync per-day reflection notes & reset answer reveal when day changes
  useEffect(() => {
    const notes = loadDayReflectionNotes(careerId, activeTask.dayNumber);
    setMicroCheck(notes.microCheck);
    setMistakeNote(notes.mistakeNote);
    setShowAnswer(false);
    setTodayRatingFeedback(null);
    setRevealedReviewKeys({});
  }, [careerId, activeTask.dayNumber]);

  // Collapse secondary sections whenever a block timer starts running (or in Focus Mode)
  const collapseOthers = (timer.isRunning || isFocusMode) && !showAllOverride;

  // Reset override whenever timer transitions to running
  useEffect(() => {
    if (timer.isRunning) {
      setShowAllOverride(false);
    }
  }, [timer.isRunning, timer.activeBlockId]);

  const isBlockVisible = (blockId: RoutineBlockId) =>
    !collapseOthers || timer.activeBlockId === blockId;

  const dueReviews = useMemo(
    () => getDueReviewItems(srsQueue, careerId, activeTask.dayNumber, 2),
    [srsQueue, careerId, activeTask.dayNumber]
  );

  const upcomingQueueCount = useMemo(() => {
    return srsQueue.filter((item) => item.stageIndex < 3).length;
  }, [srsQueue]);

  const nextDueInDays = useMemo(() => {
    const pending = srsQueue
      .filter((item) => item.stageIndex < 3)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    if (pending.length === 0) return null;
    return daysUntilDateKey(pending[0].dueDate);
  }, [srsQueue]);

  const todayItemKey = makeRetentionKey(careerId, activeTask.dayNumber);
  const todayScheduledItem = useMemo(
    () => srsQueue.find((item) => item.key === todayItemKey) || null,
    [srsQueue, todayItemKey]
  );

  const handleMicroCheckChange = (val: string) => {
    setMicroCheck(val);
    saveDayReflectionNotes(careerId, activeTask.dayNumber, { microCheck: val });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1200);
  };

  const handleMistakeNoteChange = (val: string) => {
    setMistakeNote(val);
    saveDayReflectionNotes(careerId, activeTask.dayNumber, { mistakeNote: val });
  };

  const handleRateTodayQuestion = (rating: 'got-it' | 'needs-review') => {
    const updated = scheduleRetentionItem({
      careerId,
      dayNumber: activeTask.dayNumber,
      phaseNumber: activeTask.phaseNumber,
      topicTitle: language === 'hinglish' ? activeTask.hinglishTitle : activeTask.title,
      question: activeTask.quickCheckQuestion,
      answer: activeTask.quickCheckAnswer,
      rating
    });
    setSrsQueue(updated);
    setTodayRatingFeedback(
      rating === 'got-it'
        ? 'Scheduled for 3-day review'
        : 'Flagged for tomorrow’s review'
    );
  };

  const handleReviewDueItem = (key: string, rating: 'got-it' | 'needs-review') => {
    const updated = reviewExistingItem(key, rating);
    setSrsQueue(updated);
  };

  const handleRunBlock = (blockId: RoutineBlockId) => {
    setShowAllOverride(false);
    timer.selectBlock(blockId, true);
  };

  const totalMins = timer.dailyTargetMins;
  const totalHoursFormatted = (totalMins / 60).toFixed(1).replace(/\.0$/, '');

  const getBlockIcon = (id: RoutineBlockId) => {
    if (id === 'prime') return <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
    if (id === 'concept') return <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
    if (id === 'rest') return <Coffee className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
    if (id === 'coding') return <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
    return <Brain className="w-3.5 h-3.5 text-violet-500 shrink-0" />;
  };

  return (
    <div className="p-5 sm:p-7 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-6">
      {/* Task Header */}
      <div className="space-y-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
              Phase 0{activeTask.phaseNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeTask.focusArea}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {totalHoursFormatted}h ({totalMins}m)
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleDayComplete}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 ${
              isDayCompleted
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isDayCompleted ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Completed</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4" />
                <span>Mark Day Complete</span>
              </>
            )}
          </button>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {language === 'hinglish' ? activeTask.hinglishTitle : activeTask.title}
        </h2>
      </div>

      {/* Unified 5-Step Retention Time-Box (single source of truth from timer.blocks) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>
              {totalMins}-Minute Retention Loop
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {timer.blocks.map((b) => `${b.minutes}m`).join(' · ')}
            </span>

            {(timer.isRunning || isFocusMode) && (
              <button
                type="button"
                onClick={() => setShowAllOverride((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                {showAllOverride ? (
                  <>
                    <EyeOff className="w-3 h-3" />
                    <span>Focus active</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" />
                    <span>Show all</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {timer.blocks.map((block) => {
            const isActive = timer.activeBlockId === block.id;
            const isRunningThis = isActive && timer.isRunning;
            return (
              <div
                key={block.id}
                className={`p-3 rounded-lg border flex flex-col justify-between gap-2.5 transition-colors ${getStepAccent(
                  block.id,
                  isActive
                )}`}
              >
                <button
                  type="button"
                  onClick={() => timer.selectBlock(block.id, false)}
                  className="text-left space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>{block.stepNumber}</span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                      {block.minutes}m
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                    {block.shortLabel}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                    {language === 'hinglish' ? block.hinglishDescription : block.description}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    isRunningThis ? timer.toggleRun() : handleRunBlock(block.id)
                  }
                  className={`w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    isRunningThis
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : block.id === 'rest'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isRunningThis ? 'Pause' : 'Run Block'}</span>
                </button>
              </div>
            );
          })}
        </div>

        {collapseOthers && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Showing active block <strong className="text-slate-800 dark:text-slate-200">{timer.activeBlock.stepNumber}. {timer.activeBlock.label}</strong> — secondary sections are hidden to keep focus.
          </div>
        )}
      </div>

      {/* 01. PRIME — Read Retention Question First */}
      {isBlockVisible('prime') && (
        <section
          aria-label="01. Prime Retention Question"
          className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              {getStepAccentIcon('prime')}
              <span>01. Prime — Read Before Watching ({timer.blocks[0].minutes}m)</span>
            </h3>
            <button
              type="button"
              onClick={() => handleRunBlock('concept')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <span>Start 02. Concept</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'hinglish'
                ? 'Lecture shuru karne se pehle is sawal ko padh lein — answer Step 05 mein verify hoga.'
                : 'Read today’s retention question first so your attention locks onto what matters. Verify the answer in Step 05.'}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
              {activeTask.quickCheckQuestion}
            </p>
          </div>
        </section>
      )}

      {/* 02. CONCEPT + MICRO-CHECK */}
      {isBlockVisible('concept') && (
        <section
          aria-label="02. Concept and Micro-Check"
          className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              {getBlockIcon('concept')}
              <span>02. Concept + Micro-Check ({timer.blocks[1].minutes}m)</span>
            </h3>
            <button
              type="button"
              onClick={() => handleRunBlock('rest')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <span>Start 03. Active Rest</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {activeTask.learningGoal}
          </p>

          {language === 'hinglish' && (
            <div className="p-3 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
              <span className="font-semibold">Hinglish Guide: </span>
              {activeTask.hinglishGoal}
            </div>
          )}

          {/* Compact Recommended Video Row (kept cleanly inside 02 so numbering never jumps) */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Youtube className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {activeTask.recommendedHindiPlaylist}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isMasterAi ? 'Recommended lecture playlist' : 'Recommended YouTube lecture'}
                </div>
              </div>
            </div>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                activeTask.playlistSearchQuery
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Watch lecture</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* 2–3 Sentence Micro-Check Checkpoint */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="concept-micro-check"
                className="font-medium text-slate-700 dark:text-slate-300"
              >
                {language === 'hinglish'
                  ? 'Quick Micro-Check: Core idea ko 2–3 lines mein likhein ya draw karke summarize karein'
                  : 'Quick Micro-Check: Explain or sketch the core idea in 2–3 sentences'}
              </label>
              {savedNotice && (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Saved</span>
              )}
            </div>
            <textarea
              id="concept-micro-check"
              rows={3}
              value={microCheck}
              onChange={(e) => handleMicroCheckChange(e.target.value)}
              placeholder={
                language === 'hinglish'
                  ? 'Apne shabdon mein 2–3 sentences likhein (auto-saved)...'
                  : 'Write a 2–3 sentence explanation from memory before coding (auto-saved)...'
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>
        </section>
      )}

      {/* 03. ACTIVE REST */}
      {isBlockVisible('rest') && (
        <section
          aria-label="03. Active Rest Break"
          className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              {getBlockIcon('rest')}
              <span>03. Active Rest ({timer.blocks[2].minutes}m)</span>
            </h3>
            <button
              type="button"
              onClick={() => handleRunBlock('coding')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <span>Start 04. Hands-On Code</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60 text-xs text-emerald-900 dark:text-emerald-200 space-y-1.5">
            <div className="font-semibold">
              {language === 'hinglish'
                ? 'Screen se door rahein — scrolling mat karein.'
                : 'Step away from the screen — no scrolling.'}
            </div>
            <p className="text-emerald-800/90 dark:text-emerald-300/90 leading-relaxed">
              Drink water, rest your eyes on something 20 feet away, and stretch your shoulders so your brain consolidates Block 02 before coding.
            </p>
          </div>
        </section>
      )}

      {/* 04. HANDS-ON CODE CHALLENGE */}
      {isBlockVisible('coding') && (
        <section
          aria-label="04. Hands-On Code Challenge"
          className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              {getBlockIcon('coding')}
              <span>04. Hands-On Code Challenge ({timer.blocks[3].minutes}m)</span>
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPyodideInline((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                  showPyodideInline
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Terminal className="w-3 h-3" />
                <span>{showPyodideInline ? 'Hide Python runner' : 'Open Python runner'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleRunBlock('recall')}
                className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
              >
                <span>Start 05. Recall</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'hinglish'
              ? 'Pehle notes dekhe bina implement karein; sirf wahi look up karein jo block kare.'
              : 'Implement without peeking at notes first; look up only what genuinely blocks you.'}
          </p>

          <div className="p-4 bg-slate-900 text-slate-200 rounded-lg border border-slate-800 space-y-1.5">
            <div className="text-[11px] text-slate-400 font-mono">
              Task · Python 3.11 / VS Code
            </div>
            <p className="text-xs font-mono leading-relaxed text-emerald-300">
              {activeTask.handsOnTask}
            </p>
          </div>

          {showPyodideInline && (
            <PyodideSandbox
              compact
              language={language}
              suggestedPhase={activeTask.phaseNumber}
              customPrompt={activeTask.handsOnTask}
            />
          )}
        </section>
      )}

      {/* 05. SPACED RECALL & WRAP-UP (Today Quiz + 3/7/21d Queue + One Mistake + Tomorrow Preview) */}
      {isBlockVisible('recall') && (
        <section
          aria-label="05. Spaced Recall and Wrap-Up"
          className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              {getBlockIcon('recall')}
              <span>05. Spaced Recall & Wrap-Up ({timer.blocks[4].minutes}m)</span>
            </h3>
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              SRS queue: {upcomingQueueCount} active
            </span>
          </div>

          {/* Today's Retention Question Verification + Schedule into 3d/7d/21d Queue */}
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-medium text-violet-600 dark:text-violet-400">
                Today’s Retention Check
              </span>
              {todayScheduledItem && (
                <span className="font-mono">{getStageLabel(todayScheduledItem.stageIndex)}</span>
              )}
            </div>

            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
              {activeTask.quickCheckQuestion}
            </p>

            {showAnswer ? (
              <div className="space-y-3">
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Answer
                  </div>
                  <p className="leading-relaxed">{activeTask.quickCheckAnswer}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRateTodayQuestion('got-it')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                  >
                    Got it · Review in 3d
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateTodayQuestion('needs-review')}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                  >
                    Needs review · Retry tomorrow
                  </button>
                  {todayRatingFeedback && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      {todayRatingFeedback}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAnswer(true)}
                className="px-3 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-100 dark:hover:bg-violet-900/60 rounded-lg border border-violet-200 dark:border-violet-800 transition-colors cursor-pointer"
              >
                Reveal Answer & Schedule Review
              </button>
            )}
          </div>

          {/* 3-Day / 7-Day / 21-Day Due Review Pull (1–2 past questions) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-indigo-500" />
                <span>Spaced-Repetition Queue (3d / 7d / 21d)</span>
              </span>
              {dueReviews.length === 0 && nextDueInDays !== null && (
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Next due in {Math.max(0, nextDueInDays)}d
                </span>
              )}
            </div>

            {dueReviews.length > 0 ? (
              <div className="space-y-2">
                {dueReviews.map((item) => {
                  const isRevealed = Boolean(revealedReviewKeys[item.key]);
                  return (
                    <div
                      key={item.key}
                      className="p-3.5 rounded-lg border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/25 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span>
                          Day {item.dayNumber} · {item.topicTitle}
                        </span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                          {getStageLabel(item.stageIndex)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {item.question}
                      </p>

                      {isRevealed ? (
                        <div className="space-y-2">
                          <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-md border border-slate-200 dark:border-slate-800">
                            {item.answer}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleReviewDueItem(item.key, 'got-it')}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                            >
                              Got it
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReviewDueItem(item.key, 'needs-review')}
                              className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                            >
                              Review again (1d)
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedReviewKeys((prev) => ({ ...prev, [item.key]: true }))
                          }
                          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          Reveal answer
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No past questions due right now. Questions you rate above automatically reappear at 3, 7, and 21 days so Phase 0 math stays sharp.
              </p>
            )}
          </div>

          {/* One Mistake Log + Tomorrow Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label
                htmlFor="one-coding-mistake"
                className="text-xs font-medium text-slate-700 dark:text-slate-300 block"
              >
                One mistake I made while coding
              </label>
              <input
                id="one-coding-mistake"
                type="text"
                value={mistakeNote}
                onChange={(e) => handleMistakeNoteChange(e.target.value)}
                placeholder="e.g., Forgot to check matching vector dimensions in dot()"
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {nextTask && (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Up next · Day {nextTask.dayNumber}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {language === 'hinglish' ? nextTask.hinglishTitle : nextTask.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToDay(nextTask.dayNumber)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Preview</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

function getStepAccentIcon(id: RoutineBlockId) {
  if (id === 'prime') return <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
  if (id === 'concept') return <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
  if (id === 'rest') return <Coffee className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
  if (id === 'coding') return <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
  return <Brain className="w-3.5 h-3.5 text-violet-500 shrink-0" />;
}
