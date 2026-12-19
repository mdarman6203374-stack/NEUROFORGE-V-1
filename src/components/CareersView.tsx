import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  HelpCircle,
  Building,
  Target,
  Sparkles,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  FileText,
  Search,
  X,
  Map as MapIcon,
  Calendar,
  Youtube
} from 'lucide-react';
import {
  ALL_40_TECH_CAREERS,
  CAREER_PLAN_OPTIONS,
  CAREER_TRACK_CATEGORIES,
  getCareerPlanMeta,
  getCareerTrackById
} from '../data/techCareersCatalog';
import { CareerTrackCategory, Language, SchedulePace, StreakState } from '../types';
import { MockAiInterviewer } from './MockAiInterviewer';
import { LivePortfolioBuilder } from './LivePortfolioBuilder';
import { DomainProficiencyRadar } from './DomainProficiencyRadar';
import {
  CareerPhasePlanPanel,
  buildCareerPhaseItems,
  buildMasterAiPhaseItems
} from './CareerPhasePlanPanel';

interface CareersViewProps {
  language: Language;
  completedConcepts?: string[];
  completedDays?: number[];
  pace?: SchedulePace;
  onSelectPace?: (pace: SchedulePace) => void;
  streakState?: StreakState;
  userEmail?: string | null;
  initialCareerTab?: 'roles' | 'interviewer' | 'portfolio';
  selectedCareerId?: string;
  onSelectCareerId?: (careerId: string) => void;
  onOpenCareerView?: (
    careerId: string,
    targetTab: 'roadmap' | 'daily-planner' | 'hindi-playlists',
    dayNumber?: number
  ) => void;
}

