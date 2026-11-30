import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  CheckCircle2,
  X
} from 'lucide-react';
import { Language } from '../types';

interface StudyCountdownTimerProps {
  language: Language;
  dayNumber: number;
  taskTitle: string;
}

const STORAGE_KEY_MINS = 'tensorplay_simple_countdown_mins_v1';
const STORAGE_KEY_SOUND = 'tensorplay_simple_countdown_sound_v1';
const QUICK_DURATIONS = [15, 25, 45, 60];

const clampMinutes = (val: number): number => {
  if (!Number.isFinite(val)) return 25;
  return Math.min(240, Math.max(1, Math.round(val)));
};

export const StudyCountdownTimer: React.FC<StudyCountdownTimerProps> = ({
  language,
  dayNumber,
  taskTitle
}) => {
  const [durationMinutes, setDurationMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MINS);
      return saved ? clampMinutes(Number(saved)) : 25;
    } catch {
      return 25;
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

  const endTimeRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MINS, String(durationMinutes));
    } catch {}
  }, [durationMinutes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, String(soundEnabled));
    } catch {}
  }, [soundEnabled]);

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
        // Clear two-pulse chime alert (C5-E5-G5-C6, repeated softly)
        const pattern = [
          { freq: 523.25, start: 0, dur: 0.45, peak: 0.14 },
          { freq: 659.25, start: 0.14, dur: 0.45, peak: 0.13 },
          { freq: 783.99, start: 0.28, dur: 0.55, peak: 0.13 },
          { freq: 1046.5, start: 0.44, dur: 0.7, peak: 0.11 },
          { freq: 783.99, start: 1.05, dur: 0.45, peak: 0.11 },
          { freq: 1046.5, start: 1.22, dur: 0.9, peak: 0.12 }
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
      } catch {
        // Ignore if audio playback is blocked
      }
    },
    [unlockAudioContext]
  );

  const handleTimerFinished = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    setRemainingSeconds(0);
    setIsCompleted(true);
    playCompletionAlert(false);
    try {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        new window.Notification(`Focus Session Complete · Day ${dayNumber}`, {
          body: `${durationMinutes}m study timer finished for ${taskTitle}.`
        });
      }
    } catch {}
  }, [dayNumber, durationMinutes, playCompletionAlert, taskTitle]);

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

  const applyDuration = (mins: number, startNow = false) => {
    unlockAudioContext();
    const clamped = clampMinutes(mins);
    setDurationMinutes(clamped);
    setCustomInput(String(clamped));
    const secs = clamped * 60;
    setRemainingSeconds(secs);
    setIsCompleted(false);
    if (startNow) {
      endTimeRef.current = Date.now() + secs * 1000;
      setIsRunning(true);
    } else {
      endTimeRef.current = null;
      setIsRunning(false);
    }
  };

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

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customInput);
    applyDuration(Number.isNaN(parsed) ? durationMinutes : parsed, false);
  };

  const totalSeconds = durationMinutes * 60;
  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100)))
      : 0;

  const minsDisplay = Math.floor(remainingSeconds / 60);
  const secsDisplay = remainingSeconds % 60;
  const formattedClock = `${String(minsDisplay).padStart(2, '0')}:${String(secsDisplay).padStart(2, '0')}`;

  return (
    <section
      aria-label="Study Session Countdown Timer"
      className={`p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-xl border shadow-xs space-y-3 transition-colors ${
        isCompleted
          ? 'border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-500/20'
          : isRunning
          ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-500/20'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Label + Live Clock */}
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
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {language === 'hinglish' ? 'Study Countdown Timer' : 'Study Session Countdown'}
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {durationMinutes}m target
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums leading-tight">
              {formattedClock}
            </div>
          </div>
        </div>

        {/* Middle: Quick Durations + Custom Input */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {QUICK_DURATIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => applyDuration(mins, false)}
                className={`px-2 py-1 text-[11px] font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                  durationMinutes === mins && !isRunning
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>

          <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
            <label htmlFor="daily-custom-countdown-mins" className="sr-only">
              Custom focus minutes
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
        </div>

        {/* Right: Start/Pause, Reset, Sound Alert Toggle & Test Bell */}
        <div className="flex items-center gap-1.5 shrink-0">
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
            title={soundEnabled ? 'Audible completion alert ON (click to mute)' : 'Audible alert muted (click to enable)'}
            aria-label={soundEnabled ? 'Mute audible alert' : 'Enable audible alert'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => playCompletionAlert(true)}
            className="h-9 px-2.5 flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
            title="Test audible completion alert"
          >
            <Bell className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">Test Bell</span>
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
                ? `${durationMinutes}m study session complete! Day ${dayNumber} par shaandaar focus.`
                : `${durationMinutes}-minute study session complete! Great focus on Day ${dayNumber}.`}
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
