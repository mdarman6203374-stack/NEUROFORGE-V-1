import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
  BookOpen,
  Coffee,
  Code2,
  Brain
} from 'lucide-react';
import { Language } from '../types';
import { getLocalDateKey, loadDailyStudyLogs, logStudyMinutesForDate } from '../utils/workflowFeatures';

export type RoutineBlockId = 'concept' | 'rest' | 'coding' | 'quiz';

export interface RoutineBlockPreset {
  id: RoutineBlockId;
  label: string;
  shortLabel: string;
  minutes: number;
  countsTowardStudy: boolean;
}

interface StudyCountdownTimerProps {
  language: Language;
  dayNumber: number;
  taskTitle: string;
  dailyTargetMins?: number;
  externalPresetRequest?: { blockId: RoutineBlockId; nonce: number } | null;
  onSessionLogged?: (loggedMins: number, totalTodayMins: number) => void;
}

const STORAGE_KEY_MINS = 'tensorplay_simple_countdown_mins_v1';
const STORAGE_KEY_SOUND = 'tensorplay_simple_countdown_sound_v1';
const STORAGE_KEY_BLOCK = 'tensorplay_countdown_routine_block_v1';

const clampMinutes = (val: number): number => {
  if (!Number.isFinite(val)) return 25;
  return Math.min(240, Math.max(1, Math.round(val)));
};

export function buildRoutineBlockPresets(dailyTargetMins: number): RoutineBlockPreset[] {
  const safeTarget = Math.max(60, Math.round(dailyTargetMins || 150));
  const restMins = safeTarget >= 150 ? 15 : 10;
  const activeWorkPool = Math.max(45, safeTarget - restMins);
  const conceptMins = Math.round(activeWorkPool * 0.44);
  const codingMins = Math.round(activeWorkPool * 0.44);
  const quizMins = Math.max(10, activeWorkPool - conceptMins - codingMins);

  return [
    {
      id: 'concept',
      label: 'Concept & Lecture',
      shortLabel: 'Concept',
      minutes: conceptMins,
      countsTowardStudy: true
    },
    {
      id: 'rest',
      label: 'Active Rest',
      shortLabel: 'Rest',
      minutes: restMins,
      countsTowardStudy: false
    },
    {
      id: 'coding',
      label: 'Hands-on Coding',
      shortLabel: 'Coding',
      minutes: codingMins,
      countsTowardStudy: true
    },
    {
      id: 'quiz',
      label: 'Quiz & Spaced Review',
      shortLabel: 'Review',
      minutes: quizMins,
      countsTowardStudy: true
    }
  ];
}

