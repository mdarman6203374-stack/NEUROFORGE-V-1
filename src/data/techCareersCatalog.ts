import { CAREERS_BLOCK_1 } from './careersBlock1';
import { CAREERS_BLOCK_2 } from './careersBlock2';
import { CAREERS_BLOCK_3 } from './careersBlock3';
import { CAREERS_BLOCK_4 } from './careersBlock4';
import {
  CareerTrackCategory,
  DailyTask,
  HindiResource,
  ProjectDetails,
  RoadmapPhase,
  SchedulePace,
  TechCareerTrack,
} from '../types';
import { buildYoutubeSearchUrl } from '../utils/planMeta';

export const CAREER_TRACK_CATEGORIES: CareerTrackCategory[] = [
  'Software & Web',
  'AI & Data',
  'Cloud, DevOps & Security',
  'Hardware, Quant & Deep Tech',
  'Product, Design & Strategy',
];

export const ALL_40_TECH_CAREERS: TechCareerTrack[] = [
  ...CAREERS_BLOCK_1,
  ...CAREERS_BLOCK_2,
  ...CAREERS_BLOCK_3,
  ...CAREERS_BLOCK_4,
].sort((a, b) => a.rank - b.rank);

const LEGACY_ROLE_ID_ALIASES: Record<string, string> = {
  'ai-llm-engineer': 'generative-ai-engineer',
  'ai-agent-architect': 'generative-ai-engineer',
  'mlops-platform-engineer': 'mlops-engineer',
  'applied-ai-research-engineer': 'ai-ml-engineer',
  'computer-vision-multimodal': 'computer-vision-engineer',
  'ai-safety-guardrails': 'ai-security-engineer',
};

export function resolveCareerId(careerId: string): string {
  return LEGACY_ROLE_ID_ALIASES[careerId] || careerId;
}

export function getCareerTrackById(careerId: string): TechCareerTrack {
  const resolved = resolveCareerId(careerId);
  return (
    ALL_40_TECH_CAREERS.find((c) => c.id === resolved) ||
    ALL_40_TECH_CAREERS[0]
  );
}

export interface CareerPlanOption {
  id: SchedulePace;
  months: number;
  days: number;
  dailyMins: number;
  label: string;
  shortLabel: string;
  hoursLabel: string;
}

export const CAREER_PLAN_OPTIONS: CareerPlanOption[] = [
  { id: '20-months', months: 20, days: 600, dailyMins: 120, label: '20 Months ★', shortLabel: '20 mo', hoursLabel: '2.0h/day' },
  { id: '16-months', months: 16, days: 480, dailyMins: 150, label: '16 Months', shortLabel: '16 mo', hoursLabel: '2.5h/day' },
  { id: '14-months', months: 14, days: 420, dailyMins: 170, label: '14 Months', shortLabel: '14 mo', hoursLabel: '2.9h/day' },
  { id: '10-months', months: 10, days: 300, dailyMins: 215, label: '10 Months', shortLabel: '10 mo', hoursLabel: '3.6h/day' },
  { id: '6-months', months: 6, days: 180, dailyMins: 270, label: '6 Months', shortLabel: '6 mo', hoursLabel: '4.5h/day' },
];

export function getCareerPlanMeta(pace: SchedulePace): CareerPlanOption {
  const found = CAREER_PLAN_OPTIONS.find((opt) => opt.id === pace);
  if (found) return found;
  if (pace === '12-months') {
    return { id: '12-months', months: 12, days: 360, dailyMins: 200, label: '12 Months', shortLabel: '12 mo', hoursLabel: '3.3h/day' };
  }
  if (pace === '3-months') {
    return { id: '3-months', months: 3, days: 90, dailyMins: 360, label: '3 Months', shortLabel: '3 mo', hoursLabel: '6.0h/day' };
  }
  return CAREER_PLAN_OPTIONS[0];
}

const PACE_DAY_MINUTES: Record<SchedulePace, number> = {
  '20-months': 120,
  '16-months': 150,
  '14-months': 170,
  '12-months': 200,
  '10-months': 215,
  '6-months': 270,
  '3-months': 360,
  '2-hours-daily': 120,
};

