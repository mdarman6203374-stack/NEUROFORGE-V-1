import React, { Suspense, lazy, useState, useEffect, useRef, useMemo } from 'react';
import { Header } from './components/Header';
import { HomeDashboardView } from './components/HomeDashboardView';
import { LoadingPage } from './components/LoadingPage';
import { ScheduleQuickTabs } from './components/ScheduleQuickTabs';
import { DailyQuoteBanner } from './components/DailyQuoteBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import type { RestoredBackupPayload } from './components/ExportModal';
import { FocusMusicProvider } from './utils/focusMusicContext';
import { useAuth } from './firebase/authContext';

const RoadmapView = lazy(() =>
  import('./components/RoadmapView').then((m) => ({ default: m.RoadmapView }))
);
const DailySchedulerView = lazy(() =>
  import('./components/DailySchedulerView').then((m) => ({ default: m.DailySchedulerView }))
);
const TwentyMonthMasterPlanView = lazy(() =>
  import('./components/TwentyMonthMasterPlanView').then((m) => ({
    default: m.TwentyMonthMasterPlanView
  }))
);
const HindiChannelsView = lazy(() =>
  import('./components/HindiChannelsView').then((m) => ({ default: m.HindiChannelsView }))
);
const FutureProjectsLab = lazy(() =>
  import('./components/FutureProjectsLab').then((m) => ({ default: m.FutureProjectsLab }))
);
const CareersView = lazy(() =>
  import('./components/CareersView').then((m) => ({ default: m.CareersView }))
);
const CareerRoadmapsDirectoryView = lazy(() =>
  import('./components/CareerRoadmapsDirectoryView').then((m) => ({
    default: m.CareerRoadmapsDirectoryView
  }))
);
const FutureOutlookView = lazy(() =>
  import('./components/FutureOutlookView').then((m) => ({ default: m.FutureOutlookView }))
);
const GeminiChatbotView = lazy(() =>
  import('./components/GeminiChatbotView').then((m) => ({ default: m.GeminiChatbotView }))
);
const AchievementsView = lazy(() =>
  import('./components/AchievementsView').then((m) => ({ default: m.AchievementsView }))
);
const DatasetCleanerLab = lazy(() =>
  import('./components/DatasetCleanerLab').then((m) => ({ default: m.DatasetCleanerLab }))
);
const DatabaseCsvCenterView = lazy(() =>
  import('./components/DatabaseCsvCenterView').then((m) => ({ default: m.DatabaseCsvCenterView }))
);
const ProjectDetailModal = lazy(() =>
  import('./components/ProjectDetailModal').then((m) => ({ default: m.ProjectDetailModal }))
);
const ExportModal = lazy(() =>
  import('./components/ExportModal').then((m) => ({ default: m.ExportModal }))
);
const StreakCelebrationModal = lazy(() =>
  import('./components/StreakCelebrationModal').then((m) => ({
    default: m.StreakCelebrationModal
  }))
);
const FloatingAiTutor = lazy(() =>
  import('./components/FloatingAiTutor').then((m) => ({ default: m.FloatingAiTutor }))
);
const FocusModeMusicBar = lazy(() =>
  import('./components/FocusModeMusicBar').then((m) => ({ default: m.FocusModeMusicBar }))
);
import {
  Language,
  SchedulePace,
  ProjectDetails,
  StreakMilestone,
  StreakState,
  StudyReminderConfig,
  LearnerTutorContext,
  ThemeMode,
  SunLocationInfo
} from './types';
import {
  STREAK_MILESTONES,
  getMatchedMilestone,
  playMilestoneFanfare,
  fireMilestoneConfetti
} from './data/streakData';
import { ROADMAP_PHASES } from './data/roadmapData';
import { generateCareerRoadmapPhases } from './data/techCareersCatalog';
import { generateDailySchedule } from './data/dailyScheduleData';
import { sendGentleStudyNotification } from './utils/studyNotifications';
import {
  appendCompletionTimestamp,
  computeAdaptiveReminder,
  mergeCompletionTimestamps,
  removeTodayCompletionTimestamps,
  sanitizeCompletionTimestamps
} from './utils/adaptiveReminder';
import {
  computeSunTimes,
  loadSavedSunLocation,
  requestBrowserSunLocation,
  clearSavedSunLocation,
  ComputedSunTimes
} from './utils/sunTimes';
import aiBackdropImg from './assets/images/ai_engineering_backdrop_1795183987857.jpg';
import { BellRing, X } from 'lucide-react';

const DEFAULT_REMINDER_CONFIG: StudyReminderConfig = {
  enabled: false,
  time: '20:00',
  daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
  gentleTone: true,
  adaptiveMode: true
};