export const StudyCountdownTimer: React.FC<StudyCountdownTimerProps> = ({
  language,
  dayNumber,
  taskTitle,
  dailyTargetMins = 150,
  externalPresetRequest,
  onSessionLogged
}) => {
  const routineBlocks = useMemo(
    () => buildRoutineBlockPresets(dailyTargetMins),
    [dailyTargetMins]
  );

  const [activeBlockId, setActiveBlockId] = useState<RoutineBlockId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BLOCK) as RoutineBlockId | null;
      return saved && ['concept', 'rest', 'coding', 'quiz'].includes(saved) ? saved : 'concept';
    } catch {
      return 'concept';
    }
  });

  const [durationMinutes, setDurationMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MINS);
      return saved ? clampMinutes(Number(saved)) : routineBlocks[0].minutes;
    } catch {
      return routineBlocks[0].minutes;
    }
  });
  const [customInput, setCustomInput] = useState<string>(() => String(durationMinutes));
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => durationMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SOUND);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [todayLoggedMins, setTodayLoggedMins] = useState<number>(() => {
    const logs = loadDailyStudyLogs();
    return logs[getLocalDateKey()]?.totalMins || 0;
  });

  const endTimeRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const activeBlockRef = useRef(routineBlocks.find((b) => b.id === activeBlockId) || routineBlocks[0]);
  activeBlockRef.current = routineBlocks.find((b) => b.id === activeBlockId) || routineBlocks[0];
  const lastAppliedNonceRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MINS, String(durationMinutes));
    } catch {}
  }, [durationMinutes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BLOCK, activeBlockId);
    } catch {}
  }, [activeBlockId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, String(soundEnabled));
    } catch {}
  }, [soundEnabled]);

  useEffect(() => {
    const syncTodayLog = () => {
      const logs = loadDailyStudyLogs();
      setTodayLoggedMins(logs[getLocalDateKey()]?.totalMins || 0);
    };
    window.addEventListener('tensorplay-study-log-updated', syncTodayLog);
    return () => window.removeEventListener('tensorplay-study-log-updated', syncTodayLog);
  }, []);

  const unlockAudioContext = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playCompletionAlert = useCallback(
    (force = false) => {
      if (!force && !soundEnabledRef.current) return;
      try {
        const ctx = unlockAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const pattern = [
          { freq: 523.25, start: 0, dur: 0.4, peak: 0.11 },
          { freq: 659.25, start: 0.13, dur: 0.4, peak: 0.1 },
          { freq: 783.99, start: 0.26, dur: 0.5, peak: 0.1 },
          { freq: 1046.5, start: 0.42, dur: 0.65, peak: 0.09 }
        ];
        pattern.forEach(({ freq, start, dur, peak }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + start);
          gain.gain.setValueAtTime(0.0001, now + start);
          gain.gain.linearRampToValueAtTime(peak, now + start + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + start);
          osc.stop(now + start + dur + 0.04);
        });
      } catch {}
    },
    [unlockAudioContext]
  );

  const recordStudyBlock = useCallback(
    (minsToLog: number, blockLabel: string) => {
      if (minsToLog <= 0) return;
      const updated = logStudyMinutesForDate(minsToLog, blockLabel);
      const totalToday = updated[getLocalDateKey()]?.totalMins || 0;
      setTodayLoggedMins(totalToday);
      onSessionLogged?.(minsToLog, totalToday);
    },
    [onSessionLogged]
  );

  const handleTimerFinished = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    setRemainingSeconds(0);
    setIsCompleted(true);
    playCompletionAlert(false);

    const block = activeBlockRef.current;
    if (block.countsTowardStudy) {
      recordStudyBlock(durationMinutes, block.label);
    }

    try {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        new window.Notification(`${block.label} Complete · Day ${dayNumber}`, {
          body: `${durationMinutes}m focus block finished for ${taskTitle}.`
        });
      }
    } catch {}
  }, [dayNumber, durationMinutes, playCompletionAlert, recordStudyBlock, taskTitle]);

  useEffect(() => {
    if (!isRunning) return;
    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
    }

    const tick = () => {
      if (!endTimeRef.current) return;
      const diffMs = endTimeRef.current - Date.now();
      if (diffMs <= 0) {
        handleTimerFinished();
      } else {
        setRemainingSeconds(Math.ceil(diffMs / 1000));
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [isRunning, handleTimerFinished]);

  const applyDuration = useCallback(
    (mins: number, startNow = false, blockId?: RoutineBlockId) => {
      unlockAudioContext();
      const clamped = clampMinutes(mins);
      if (blockId) {
        setActiveBlockId(blockId);
      }
      setDurationMinutes(clamped);
      setCustomInput(String(clamped));
      const secs = clamped * 60;
      setRemainingSeconds(secs);
      setIsCompleted(false);
      if (startNow) {
        endTimeRef.current = Date.now() + secs * 60;
        endTimeRef.current = Date.now() + secs * 1000;
        setIsRunning(true);
      } else {
        endTimeRef.current = null;
        setIsRunning(false);
      }
    },
    [unlockAudioContext]
  );

  useEffect(() => {
    if (
      externalPresetRequest &&
      externalPresetRequest.nonce !== lastAppliedNonceRef.current
    ) {
      lastAppliedNonceRef.current = externalPresetRequest.nonce;
      const preset = routineBlocks.find((b) => b.id === externalPresetRequest.blockId);
      if (preset) {
        applyDuration(preset.minutes, true, preset.id);
      }
    }
  }, [externalPresetRequest, routineBlocks, applyDuration]);

  const handleToggleRun = () => {
    unlockAudioContext();
    if (isRunning) {
      endTimeRef.current = null;
      setIsRunning(false);
      return;
    }
    const baseSeconds = remainingSeconds <= 0 ? durationMinutes * 60 : remainingSeconds;
    if (remainingSeconds <= 0) {
      setRemainingSeconds(baseSeconds);
    }
    setIsCompleted(false);
    endTimeRef.current = Date.now() + baseSeconds * 1000;
    setIsRunning(true);
  };

  const handleReset = () => {
    endTimeRef.current = null;
    setIsRunning(false);
    setIsCompleted(false);
    setRemainingSeconds(durationMinutes * 60);
  };

  const handleLogPartialSession = () => {
    const elapsedMins = Math.max(1, Math.round((durationMinutes * 60 - remainingSeconds) / 60));
    const block = activeBlockRef.current;
    recordStudyBlock(elapsedMins, block.label);
    handleReset();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customInput);
    applyDuration(Number.isNaN(parsed) ? durationMinutes : parsed, false);
  };

  const totalSeconds = durationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round((elapsedSeconds / totalSeconds) * 100)))
      : 0;

  const minsDisplay = Math.floor(remainingSeconds / 60);
  const secsDisplay = remainingSeconds % 60;
  const formattedClock = `${String(minsDisplay).padStart(2, '0')}:${String(secsDisplay).padStart(2, '0')}`;
  const activeBlock = routineBlocks.find((b) => b.id === activeBlockId) || routineBlocks[0];

  const getBlockIcon = (id: RoutineBlockId) => {
    if (id === 'concept') return <BookOpen className="w-3.5 h-3.5 shrink-0" />;
    if (id === 'rest') return <Coffee className="w-3.5 h-3.5 shrink-0" />;
    if (id === 'coding') return <Code2 className="w-3.5 h-3.5 shrink-0" />;
    return <Brain className="w-3.5 h-3.5 shrink-0" />;
  };

  return (
    <section
      aria-label="Focus Timer with Routine Block Presets"
      className={`p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-xl border shadow-xs space-y-3.5 transition-colors ${
        isCompleted
          ? 'border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-500/20'
          : isRunning
          ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-500/20'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Routine Block Preset Strip Synced to Daily Budget */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {routineBlocks.map((block) => {
            const isActive = activeBlockId === block.id;
            return (
              <button
                key={block.id}
                type="button"
                onClick={() => applyDuration(block.minutes, false, block.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={`${block.label} · ${block.minutes}m preset`}
              >
                {getBlockIcon(block.id)}
                <span>{block.label}</span>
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
              todayLoggedMins >= dailyTargetMins
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-900 dark:text-white'
            }
          >
            {todayLoggedMins}m
          </strong>{' '}
          / {dailyTargetMins}m
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Active Routine Block Label + Live Clock */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isCompleted
                ? 'bg-emerald-600 text-white'
                : isRunning
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/70'
            }`}
          >
            <Timer className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white truncate">
                {activeBlock.label}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {durationMinutes}m block
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums leading-tight">
              {formattedClock}
            </div>
          </div>
        </div>

        {/* Middle: Custom Minutes */}
        <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
          <label htmlFor="daily-custom-countdown-mins" className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Custom:
          </label>
          <input
            id="daily-custom-countdown-mins"
            type="number"
            min={1}
            max={240}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="w-16 h-8 px-2 text-xs font-mono font-bold text-center rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            title="Set custom focus duration (1–240 minutes)"
          />
          <button
            type="submit"
            className="h-8 px-2.5 text-[11px] font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Set Min
          </button>
        </form>

        {/* Right: Start/Pause, Log Early, Reset, Sound Alert Toggle & Test Chime */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleRun}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-bold text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{remainingSeconds === 0 ? 'Restart' : 'Start'}</span>
              </>
            )}
          </button>

          {elapsedSeconds >= 60 && activeBlock.countsTowardStudy && (
            <button
              type="button"
              onClick={handleLogPartialSession}
              className="h-9 px-2.5 text-[11px] font-semibold rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer whitespace-nowrap"
              title="Log elapsed study minutes toward today's time budget"
            >
              Log {Math.max(1, Math.round(elapsedSeconds / 60))}m
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Reset countdown"
            aria-label="Reset countdown"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              unlockAudioContext();
              setSoundEnabled((prev) => !prev);
            }}
            className={`h-9 w-9 flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
            }`}
            title={soundEnabled ? 'Completion chime ON (click to mute)' : 'Completion chime muted (click to enable)'}
            aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => playCompletionAlert(true)}
            className="h-9 px-2.5 flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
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
            isCompleted ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-400'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Completion Alert Banner */}
      {isCompleted && (
        <div
          role="status"
          className="px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 flex items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-200"
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {language === 'hinglish'
                ? `${activeBlock.label} (${durationMinutes}m) complete! Day ${dayNumber} logged cleanly.`
                : `${activeBlock.label} (${durationMinutes}m) complete! Logged toward Day ${dayNumber}.`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCompleted(false)}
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
