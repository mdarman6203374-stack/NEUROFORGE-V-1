import React, { useEffect, useMemo, useState } from 'react';
import {
  Youtube,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  ArrowUpRight,
  ListOrdered,
  Users,
  BookmarkPlus,
  Clock,
  Trash2,
  ChevronDown,
  ChevronUp,
  Compass,
  Search,
  Calendar,
  Map
} from 'lucide-react';
import { HINDI_CHANNELS_DATA, HINDI_LEARNING_PRO_TIPS } from '../data/hindiChannelsData';
import {
  ALL_40_TECH_CAREERS,
  CAREER_TRACK_CATEGORIES,
  getCareerTrackById
} from '../data/techCareersCatalog';
import { CareerTrackCategory, Language } from '../types';
import {
  YoutubeTimestampBookmark,
  loadYoutubeBookmarks,
  addYoutubeTimestampBookmark,
  deleteYoutubeTimestampBookmark
} from '../utils/workflowFeatures';

interface HindiChannelsViewProps {
  language: Language;
  selectedCareerId?: string;
  onSelectCareerId?: (careerId: string) => void;
  onOpenCareerView?: (careerId: string, targetTab: 'roadmap' | 'daily-planner') => void;
}

const getPhaseOrder = (phaseMapped: string): number => {
  const match = phaseMapped.match(/Phase\s+(\d+)/i);
  return match ? Number(match[1]) : 99;
};

