import React, { useMemo, useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  Volume2,
  VolumeX,
  CloudRain,
  ListMusic,
  ChevronDown,
  ChevronUp,
  Radio,
  Check,
} from 'lucide-react';
import { Language } from '../types';
import { FocusStreamCategory } from '../data/focusMusicStreams';
import { useFocusMusic } from '../utils/focusMusicContext';

interface FocusModeMusicBarProps {
  language: Language;
}

export const FocusModeMusicBar: React.FC<FocusModeMusicBarProps> = ({ language }) => {
  const {
    streams,
    selectedStreamId,
    activeStream,
    isPlaying,
    isMuted,
    volume,
    rainVolume,
    togglePlay,
    selectStream,
    stepStream,
    setVolume,
    setRainVolume,
    toggleMute,
  } = useFocusMusic();

  const [isStreamDrawerOpen, setIsStreamDrawerOpen] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | FocusStreamCategory>('all');

  const filteredStreams = useMemo(() => {
    if (categoryFilter === 'all') return streams;
    return streams.filter((s) => s.category === categoryFilter);
  }, [streams, categoryFilter]);

  return (
    <div
      role="region"
      aria-label="Focus Audio Control Bar"
      className="fixed bottom-0 inset-x-0 z-40"
    >
      {/* Upward Stream Drawer */}
      {isStreamDrawerOpen && (
        <div className="max-w-5xl mx-auto px-3 sm:px-6 mb-2">
          <div className="bg-slate-950/95 backdrop-blur-xl text-white border border-slate-800 rounded-xl shadow-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Radio className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  {language === 'hinglish'
                    ? 'Focus Audio Streams (optional rain layer neeche slider se)'
                    : 'Focus Audio Streams (blend optional rain with the bottom slider)'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'lofi', label: 'Lo-Fi' },
                    { id: 'ambient', label: 'Ambient' },
                    { id: 'deep-focus', label: 'Deep Focus' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      categoryFilter === tab.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setIsStreamDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 ml-1 cursor-pointer"
                  aria-label="Close streams drawer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredStreams.map((stream) => {
                const isSelected = stream.id === selectedStreamId;
                return (
                  <button
                    key={stream.id}
                    type="button"
                    onClick={() => selectStream(stream.id, true)}
                    className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? 'bg-indigo-950/80 border-indigo-500 text-white'
                        : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                      <span>{stream.categoryLabel}</span>
                      {isSelected ? (
                        <Check className="w-3 h-3 text-indigo-400 shrink-0" />
                      ) : (
                        <span className="tabular-nums">{stream.bpm} BPM</span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-white truncate">{stream.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Single Compact Non-Overlapping Bottom Bar */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl text-slate-900 dark:text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: Play/Pause + Track Name (no overlapping chips) */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => void togglePlay()}
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  : 'bg-slate-900 dark:bg-white hover:bg-slate-700 dark:hover:bg-slate-200 text-white dark:text-slate-950'
              }`}
              title={isPlaying ? 'Pause focus audio' : 'Play focus audio'}
              aria-label={isPlaying ? 'Pause focus audio' : 'Play focus audio'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => stepStream(1)}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
              title="Next stream"
              aria-label="Next focus stream"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate">{activeStream.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isPlaying ? 'Playing' : 'Paused'} · {activeStream.categoryLabel}
                {rainVolume > 0 ? ` · Rain ${Math.round(rainVolume * 100)}%` : ''}
              </div>
            </div>
          </div>

          {/* Right: Optional Rain Slider + Volume + Streams Drawer Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Optional Background Rain Layer Slider */}
            <label
              className="flex items-center gap-1.5 shrink-0"
              title="Optional background rain mix"
            >
              <CloudRain
                className={`w-4 h-4 shrink-0 ${
                  rainVolume > 0 && !isMuted
                    ? 'text-sky-500 dark:text-sky-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="hidden md:inline text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Rain
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(rainVolume * 100)}
                onChange={(e) => setRainVolume(Number(e.target.value) / 100)}
                aria-label="Background rain volume"
                className="w-16 sm:w-20 h-1 accent-sky-500 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
            </label>

            {/* Music Volume (desktop) */}
            <div className="hidden lg:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                title={isMuted ? 'Unmute audio' : 'Mute audio'}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-500" />
                ) : (
                  <Volume2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                aria-label="Focus music volume"
                className="w-20 h-1 accent-indigo-500 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Compact Mute on smaller screens */}
            <button
              type="button"
              onClick={toggleMute}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              title={isMuted ? 'Unmute audio' : 'Mute audio'}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsStreamDrawerOpen((prev) => !prev)}
              aria-expanded={isStreamDrawerOpen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                isStreamDrawerOpen
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <ListMusic className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Streams</span>
              {isStreamDrawerOpen ? (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