export default function App() {
  const { user, loading: isAuthLoading, dbMode, signInWithGoogle, saveProgress, subscribeProgress } = useAuth();
  const [showLoadingScreen, setShowLoadingScreen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [language, setLanguage] = useState<Language>('hinglish');
  const [pace, setPace] = useState<SchedulePace>(() => {
    try {
      const saved = localStorage.getItem('ai_mastery_pace');
      return (saved as SchedulePace) || '20-months';
    } catch {
      return '20-months';
    }
  });
  const [selectedPlannerDay, setSelectedPlannerDay] = useState<number>(1);

  // Persistence for user progress
  const [completedConcepts, setCompletedConcepts] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ai_mastery_completed_concepts');
      return saved ? JSON.parse(saved) : ['p0-1', 'p0-2'];
    } catch {
      return ['p0-1', 'p0-2'];
    }
  });

  const [completedDays, setCompletedDays] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('ai_mastery_completed_days');
      return saved ? JSON.parse(saved) : [1, 2, 3];
    } catch {
      return [1, 2, 3];
    }
  });

  const [selectedCareerId, setSelectedCareerId] = useState<string>(() => {
    try {
      return localStorage.getItem('tensorplay_selected_career_v1') || 'master-ai';
    } catch {
      return 'master-ai';
    }
  });

  const [careerCompletedDays, setCareerCompletedDays] = useState<Record<string, number[]>>(() => {
    try {
      const saved = localStorage.getItem('tensorplay_career_days_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Streak state management
  const [streakState, setStreakState] = useState<StreakState>(() => {
    try {
      const saved = localStorage.getItem('ai_mastery_streak_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          completionTimestamps: sanitizeCompletionTimestamps(parsed.completionTimestamps || [])
        };
      }
    } catch {}
    const todayStr = new Date().toISOString().split('T')[0];
    return {
      currentStreak: 3,
      longestStreak: 5,
      lastCompletedDate: todayStr,
      historyDates: [todayStr],
      celebratedMilestones: [3],
      completionTimestamps: []
    };
  });

  const [activeMilestoneCelebration, setActiveMilestoneCelebration] =
    useState<StreakMilestone | null>(null);

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const savedMode = localStorage.getItem('ai_mastery_theme_mode') as ThemeMode | null;
      if (
        savedMode === 'sunset-auto' ||
        savedMode === 'system-sync' ||
        savedMode === 'light' ||
        savedMode === 'dark'
      ) {
        return savedMode;
      }
    } catch {}
    return 'sunset-auto';
  });

  const [sunLocation, setSunLocation] = useState<SunLocationInfo>(() => loadSavedSunLocation());
  const [sunTimes, setSunTimes] = useState<ComputedSunTimes>(() => {
    const loc = loadSavedSunLocation();
    return computeSunTimes(new Date(), loc.latitude, loc.longitude);
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const savedMode = localStorage.getItem('ai_mastery_theme_mode') as ThemeMode | null;
      if (savedMode === 'light') return false;
      if (savedMode === 'dark') return true;
      if (savedMode === 'system-sync' && typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      const loc = loadSavedSunLocation();
      return computeSunTimes(new Date(), loc.latitude, loc.longitude).isDarkNow;
    } catch {}
    return true;
  });

  const [reminderConfig, setReminderConfig] = useState<StudyReminderConfig>(() => {
    try {
      const saved = localStorage.getItem('ai_mastery_study_reminder');
      if (saved) return { ...DEFAULT_REMINDER_CONFIG, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_REMINDER_CONFIG;
  });

  const [inAppReminderToast, setInAppReminderToast] = useState<{ title: string; body: string } | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectDetails | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Persist themeMode preference
  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_theme_mode', themeMode);
    } catch {}
  }, [themeMode]);

  // Silently refresh precise GPS location if user has already granted geolocation permission
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        if (status.state === 'granted') {
          requestBrowserSunLocation()
            .then((loc) => setSunLocation(loc))
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  // Recompute local sunrise & sunset periodically and when tab becomes visible
  useEffect(() => {
    const refreshSolarSchedule = () => {
      const next = computeSunTimes(new Date(), sunLocation.latitude, sunLocation.longitude);
      setSunTimes((prev) =>
        prev.isDarkNow === next.isDarkNow &&
        prev.sunriseFormatted === next.sunriseFormatted &&
        prev.sunsetFormatted === next.sunsetFormatted &&
        prev.status === next.status
          ? prev
          : next
      );
    };

    refreshSolarSchedule();
    const timer = window.setInterval(refreshSolarSchedule, 30000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshSolarSchedule();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [sunLocation]);

  // Resolve active darkMode from themeMode (Sunset Auto, System Sync, Light, Dark)
  useEffect(() => {
    if (themeMode === 'light') {
      setDarkMode(false);
      return;
    }
    if (themeMode === 'dark') {
      setDarkMode(true);
      return;
    }
    if (themeMode === 'sunset-auto') {
      setDarkMode(sunTimes.isDarkNow);
      return;
    }
    if (themeMode === 'system-sync' && typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      setDarkMode(mq.matches);
      const handleMediaChange = (event: MediaQueryListEvent) => {
        setDarkMode(event.matches);
      };
      mq.addEventListener('change', handleMediaChange);
      return () => mq.removeEventListener('change', handleMediaChange);
    }
  }, [themeMode, sunTimes]);

  const handleToggleManualTheme = () => {
    setThemeMode(darkMode ? 'light' : 'dark');
  };

  const handleDetectGpsLocation = async () => {
    const loc = await requestBrowserSunLocation();
    setSunLocation(loc);
    setSunTimes(computeSunTimes(new Date(), loc.latitude, loc.longitude));
  };

  const handleResetLocationToTimezone = () => {
    const loc = clearSavedSunLocation();
    setSunLocation(loc);
    setSunTimes(computeSunTimes(new Date(), loc.latitude, loc.longitude));
  };

  // Sync dark mode class with root html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('ai_mastery_dark_mode', JSON.stringify(darkMode));
    } catch {}
  }, [darkMode]);

  // Persist pace, concepts, days, streak, and study reminder
  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_pace', pace);
    } catch {}
  }, [pace]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_study_reminder', JSON.stringify(reminderConfig));
    } catch {}
  }, [reminderConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'ai_mastery_completed_concepts',
        JSON.stringify(completedConcepts)
      );
    } catch {}
  }, [completedConcepts]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_completed_days', JSON.stringify(completedDays));
    } catch {}
  }, [completedDays]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_streak_state', JSON.stringify(streakState));
    } catch {}
  }, [streakState]);

  useEffect(() => {
    try {
      localStorage.setItem('tensorplay_selected_career_v1', selectedCareerId);
    } catch {}
  }, [selectedCareerId]);

  useEffect(() => {
    try {
      localStorage.setItem('tensorplay_career_days_v1', JSON.stringify(careerCompletedDays));
    } catch {}
  }, [careerCompletedDays]);

  // Background ticker checking every 20s if Daily Study Reminder should fire via Notification API
  useEffect(() => {
    if (!reminderConfig.enabled) return;

    const checkScheduleReminder = () => {
      const now = new Date();
      const currentDayOfWeek = now.getDay();
      if (!reminderConfig.daysOfWeek.includes(currentDayOfWeek)) return;

      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayKey = now.toISOString().split('T')[0];

      if (currentHHMM === reminderConfig.time && reminderConfig.lastNotifiedDate !== todayKey) {
        const schedule = generateDailySchedule(pace);
        const nextTask = schedule.find((t) => !completedDays.includes(t.dayNumber)) || schedule[0];

        const dispatchResult = sendGentleStudyNotification({
          dayNumber: nextTask.dayNumber,
          taskTitle: nextTask.title,
          hinglishTitle: nextTask.hinglishTitle,
          durationMins: nextTask.durationMins,
          language
        });

        setInAppReminderToast({ title: dispatchResult.title, body: dispatchResult.body });
        setReminderConfig((prev) => ({
          ...prev,
          lastNotifiedDate: todayKey
        }));
      }
    };

    checkScheduleReminder();
    const timer = window.setInterval(checkScheduleReminder, 20000);
    return () => window.clearInterval(timer);
  }, [reminderConfig, pace, completedDays, language]);

  const lastCloudFingerprintRef = useRef<string>('');
  const hasReceivedCloudSnapshotRef = useRef<boolean>(false);
  const syncTimerRef = useRef<number | null>(null);
  const latestLocalStateRef = useRef({
    completedConcepts,
    completedDays,
    pace,
    reminderConfig,
    streakState
  });
  latestLocalStateRef.current = {
    completedConcepts,
    completedDays,
    pace,
    reminderConfig,
    streakState
  };

  const computeProgressFingerprint = (payload: {
    completedConcepts: string[];
    completedDays: number[];
    pace: SchedulePace;
    currentStreak: number;
    longestStreak: number;
    lastCompletedDate: string;
    streakCompletionTimestamps: string[];
    reminderConfig: StudyReminderConfig;
  }) =>
    JSON.stringify({
      c: [...payload.completedConcepts].sort(),
      d: [...payload.completedDays].sort((a, b) => a - b),
      p: payload.pace,
      cs: payload.currentStreak,
      ls: payload.longestStreak,
      lc: payload.lastCompletedDate,
      st: sanitizeCompletionTimestamps(payload.streakCompletionTimestamps),
      r: {
        e: Boolean(payload.reminderConfig.enabled),
        t: payload.reminderConfig.time,
        days: [...(payload.reminderConfig.daysOfWeek || [])].sort((a, b) => a - b),
        ln: payload.reminderConfig.lastNotifiedDate || '',
        g: Boolean(payload.reminderConfig.gentleTone),
        am: Boolean(payload.reminderConfig.adaptiveMode)
      }
    });

  // Subscribe in real time to user progress from Firestore when authenticated (onSnapshot delivers initial doc)
  useEffect(() => {
    hasReceivedCloudSnapshotRef.current = false;
    lastCloudFingerprintRef.current = '';

    if (!user || dbMode !== 'firestore-cloud') {
      return;
    }

    const applyRemote = (remoteData: any) => {
      hasReceivedCloudSnapshotRef.current = true;
      if (!remoteData) return;

      const current = latestLocalStateRef.current;

      const hasRemoteConcepts =
        Array.isArray(remoteData.completedConcepts) && remoteData.completedConcepts.length > 0;
      const nextConcepts: string[] = hasRemoteConcepts
        ? remoteData.completedConcepts
        : current.completedConcepts;

      const hasRemoteDays =
        Array.isArray(remoteData.completedDays) && remoteData.completedDays.length > 0;
      const nextDays: number[] = hasRemoteDays
        ? remoteData.completedDays
        : current.completedDays;

      const nextPace: SchedulePace = (remoteData.preferredPace as SchedulePace) || current.pace;
      const nextReminder: StudyReminderConfig = remoteData.studyReminder
        ? { ...current.reminderConfig, ...remoteData.studyReminder }
        : current.reminderConfig;
      const nextCurrentStreak =
        remoteData.currentStreak !== undefined
          ? remoteData.currentStreak
          : current.streakState.currentStreak;
      const nextLongestStreak =
        remoteData.longestStreak !== undefined
          ? remoteData.longestStreak
          : current.streakState.longestStreak;
      const nextLastCompletedDate =
        remoteData.lastCompletedDate !== undefined
          ? remoteData.lastCompletedDate
          : current.streakState.lastCompletedDate;
      const nextTimestamps = Array.isArray(remoteData.streakCompletionTimestamps)
        ? mergeCompletionTimestamps(
            current.streakState.completionTimestamps,
            remoteData.streakCompletionTimestamps
          )
        : sanitizeCompletionTimestamps(current.streakState.completionTimestamps || []);

      const incomingFp = computeProgressFingerprint({
        completedConcepts: nextConcepts,
        completedDays: nextDays,
        pace: nextPace,
        currentStreak: nextCurrentStreak,
        longestStreak: nextLongestStreak,
        lastCompletedDate: nextLastCompletedDate,
        streakCompletionTimestamps: nextTimestamps,
        reminderConfig: nextReminder
      });

      // Record effective state fingerprint BEFORE updating state so write effect does not echo back
      if (incomingFp === lastCloudFingerprintRef.current) {
        return;
      }
      lastCloudFingerprintRef.current = incomingFp;

      if (hasRemoteConcepts) {
        setCompletedConcepts((prev) =>
          JSON.stringify([...prev].sort()) === JSON.stringify([...nextConcepts].sort()) ? prev : nextConcepts
        );
      }
      if (hasRemoteDays) {
        setCompletedDays((prev) =>
          JSON.stringify([...prev].sort((a, b) => a - b)) ===
          JSON.stringify([...nextDays].sort((a, b) => a - b))
            ? prev
            : nextDays
        );
      }
      if (remoteData.preferredPace && remoteData.preferredPace !== current.pace) {
        setPace(nextPace);
      }
      if (remoteData.studyReminder) {
        setReminderConfig((prev) => {
          const merged = { ...prev, ...remoteData.studyReminder };
          return JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged;
        });
      }
      if (
        remoteData.currentStreak !== undefined ||
        Array.isArray(remoteData.streakCompletionTimestamps)
      ) {
        setStreakState((prev) => {
          const mergedTimestamps = Array.isArray(remoteData.streakCompletionTimestamps)
            ? mergeCompletionTimestamps(prev.completionTimestamps, remoteData.streakCompletionTimestamps)
            : sanitizeCompletionTimestamps(prev.completionTimestamps || []);
          if (
            prev.currentStreak === nextCurrentStreak &&
            prev.longestStreak === nextLongestStreak &&
            prev.lastCompletedDate === nextLastCompletedDate &&
            JSON.stringify(prev.completionTimestamps || []) === JSON.stringify(mergedTimestamps)
          ) {
            return prev;
          }
          return {
            ...prev,
            currentStreak: nextCurrentStreak,
            longestStreak: nextLongestStreak,
            lastCompletedDate: nextLastCompletedDate,
            completionTimestamps: mergedTimestamps
          };
        });
      }
    };

    const unsub = subscribeProgress(applyRemote);
    return () => unsub();
  }, [user, dbMode, subscribeProgress]);

  // Debounced sync to Firestore whenever local progress actually diverges from last cloud snapshot
  useEffect(() => {
    if (!user || dbMode !== 'firestore-cloud' || !hasReceivedCloudSnapshotRef.current) return;

    const cleanTimestamps = sanitizeCompletionTimestamps(streakState.completionTimestamps || []);
    const currentFp = computeProgressFingerprint({
      completedConcepts,
      completedDays,
      pace,
      currentStreak: streakState.currentStreak,
      longestStreak: streakState.longestStreak,
      lastCompletedDate: streakState.lastCompletedDate,
      streakCompletionTimestamps: cleanTimestamps,
      reminderConfig
    });

    if (currentFp === lastCloudFingerprintRef.current) {
      return;
    }

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }

    syncTimerRef.current = window.setTimeout(() => {
      lastCloudFingerprintRef.current = currentFp;
      saveProgress({
        completedConcepts,
        completedDays,
        currentStreak: streakState.currentStreak,
        longestStreak: streakState.longestStreak,
        lastCompletedDate: streakState.lastCompletedDate,
        streakCompletionTimestamps: cleanTimestamps,
        preferredPace: pace,
        studyReminder: reminderConfig
      }).catch((err) => {
        console.warn('Background Firestore sync skipped:', err?.message || err);
      });
    }, 600);

    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [completedConcepts, completedDays, streakState, pace, reminderConfig, user, dbMode, saveProgress]);

  // Auto-adapt study reminder time whenever historical Firestore streak completion timestamps update
  useEffect(() => {
    if (!reminderConfig.adaptiveMode) return;
    const analysis = computeAdaptiveReminder(streakState.completionTimestamps, language);
    if (analysis.hasSuggestion && analysis.suggestedTime24h !== reminderConfig.time) {
      setReminderConfig((prev) => {
        if (!prev.adaptiveMode || prev.time === analysis.suggestedTime24h) return prev;
        return {
          ...prev,
          time: analysis.suggestedTime24h,
          lastAdaptiveAppliedAt: new Date().toISOString()
        };
      });
    }
  }, [streakState.completionTimestamps, reminderConfig.adaptiveMode, language]);

  const totalConceptsCount = useMemo(
    () => ROADMAP_PHASES.flatMap((p) => p.concepts).length,
    []
  );

  const quickTabConcepts = useMemo(
    () =>
      selectedCareerId === 'master-ai'
        ? ROADMAP_PHASES.flatMap((p) => p.concepts)
        : generateCareerRoadmapPhases(selectedCareerId).flatMap((p) => p.concepts),
    [selectedCareerId]
  );

  const quickTabDoneConcepts = useMemo(
    () => quickTabConcepts.filter((c) => completedConcepts.includes(c.id)).length,
    [quickTabConcepts, completedConcepts]
  );

  const learnerContext: LearnerTutorContext = {
    language,
    pace,
    completedConceptsCount: completedConcepts.length,
    totalConceptsCount,
    completedDaysCount: completedDays.length,
    currentStreak: streakState.currentStreak,
    activeTab
  };

  const toggleConcept = (id: string) => {
    if (completedConcepts.includes(id)) {
      setCompletedConcepts(completedConcepts.filter((c) => c !== id));
    } else {
      setCompletedConcepts([...completedConcepts, id]);
    }
  };

  const checkAndTriggerMilestone = (newStreak: number) => {
    const matched = getMatchedMilestone(newStreak);
    if (matched && !streakState.celebratedMilestones.includes(matched.days)) {
      setTimeout(() => {
        playMilestoneFanfare();
        setActiveMilestoneCelebration(matched);
      }, 250);
      setStreakState((prev) => ({
        ...prev,
        celebratedMilestones: [...prev.celebratedMilestones, matched.days]
      }));
    }
  };

  const applyDayStreakDelta = (isCompleting: boolean) => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (isCompleting) {
      const newStreak = streakState.currentStreak + 1;
      const newLongest = Math.max(streakState.longestStreak, newStreak);
      setStreakState((prev) => ({
        ...prev,
        currentStreak: newStreak,
        longestStreak: newLongest,
        lastCompletedDate: todayStr,
        historyDates: Array.from(new Set([...prev.historyDates, todayStr])),
        completionTimestamps: appendCompletionTimestamp(prev.completionTimestamps)
      }));
      checkAndTriggerMilestone(newStreak);
    } else {
      const newStreak = Math.max(0, streakState.currentStreak - 1);
      setStreakState((prev) => ({
        ...prev,
        currentStreak: newStreak
      }));
    }
  };

  const toggleDay = (day: number) => {
    const isCompleting = !completedDays.includes(day);
    setCompletedDays(
      isCompleting ? [...completedDays, day] : completedDays.filter((d) => d !== day)
    );
    applyDayStreakDelta(isCompleting);
  };

  const activeCompletedDays =
    selectedCareerId === 'master-ai'
      ? completedDays
      : careerCompletedDays[selectedCareerId] || [];

  const toggleActiveDay = (day: number) => {
    if (selectedCareerId === 'master-ai') {
      toggleDay(day);
      return;
    }

    const current = careerCompletedDays[selectedCareerId] || [];
    const isCompleting = !current.includes(day);
    setCareerCompletedDays((prev) => ({
      ...prev,
      [selectedCareerId]: isCompleting ? [...current, day] : current.filter((d) => d !== day)
    }));
    applyDayStreakDelta(isCompleting);
  };

  const handleOpenCareerView = (
    careerId: string,
    targetTab: 'roadmap' | 'daily-planner' | 'hindi-playlists',
    dayNumber?: number
  ) => {
    setSelectedCareerId(careerId);
    if (targetTab === 'daily-planner') {
      setSelectedPlannerDay(dayNumber ?? 1);
    }
    setActiveTab(targetTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isTodayCompleted = streakState.historyDates.includes(todayStr);

  const handleToggleTodayGoal = () => {
    if (isTodayCompleted) {
      // Unmark today
      const newStreak = Math.max(0, streakState.currentStreak - 1);
      setStreakState((prev) => ({
        ...prev,
        currentStreak: newStreak,
        historyDates: prev.historyDates.filter((d) => d !== todayStr),
        completionTimestamps: removeTodayCompletionTimestamps(prev.completionTimestamps, todayStr)
      }));
    } else {
      // Mark today complete!
      const newStreak = streakState.currentStreak + 1;
      const newLongest = Math.max(streakState.longestStreak, newStreak);

      // Also ensure next uncompleted day in daily planner is completed
      let nextDay = 1;
      while (completedDays.includes(nextDay)) {
        nextDay++;
      }
      setCompletedDays((prev) => [...prev, nextDay]);

      setStreakState((prev) => ({
        ...prev,
        currentStreak: newStreak,
        longestStreak: newLongest,
        lastCompletedDate: todayStr,
        historyDates: [...prev.historyDates, todayStr],
        completionTimestamps: appendCompletionTimestamp(prev.completionTimestamps)
      }));

      fireMilestoneConfetti();
      checkAndTriggerMilestone(newStreak);
    }
  };

  return (
    <FocusMusicProvider>
      <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col font-sans">
      {/* Subtle Inspirational AI Engineering Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      >
        <img
          src={aiBackdropImg}
          alt=""
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
          className="w-full h-full object-cover object-center opacity-[0.10] dark:opacity-[0.26] transition-opacity duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/75 via-slate-50/82 to-slate-50/92 dark:from-slate-950/55 dark:via-slate-950/72 dark:to-slate-950/88" />
      </div>

      {showLoadingScreen && (
        <LoadingPage
          isAuthLoading={isAuthLoading}
          language={language}
          completedConceptsCount={completedConcepts.length}
          currentStreak={streakState.currentStreak}
          onComplete={() => setShowLoadingScreen(false)}
        />
      )}

      {/* Top Navigation Header + Separate Roadmap Workflow Tabs */}
      <div className="relative z-40">
            <Header
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              language={language}
              setLanguage={setLanguage}
              darkMode={darkMode}
              themeMode={themeMode}
              onSelectThemeMode={setThemeMode}
              onToggleManualTheme={handleToggleManualTheme}
              sunTimes={sunTimes}
              sunLocation={sunLocation}
              onDetectGpsLocation={handleDetectGpsLocation}
              onResetLocationToTimezone={handleResetLocationToTimezone}
              onOpenExport={() => setIsExportModalOpen(true)}
              streakState={streakState}
              onToggleTodayGoal={handleToggleTodayGoal}
              isTodayCompleted={isTodayCompleted}
              completedDaysCount={activeCompletedDays.length}
              onTriggerMilestoneCelebration={(milestone) => setActiveMilestoneCelebration(milestone)}
              selectedCareerId={selectedCareerId}
              onSelectCareerId={setSelectedCareerId}
            />
            <ScheduleQuickTabs
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              language={language}
              pace={pace}
              completedDaysCount={activeCompletedDays.length}
              completedConceptsCount={quickTabDoneConcepts}
              totalConceptsCount={quickTabConcepts.length}
              selectedCareerId={selectedCareerId}
              onSelectCareerId={setSelectedCareerId}
            />
      </div>

      {/* Main Container */}
      <main
        className={`relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${
          activeTab === 'daily-planner' ? 'pb-24' : ''
        }`}
      >
        <DailyQuoteBanner language={language} />

        <Suspense
          fallback={
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading view…
            </div>
          }
        >
        {activeTab === 'dashboard' && (
          <HomeDashboardView
            language={language}
            pace={pace}
            selectedCareerId={selectedCareerId}
            completedConcepts={completedConcepts}
            completedDays={activeCompletedDays}
            streakState={streakState}
            isTodayCompleted={isTodayCompleted}
            onToggleTodayGoal={handleToggleTodayGoal}
            onToggleDay={toggleActiveDay}
            onOpenPlannerDay={(dayNumber) => {
              setSelectedPlannerDay(dayNumber);
              setActiveTab('daily-planner');
            }}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            completedConcepts={completedConcepts}
            completedDays={activeCompletedDays}
            toggleConcept={toggleConcept}
            onSelectProject={setSelectedProject}
            language={language}
            selectedCareerId={selectedCareerId}
            onSelectCareerId={setSelectedCareerId}
            onOpenCareerDailySchedule={(careerId) => handleOpenCareerView(careerId, 'daily-planner')}
          />
        )}

        {activeTab === 'twenty-month-plan' && (
          <TwentyMonthMasterPlanView
            language={language}
            pace={pace}
            completedDays={activeCompletedDays}
            onSelectPace={setPace}
            onNavigateToDay={(dayNumber, targetPace) => {
              if (targetPace) {
                setPace(targetPace);
              }
              setSelectedCareerId('master-ai');
              setSelectedPlannerDay(dayNumber);
              setActiveTab('daily-planner');
            }}
          />
        )}

        {activeTab === 'daily-planner' && (
          <DailySchedulerView
            pace={pace}
            setPace={setPace}
            completedDays={activeCompletedDays}
            toggleDay={toggleActiveDay}
            language={language}
            initialDay={selectedPlannerDay}
            reminderConfig={reminderConfig}
            setReminderConfig={setReminderConfig}
            streakCompletionTimestamps={streakState.completionTimestamps || []}
            isFirestoreSynced={Boolean(user && dbMode === 'firestore-cloud')}
            onConnectFirestoreSync={signInWithGoogle}
            onShowInAppReminder={(title, body) => setInAppReminderToast({ title, body })}
            completedConcepts={completedConcepts}
            selectedCareerId={selectedCareerId}
            onSelectCareerId={setSelectedCareerId}
            onOpenCareerRoadmap={(careerId) => handleOpenCareerView(careerId, 'roadmap')}
          />
        )}

        {activeTab === 'dataset-lab' && <DatasetCleanerLab language={language} />}

        {activeTab === 'gemini-copilot' && (
          <GeminiChatbotView language={language} learnerContext={learnerContext} />
        )}

        {activeTab === 'hindi-playlists' && (
          <HindiChannelsView
            language={language}
            selectedCareerId={selectedCareerId}
            onSelectCareerId={setSelectedCareerId}
            onOpenCareerView={(careerId, targetTab) => handleOpenCareerView(careerId, targetTab)}
          />
        )}

        {activeTab === 'future-projects' && (
          <FutureProjectsLab
            onSelectProject={setSelectedProject}
            language={language}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsView
            streakState={streakState}
            completedConcepts={completedConcepts}
            completedDaysCount={completedDays.length}
            language={language}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'careers' && (
          <CareersView
            language={language}
            completedConcepts={completedConcepts}
            completedDays={completedDays}
            pace={pace}
            onSelectPace={setPace}
            streakState={streakState}
            userEmail={user?.email || null}
            selectedCareerId={selectedCareerId}
            onSelectCareerId={setSelectedCareerId}
            onOpenCareerView={handleOpenCareerView}
          />
        )}

        {activeTab === 'career-roadmaps' && (
          <CareerRoadmapsDirectoryView
            language={language}
            pace={pace}
            onSelectPace={setPace}
            selectedCareerId={selectedCareerId}
            completedConcepts={completedConcepts}
            onOpenCareerView={handleOpenCareerView}
          />
        )}

        {activeTab === 'future-outlook' && (
          <FutureOutlookView language={language} />
        )}

        {activeTab === 'database-csv' && (
          <DatabaseCsvCenterView
            language={language}
            pace={pace}
            completedConcepts={completedConcepts}
            completedDays={completedDays}
            streakState={streakState}
            reminderConfig={reminderConfig}
          />
        )}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white">
                TensorPlay AI
              </span>
              <span aria-hidden="true">·</span>
              <span>AI Engineering Roadmap & Daily Planner</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                01 Dashboard
              </button>
              <button
                onClick={() => setActiveTab('twenty-month-plan')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                02 Master Plan
              </button>
              <button
                onClick={() => setActiveTab('roadmap')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                03 Roadmap
              </button>
              <button
                onClick={() => setActiveTab('daily-planner')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                04 Daily Planner
              </button>
              <button
                onClick={() => setActiveTab('hindi-playlists')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                05 YouTube Playlists
              </button>
              <button
                onClick={() => setActiveTab('achievements')}
                className="hover:text-amber-600 dark:hover:text-amber-400 font-semibold transition-colors cursor-pointer"
              >
                Achievements
              </button>
              <button
                onClick={() => setActiveTab('gemini-copilot')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition-colors cursor-pointer"
              >
                24/7 AI Tutor
              </button>
              <button
                onClick={() => setActiveTab('future-projects')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Future Projects
              </button>
              <button
                onClick={() => setActiveTab('careers')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                40 Tech Careers
              </button>
              <button
                onClick={() => setActiveTab('career-roadmaps')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition-colors cursor-pointer"
              >
                Career Roadmaps & YT Index
              </button>
              <button
                onClick={() => setActiveTab('dataset-lab')}
                className="hover:text-amber-600 dark:hover:text-amber-400 font-semibold transition-colors cursor-pointer"
              >
                Dataset & Leakage
              </button>
              <button
                onClick={() => setActiveTab('database-csv')}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold transition-colors cursor-pointer"
              >
                Database CSVs
              </button>
            </div>
          </div>
      </footer>

      {/* Modals (loaded lazily only when opened) */}
      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            language={language}
          />
        </Suspense>
      )}

      {isExportModalOpen && (
        <Suspense fallback={null}>
          <ExportModal
            isOpen={isExportModalOpen}
            onClose={() => setIsExportModalOpen(false)}
            pace={pace}
            completedConcepts={completedConcepts}
            completedDays={completedDays}
            language={language}
            streakState={streakState}
            reminderConfig={reminderConfig}
            userEmail={user?.email || null}
            onRestoreBackup={(restored: RestoredBackupPayload) => {
              setPace(restored.pace);
              setLanguage(restored.language);
              setCompletedConcepts(restored.completedConcepts);
              setCompletedDays(restored.completedDays);
              if (restored.streakState) {
                setStreakState(restored.streakState);
              }
              if (restored.reminderConfig) {
                setReminderConfig((prev) => ({ ...prev, ...restored.reminderConfig }));
              }
            }}
            onOpenCsvCenter={() => {
              setActiveTab('database-csv');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </Suspense>
      )}

      {/* Persistent Always-On 24/7 AI Tutor Drawer (hidden inside full tutor tab) */}
      {activeTab !== 'gemini-copilot' && (
        <Suspense fallback={null}>
          <FloatingAiTutor
            learnerContext={learnerContext}
            onOpenFullTutor={() => setActiveTab('gemini-copilot')}
          />
        </Suspense>
      )}

      {/* Streak Milestone Celebration Modal */}
      {activeMilestoneCelebration && (
        <Suspense fallback={null}>
          <StreakCelebrationModal
            milestone={activeMilestoneCelebration}
            onClose={() => setActiveMilestoneCelebration(null)}
            language={language}
          />
        </Suspense>
      )}

      {/* Gentle In-App Study Reminder Toast */}
      {inAppReminderToast && (
        <div className="fixed right-5 bottom-5 z-50 max-w-sm w-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-2xl shadow-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
              {inAppReminderToast.title}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {inAppReminderToast.body}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('daily-planner');
                setInAppReminderToast(null);
              }}
              className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Open Daily Study Planner →
            </button>
          </div>
          <button
            type="button"
            onClick={() => setInAppReminderToast(null)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Dismiss reminder"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Offline Status Indicator (PWA) */}
      <OfflineIndicator />

      {/* Single Consolidated Focus Audio & Rain Bar on Daily Planner */}
      {activeTab === 'daily-planner' && (
        <Suspense fallback={null}>
          <FocusModeMusicBar language={language} />
        </Suspense>
      )}
      </div>
    </FocusMusicProvider>
  );
}
