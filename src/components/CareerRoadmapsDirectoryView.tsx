import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  LayoutList,
  ListOrdered,
  Map,
  Search,
  Table2,
  X,
  Youtube
} from 'lucide-react';
import { CareerTrackCategory, Language, TechCareerTrack } from '../types';
import { ALL_40_TECH_CAREERS, CAREER_TRACK_CATEGORIES } from '../data/techCareersCatalog';

interface CareerRoadmapsDirectoryViewProps {
  language: Language;
  selectedCareerId: string;
  completedConcepts: string[];
  onOpenCareerView: (careerId: string, targetTab: 'roadmap' | 'daily-planner' | 'hindi-playlists') => void;
}

type LanguageFilter = 'all' | 'hindi' | 'english';
type ViewMode = 'serial' | 'table';

const buildYoutubeSearchUrl = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

const matchesLanguageFilter = (langTag: string, filter: LanguageFilter): boolean => {
  if (filter === 'all') return true;
  const lower = langTag.toLowerCase();
  if (filter === 'hindi') return lower.includes('hindi') || lower.includes('hinglish');
  return lower.includes('english') && !lower.includes('only hindi');
};

const escapeCsv = (val: string | number): string => {
  const s = String(val ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const CareerRoadmapsDirectoryView: React.FC<CareerRoadmapsDirectoryViewProps> = ({
  language,
  selectedCareerId,
  completedConcepts,
  onOpenCareerView
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CareerTrackCategory>('All');
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('serial');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (ALL_40_TECH_CAREERS[0]) initial[ALL_40_TECH_CAREERS[0].id] = true;
    return initial;
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const numericQuery = q.replace(/^#/, '');

    return ALL_40_TECH_CAREERS.filter((career) => {
      if (selectedCategory !== 'All' && career.category !== selectedCategory) {
        return false;
      }

      if (languageFilter !== 'all') {
        const hasMatchingLang = career.youtubePlaylists.some((yt) =>
          matchesLanguageFilter(yt.languageTag, languageFilter)
        );
        if (!hasMatchingLang) return false;
      }

      if (!q) return true;

      const serialPadded = String(career.rank).padStart(2, '0');
      if (
        serialPadded === numericQuery ||
        String(career.rank) === numericQuery ||
        `#${serialPadded}`.includes(q)
      ) {
        return true;
      }

      const haystack = [
        career.title,
        career.hinglishTitle,
        career.category,
        ...career.requiredSkills,
        ...career.phases.flatMap((p) => [
          p.title,
          p.hinglishTitle,
          ...p.concepts.map((c) => c.title)
        ]),
        ...career.youtubePlaylists.flatMap((yt) => [
          yt.channelName,
          yt.playlistTitle,
          yt.playlistSearchQuery,
          yt.languageTag
        ])
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory, languageFilter]);

  const stats = useMemo(() => {
    const totalPhases = filteredCareers.reduce((sum, c) => sum + c.phases.length, 0);
    const totalPlaylists = filteredCareers.reduce(
      (sum, c) =>
        sum +
        c.youtubePlaylists.filter((yt) => matchesLanguageFilter(yt.languageTag, languageFilter))
          .length,
      0
    );
    return { totalPhases, totalPlaylists };
  }, [filteredCareers, languageFilter]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    filteredCareers.forEach((c) => {
      next[c.id] = true;
    });
    setExpandedIds(next);
  };

  const handleCollapseAll = () => {
    setExpandedIds({});
  };

  const handleCopyQuery = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Serial #',
      'Career',
      'Category',
      'Phase #',
      'Phase Title',
      'Duration (Weeks)',
      'Core Concepts',
      'Playlist Serial',
      'Channel',
      'Playlist Title',
      'Language',
      'YouTube Search URL'
    ];

    const rows: string[] = [headers.map(escapeCsv).join(',')];

    filteredCareers.forEach((career) => {
      const serial = `#${String(career.rank).padStart(2, '0')}`;
      const sortedPlaylists = [...career.youtubePlaylists].sort(
        (a, b) => a.phaseMapped - b.phaseMapped
      );

      career.phases.forEach((phase) => {
        const mapped = sortedPlaylists.filter(
          (yt) =>
            yt.phaseMapped === phase.phaseNumber &&
            matchesLanguageFilter(yt.languageTag, languageFilter)
        );
        const conceptsText = phase.concepts.map((c) => c.title).join(' | ');

        if (mapped.length === 0) {
          rows.push(
            [
              serial,
              career.title,
              career.category,
              `Phase ${String(phase.phaseNumber).padStart(2, '0')}`,
              phase.title,
              phase.durationWeeks,
              conceptsText,
              '',
              '',
              '',
              '',
              ''
            ]
              .map(escapeCsv)
              .join(',')
          );
        } else {
          mapped.forEach((yt) => {
            const plIdx = sortedPlaylists.indexOf(yt) + 1;
            rows.push(
              [
                serial,
                career.title,
                career.category,
                `Phase ${String(phase.phaseNumber).padStart(2, '0')}`,
                phase.title,
                phase.durationWeeks,
                conceptsText,
                `PL ${String(plIdx).padStart(2, '0')}`,
                yt.channelName,
                yt.playlistTitle,
                yt.languageTag,
                buildYoutubeSearchUrl(yt.playlistSearchQuery)
              ]
                .map(escapeCsv)
                .join(',')
            );
          });
        }
      });
    });

    const blob = new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'career_roadmaps_serial_youtube_playlists.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getCareerConceptProgress = (career: TechCareerTrack) => {
    const ids = career.phases.flatMap((p) => p.concepts.map((c) => c.id));
    const done = ids.filter((id) => completedConcepts.includes(id)).length;
    return { done, total: ids.length };
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <section className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              <ListOrdered className="w-4 h-4 shrink-0" />
              <span>Separate Serial Directory · #01 to #40</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {language === 'hinglish'
                ? 'All 40 Career Roadmaps & Serial YouTube Playlists'
                : 'Career Roadmaps & Serial YouTube Playlists'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {language === 'hinglish'
                ? 'Har career (#01–#40) ka step-by-step phase roadmap aur exact YouTube playlist serial wise ek jagah — instant search aur CSV export ke saath.'
                : 'Browse every career option (#01–#40) with ordered roadmap phases and serial-numbered YouTube playlists in one searchable index.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('serial')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'serial'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" />
                <span>Serial List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Search + Language + Expand/Collapse Controls */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'hinglish'
                  ? 'Search karein: #05, AI Engineer, DSA, ByteByteGo, Striver, Chai aur Code, Hindi...'
                  : 'Search by serial (#05), career, skill, phase, channel, or playlist...'
              }
              aria-label="Search career roadmaps and YouTube playlists"
              className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value as LanguageFilter)}
            aria-label="Filter playlists by language"
            className="px-3 py-2 text-xs font-medium rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">All Playlist Languages</option>
            <option value="hindi">Hindi / Hinglish</option>
            <option value="english">English</option>
          </select>

          {viewMode === 'serial' && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleExpandAll}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Collapse
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Row + Live Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...CAREER_TRACK_CATEGORIES] as const).map((cat) => {
              const count =
                cat === 'All'
                  ? ALL_40_TECH_CAREERS.length
                  : ALL_40_TECH_CAREERS.filter((c) => c.category === cat).length;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {filteredCareers.length} careers · {stats.totalPhases} phases · {stats.totalPlaylists} playlists
          </div>
        </div>
      </section>

      {/* Empty Search Result */}
      {filteredCareers.length === 0 ? (
        <div className="p-10 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No career roadmaps matched “{searchQuery}”
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try searching by serial number (e.g. #01, #12), role name, skill, or YouTube channel.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setLanguageFilter('all');
            }}
            className="mt-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* Compact Serial Table View */
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 text-slate-500 dark:text-slate-400 font-medium">
                  <th className="py-3 px-4 w-16">#</th>
                  <th className="py-3 px-4 min-w-[200px]">Career Track</th>
                  <th className="py-3 px-4 min-w-[140px]">Category</th>
                  <th className="py-3 px-4 min-w-[280px]">Roadmap Phases (Serial)</th>
                  <th className="py-3 px-4 min-w-[300px]">YouTube Playlists (Serial)</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCareers.map((career) => {
                  const sortedPlaylists = [...career.youtubePlaylists]
                    .sort((a, b) => a.phaseMapped - b.phaseMapped)
                    .filter((yt) => matchesLanguageFilter(yt.languageTag, languageFilter));
                  const serial = String(career.rank).padStart(2, '0');

                  return (
                    <tr
                      key={career.id}
                      className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                        #{serial}
                      </td>
                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {career.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {career.averageSalaryINR}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {career.category}
                      </td>
                      <td className="py-3.5 px-4">
                        <ol className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                          {career.phases.map((p) => (
                            <li key={p.phaseNumber} className="flex items-start gap-1.5">
                              <span className="font-mono text-slate-400 shrink-0 tabular-nums">
                                0{p.phaseNumber}.
                              </span>
                              <span>
                                {p.title}{' '}
                                <span className="text-slate-400 font-mono">
                                  ({p.durationWeeks}w)
                                </span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      </td>
                      <td className="py-3.5 px-4">
                        <ol className="space-y-1.5 text-[11px]">
                          {sortedPlaylists.map((yt, idx) => (
                            <li key={`${career.id}-pl-${idx}`} className="flex items-start gap-1.5">
                              <span className="font-mono text-slate-400 shrink-0 tabular-nums">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <a
                                href={buildYoutubeSearchUrl(yt.playlistSearchQuery)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-indigo-600 dark:text-indigo-400 hover:underline leading-snug"
                              >
                                <span className="font-semibold">{yt.channelName}</span> —{' '}
                                {yt.playlistTitle}{' '}
                                <span className="text-slate-400">
                                  ({yt.languageTag} · P{yt.phaseMapped})
                                </span>
                              </a>
                            </li>
                          ))}
                        </ol>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenCareerView(career.id, 'roadmap')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium cursor-pointer"
                        >
                          <span>Roadmap</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Expandable Serial List View (#01 to #40) */
        <div className="space-y-3">
          {filteredCareers.map((career) => {
            const isExpanded = Boolean(expandedIds[career.id]) || Boolean(searchQuery.trim());
            const isSelected = selectedCareerId === career.id;
            const totalWeeks = career.phases.reduce((sum, p) => sum + p.durationWeeks, 0);
            const sortedPlaylists = [...career.youtubePlaylists].sort(
              (a, b) => a.phaseMapped - b.phaseMapped
            );
            const visiblePlaylists = sortedPlaylists.filter((yt) =>
              matchesLanguageFilter(yt.languageTag, languageFilter)
            );
            const progress = getCareerConceptProgress(career);
            const serial = String(career.rank).padStart(2, '0');

            return (
              <article
                key={career.id}
                className={`bg-white dark:bg-slate-900 rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-indigo-400 dark:border-indigo-700'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Row Header */}
                <button
                  type="button"
                  onClick={() => toggleExpanded(career.id)}
                  aria-expanded={isExpanded}
                  className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/60 dark:hover:bg-slate-800/30 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                    <span className="font-mono text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-400 w-9 shrink-0">
                      #{serial}
                    </span>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                          {career.title}
                        </h2>
                        <span className="text-xs text-slate-400 hidden sm:inline">·</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {career.category}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        <span>{career.phases.length} phases</span>
                        <span>{totalWeeks}w total</span>
                        <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-sans font-medium">
                          <Youtube className="w-3.5 h-3.5 shrink-0" />
                          <span>{visiblePlaylists.length} playlists</span>
                        </span>
                        {progress.done > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {progress.done}/{progress.total} done
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-slate-400">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {/* Expanded Serial Roadmap Phases + Serial YouTube Playlists */}
                {isExpanded && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-5">
                    {/* Serial Roadmap Phases (Phase 01 -> 04) */}
                    <div className="space-y-2 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                          Serial Roadmap ({career.phases.length} Phases)
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenCareerView(career.id, 'roadmap')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                          >
                            <Map className="w-3 h-3" />
                            <span>Interactive Roadmap</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenCareerView(career.id, 'daily-planner')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            <CalendarCheck2 className="w-3 h-3" />
                            <span>48-Day Schedule</span>
                          </button>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                        {career.phases.map((phase) => {
                          const mappedYoutube = sortedPlaylists.filter(
                            (yt) =>
                              yt.phaseMapped === phase.phaseNumber &&
                              matchesLanguageFilter(yt.languageTag, languageFilter)
                          );

                          return (
                            <div
                              key={`${career.id}-phase-${phase.phaseNumber}`}
                              className="p-3.5 bg-slate-50/50 dark:bg-slate-950/40 space-y-2.5"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div className="flex items-baseline gap-2">
                                  <span className="font-mono text-xs font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                                    Phase 0{phase.phaseNumber}
                                  </span>
                                  <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                                    {language === 'hinglish' ? phase.hinglishTitle : phase.title}
                                  </span>
                                </div>
                                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                  {phase.durationWeeks} weeks
                                </span>
                              </div>

                              {/* Serial Concepts inside Phase */}
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                                {phase.concepts.map((concept, cIdx) => (
                                  <span key={concept.id} className="inline-flex items-baseline gap-1">
                                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                                      {phase.phaseNumber}.{cIdx + 1}
                                    </span>
                                    <span>{concept.title}</span>
                                  </span>
                                ))}
                              </div>

                              {/* Mapped YouTube Playlists right below each Phase */}
                              {mappedYoutube.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  {mappedYoutube.map((yt, mIdx) => {
                                    const serialPlNum = sortedPlaylists.indexOf(yt) + 1;
                                    const copyId = `${career.id}-${phase.phaseNumber}-${mIdx}`;
                                    const isCopied = copiedKey === copyId;

                                    return (
                                      <div
                                        key={copyId}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                                      >
                                        <div className="flex items-start gap-2.5 min-w-0">
                                          <span className="font-mono text-[11px] font-bold tabular-nums text-red-600 dark:text-red-400 shrink-0 mt-0.5">
                                            PL {String(serialPlNum).padStart(2, '0')}
                                          </span>
                                          <div className="min-w-0">
                                            <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                                              {yt.playlistTitle}
                                            </div>
                                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                              {yt.channelName} · {yt.languageTag}
                                            </div>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              void handleCopyQuery(copyId, yt.playlistSearchQuery)
                                            }
                                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                            title="Copy YouTube search text"
                                          >
                                            {isCopied ? (
                                              <Check className="w-3 h-3 text-emerald-500" />
                                            ) : (
                                              <Copy className="w-3 h-3" />
                                            )}
                                            <span>{isCopied ? 'Copied' : 'Copy'}</span>
                                          </button>
                                          <a
                                            href={buildYoutubeSearchUrl(yt.playlistSearchQuery)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-red-600 hover:bg-red-700 text-white whitespace-nowrap"
                                          >
                                            <span>YouTube</span>
                                            <ExternalLink className="w-3 h-3" />
                                          </a>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Full Serial Playlist Quick Reference (in case any playlist wasn't shown in a phase filter) */}
                    {visiblePlaylists.length > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          Skills: {career.requiredSkills.slice(0, 5).join(', ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenCareerView(career.id, 'hindi-playlists')}
                          className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer"
                        >
                          Open full playlist page →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
