import React, { useEffect, useRef, useState } from 'react';
import {
  Settings,
  Sun,
  Moon,
  Sunset,
  Monitor,
  MapPin,
  RotateCcw,
  Languages,
  Check,
  Loader2,
  Target,
  KeyRound,
} from 'lucide-react';
import { Language, SunLocationInfo, ThemeMode } from '../types';
import { ComputedSunTimes } from '../utils/sunTimes';

interface SettingsMenuProps {
  themeMode: ThemeMode;
  onSelectThemeMode: (mode: ThemeMode) => void;
  darkMode: boolean;
  sunTimes: ComputedSunTimes;
  sunLocation: SunLocationInfo;
  onDetectGpsLocation: () => Promise<void>;
  onResetLocationToTimezone: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  showDailyGoalRing: boolean;
  onToggleDailyGoalRing: () => void;
  onOpenTotpAuthenticator?: () => void;
}

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  desc: string;
  hinglishDesc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'sunset-auto',
    label: 'Sunset Auto',
    desc: 'Switch to dark mode automatically at local sunset',
    hinglishDesc: 'Local sunset par automatic dark mode on ho jayega',
    icon: Sunset,
  },
  {
    id: 'system-sync',
    label: 'System Sync',
    desc: 'Follow your operating system Light / Dark setting',
    hinglishDesc: 'Device / OS ke theme setting ke saath sync rahega',
    icon: Monitor,
  },
  {
    id: 'light',
    label: 'Light',
    desc: 'Always use light appearance',
    hinglishDesc: 'Hamesha light theme active rakhein',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark',
    desc: 'Always use dark appearance',
    hinglishDesc: 'Hamesha dark theme active rakhein',
    icon: Moon,
  },
];

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  themeMode,
  onSelectThemeMode,
  darkMode,
  sunTimes,
  sunLocation,
  onDetectGpsLocation,
  onResetLocationToTimezone,
  language,
  setLanguage,
  showDailyGoalRing,
  onToggleDailyGoalRing,
  onOpenTotpAuthenticator,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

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

  const handleGpsClick = async () => {
    setGpsError(null);
    setIsDetectingGps(true);
    try {
      await onDetectGpsLocation();
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'Unable to detect GPS location.');
    } finally {
      setIsDetectingGps(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Open appearance and theme settings"
        title="Settings — Sunset Auto, System Sync & Preferences"
        className={`p-1.5 sm:p-2 rounded-md transition-colors cursor-pointer ${
          isOpen
            ? 'bg-indigo-600 text-white'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <Settings className="w-4 h-4" />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Settings Menu"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl z-50 p-4 space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Settings
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {language === 'hinglish'
                  ? 'Theme automation, sunset timing aur language'
                  : 'Theme automation, local sunset timing & preferences'}
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {darkMode ? 'Dark' : 'Light'}
            </span>
          </div>

          {/* Theme Mode Selector */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Appearance Mode
            </div>
            <div className="space-y-1.5">
              {THEME_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected = themeMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onSelectThemeMode(option.id)}
                    className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-700 text-indigo-900 dark:text-indigo-100 ring-1 ring-indigo-500/20'
                        : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {option.label}
                        </span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {language === 'hinglish' ? option.hinglishDesc : option.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Local Sunset & Sunrise Timing Panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Sunset className="w-3.5 h-3.5 text-amber-500" />
                <span>Local Solar Schedule</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {sunTimes.status === 'daylight'
                  ? 'Daylight'
                  : sunTimes.status === 'after-sunset'
                  ? 'After Sunset'
                  : sunTimes.status === 'polar-night'
                  ? 'Polar Night'
                  : 'Midnight Sun'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">Sunrise</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {sunTimes.sunriseFormatted}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">Sunset</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {sunTimes.sunsetFormatted}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
              <span className="truncate" title={sunLocation.label}>
                {sunLocation.source === 'gps' ? 'GPS' : 'Timezone'} · {sunLocation.label}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {sunLocation.source === 'gps' && (
                  <button
                    type="button"
                    onClick={onResetLocationToTimezone}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                    title="Reset to timezone estimate"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Auto</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleGpsClick}
                  disabled={isDetectingGps}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-[11px] font-semibold text-white cursor-pointer"
                >
                  {isDetectingGps ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <MapPin className="w-3 h-3" />
                  )}
                  <span>{sunLocation.source === 'gps' ? 'Refresh GPS' : 'Use GPS'}</span>
                </button>
              </div>
            </div>

            {gpsError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 leading-snug">
                {gpsError}
              </p>
            )}
          </div>

          {/* Daily Goal Ring Toggle Row */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 gap-3">
            <div className="flex items-start gap-2 min-w-0">
              <Target className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Daily Goal Ring
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {language === 'hinglish'
                    ? 'Header mein daily goal ring dikhayein'
                    : 'Show completion ring in header'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showDailyGoalRing}
              aria-label="Toggle Daily Goal progress ring in header"
              onClick={onToggleDailyGoalRing}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                showDailyGoalRing
                  ? 'bg-emerald-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  showDailyGoalRing ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Language Preference Row */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Languages className="w-3.5 h-3.5 text-indigo-500" />
              <span>Explanation Language</span>
            </div>
            <button
              type="button"
              onClick={() => setLanguage(language === 'hinglish' ? 'english' : 'hinglish')}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {language === 'hinglish' ? 'Hinglish' : 'English'}
            </button>
          </div>

          {onOpenTotpAuthenticator && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 gap-3">
              <div className="flex items-start gap-2 min-w-0">
                <KeyRound className="w-3.5 h-3.5 text-indigo-500 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Local TOTP Authenticator
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Enter 2FA setup keys locally in browser
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenTotpAuthenticator();
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                Open Tool
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