export const CareersView: React.FC<CareersViewProps> = ({
  language,
  completedConcepts = ['p0-1', 'p0-2'],
  completedDays = [1, 2, 3],
  pace = '20-months',
  onSelectPace,
  streakState = {
    currentStreak: 3,
    longestStreak: 5,
    lastCompletedDate: new Date().toISOString().split('T')[0],
    historyDates: [],
    celebratedMilestones: []
  },
  userEmail = null,
  initialCareerTab = 'roles',
  selectedCareerId,
  onSelectCareerId,
  onOpenCareerView
}) => {
  const activePlanMeta = getCareerPlanMeta(pace);
  const [careerTab, setCareerTab] = useState<'roles' | 'interviewer' | 'portfolio'>(
    initialCareerTab
  );

  useEffect(() => {
    setCareerTab(initialCareerTab);
  }, [initialCareerTab]);

  const [selectedRoleId, setSelectedRoleId] = useState<string>(() =>
    selectedCareerId === 'master-ai'
      ? 'master-ai'
      : selectedCareerId
      ? getCareerTrackById(selectedCareerId).id
      : ALL_40_TECH_CAREERS[0].id
  );

  useEffect(() => {
    if (!selectedCareerId) return;
    setSelectedRoleId(
      selectedCareerId === 'master-ai'
        ? 'master-ai'
        : getCareerTrackById(selectedCareerId).id
    );
  }, [selectedCareerId]);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<'All' | CareerTrackCategory>('All');
  const [showAllSkills, setShowAllSkills] = useState<boolean>(false);
  const [userSkills, setUserSkills] = useState<string[]>([
    'TypeScript / Python / Java',
    'Python & NumPy',
    'SQL & PostgreSQL',
    'Docker',
    'PyTorch'
  ]);
  const [expandedQuestionIdx, setExpandedQuestionIdx] = useState<number | null>(0);

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_40_TECH_CAREERS.filter((role) => {
      if (activeCategory !== 'All' && role.category !== activeCategory) return false;
      if (!q) return true;
      return (
        role.title.toLowerCase().includes(q) ||
        role.hinglishTitle.toLowerCase().includes(q) ||
        role.category.toLowerCase().includes(q) ||
        String(role.rank).includes(q) ||
        role.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        role.topHiringSectors.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  const visibleSkillsPool = useMemo(() => {
    const baseCareers =
      activeCategory === 'All'
        ? ALL_40_TECH_CAREERS
        : ALL_40_TECH_CAREERS.filter((c) => c.category === activeCategory);
    const unique = Array.from(new Set(baseCareers.flatMap((r) => r.requiredSkills)));
    return showAllSkills ? unique : unique.slice(0, 28);
  }, [activeCategory, showAllSkills]);

  const totalUniqueSkillsCount = useMemo(() => {
    const baseCareers =
      activeCategory === 'All'
        ? ALL_40_TECH_CAREERS
        : ALL_40_TECH_CAREERS.filter((c) => c.category === activeCategory);
    return new Set(baseCareers.flatMap((r) => r.requiredSkills)).size;
  }, [activeCategory]);

  const toggleUserSkill = (skill: string) => {
    if (userSkills.includes(skill)) {
      setUserSkills(userSkills.filter((s) => s !== skill));
    } else {
      setUserSkills([...userSkills, skill]);
    }
  };

  const isMasterSelected = selectedRoleId === 'master-ai';
  const selectedRole = getCareerTrackById(isMasterSelected ? ALL_40_TECH_CAREERS[0].id : selectedRoleId);

  const showMasterPlanInList = useMemo(() => {
    if (activeCategory !== 'All' && activeCategory !== 'AI & Data') return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [
      'master',
      'ai engineering',
      'ai engineer',
      'llm',
      'rag',
      'transformer',
      'pytorch',
      '00',
      '#00',
      '20-month',
      '12-month'
    ].some((term) => term.includes(q) || q.includes(term));
  }, [activeCategory, searchQuery]);

  const masterAiPhases = useMemo(
    () => buildMasterAiPhaseItems(pace, language),
    [pace, language]
  );

  const selectedRolePhases = useMemo(
    () => buildCareerPhaseItems(selectedRole, pace, language),
    [selectedRole, pace, language]
  );

  const handleSelectRole = (id: string) => {
    setSelectedRoleId(id);
    setExpandedQuestionIdx(0);
    if (onSelectCareerId) {
      onSelectCareerId(id);
    }
  };

  const calculateMatch = (roleSkills: string[]) => {
    const matched = roleSkills.filter((s) => userSkills.includes(s)).length;
    return Math.round((matched / (roleSkills.length || 1)) * 100);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 text-white rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-400">
          <Briefcase className="w-4 h-4 text-indigo-400" />
          <span>40 TECH CAREERS NAVIGATOR</span>
          <span aria-hidden="true">·</span>
          <span>DEDICATED ROADMAPS, SCHEDULES &amp; YOUTUBE PLAYLISTS</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          {language === 'hinglish'
            ? '40 Tech Careers: Har Career ka Alag Roadmap, Daily Schedule & YouTube Guide'
            : '40 Tech Career Tracks: Roadmaps, Daily Schedules & Curated Playlists'}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          {language === 'hinglish'
            ? 'Software Engineering, AI/ML, GenAI, Cloud, Cybersecurity, Quant, Robotics, Embedded, VLSI, Product aur Design tak sabhi 40 tech careers ke liye dedicated 4-phase roadmaps, daily study plans, salaries aur best YouTube playlists explore karein.'
            : 'Browse all 40 high-impact technology careers across Software, AI & Data, Cloud/Security, Hardware/Quant, and Product/Design. Each career has its own interactive 4-phase roadmap, daily study schedule, interview bank, and curated YouTube channels.'}
        </p>

        {/* Quick Highlights + Career Studio Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-3 border-t border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span className="font-mono tabular-nums">40 Complete Career Tracks</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span className="font-mono tabular-nums">{completedConcepts.length} Concepts Unlocked</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-400" />
              <span>5 Plans: 20, 16, 14, 10 &amp; 6 Months</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-950/80 border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setCareerTab('roles')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                careerTab === 'roles'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>40 Careers Explorer</span>
            </button>
            <button
              type="button"
              onClick={() => setCareerTab('interviewer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                careerTab === 'interviewer'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Technical Interviewer</span>
            </button>
            <button
              type="button"
              onClick={() => setCareerTab('portfolio')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                careerTab === 'portfolio'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Live Portfolio &amp; Dossier</span>
            </button>
          </div>
        </div>
      </div>

      {careerTab === 'interviewer' && (
        <MockAiInterviewer completedConcepts={completedConcepts} language={language} />
      )}

      {careerTab === 'portfolio' && (
        <LivePortfolioBuilder
          completedConcepts={completedConcepts}
          completedDays={completedDays}
          pace={pace}
          streakState={streakState}
          language={language}
          userEmail={userEmail}
        />
      )}

      {careerTab === 'roles' && (
        <>
          {/* Search & Category Filter Bar */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 40 tech careers, skills, or domains (e.g. Blockchain, VLSI, Product, Quant, Robotics)..."
                  className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear career search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                Showing {filteredCareers.length} of {ALL_40_TECH_CAREERS.length} Careers
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', ...CAREER_TRACK_CATEGORIES] as const).map((cat) => {
                const isSelected = activeCategory === cat;
                const count =
                  cat === 'All'
                    ? ALL_40_TECH_CAREERS.length
                    : ALL_40_TECH_CAREERS.filter((c) => c.category === cat).length;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Skill Matcher */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Interactive Skill Matcher Across All 40 Careers</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toggle skills you know to see live match percentages across filtered roles.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {userSkills.length} Selected
                </span>
                {totalUniqueSkillsCount > 28 && (
                  <button
                    type="button"
                    onClick={() => setShowAllSkills((prev) => !prev)}
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    {showAllSkills ? 'Show Fewer' : `Show All (${totalUniqueSkillsCount})`}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {visibleSkillsPool.map((skill) => {
                const isSelected = userSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleUserSkill(skill)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all cursor-pointer flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{skill}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Roles Navigator Layout: Left Selector (Master Plan + 40 Careers), Right Unified Phase-Wise Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Arranged Serial Planners & Careers Selector */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>All Planners &amp; Careers</span>
                <span className="font-mono tabular-nums">
                  {filteredCareers.length + (showMasterPlanInList ? 1 : 0)} plans
                </span>
              </div>

              <div className="space-y-2 max-h-[820px] overflow-y-auto pr-1">
                {showMasterPlanInList && (
                  <button
                    type="button"
                    onClick={() => handleSelectRole('master-ai')}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      isMasterSelected
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/45 border-indigo-400 dark:border-indigo-700 shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-indigo-200/80 dark:border-indigo-900/70 hover:border-indigo-400 dark:hover:border-indigo-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                          #00
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                          AI Engineering Master Plan
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                        Core
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>Phases 00–08 · Full Stack AI</span>
                      <span className="font-mono tabular-nums">12–20 mo</span>
                    </div>
                  </button>
                )}

                {filteredCareers.map((role) => {
                  const isSelected = !isMasterSelected && role.id === selectedRole.id;
                  const match = calculateMatch(role.requiredSkills);

                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleSelectRole(role.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 shadow-xs'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                            #{String(role.rank).padStart(2, '0')}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                            {role.title}
                          </h3>
                        </div>
                        <span
                          className={`text-[11px] font-mono font-bold tabular-nums shrink-0 ${
                            match >= 60
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : match >= 25
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {match}% Fit
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{role.category}</span>
                        <span className="font-mono tabular-nums">{role.averageSalaryINR}</span>
                      </div>
                    </button>
                  );
                })}

                {filteredCareers.length === 0 && !showMasterPlanInList && (
                  <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-2">
                    <p>No careers matched "{searchQuery}".</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('All');
                      }}
                      className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Active Career / Master Plan Unified Phase-Wise View */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              {isMasterSelected ? (
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                  <div className="space-y-3 border-b border-slate-100 dark:border-slate-800 pb-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        <span>PLAN #00</span>
                        <span aria-hidden="true">·</span>
                        <span>AI &amp; Data</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Flagship Curriculum
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        Phases 00–08
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        AI Engineering Master Plan
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {language === 'hinglish'
                          ? 'Math foundations se LLMs, RAG, Agents aur production MLOps tak complete 9-phase roadmap & daily schedule.'
                          : 'Complete 9-phase roadmap covering math foundations, PyTorch, Transformers, LLMs, RAG, Agents, and production MLOps.'}
                      </p>
                    </div>

                    {onOpenCareerView && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenCareerView('master-ai', 'roadmap')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <MapIcon className="w-3.5 h-3.5" />
                          <span>Open Full Roadmap</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCareerView('master-ai', 'daily-planner', 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Open Daily Planner</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCareerView('master-ai', 'hindi-playlists')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Youtube className="w-3.5 h-3.5" />
                          <span>All Playlists</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <CareerPhasePlanPanel
                    careerId="master-ai"
                    careerTitle="AI Engineering Master Plan"
                    phases={masterAiPhases}
                    completedConcepts={completedConcepts}
                    language={language}
                    onOpenPlannerDay={
                      onOpenCareerView
                        ? (id, day) => onOpenCareerView(id, 'daily-planner', day)
                        : undefined
                    }
                    onOpenRoadmap={
                      onOpenCareerView
                        ? (id) => onOpenCareerView(id, 'roadmap')
                        : undefined
                    }
                    onOpenPlaylists={
                      onOpenCareerView
                        ? (id) => onOpenCareerView(id, 'hindi-playlists')
                        : undefined
                    }
                  />
                </div>
              ) : (
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                  {/* Role Header */}
                  <div className="space-y-3 border-b border-slate-100 dark:border-slate-800 pb-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        <span>CAREER #{String(selectedRole.rank).padStart(2, '0')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedRole.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Demand: {selectedRole.demandLevel}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {selectedRole.averageSalaryUSD}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {selectedRole.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {selectedRole.hinglishTitle}
                      </p>
                    </div>

                    {/* Inline 5-Plan Duration Selector (20 / 16 / 14 / 10 / 6 Months) */}
                    {onSelectPace && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
                          Study Plan:
                        </span>
                        {CAREER_PLAN_OPTIONS.map((opt) => {
                          const isSelected = pace === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onSelectPace(opt.id)}
                              className={`px-2.5 py-1 text-[11px] font-mono rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                                isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white font-semibold'
                                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                              }`}
                            >
                              {opt.shortLabel} · {opt.days}d
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Direct 1-Click Track Launchers */}
                    {onOpenCareerView && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenCareerView(selectedRole.id, 'roadmap')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <MapIcon className="w-3.5 h-3.5" />
                          <span>Open Career Roadmap</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCareerView(selectedRole.id, 'daily-planner', 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            Open {activePlanMeta.months}-Month Plan ({activePlanMeta.days}d)
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCareerView(selectedRole.id, 'hindi-playlists')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Youtube className="w-3.5 h-3.5" />
                          <span>All Playlists</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Unified Phase-wise Roadmap + YouTube Playlists + Exact Planner Days */}
                  <CareerPhasePlanPanel
                    careerId={selectedRole.id}
                    careerTitle={selectedRole.title}
                    phases={selectedRolePhases}
                    completedConcepts={completedConcepts}
                    language={language}
                    onOpenPlannerDay={
                      onOpenCareerView
                        ? (id, day) => onOpenCareerView(id, 'daily-planner', day)
                        : undefined
                    }
                    onOpenRoadmap={
                      onOpenCareerView
                        ? (id) => onOpenCareerView(id, 'roadmap')
                        : undefined
                    }
                    onOpenPlaylists={
                      onOpenCareerView
                        ? (id) => onOpenCareerView(id, 'hindi-playlists')
                        : undefined
                    }
                  />

                  {/* Salary Benchmarks */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Global US Remote / Onsite:
                      </div>
                      <div className="text-sm font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {selectedRole.averageSalaryUSD}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        India Tech Market Benchmark:
                      </div>
                      <div className="text-sm font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                        {selectedRole.averageSalaryINR}
                      </div>
                    </div>
                  </div>

                  {/* Core Responsibilities */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      What You Will Actually Do on the Job
                    </h3>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      {selectedRole.coreResponsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
                            ✓
                          </span>
                          <span className="leading-relaxed">{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Required Skills Matrix */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Required Technical Toolkit
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedRole.requiredSkills.map((skill) => {
                        const hasSkill = userSkills.includes(skill);
                        return (
                          <span
                            key={skill}
                            className={`px-2.5 py-1 text-xs font-mono rounded border flex items-center gap-1.5 ${
                              hasSkill
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-semibold'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {hasSkill && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                            <span>{skill}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Hiring Sectors */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5" />
                      <span>Top Hiring Sectors</span>
                    </h3>
                    <div className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {selectedRole.topHiringSectors.join(' · ')}
                    </div>
                  </div>

                  {/* Real Interview Questions & Answers */}
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-purple-500" />
                      <span>Actual Technical Interview Questions for This Role</span>
                    </h3>

                    <div className="space-y-2.5">
                      {selectedRole.interviewQuestions.map((q, idx) => {
                        const isExpanded = expandedQuestionIdx === idx;
                        return (
                          <div
                            key={idx}
                            className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => setExpandedQuestionIdx(isExpanded ? null : idx)}
                              className="w-full text-left font-semibold text-xs sm:text-sm text-slate-900 dark:text-white flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <span className="leading-snug">{q.question}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                            </button>

                            {isExpanded && (
                              <div className="space-y-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
                                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    Model Technical Answer:
                                  </span>
                                  <p className="leading-relaxed">{q.answer}</p>
                                </div>

                                {language === 'hinglish' && (
                                  <div className="p-3 bg-purple-50/60 dark:bg-purple-950/40 rounded-lg border border-purple-100 dark:border-purple-900/50 text-purple-950 dark:text-purple-200 space-y-1">
                                    <span className="font-bold">Hinglish Explanation:</span>
                                    <p className="leading-relaxed">{q.hinglishExplanation}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Domain Proficiency Radar (positioned cleanly below the main arranged explorer) */}
          <DomainProficiencyRadar
            completedConcepts={completedConcepts}
            selectedRoleId={isMasterSelected ? 'ai-ml-engineer' : selectedRole.id}
            selectedRoleTitle={isMasterSelected ? 'AI Engineering Master Plan' : selectedRole.title}
            language={language}
          />
        </>
      )}
    </div>
  );
};