function buildCareerProjectDetails(
  career: TechCareerTrack,
  phaseNumber: number,
  kind: 'Standard Resume' | 'Visionary Future',
  projectTitle: string
): ProjectDetails {
  const isVisionary = kind === 'Visionary Future';
  const phase = career.phases[phaseNumber - 1];
  const conceptTitles = (phase?.concepts || []).map((c) => c.title);

  return {
    id: `${career.id}-p${phaseNumber}-${isVisionary ? 'visionary' : 'standard'}`,
    title: projectTitle,
    category: kind,
    tagline: isVisionary
      ? `Next-gen ${career.title} capstone combining ${conceptTitles.slice(0, 2).join(' + ')} with production telemetry.`
      : `Interview-ready ${career.title} portfolio project applying ${conceptTitles.join(', ')}.`,
    problemStatement: isVisionary
      ? `Standard portfolio demos break under real scale, noisy inputs, and strict SLA/cost guardrails expected of senior ${career.title}s.`
      : `Hiring teams need verifiable proof that you can ship ${career.title} workflows end-to-end with tests and clean architecture.`,
    solutionArchitecture: [
      `Core Foundation: ${conceptTitles[0] || career.requiredSkills[0]}`,
      `Execution Layer: ${conceptTitles[1] || career.requiredSkills[1]}`,
      `Verification & Reliability: ${conceptTitles[2] || career.requiredSkills[2]}`,
    ],
    techStack: career.requiredSkills.slice(0, 5),
    noveltyFactor: isVisionary
      ? `Combines Phase ${phaseNumber} ${career.title} depth with automated verification and failure recovery.`
      : `Directly showcases ${career.title} hiring toolkit skills on GitHub and resume.`,
    resumeBullets: [
      `Engineered ${projectTitle} applying ${conceptTitles.slice(0, 2).join(' and ')} for ${career.topHiringSectors[0] || 'production'} workloads.`,
      `Validated reliability and edge-case resilience across ${career.requiredSkills.slice(0, 3).join(', ')}.`,
    ],
    githubReadmeSnippet: `# ${projectTitle}\n\nRole Track: #${career.rank} ${career.title} (Phase ${phaseNumber})\nCore Stack: ${career.requiredSkills.slice(0, 4).join(' | ')}\n`,
    keyMetrics: `Phase ${phaseNumber} Capstone · ${career.averageSalaryINR}`,
  };
}

const CAREER_ROADMAP_CACHE = new Map<string, RoadmapPhase[]>();
const CAREER_SCHEDULE_CACHE = new Map<string, DailyTask[]>();

export function generateCareerRoadmapPhases(careerId: string): RoadmapPhase[] {
  const resolved = resolveCareerId(careerId);
  const cached = CAREER_ROADMAP_CACHE.get(resolved);
  if (cached) return cached;

  const career = getCareerTrackById(resolved);
  const projectA =
    career.recommendedProjects[0] || `${career.title} Production Core System`;
  const projectB =
    career.recommendedProjects[1] || `${career.title} Next-Gen Capstone`;

  const phases = career.phases.map((phase) => {
    const phaseYoutube = career.youtubePlaylists.filter(
      (yt) => yt.phaseMapped === phase.phaseNumber
    );
    const resourcesSource =
      phaseYoutube.length > 0 ? phaseYoutube : career.youtubePlaylists;

    const hindiResources: HindiResource[] = resourcesSource.map((yt) => ({
      channelName: `${yt.channelName} (${yt.languageTag})`,
      channelUrl: yt.channelUrl,
      playlistTitle: yt.playlistTitle,
      playlistUrl: buildYoutubeSearchUrl(yt.playlistSearchQuery),
      hostName: yt.channelName,
      whyRecommended: yt.whyRecommended,
      hinglishTip: `Phase ${phase.phaseNumber} ke concepts cover karte waqt ${yt.channelName} ki playlist follow karein aur saath mein hands-on practice karein.`,
      tags: [career.category, yt.languageTag, `Phase ${phase.phaseNumber}`],
    }));

    return {
      id: `cr-${career.id}-phase-${phase.phaseNumber}`,
      phaseNumber: phase.phaseNumber,
      title: phase.title,
      hinglishTitle: phase.hinglishTitle,
      subtitle: `#${career.rank} ${career.title} · ${career.category}`,
      durationWeeks: phase.durationWeeks,
      overview: phase.overview,
      hinglishOverview: `${career.hinglishTitle}: ${phase.overview}`,
      concepts: phase.concepts.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        hinglishDesc: c.hinglishDesc,
        difficulty: c.difficulty,
        estHours: c.estHours,
      })),
      hindiResources,
      standardProject: buildCareerProjectDetails(
        career,
        phase.phaseNumber,
        'Standard Resume',
        `${projectA} — Phase ${phase.phaseNumber}`
      ),
      visionaryProject: buildCareerProjectDetails(
        career,
        phase.phaseNumber,
        'Visionary Future',
        `${projectB} — Phase ${phase.phaseNumber}`
      ),
      keyMilestones: phase.concepts.map((c) => `Master ${c.title}`),
    };
  });

  CAREER_ROADMAP_CACHE.set(resolved, phases);
  return phases;
}

