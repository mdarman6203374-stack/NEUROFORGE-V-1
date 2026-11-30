import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck2, Check, EyeOff, Target } from 'lucide-react';
import { Language } from '../types';

interface DailyGoalRingProps {
  isTodayCompleted: boolean;
  onToggleTodayGoal: () => void;
  currentStreak: number;
  completedDaysCount: number;
  language: Language;
  onOpenDailyPlanner: () => void;
  onHideRing: () => void;
}

interface ConfettiPiece {
  id: number;
  x: string;
  y: string;
  rot: string;
  colorClass: string;
  sizeClass: string;
  delayMs: number;
}

const CONFETTI_PIECES: ConfettiPiece[] = [
  { id: 0, x: '-22px', y: '-18px', rot: '-140deg', colorClass: 'bg-emerald-500', sizeClass: 'w-1.5 h-1 rounded-[1px]', delayMs: 0 },
  { id: 1, x: '0px', y: '-24px', rot: '45deg', colorClass: 'bg-amber-400', sizeClass: 'w-1.5 h-1.5 rounded-full', delayMs: 25 },
  { id: 2, x: '22px', y: '-17px', rot: '135deg', colorClass: 'bg-indigo-500', sizeClass: 'w-1.5 h-1 rounded-[1px]', delayMs: 10 },
  { id: 3, x: '27px', y: '2px', rot: '95deg', colorClass: 'bg-cyan-400', sizeClass: 'w-1 h-1.5 rounded-[1px]', delayMs: 35 },
  { id: 4, x: '22px', y: '21px', rot: '165deg', colorClass: 'bg-emerald-400', sizeClass: 'w-1.5 h-1.5 rounded-full', delayMs: 20 },
  { id: 5, x: '6px', y: '27px', rot: '80deg', colorClass: 'bg-rose-400', sizeClass: 'w-1.5 h-1 rounded-[1px]', delayMs: 40 },
  { id: 6, x: '-9px', y: '26px', rot: '-95deg', colorClass: 'bg-amber-500', sizeClass: 'w-1 h-1.5 rounded-[1px]', delayMs: 15 },
  { id: 7, x: '-23px', y: '19px', rot: '-160deg', colorClass: 'bg-violet-500', sizeClass: 'w-1.5 h-1.5 rounded-full', delayMs: 30 },
  { id: 8, x: '-27px', y: '1px', rot: '-75deg', colorClass: 'bg-cyan-500', sizeClass: 'w-1.5 h-1 rounded-[1px]', delayMs: 20 },
  { id: 9, x: '-13px', y: '-22px', rot: '-45deg', colorClass: 'bg-rose-400', sizeClass: 'w-1 h-1 rounded-full', delayMs: 45 },
  { id: 10, x: '14px', y: '-21px', rot: '70deg', colorClass: 'bg-violet-400', sizeClass: 'w-1 h-1 rounded-full', delayMs: 35 },
  { id: 11, x: '17px', y: '12px', rot: '115deg', colorClass: 'bg-indigo-400', sizeClass: 'w-1 h-1.5 rounded-[1px]', delayMs: 50 },
];

