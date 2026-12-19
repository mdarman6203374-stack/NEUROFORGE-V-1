import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  CheckCircle2,
  X,
  Sparkles,
  BookOpen,
  Coffee,
  Code2,
  Brain
} from 'lucide-react';
import { Language } from '../types';
import {
  buildRoutineBlockPresets,
  formatClockMMSS,
  LegacyRoutineBlockId,
  RoutineBlockId,
  RoutineBlockPreset
} from '../utils/studySessionLoop';
import { SessionTimerController, useSessionTimer } from '../utils/useSessionTimer';

export type { RoutineBlockId, RoutineBlockPreset, LegacyRoutineBlockId };
export { buildRoutineBlockPresets };

interface StudyCountdownTimerProps {
  language: Language;
  dayNumber: number;
  taskTitle: string;
  dailyTargetMins?: number;
  externalPresetRequest?: { blockId: LegacyRoutineBlockId; nonce: number } | null;
  onSessionLogged?: (loggedMins: number, totalTodayMins: number) => void;
  /** Optional shared controller so DailySchedulerView can bind one single timer across Focus AI bar + Time-Box grid */
  controller?: SessionTimerController;
  /** Compact inline mode used inside the Focus AI top bar */
  variant?: 'card' | 'compact';
}

const getBlockIcon = (id: RoutineBlockId) => {
  if (id === 'prime') return <Sparkles className="w-3.5 h-3.5 shrink-0" />;
  if (id === 'concept') return <BookOpen className="w-3.5 h-3.5 shrink-0" />;
  if (id === 'rest') return <Coffee className="w-3.5 h-3.5 shrink-0" />;
  if (id === 'coding') return <Code2 className="w-3.5 h-3.5 shrink-0" />;
  return <Brain className="w-3.5 h-3.5 shrink-0" />;
};