export function generateCareerDailySchedule(
  careerId: string,
  pace: SchedulePace
): DailyTask[] {
  const resolved = resolveCareerId(careerId);
  const cacheKey = `${resolved}::${pace}`;
  const cached = CAREER_SCHEDULE_CACHE.get(cacheKey);
  if (cached) return cached;

  const career = getCareerTrackById(resolved);
  const planMeta = getCareerPlanMeta(pace);
  const dailyDurationMins = PACE_DAY_MINUTES[pace] || planMeta.dailyMins || 120;
  const totalDays = planMeta.days;
  const tasks: DailyTask[] = [];

  const totalPhaseWeeks =
    career.phases.reduce((sum, ph) => sum + Math.max(1, ph.durationWeeks || 1), 0) || 1;

  // Allocate exact days per phase proportionally so sum === totalDays
  const phaseDayCounts = career.phases.map((ph) =>
    Math.max(1, Math.round((Math.max(1, ph.durationWeeks || 1) / totalPhaseWeeks) * totalDays))
  );
  let diff = totalDays - phaseDayCounts.reduce((a, b) => a + b, 0);
  if (phaseDayCounts.length > 0 && diff !== 0) {
    phaseDayCounts[phaseDayCounts.length - 1] = Math.max(
      1,
      phaseDayCounts[phaseDayCounts.length - 1] + diff
    );
  }

  const FOCUS_ROTATION: Array<{
    focusArea: DailyTask['focusArea'];
    stageLabel: string;
    hinglishStageLabel: string;
  }> = [
    { focusArea: 'Concept', stageLabel: 'Core Intuition & Video Lecture', hinglishStageLabel: 'Core Intuition aur Video Lecture' },
    { focusArea: 'Coding', stageLabel: 'Hands-On Implementation Lab', hinglishStageLabel: 'Practical Implementation Lab' },
    { focusArea: 'Project', stageLabel: 'Edge Cases & Project Integration', hinglishStageLabel: 'Edge Cases aur Project Integration' },
    { focusArea: 'Revision', stageLabel: 'Active Recall & Interview Drill', hinglishStageLabel: 'Active Recall aur Mock Interview Drill' },
    { focusArea: 'Concept', stageLabel: 'Architecture Deep-Dive', hinglishStageLabel: 'Architecture Deep-Dive' },
    { focusArea: 'Coding', stageLabel: 'Optimization & Debugging Lab', hinglishStageLabel: 'Optimization aur Debugging Lab' },
    { focusArea: 'Project', stageLabel: 'Testing & Production Hardening', hinglishStageLabel: 'Testing aur Production Hardening' },
    { focusArea: 'Revision', stageLabel: 'Spaced Review & Capstone Checkpoint', hinglishStageLabel: 'Spaced Review aur Milestone Check' },
  ];

  let dayNumber = 1;

  career.phases.forEach((phase, phaseIdx) => {
    const phaseTotalDays = phaseDayCounts[phaseIdx] || 1;
    const concepts = phase.concepts;
    const phaseYoutubeList = career.youtubePlaylists.filter(
      (yt) => yt.phaseMapped === phase.phaseNumber
    );
    const ytPool =
      phaseYoutubeList.length > 0 ? phaseYoutubeList : career.youtubePlaylists;

    for (let i = 0; i < phaseTotalDays; i++) {
      const conceptIdx = Math.min(
        Math.floor((i / phaseTotalDays) * concepts.length),
        concepts.length - 1
      );
      const concept = concepts[conceptIdx] || concepts[0];
      const conceptDaysCount = Math.max(1, Math.round(phaseTotalDays / (concepts.length || 1)));
      const localDayInConcept = i % conceptDaysCount;
      const cycleWeek = Math.floor(localDayInConcept / 4) + 1;
      const rotation = FOCUS_ROTATION[localDayInConcept % FOCUS_ROTATION.length];

      const phaseYoutube =
        ytPool[(conceptIdx + phaseIdx) % Math.max(1, ytPool.length)] ||
        career.youtubePlaylists[0];
      const playlistLabel = phaseYoutube
        ? `${phaseYoutube.channelName} (${phaseYoutube.languageTag}): ${phaseYoutube.playlistTitle}`
        : `${career.title} Guided Video Playlist`;
      const playlistQuery = phaseYoutube
        ? phaseYoutube.playlistSearchQuery
        : `${career.title} ${phase.title} tutorial playlist`;

      const targetProject =
        conceptIdx % 2 === 0
          ? career.recommendedProjects[0] || `${career.title} Core Project`
          : career.recommendedProjects[1] || `${career.title} Portfolio Project`;

      const matchingInterview =
        career.interviewQuestions[(conceptIdx + localDayInConcept) % career.interviewQuestions.length];

      const sprintTag = cycleWeek > 1 ? ` · Sprint ${cycleWeek}` : '';

      let learningGoal = `${concept.description} Watch the curated playlist module and document core mental models in your notes.`;
      let hinglishGoal = `${concept.hinglishDesc} Curated YouTube video dekh kar apni bhasha mein crisp notes banayein.`;
      let handsOnTask = `Write a structured concept summary & architecture sketch for "${concept.title}" before coding.`;
      let quickCheckQuestion = concept.quickCheckQuestion;
      let quickCheckAnswer = concept.quickCheckAnswer;

      if (rotation.focusArea === 'Coding') {
        learningGoal = `Translate "${concept.title}" from theory into working, testable code: ${concept.handsOnTask}`;
        hinglishGoal = `Aaj bina tutorial dekhe "${concept.title}" ka practical task khud build aur verify karein.`;
        handsOnTask =
          cycleWeek > 1
            ? `Extend your earlier "${concept.title}" build with refactoring, benchmarks, and cleaner abstractions.`
            : concept.handsOnTask;
      } else if (rotation.focusArea === 'Project') {
        learningGoal = `Stress-test "${concept.title}" under real-world failure modes and integrate it into "${targetProject}".`;
        hinglishGoal = `Edge cases aur production failure traps test karke is skill ko "${targetProject}" mein integrate karein.`;
        handsOnTask = `Add automated checks, edge-case tests, and README architecture notes integrating "${concept.title}" into ${targetProject}.`;
        quickCheckQuestion = `In a ${career.title} interview, what is the biggest production pitfall when applying ${concept.title}?`;
        quickCheckAnswer = `${concept.quickCheckAnswer} Always validate boundary inputs, latency/cost impact, and observability before shipping.`;
      } else if (rotation.focusArea === 'Revision') {
        learningGoal = `Consolidate Phase ${phase.phaseNumber} (${phase.title}) with closed-book active recall, Feynman notes, and interview defense.`;
        hinglishGoal = `Notes band karke "${concept.title}" ko 60 seconds mein samjhayein aur interview Q&A practice karein.`;
        handsOnTask = `Explain "${concept.title}" in 5 bullet points from memory, then add a review flashcard and log one mistake to avoid.`;
        if (matchingInterview) {
          quickCheckQuestion = matchingInterview.question;
          quickCheckAnswer = matchingInterview.answer;
        }
      }

      tasks.push({
        dayNumber: dayNumber++,
        phaseId: `cr-${career.id}-phase-${phase.phaseNumber}`,
        phaseNumber: phase.phaseNumber,
        title: `${concept.title}: ${rotation.stageLabel}${sprintTag}`,
        hinglishTitle: `${concept.title}: ${rotation.hinglishStageLabel}${sprintTag}`,
        focusArea: rotation.focusArea,
        durationMins: dailyDurationMins,
        learningGoal,
        hinglishGoal,
        recommendedHindiPlaylist: playlistLabel,
        playlistSearchQuery: playlistQuery,
        handsOnTask,
        quickCheckQuestion,
        quickCheckAnswer,
      });
    }
  });

  CAREER_SCHEDULE_CACHE.set(cacheKey, tasks);
  return tasks;
}