export const DailyGoalRing: React.FC<DailyGoalRingProps> = ({
  isTodayCompleted,
  onToggleTodayGoal,
  currentStreak,
  completedDaysCount,
  language,
  onOpenDailyPlanner,
  onHideRing,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState<number>(0);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const prevCompletedRef = useRef<boolean>(isTodayCompleted);
  const confettiTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Trigger subtle confetti burst overlay whenever daily goal transitions to completed
  useEffect(() => {
    const wasCompleted = prevCompletedRef.current;
    prevCompletedRef.current = isTodayCompleted;

    if (!wasCompleted && isTodayCompleted) {
      setConfettiBurstKey((k) => k + 1);
      setShowConfetti(true);
      if (confettiTimerRef.current) {
        window.clearTimeout(confettiTimerRef.current);
      }
      confettiTimerRef.current = window.setTimeout(() => {
        setShowConfetti(false);
      }, 1050);
    } else if (!isTodayCompleted) {
      setShowConfetti(false);
    }
  }, [isTodayCompleted]);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) {
        window.clearTimeout(confettiTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Compact header ring geometry
  const smRadius = 9.5;
  const smCircumference = 2 * Math.PI * smRadius;
  const smOffset = isTodayCompleted ? 0 : smCircumference;

  // Popover detail ring geometry
  const lgRadius = 20;
  const lgCircumference = 2 * Math.PI * lgRadius;
  const lgOffset = isTodayCompleted ? 0 : lgCircumference;

  return (
    <div ref={containerRef} className="relative">
      {/* Non-intrusive Header Progress Ring Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={
          isTodayCompleted
            ? "Daily study goal completed for today"
            : "Daily study goal pending for today"
        }
        title={
          isTodayCompleted
            ? "Daily Goal: Completed today (click for details)"
            : "Daily Goal: Not completed yet today (click to mark or open planner)"
        }
        className={`relative flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
          isTodayCompleted
            ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60'
            : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
        }`}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r={smRadius}
            fill="none"
            strokeWidth="2.5"
            className="stroke-slate-200 dark:stroke-slate-700"
          />
          <circle
            cx="12"
            cy="12"
            r={smRadius}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={smCircumference}
            strokeDashoffset={smOffset}
            className={`transition-all duration-500 ease-out ${
              isTodayCompleted
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-indigo-500 dark:stroke-indigo-400'
            }`}
          />
        </svg>

        <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {isTodayCompleted ? (
            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 stroke-[2.75]" />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
          )}
        </span>

        {/* Subtle Confetti & Ripple Overlay on Completion */}
        {showConfetti && (
          <span
            key={confettiBurstKey}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none overflow-visible z-50"
          >
            <span className="daily-goal-ring-ripple absolute inset-0 rounded-full border-2 border-emerald-400/80 dark:border-emerald-300/80" />
            {CONFETTI_PIECES.map((piece) => (
              <span
                key={piece.id}
                className={`daily-goal-confetti-piece absolute left-1/2 top-1/2 ${piece.sizeClass} ${piece.colorClass}`}
                style={
                  {
                    '--confetti-x': piece.x,
                    '--confetti-y': piece.y,
                    '--confetti-rot': piece.rot,
                    animationDelay: `${piece.delayMs}ms`,
                  } as React.CSSProperties
                }
              />
            ))}
          </span>
        )}
      </button>

      {/* Lightweight Daily Goal Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Daily Study Goal Status"
          className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 text-slate-900 dark:text-slate-100 z-50 space-y-3.5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Target
                className={`w-4 h-4 ${
                  isTodayCompleted
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-indigo-600 dark:text-indigo-400'
                }`}
              />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Daily Goal
              </h3>
            </div>
            <span
              className={`text-[11px] font-mono font-semibold ${
                isTodayCompleted
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {isTodayCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>

          {/* Ring Summary */}
          <div className="flex items-center gap-3.5">
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r={lgRadius}
                  fill="none"
                  strokeWidth="4"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={lgRadius}
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={lgCircumference}
                  strokeDashoffset={lgOffset}
                  className={`transition-all duration-500 ease-out ${
                    isTodayCompleted
                      ? 'stroke-emerald-500 dark:stroke-emerald-400'
                      : 'stroke-indigo-500 dark:stroke-indigo-400'
                  }`}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                {isTodayCompleted ? '100%' : '0%'}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {isTodayCompleted
                  ? language === 'hinglish'
                    ? 'Aaj ka goal poora hua'
                    : "Today's goal achieved"
                  : language === 'hinglish'
                  ? 'Aaj ka study goal baaki hai'
                  : "Today's goal in progress"}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {language === 'hinglish'
                  ? `${currentStreak}d streak · ${completedDaysCount} study days complete`
                  : `${currentStreak}d streak · ${completedDaysCount} total days completed`}
              </p>
            </div>
          </div>

          {/* Primary Toggle Action */}
          <button
            type="button"
            onClick={onToggleTodayGoal}
            className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              isTodayCompleted
                ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              {isTodayCompleted
                ? language === 'hinglish'
                  ? 'Mark Today Undone'
                  : 'Mark Today Undone'
                : language === 'hinglish'
                ? 'Aaj Ka Goal Complete Mark Karein'
                : 'Complete Today’s Goal'}
            </span>
          </button>

          {/* Footer Utilities */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenDailyPlanner();
              }}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer"
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              <span>Daily Planner</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onHideRing();
              }}
              className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              title="You can re-enable this ring anytime in Settings"
            >
              <EyeOff className="w-3 h-3" />
              <span>Hide from header</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
