import {
  CareerConceptNode,
  CareerRoadmapPhase,
  CareerTrackCategory,
  CareerYoutubeResource,
  TechCareerTrack,
} from '../types';

export interface CareerTopicBlueprint {
  title: string;
  hinglish: string;
  desc: string;
  handsOn: string;
  q: string;
  a: string;
  diff?: 'Beginner' | 'Intermediate' | 'Advanced';
  hours?: number;
}

export interface CareerPhaseBlueprint {
  title: string;
  hinglishTitle: string;
  weeks: number;
  overview: string;
  topics: CareerTopicBlueprint[];
}

export interface RawCareerSpec {
  rank: number;
  id: string;
  category: CareerTrackCategory;
  title: string;
  hinglishTitle: string;
  salaryUSD: string;
  salaryINR: string;
  demandLevel: 'Exploding' | 'Very High' | 'High';
  responsibilities: string[];
  skills: string[];
  projects: string[];
  sectors: string[];
  interviews: Array<{
    q: string;
    a: string;
    hinglish: string;
  }>;
  youtube: Array<{
    channel: string;
    url: string;
    playlist: string;
    query: string;
    lang: 'Hindi / Hinglish' | 'English';
    phase: number;
    why: string;
  }>;
  phases: CareerPhaseBlueprint[];
}

export function buildCareerTrack(spec: RawCareerSpec): TechCareerTrack {
  const phases: CareerRoadmapPhase[] = spec.phases.map((ph, pIdx) => {
    const phaseNum = pIdx + 1;
    const concepts: CareerConceptNode[] = ph.topics.map((tp, tIdx) => ({
      id: `cr-${spec.id}-p${phaseNum}-c${tIdx + 1}`,
      title: tp.title,
      description: tp.desc,
      hinglishDesc: tp.hinglish,
      difficulty:
        tp.diff ||
        (phaseNum <= 2 ? 'Beginner' : phaseNum <= 4 ? 'Intermediate' : 'Advanced'),
      estHours: tp.hours || (phaseNum <= 2 ? 12 : phaseNum <= 4 ? 16 : 20),
      handsOnTask: tp.handsOn,
      quickCheckQuestion: tp.q,
      quickCheckAnswer: tp.a,
    }));

    return {
      phaseNumber: phaseNum,
      title: ph.title,
      hinglishTitle: ph.hinglishTitle,
      durationWeeks: ph.weeks,
      overview: ph.overview,
      concepts,
    };
  });

  const youtubePlaylists: CareerYoutubeResource[] = spec.youtube.map((yt) => ({
    channelName: yt.channel,
    channelUrl: yt.url,
    playlistTitle: yt.playlist,
    playlistSearchQuery: yt.query,
    languageTag: yt.lang,
    phaseMapped: yt.phase,
    whyRecommended: yt.why,
  }));

  return {
    rank: spec.rank,
    id: spec.id,
    category: spec.category,
    title: spec.title,
    hinglishTitle: spec.hinglishTitle,
    averageSalaryUSD: spec.salaryUSD,
    averageSalaryINR: spec.salaryINR,
    demandLevel: spec.demandLevel,
    coreResponsibilities: spec.responsibilities,
    requiredSkills: spec.skills,
    recommendedProjects: spec.projects,
    topHiringSectors: spec.sectors,
    interviewQuestions: spec.interviews.map((iq) => ({
      question: iq.q,
      answer: iq.a,
      hinglishExplanation: iq.hinglish,
    })),
    phases,
    youtubePlaylists,
  };
}