export const HindiChannelsView: React.FC<HindiChannelsViewProps> = ({
  language,
  selectedCareerId = 'master-ai',
  onSelectCareerId,
  onOpenCareerView
}) => {
  const [viewMode, setViewMode] = useState<'serial' | 'by-channel' | 'careers-40'>(() =>
    selectedCareerId && selectedCareerId !== 'master-ai' ? 'careers-40' : 'serial'
  );
  const [selectedPhase, setSelectedPhase] = useState<string>('All');
  const [careerCategory, setCareerCategory] = useState<'All' | CareerTrackCategory>('All');
  const [careerSearch, setCareerSearch] = useState<string>('');
  const [showAllCareers, setShowAllCareers] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<YoutubeTimestampBookmark[]>(() =>
    loadYoutubeBookmarks()
  );
  const [openBookmarkPlaylistKey, setOpenBookmarkPlaylistKey] = useState<string | null>(null);
  const [tsInput, setTsInput] = useState('14:32');
  const [noteInput, setNoteInput] = useState('');
  const [dayInput, setDayInput] = useState(1);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (selectedCareerId && selectedCareerId !== 'master-ai') {
      setViewMode('careers-40');
      setShowAllCareers(false);
    } else {
      setViewMode('serial');
      setShowAllCareers(false);
    }
  }, [selectedCareerId]);

  const activeCareer = useMemo(
    () =>
      selectedCareerId && selectedCareerId !== 'master-ai'
        ? getCareerTrackById(selectedCareerId)
        : null,
    [selectedCareerId]
  );

  const filteredCareers = useMemo(() => {
    const q = careerSearch.trim().toLowerCase();
    if (activeCareer && !showAllCareers && !q && careerCategory === 'All') {
      return [activeCareer];
    }
    return ALL_40_TECH_CAREERS.filter((career) => {
      if (careerCategory !== 'All' && career.category !== careerCategory) return false;
      if (!q) return true;
      return (
        career.title.toLowerCase().includes(q) ||
        career.category.toLowerCase().includes(q) ||
        career.youtubePlaylists.some(
          (yt) =>
            yt.channelName.toLowerCase().includes(q) ||
            yt.playlistTitle.toLowerCase().includes(q) ||
            yt.whyRecommended.toLowerCase().includes(q)
        )
      );
    });
  }, [activeCareer, showAllCareers, careerCategory, careerSearch]);

  const phaseOptions = [
    'All',
    'Phase 0',
    'Phase 1',
    'Phase 2',
    'Phase 3',
    'Phase 4',
    'Phase 5',
    'Phase 6',
    'Phase 7'
  ];

  const serialPlaylists = useMemo(() => {
    const flattened = HINDI_CHANNELS_DATA.flatMap((channel) =>
      channel.playlists.map((pl) => ({
        ...pl,
        phaseOrder: getPhaseOrder(pl.phaseMapped),
        channelName: channel.name,
        creator: channel.creator,
        avatarText: channel.avatarText,
        channelUrl: channel.channelUrl
      }))
    );

    const sorted = flattened.sort((a, b) => a.phaseOrder - b.phaseOrder);
    if (selectedPhase === 'All') return sorted;
    return sorted.filter((item) =>
      item.phaseMapped.toLowerCase().includes(selectedPhase.toLowerCase())
    );
  }, [selectedPhase]);

  return (
    <div className="space-y-8">
      {/* Top Hero Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-red-950 via-slate-900 to-slate-950 text-white rounded-2xl border border-red-900/40 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
          <Youtube className="w-4 h-4 text-red-500" />
          <span>CURATED HINDI YOUTUBE DIRECTORY</span>
          <span aria-hidden="true">·</span>
          <span>CAMPUSX · KRISH NAIK · CHAI AUR CODE</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          {language === 'hinglish'
            ? 'Top Hindi YouTube Channels aur Unki Best Playlists'
            : 'Curated Hindi YouTube Playlists for AI Engineering'}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          {language === 'hinglish'
            ? 'AI seekhne ke liye hazaron videos dekh kar confuse hone ki zaroorat nahi hai. Humne best Hindi creators ke un specific playlists ko schedule ke hisab se serialwise organize kiya hai.'
            : 'Stop wasting hours scrolling random tutorials. Every Hindi YouTube playlist below is mapped serialwise from Phase 0 to Phase 7 of your AI Engineering schedule.'}
        </p>

        {/* Pro-Tips Callout Bar */}
        <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-red-900/30 text-xs">
          {HINDI_LEARNING_PRO_TIPS.slice(0, 2).map((tip, idx) => (
            <div
              key={idx}
              className="p-3 bg-red-950/40 rounded-lg border border-red-900/40 space-y-1"
            >
              <div className="font-bold text-red-300 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                {tip.title}
              </div>
              <p className="text-slate-300 leading-relaxed">{tip.hinglishNote}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Sequence Banner */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-indigo-500" />
          <span>The Optimal Hindi Learning Sequence</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">Step 1: Python & Math</span>
            <p className="text-slate-600 dark:text-slate-300">CodeWithHarry for Python, CampusX for Linear Algebra & Derivatives.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">Step 2: ML & Deep Learning</span>
            <p className="text-slate-600 dark:text-slate-300">CampusX 100 Days of ML & Deep Learning whiteboard derivations.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">Step 3: GenAI & RAG</span>
            <p className="text-slate-600 dark:text-slate-300">Krish Naik for LangChain, Vector DBs, Fine-Tuning & LlamaIndex.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">Step 4: Agents & MLOps</span>
            <p className="text-slate-600 dark:text-slate-300">Krish Naik & Sunny Bhaveen for LangGraph, CrewAI, Docker & AWS.</p>
          </div>
        </div>
      </div>

      {/* Compact Controls: Serial Schedule vs Creator vs All 40 Careers */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start gap-1">
          <button
            type="button"
            onClick={() => setViewMode('serial')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'serial'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Serial Schedule (Phase 0 → 7)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('by-channel')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'by-channel'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>By Channel</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('careers-40')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'careers-40'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>All 40 Tech Careers (120 Playlists)</span>
          </button>
        </div>

        {viewMode === 'serial' && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
            {phaseOptions.map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setSelectedPhase(phase)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedPhase === phase
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {phase}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mode 3: All 40 Tech Careers Curated YouTube Channels & Playlists */}
      {viewMode === 'careers-40' ? (
        <div className="space-y-6">
          {/* Search & Category Filter */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={careerSearch}
                  onChange={(e) => setCareerSearch(e.target.value)}
                  placeholder="Search any of 40 careers, YouTube creators (Striver, Chai aur Code, KodeKloud, 3Blue1Brown)..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                Showing {filteredCareers.length} of 40 Careers · {filteredCareers.length * 3} Playlists
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCareerCategory('All')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  careerCategory === 'All'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                All (40)
              </button>
              {CAREER_TRACK_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCareerCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    careerCategory === cat
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Highlighted Active Career Quick Bar */}
          {activeCareer && (
            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Filtered by Header Career Selector
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  #{String(activeCareer.rank).padStart(2, '0')} {activeCareer.title}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAllCareers((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span>{showAllCareers ? 'Focus Selected Only' : 'Browse All 40 Careers'}</span>
                </button>
                {onOpenCareerView && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenCareerView(activeCareer.id, 'roadmap')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Map className="w-3.5 h-3.5" />
                      <span>Open Roadmap</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCareerView(activeCareer.id, 'daily-planner')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Open 48-Day Schedule</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Grid of 40 Career Tracks & Their Best YouTube Playlists */}
          <div className="space-y-4">
            {filteredCareers.map((career) => {
              const isSelected = activeCareer?.id === career.id;
              return (
                <div
                  key={career.id}
                  className={`p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border shadow-xs space-y-4 transition-all ${
                    isSelected
                      ? 'border-indigo-500 ring-1 ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold tabular-nums text-red-600 dark:text-red-400">
                          #{String(career.rank).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          {career.category}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {career.averageSalaryINR}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {career.title}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {career.coreResponsibilities[0] || career.hinglishTitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onSelectCareerId && (
                        <button
                          type="button"
                          onClick={() => onSelectCareerId(career.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {isSelected ? 'Active Track ✓' : 'Set Active Track'}
                        </button>
                      )}
                      {onOpenCareerView && (
                        <button
                          type="button"
                          onClick={() => onOpenCareerView(career.id, 'daily-planner')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Open Schedule →</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {career.youtubePlaylists.map((yt, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-red-600 dark:text-red-400 truncate">
                              {yt.channelName}
                            </span>
                            <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0">
                              {yt.languageTag} · P0{yt.phaseMapped}
                            </span>
                          </div>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {yt.playlistTitle}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {yt.whyRecommended}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <a
                            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                              yt.playlistSearchQuery
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                          >
                            <span>Watch Playlist</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={yt.channelUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center p-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            title={`Visit ${yt.channelName}`}
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : viewMode === 'serial' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {serialPlaylists.map((pl, idx) => {
            const plKey = `${pl.channelName}::${pl.title}`;
            const plBookmarks = bookmarks.filter((b) => b.playlistKey === plKey);
            const isBmOpen = openBookmarkPlaylistKey === plKey;

            return (
              <div
                key={`${pl.channelName}-${pl.title}`}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/80">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                        {pl.phaseMapped}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 text-[11px] shrink-0">
                      {pl.totalVideos} Videos
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {pl.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="w-5 h-5 rounded bg-red-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      {pl.avatarText}
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {pl.channelName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pl.level}</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pl.description}
                  </p>

                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Must-Watch Episodes:
                    </span>
                    <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                      {pl.mustWatchEpisodes.map((ep, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="text-red-500 text-[10px]">▶</span>
                          <span>{ep}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Timestamp Bookmarks Toggle & Auto-Notes Drawer */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <button
                      type="button"
                      onClick={() => setOpenBookmarkPlaylistKey(isBmOpen ? null : plKey)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <BookmarkPlus className="w-3.5 h-3.5 text-red-500" />
                        <span>Timestamp Bookmarks + Day Notes ({plBookmarks.length})</span>
                      </span>
                      {isBmOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>

                    {isBmOpen && (
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                        <div className="grid grid-cols-12 gap-1.5">
                          <input
                            type="text"
                            value={tsInput}
                            onChange={(e) => setTsInput(e.target.value)}
                            placeholder="14:32"
                            className="col-span-4 px-2 py-1 text-[11px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                            title="Timestamp (MM:SS)"
                          />
                          <input
                            type="number"
                            min={1}
                            max={600}
                            value={dayInput}
                            onChange={(e) =>
                              setDayInput(Math.max(1, Number(e.target.value) || 1))
                            }
                            className="col-span-3 px-2 py-1 text-[11px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                            title="Link to Study Day"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = addYoutubeTimestampBookmark({
                                playlistKey: plKey,
                                playlistTitle: pl.title,
                                timestamp: tsInput,
                                note: noteInput || 'Key intuition timestamp',
                                linkedDay: dayInput
                              });
                              setBookmarks(updated);
                              setNoteInput('');
                              setSavedNotice(`Appended to Day ${dayInput} Scratchpad`);
                              setTimeout(() => setSavedNotice(null), 2500);
                            }}
                            className="col-span-5 py-1 px-2 text-[11px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded cursor-pointer"
                          >
                            Save + Sync Day
                          </button>
                        </div>

                        <input
                          type="text"
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Note (e.g. Backprop chain rule intuition)"
                          className="w-full px-2.5 py-1 text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                        />

                        {savedNotice && (
                          <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            ✓ {savedNotice}
                          </div>
                        )}

                        {plBookmarks.length > 0 && (
                          <div className="space-y-1 max-h-28 overflow-y-auto pt-1">
                            {plBookmarks.map((bm) => (
                              <div
                                key={bm.id}
                                className="flex items-start justify-between gap-2 p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]"
                              >
                                <div className="min-w-0">
                                  <span className="font-mono font-bold text-red-600 dark:text-red-400 mr-1.5">
                                    <Clock className="w-3 h-3 inline mr-0.5" />
                                    {bm.timestamp}
                                  </span>
                                  <span className="font-mono text-indigo-600 dark:text-indigo-400 mr-1.5">
                                    [Day {bm.linkedDay}]
                                  </span>
                                  <span className="text-slate-700 dark:text-slate-300">
                                    {bm.note}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setBookmarks(deleteYoutubeTimestampBookmark(bm.id))
                                  }
                                  className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                                  aria-label="Delete bookmark"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <a
                  href={pl.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 w-full py-2 px-3 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Open Playlist on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {HINDI_CHANNELS_DATA.map((channel) => (
          <div
            key={channel.id}
            className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
          >
            {/* Creator Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-red-600 text-white font-extrabold text-base flex items-center justify-center shadow-xs">
                  {channel.avatarText}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {channel.name}
                    </h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      by {channel.creator}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-xs font-mono font-semibold text-red-600 dark:text-red-400">
                      {channel.subscribers}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {channel.tagline}
                  </p>
                </div>
              </div>

              <a
                href={channel.channelUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60 rounded-lg border border-red-200 dark:border-red-900 transition-colors cursor-pointer shrink-0"
              >
                <span>Visit YouTube Channel</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Why Recommended Hinglish Review */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-700/60 text-xs space-y-1">
              <span className="font-bold text-slate-900 dark:text-white">
                Review & Best Way to Watch:
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {channel.hinglishReview}
              </p>
            </div>

            {/* Curated Playlists Grid */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Top Handpicked Playlists by {channel.creator}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {channel.playlists.map((pl, idx) => {
                  const plKey = `${channel.name}::${pl.title}`;
                  const plBookmarks = bookmarks.filter((b) => b.playlistKey === plKey);
                  const isBmOpen = openBookmarkPlaylistKey === plKey;

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between space-y-3 hover:border-slate-300 dark:hover:border-slate-600 transition-all shadow-xs"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                            {pl.phaseMapped}
                          </span>
                          <span className="font-mono text-slate-400 text-[11px]">
                            {pl.totalVideos} Videos
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {pl.title}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {pl.description}
                        </p>

                        {/* Must-watch episodes */}
                        <div className="space-y-1 pt-1">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Must-Watch Episodes:
                          </span>
                          <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                            {pl.mustWatchEpisodes.map((ep, i) => (
                              <li key={i} className="flex items-center gap-1.5">
                                <span className="text-red-500 text-[10px]">▶</span>
                                <span>{ep}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Timestamp Bookmarks Toggle & Auto-Notes Drawer */}
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 space-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenBookmarkPlaylistKey(isBmOpen ? null : plKey)
                            }
                            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5">
                              <BookmarkPlus className="w-3.5 h-3.5 text-red-500" />
                              <span>
                                Timestamp Bookmarks + Day Notes ({plBookmarks.length})
                              </span>
                            </span>
                            {isBmOpen ? (
                              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </button>

                          {isBmOpen && (
                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                              <div className="grid grid-cols-12 gap-1.5">
                                <input
                                  type="text"
                                  value={tsInput}
                                  onChange={(e) => setTsInput(e.target.value)}
                                  placeholder="14:32"
                                  className="col-span-4 px-2 py-1 text-[11px] font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                                  title="Timestamp (MM:SS)"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  max={600}
                                  value={dayInput}
                                  onChange={(e) =>
                                    setDayInput(Math.max(1, Number(e.target.value) || 1))
                                  }
                                  className="col-span-3 px-2 py-1 text-[11px] font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                                  title="Link to Study Day"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = addYoutubeTimestampBookmark({
                                      playlistKey: plKey,
                                      playlistTitle: pl.title,
                                      timestamp: tsInput,
                                      note: noteInput || 'Key intuition timestamp',
                                      linkedDay: dayInput
                                    });
                                    setBookmarks(updated);
                                    setNoteInput('');
                                    setSavedNotice(`Appended to Day ${dayInput} Scratchpad`);
                                    setTimeout(() => setSavedNotice(null), 2500);
                                  }}
                                  className="col-span-5 py-1 px-2 text-[11px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded cursor-pointer"
                                >
                                  Save + Sync Day
                                </button>
                              </div>

                              <input
                                type="text"
                                value={noteInput}
                                onChange={(e) => setNoteInput(e.target.value)}
                                placeholder="Note (e.g. Backprop chain rule intuition)"
                                className="w-full px-2.5 py-1 text-[11px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                              />

                              {savedNotice && (
                                <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  ✓ {savedNotice}
                                </div>
                              )}

                              {plBookmarks.length > 0 && (
                                <div className="space-y-1 max-h-28 overflow-y-auto pt-1">
                                  {plBookmarks.map((bm) => (
                                    <div
                                      key={bm.id}
                                      className="flex items-start justify-between gap-2 p-1.5 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px]"
                                    >
                                      <div className="min-w-0">
                                        <span className="font-mono font-bold text-red-600 dark:text-red-400 mr-1.5">
                                          <Clock className="w-3 h-3 inline mr-0.5" />
                                          {bm.timestamp}
                                        </span>
                                        <span className="font-mono text-indigo-600 dark:text-indigo-400 mr-1.5">
                                          [Day {bm.linkedDay}]
                                        </span>
                                        <span className="text-slate-700 dark:text-slate-300">
                                          {bm.note}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setBookmarks(deleteYoutubeTimestampBookmark(bm.id))
                                        }
                                        className="text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                                        aria-label="Delete bookmark"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <a
                        href={pl.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 w-full py-2 px-3 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Open Playlist on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
        </div>
      )}
    </div>
  );
};
