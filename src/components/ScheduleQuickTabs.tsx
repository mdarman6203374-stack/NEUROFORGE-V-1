import React, { useState } from 'react';
import {
  CalendarRange,
  Briefcase,
  Map,
  CalendarCheck2,
  Youtube,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  ListOrdered
} from 'lucide-react';
import { Language, SchedulePace } from '../types';
import { ALL_40_TECH_CAREERS, getCareerTrackById } from '../data/techCareersCatalog';

interface ScheduleQuickTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  pace: SchedulePace;
  completedDaysCount: number;
  completedConceptsCount: number;
  totalConceptsCount: number;
  selectedCareerId?: string;
  onSelectCareerId?: (careerId: string) => void;
}

export const ScheduleQuickTabs: React.FC<ScheduleQuickTabsProps> = ({
  activeTab,
  setActiveTab,
  language,
  pace,
  completedDaysCount,
  completedConceptsCount,
  totalConceptsCount,
  selectedCareerId = 'master-ai',
  onSelectCareerId
}) => {
  const [showAllCareerTabs, setShowAllCareerTabs] = useState<boolean>(false);
  const isMasterAi = !selectedCareerId || selectedCareerId === 'master-ai';
  const activeCareer = isMasterAi ? null : getCareerTrackById(selectedCareerId);

  const paceLabel =
    pace === '12-months'
      ? '12-Month Plan'
      : pace === '14-months'
      ? '14-Month Plan'
      : pace === '16-months'
      ? '16-Month Plan'
      : pace === '10-months'
      ? '10-Month Plan'
      : pace === '6-months'
      ? '6-Month Plan'
      : pace === '3-months'
      ? '3-Month Plan'
      : '20-Month Plan';

  const serialScheduleTabs = [
    {
      step: '01',
      id: 'dashboard',
      label: 'Dashboard',
      sublabel: language === 'hinglish' ? 'Overview' : 'Home',
      icon: LayoutDashboard
    },
    {
      step: '02',
      id: 'career-roadmaps',
      label: 'All Roadmaps',
      sublabel: 'Index & YT',
      icon: ListOrdered
    },
    {
      step: '03',
      id: 'twenty-month-plan',
      label: 'Master Plan',
      sublabel: language === 'hinglish' ? 'Schedule' : 'Timeline',
      icon: CalendarRange
    },
    {
      step: '04',
      id: 'roadmap',
      label: 'Roadmap',
      sublabel: isMasterAi ? 'Phase 0–8' : 'Phase 1–4',
      icon: Map
    },
    {
      step: '05',
      id: 'daily-planner',
      label: 'Daily Planner',
      sublabel: isMasterAi
        ? language === 'hinglish'
          ? 'Aaj ka Target'
          : 'Daily Block'
        : paceLabel,
      icon: CalendarCheck2
    },
    {
      step: '06',
      id: 'hindi-playlists',
      label: 'YouTube Playlists',
      sublabel: isMasterAi
        ? language === 'hinglish'
          ? 'Video Lectures'
          : 'Playlists'
        : 'Career Picks',
      icon: Youtube
    },
    {
      step: '07',
      id: 'careers',
      label: '40 Tech Careers',
      sublabel: activeCareer
        ? `#${String(activeCareer.rank).padStart(2, '0')} Selected`
        : 'All 40 Roles',
      icon: Briefcase
    }
  ];

  return (
    <div
      aria-label="Serial study schedule navigation"
      className="bg-slate-50/95 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800/90 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-3">
        {/* Compact Serialwise Schedule Tabs: Master Plan -> 40 Tech Careers -> Roadmap -> Daily Planner -> YouTube Playlists */}
        <div
          role="tablist"
          aria-label="Study schedule steps"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5"
        >
          {serialScheduleTabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isCareersTab = tab.id === 'careers';
            const isActive = activeTab === tab.id;
            const isYoutube = tab.id === 'hindi-playlists';

            return (
              <React.Fragment key={tab.id}>
                <div className="inline-flex items-center shrink-0">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(tab.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`group flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      isCareersTab && onSelectCareerId
                        ? 'rounded-l-lg border-r-0'
                        : 'rounded-lg'
                    } ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs font-semibold'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] tabular-nums font-bold ${
                        isActive
                          ? 'text-indigo-100'
                          : 'text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400'
                      }`}
                    >
                      {tab.step}
                    </span>
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive
                          ? 'text-white'
                          : isYoutube
                          ? 'text-red-500'
                          : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                    />
                    <span>{tab.label}</span>
                    <span
                      className={`hidden xl:inline text-[10px] font-normal ${
                        isActive
                          ? 'text-indigo-100/90'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      · {tab.sublabel}
                    </span>
                  </button>

                  {isCareersTab && onSelectCareerId && (
                    <button
                      type="button"
                      onClick={() => setShowAllCareerTabs((prev) => !prev)}
                      aria-expanded={showAllCareerTabs}
                      aria-label="Toggle all 40 career tabs strip"
                      title={showAllCareerTabs ? 'Hide 40 career tabs' : 'Quick-switch any of the 40 careers'}
                      className={`flex items-center justify-center h-8 px-1.5 rounded-r-lg border transition-colors cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-indigo-700 text-indigo-100 border-indigo-600 hover:bg-indigo-800'
                          : showAllCareerTabs
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-700'
                          : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200/90 dark:border-slate-800 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {showAllCareerTabs ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {idx < serialScheduleTabs.length - 1 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Side Schedule Context Summary */}
        <div className="hidden xl:flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          <span className="truncate max-w-[180px]" title={activeCareer ? activeCareer.title : paceLabel}>
            {activeCareer ? `#${String(activeCareer.rank).padStart(2, '0')} ${activeCareer.title}` : paceLabel}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span>
            {completedConceptsCount}/{totalConceptsCount} concepts
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="text-slate-700 dark:text-slate-300 font-semibold">
            {completedDaysCount}d done
          </span>
        </div>
      </div>

      {/* Expandable Inline All-40 Career Tabs Strip */}
      {showAllCareerTabs && onSelectCareerId && (
        <div className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/95">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                onSelectCareerId('master-ai');
                if (activeTab === 'careers') {
                  setActiveTab('twenty-month-plan');
                }
              }}
              className={`h-7 px-2.5 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                isMasterAi
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              AI Master Plan
            </button>
            {ALL_40_TECH_CAREERS.map((career) => {
              const selected = selectedCareerId === career.id;
              return (
                <button
                  key={career.id}
                  type="button"
                  onClick={() => {
                    onSelectCareerId(career.id);
                    if (activeTab === 'twenty-month-plan') {
                      setActiveTab('roadmap');
                    }
                  }}
                  className={`h-7 px-2.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer tabular-nums ${
                    selected
                      ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                  }`}
                >
                  #{String(career.rank).padStart(2, '0')} {career.title}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

