import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  buildRoutineBlockPresets,
  LegacyRoutineBlockId,
  normalizeBlockId,
  RoutineBlockId,
  RoutineBlockPreset
} from './studySessionLoop';
import { getLocalDateKey, loadDailyStudyLogs, logStudyMinutesForDate } from './workflowFeatures';

const STORAGE_KEY_BLOCK = 'tensorplay_countdown_routine_block_v2';

const clampMinutes = (val: number): number => {
  if (!Number.isFinite(val)) return 25;
  return Math.min(240, Math.max(1, Math.round(val)));
};

export interface SessionTimerController {
  blocks: RoutineBlockPreset[];
  activeBlockId: RoutineBlockId;
  activeBlock: RoutineBlockPreset;
  durationMinutes: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  progressPercent: number;
  isRunning: boolean;
  isCompleted: boolean;
  todayLoggedMins: number;
  dailyTargetMins: number;
  selectBlock: (blockId: LegacyRoutineBlockId, autoStart?: boolean) => void;
  setCustomMinutes: (minutes: number, autoStart?: boolean) => void;
  toggleRun: () => void;
  reset: () => void;
  logPartialElapsed: () => void;
  dismissCompleted: () => void;
}

interface UseSessionTimerOptions {
  dailyTargetMins: number;
  dayNumber: number;
  taskTitle: string;
  onSessionLogged?: (loggedMins: number, totalTodayMins: number) => void;
  enabled?: boolean;
}

export function useSessionTimer({
  dailyTargetMins,
  dayNumber,
  taskTitle,
  onSessionLogged,
  enabled = true
}: UseSessionTimerOptions): SessionTimerController {
  const safeTarget = Math.max(60, Math.round(dailyTargetMins || 150));
  const blocks = useMemo(() => buildRoutineBlockPresets(safeTarget), [safeTarget]);

  const [activeBlockId, setActiveBlockId] = useState<RoutineBlockId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BLOCK) as LegacyRoutineBlockId | null;
      if (saved) {
        const normalized = normalizeBlockId(saved);
        if (['prime', 'concept', 'rest', 'coding', 'recall'].includes(normalized)) {
          return normalized;
        }
      }
    } catch {}
    return 'prime';
  });

  const activeBlock = useMemo(
    () => blocks.find((b) => b.id === activeBlockId) || blocks[0],
    [blocks, activeBlockId]
  );

  const [durationMinutes, setDurationMinutes] = useState<number>(() => activeBlock.minutes);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => activeBlock.minutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [todayLoggedMins, setTodayLoggedMins] = useState<number>(() => {
    const logs = loadDailyStudyLogs();
    return logs[getLocalDateKey()]?.totalMins || 0;
  });

  const endTimeRef = useRef<number | null>(null);
  const activeBlockRef = useRef(activeBlock);
  activeBlockRef.current = activeBlock;
  const durationRef = useRef(durationMinutes);
  durationRef.current = durationMinutes;
  const prevTargetRef = useRef(safeTarget);

  // When pace / dailyTargetMins changes and timer is idle, resync the block duration immediately
  useEffect(() => {
    if (!enabled) return;
    if (prevTargetRef.current !== safeTarget) {
      prevTargetRef.current = safeTarget;
      if (!isRunning) {
        const matching = blocks.find((b) => b.id === activeBlockId) || blocks[0];
        setDurationMinutes(matching.minutes);
        setRemainingSeconds(matching.minutes * 60);
        setIsCompleted(false);
      }
    }
  }, [enabled, safeTarget, blocks, activeBlockId, isRunning]);

  useEffect(() => {
    if (!enabled) return;
    try {
      localStorage.setItem(STORAGE_KEY_BLOCK, activeBlockId);
    } catch {}
  }, [enabled, activeBlockId]);

  useEffect(() => {
    if (!enabled) return;
    const syncTodayLog = () => {
      const logs = loadDailyStudyLogs();
      setTodayLoggedMins(logs[getLocalDateKey()]?.totalMins || 0);
    };
    window.addEventListener('tensorplay-study-log-updated', syncTodayLog);
    return () => window.removeEventListener('tensorplay-study-log-updated', syncTodayLog);
  }, [enabled]);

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

    const block = activeBlockRef.current;
    const finishedMins = durationRef.current;
    if (block.countsTowardStudy) {
      recordStudyBlock(finishedMins, block.label);
    }

    try {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        new window.Notification(`${block.label} Complete · Day ${dayNumber}`, {
          body: `${finishedMins}m block finished for ${taskTitle}.`
        });
      }
    } catch {}
  }, [dayNumber, recordStudyBlock, taskTitle]);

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
    (mins: number, startNow: boolean, blockId?: RoutineBlockId) => {
      const clamped = clampMinutes(mins);
      if (blockId) {
        setActiveBlockId(blockId);
      }
      setDurationMinutes(clamped);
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
    },
    []
  );

  const selectBlock = useCallback(
    (rawId: LegacyRoutineBlockId, autoStart = false) => {
      const normalized = normalizeBlockId(rawId);
      const preset = blocks.find((b) => b.id === normalized) || blocks[0];
      applyDuration(preset.minutes, autoStart, preset.id);
    },
    [blocks, applyDuration]
  );

  const setCustomMinutes = useCallback(
    (minutes: number, autoStart = false) => {
      applyDuration(minutes, autoStart);
    },
    [applyDuration]
  );

  const toggleRun = useCallback(() => {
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
  }, [isRunning, remainingSeconds, durationMinutes]);

  const reset = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    setIsCompleted(false);
    setRemainingSeconds(durationMinutes * 60);
  }, [durationMinutes]);

  const logPartialElapsed = useCallback(() => {
    const elapsed = Math.max(0, durationMinutes * 60 - remainingSeconds);
    const elapsedMins = Math.max(1, Math.round(elapsed / 60));
    const block = activeBlockRef.current;
    if (block.countsTowardStudy) {
      recordStudyBlock(elapsedMins, block.label);
    }
    reset();
  }, [durationMinutes, remainingSeconds, recordStudyBlock, reset]);

  const dismissCompleted = useCallback(() => {
    setIsCompleted(false);
  }, []);

  const totalSeconds = durationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const progressPercent =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round((elapsedSeconds / totalSeconds) * 100)))
      : 0;

  return {
    blocks,
    activeBlockId,
    activeBlock,
    durationMinutes,
    remainingSeconds,
    elapsedSeconds,
    progressPercent,
    isRunning,
    isCompleted,
    todayLoggedMins,
    dailyTargetMins: safeTarget,
    selectBlock,
    setCustomMinutes,
    toggleRun,
    reset,
    logPartialElapsed,
    dismissCompleted
  };
}