export const StudyCountdownTimer: React.FC<StudyCountdownTimerProps> = ({
  language,
  dayNumber,
  taskTitle,
  dailyTargetMins = 150,
  externalPresetRequest,
  onSessionLogged,
  controller,
  variant = 'card'
}) => {
  // Always instantiate internal hook cleanly; prefer external shared controller when provided
  const internalTimer = useSessionTimer({
    dailyTargetMins: controller ? controller.dailyTargetMins : dailyTargetMins,
    dayNumber,
    taskTitle,
    onSessionLogged,
    enabled: !controller
  });

  const timer = controller || internalTimer;
  const [customInput, setCustomInput] = useState<string>(() => String(timer.durationMinutes));
  const lastAppliedNonceRef = useRef<number | null>(null);

  useEffect(() => {
    setCustomInput(String(timer.durationMinutes));
  }, [timer.durationMinutes]);

  useEffect(() => {
    if (
      !controller &&
      externalPresetRequest &&
      externalPresetRequest.nonce !== lastAppliedNonceRef.current
    ) {
      lastAppliedNonceRef.current = externalPresetRequest.nonce;
      timer.selectBlock(externalPresetRequest.blockId, true);
    }
  }, [controller, externalPresetRequest, timer]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customInput);
    timer.setCustomMinutes(Number.isNaN(parsed) ? timer.durationMinutes : parsed, false);
  };

  const formattedClock = formatClockMMSS(timer.remainingSeconds);

  if (variant === 'compact') {
    return (
      <div
        aria-label="Active Session Countdown Timer"
        className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-colors ${
          timer.isCompleted
            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700'
            : timer.isRunning
            ? timer.activeBlockId === 'rest'
              ? 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700'
              : 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700'
            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
        }`}
      >
        <div className="min-w-[102px] space-y-0.5">
          <div className="flex items-center justify-between gap-2 leading-none text-[10px] font-mono text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase">
              {timer.isCompleted
                ? 'Done'
                : `${timer.activeBlock.stepNumber} ${timer.activeBlock.shortLabel}`}
            </span>
            <span className="tabular-nums">
              {timer.todayLoggedMins}/{timer.dailyTargetMins}m
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 leading-none">
            <span
              className={`text-base font-mono font-extrabold tabular-nums ${
                timer.isCompleted
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : timer.isRunning
                  ? 'text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {formattedClock}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              {timer.isRunning ? 'running' : 'ready'}
            </span>
          </div>
          <div className="h-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                timer.activeBlockId === 'rest' || timer.isCompleted
                  ? 'bg-emerald-500'
                  : 'bg-indigo-600 dark:bg-indigo-400'
              }`}
              style={{ width: `${timer.progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={timer.toggleRun}
            className={`p-1.5 rounded-lg text-white transition-colors cursor-pointer ${
              timer.isRunning
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
            title={timer.isRunning ? 'Pause timer' : 'Start timer'}
            aria-label={timer.isRunning ? 'Pause timer' : 'Start timer'}
          >
            {timer.isRunning ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
          </button>

          {timer.elapsedSeconds >= 60 && timer.activeBlock.countsTowardStudy && (
            <button
              type="button"
              onClick={timer.logPartialElapsed}
              className="px-2 py-1 text-[10px] font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 cursor-pointer whitespace-nowrap"
              title="Log elapsed minutes toward today's target"
            >
              +{Math.max(1, Math.round(timer.elapsedSeconds / 60))}m
            </button>
          )}

          <button
            type="button"
            onClick={timer.reset}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer"
            title="Reset timer"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={timer.toggleSound}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer"
            title={timer.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
            aria-label={timer.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          >
            {timer.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Session Timer Synced to Daily Time-Box"
      className={`p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-xl border space-y-3.5 transition-colors ${
        timer.isCompleted
          ? 'border-emerald-400 dark:border-emerald-600'
          : timer.isRunning
          ? 'border-indigo-400 dark:border-indigo-600'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* 5-Step Retention Loop Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {timer.blocks.map((block) => {
            const isActive = timer.activeBlockId === block.id;
            return (
              <button
                key={block.id}
                type="button"
                onClick={() => timer.selectBlock(block.id, false)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={`${block.stepNumber}. ${block.label} · ${block.minutes}m`}
              >
                {getBlockIcon(block.id)}
                <span>{block.shortLabel}</span>
                <span
                  className={`font-mono tabular-nums ${
                    isActive ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {block.minutes}m
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Today logged:{' '}
          <strong
            className={
              timer.todayLoggedMins >= timer.dailyTargetMins
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-900 dark:text-white'
            }
          >
            {timer.todayLoggedMins}m
          </strong>{' '}
          / {timer.dailyTargetMins}m
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              timer.isCompleted
                ? 'bg-emerald-600 text-white'
                : timer.isRunning
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/70'
            }`}
          >
            <Timer className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {timer.activeBlock.stepNumber}. {timer.activeBlock.label}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {timer.durationMinutes}m block
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-slate-900 dark:text-white tabular-nums leading-tight">
              {formattedClock}
            </div>
          </div>
        </div>

        <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
          <label
            htmlFor="daily-custom-countdown-mins"
            className="text-[11px] text-slate-500 dark:text-slate-400 font-medium"
          >
            Custom:
          </label>
          <input
            id="daily-custom-countdown-mins"
            type="number"
            min={1}
            max={240}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="w-16 h-8 px-2 text-xs font-mono font-semibold text-center rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            title="Set custom duration (1–240 minutes)"
          />
          <button
            type="submit"
            className="h-8 px-2.5 text-[11px] font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Set
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={timer.toggleRun}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              timer.isRunning
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {timer.isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{timer.remainingSeconds === 0 ? 'Restart' : 'Start'}</span>
              </>
            )}
          </button>

          {timer.elapsedSeconds >= 60 && timer.activeBlock.countsTowardStudy && (
            <button
              type="button"
              onClick={timer.logPartialElapsed}
              className="h-9 px-2.5 text-[11px] font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer whitespace-nowrap"
              title="Log elapsed study minutes toward today's time budget"
            >
              Log {Math.max(1, Math.round(timer.elapsedSeconds / 60))}m
            </button>
          )}

          <button
            type="button"
            onClick={timer.reset}
            className="h-9 w-9 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Reset countdown"
            aria-label="Reset countdown"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={timer.toggleSound}
            className={`h-9 w-9 flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              timer.soundEnabled
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
            }`}
            title={timer.soundEnabled ? 'Completion chime ON' : 'Completion chime muted'}
            aria-label={timer.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          >
            {timer.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={timer.testChime}
            className="h-9 px-2.5 flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
            title="Preview completion chime"
          >
            <Bell className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">Chime</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            timer.isCompleted ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-400'
          }`}
          style={{ width: `${timer.progressPercent}%` }}
        />
      </div>

      {timer.isCompleted && (
        <div
          role="status"
          className="px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-200"
        >
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {language === 'hinglish'
                ? `${timer.activeBlock.label} (${timer.durationMinutes}m) complete! Day ${dayNumber} logged.`
                : `${timer.activeBlock.label} (${timer.durationMinutes}m) complete! Logged toward Day ${dayNumber}.`}
            </span>
          </div>
          <button
            type="button"
            onClick={timer.dismissCompleted}
            className="p-1 text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
            aria-label="Dismiss completion alert"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};
