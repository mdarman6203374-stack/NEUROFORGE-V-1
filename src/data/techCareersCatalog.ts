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

const PACE_DAY_MINUTES: Record<SchedulePace, number> = {
  '20-months': 120,
  '16-months': 150,
  '14-months': 170,
  '12-months': 195,
  '6-months': 240,
  '3-months': 320,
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

export function generateCareerRoadmapPhases(careerId: string): RoadmapPhase[] {
  const career = getCareerTrackById(careerId);
  const projectA =
    career.recommendedProjects[0] || `${career.title} Production Core System`;
  const projectB =
    career.recommendedProjects[1] || `${career.title} Next-Gen Capstone`;

  return career.phases.map((phase) => {
    const phaseYoutube = career.youtubePlaylists.filter(
      (yt) => yt.phaseMapped === phase.phaseNumber
    );
    const resourcesSource =
      phaseYoutube.length > 0 ? phaseYoutube : career.youtubePlaylists;

    const hindiResources: HindiResource[] = resourcesSource.map((yt) => ({
      channelName: `${yt.channelName} (${yt.languageTag})`,
      channelUrl: yt.channelUrl,
      playlistTitle: yt.playlistTitle,
      playlistUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        yt.playlistSearchQuery
      )}`,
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
}

export function generateCareerDailySchedule(
  careerId: string,
  pace: SchedulePace
): DailyTask[] {
  const career = getCareerTrackById(careerId);
  const dailyDurationMins = PACE_DAY_MINUTES[pace] || 120;
  const tasks: DailyTask[] = [];
  let dayNumber = 1;

  career.phases.forEach((phase, phaseIdx) => {
    const phaseYoutube =
      career.youtubePlaylists.find((yt) => yt.phaseMapped === phase.phaseNumber) ||
      career.youtubePlaylists[phaseIdx % career.youtubePlaylists.length] ||
      career.youtubePlaylists[0];

    const playlistLabel = phaseYoutube
      ? `${phaseYoutube.channelName} (${phaseYoutube.languageTag}): ${phaseYoutube.playlistTitle}`
      : `${career.title} Guided Video Playlist`;
    const playlistQuery = phaseYoutube
      ? phaseYoutube.playlistSearchQuery
      : `${career.title} ${phase.title} tutorial playlist`;

    phase.concepts.forEach((concept, cIdx) => {
      // Day 1 of concept: Concept Foundations & Video Lecture
      tasks.push({
        dayNumber: dayNumber++,
        phaseId: `cr-${career.id}-phase-${phase.phaseNumber}`,
        phaseNumber: phase.phaseNumber,
        title: `${concept.title}: Core Intuition & Architecture`,
        hinglishTitle: `${concept.title}: Core Intuition aur Video Lecture`,
        focusArea: 'Concept',
        durationMins: dailyDurationMins,
        learningGoal: `${concept.description} Watch the curated playlist module and map out core mental models in your study notes.`,
        hinglishGoal: `${concept.hinglishDesc} Curated YouTube video dekh kar apni bhasha mein crisp notes banayein.`,
        recommendedHindiPlaylist: playlistLabel,
        playlistSearchQuery: playlistQuery,
        handsOnTask: `Write a structured concept summary & architecture sketch for "${concept.title}" before touching code.`,
        quickCheckQuestion: concept.quickCheckQuestion,
        quickCheckAnswer: concept.quickCheckAnswer,
      });

      // Day 2 of concept: Hands-On Coding / Implementation Lab
      tasks.push({
        dayNumber: dayNumber++,
        phaseId: `cr-${career.id}-phase-${phase.phaseNumber}`,
        phaseNumber: phase.phaseNumber,
        title: `${concept.title}: Hands-On Implementation Lab`,
        hinglishTitle: `${concept.title}: Practical Implementation Lab`,
        focusArea: 'Coding',
        durationMins: dailyDurationMins,
        learningGoal: `Translate "${concept.title}" from theory into working, testable artifacts: ${concept.handsOnTask}`,
        hinglishGoal: `Aaj bina tutorial dekhe "${concept.title}" ka practical task khud build aur verify karein.`,
        recommendedHindiPlaylist: playlistLabel,
        playlistSearchQuery: playlistQuery,
        handsOnTask: concept.handsOnTask,
        quickCheckQuestion: concept.quickCheckQuestion,
        quickCheckAnswer: concept.quickCheckAnswer,
      });

      // Day 3 of concept: Edge Cases, Failure Modes & Project Integration
      const targetProject =
        cIdx % 2 === 0
          ? career.recommendedProjects[0] || `${career.title} Core Project`
          : career.recommendedProjects[1] || `${career.title} Portfolio Project`;

      tasks.push({
        dayNumber: dayNumber++,
        phaseId: `cr-${career.id}-phase-${phase.phaseNumber}`,
        phaseNumber: phase.phaseNumber,
        title: `${concept.title}: Edge Cases & Project Build`,
        hinglishTitle: `${concept.title}: Failure Modes aur Project Integration`,
        focusArea: 'Project',
        durationMins: dailyDurationMins,
        learningGoal: `Stress-test "${concept.title}" under real-world failure modes and integrate it into "${targetProject}".`,
        hinglishGoal: `Edge cases aur production failure traps test karke is skill ko "${targetProject}" mein integrate karein.`,
        recommendedHindiPlaylist: playlistLabel,
        playlistSearchQuery: playlistQuery,
        handsOnTask: `Add automated checks, edge-case tests, and README architecture notes integrating "${concept.title}" into ${targetProject}.`,
        quickCheckQuestion: `In a ${career.title} interview, what is the biggest production pitfall when applying ${concept.title}?`,
        quickCheckAnswer: `${concept.quickCheckAnswer} Always validate boundary inputs, latency/cost impact, and observability before shipping.`,
      });

      // Day 4 of concept: Active Recall, Interview Drill & Revision
      const matchingInterview =
        career.interviewQuestions[cIdx % career.interviewQuestions.length];

      tasks.push({
        dayNumber: dayNumber++,
        phaseId: `cr-${career.id}-phase-${phase.phaseNumber}`,
        phaseNumber: phase.phaseNumber,
        title: `${concept.title}: Active Recall & Interview Drill`,
        hinglishTitle: `${concept.title}: Revision aur Mock Interview Drill`,
        focusArea: 'Revision',
        durationMins: dailyDurationMins,
        learningGoal: `Consolidate Phase ${phase.phaseNumber} (${phase.title}) with closed-book active recall, Feynman summary, and mock interview defense.`,
        hinglishGoal: `Notes band karke "${concept.title}" ko 60 seconds mein samjhayein aur interview Q&A practice karein.`,
        recommendedHindiPlaylist: playlistLabel,
        playlistSearchQuery: playlistQuery,
        handsOnTask: `Explain "${concept.title}" in 5 bullet points from memory, then write clean review flashcards in your scratchpad.`,
        quickCheckQuestion: matchingInterview
          ? matchingInterview.question
          : concept.quickCheckQuestion,
        quickCheckAnswer: matchingInterview
          ? matchingInterview.answer
          : concept.quickCheckAnswer,
      });
    });
  });

  return tasks;
}
