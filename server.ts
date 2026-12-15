import express, { Request, Response } from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, LiveServerMessage, Modality, ThinkingLevel, Type } from '@google/genai';
import { v1Router, API_ENDPOINTS_CATALOG } from './src/api/v1Router';
import { ROADMAP_PHASES } from './src/data/roadmapData';
import {
  ALL_40_TECH_CAREERS,
  generateCareerRoadmapPhases,
  getCareerTrackById
} from './src/data/techCareersCatalog';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '35mb' }));

// Mount versioned REST API v1 and discovery index
app.use('/api/v1', v1Router);
app.get('/api', (_req: Request, res: Response) => {
  res.json({
    name: 'TensorPlay AI Engineering Playground API',
    version: '1.0.0',
    v1Base: '/api/v1',
    endpoints: API_ENDPOINTS_CATALOG,
  });
});

// Lazily initialize shared Gemini SDK client so non-Gemini /api/* routes (health, v1, backup)
// never crash on cold start if GEMINI_API_KEY is not yet configured in Vercel Environment Variables.
let _aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!_aiClient) {
    _aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return _aiClient;
}

const ai: GoogleGenAI = new Proxy({} as GoogleGenAI, {
  get(_target, prop) {
    const client = getAiClient() as any;
    const value = client[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

// Chatbot role system instructions
const SYSTEM_INSTRUCTION = `You are "TensorMentor", an elite Principal AI Engineer and dedicated interactive learning mentor on the TensorPlay AI platform.
Your mission is to guide learners to achieve world-class AI engineering mastery across Mathematics, Classical ML, Deep Learning, Transformer Architectures, Production RAG, Autonomous Multi-Agent Swarms, Fine-Tuning & Quantization, MLOps, and 2025-2028 Future Frontiers (Reasoning models, Test-Time Compute, Edge SLMs).

Guidelines:
1. Be technical, accurate, encouraging, and razor-sharp.
2. Provide clean, production-grade Python/TypeScript code examples when asked.
3. If the user asks in Hindi or Hinglish, explain intuitively in Hinglish (Roman Hindi + clear technical English terms) with practical analogies.
4. When relevant web search is used, synthesize up-to-date facts accurately.
5. Emphasize first-principles understanding, avoiding superficial hand-waving.`;

/**
 * 24/7 AI Tutor & Multi-Turn Mentor API (gemini-4-hydrogen + automatic fallback to gemini-3.1-flash-lite)
 */
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const {
      messages, // Array of { role: 'user' | 'model', content: string }
      model = 'gemini-4-hydrogen',
      enableSearchGrounding = false,
      highThinking = true,
      userRole = 'socratic-tutor',
      learnerContext = null,
    } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    // Use free-tier-compatible active models by default
    let selectedModel = model;
    if (
      selectedModel !== 'gemini-4-hydrogen' &&
      selectedModel !== 'gemini-3.1-flash-lite'
    ) {
      selectedModel = 'gemini-4-hydrogen';
    }

    // Role-specific custom prompt augmentation
    let roleSystemInstruction = SYSTEM_INSTRUCTION;
    if (userRole === 'socratic-tutor') {
      roleSystemInstruction += `\nRole Focus: 24/7 Personal AI Tutor. Explain step-by-step from intuition to equations & runnable code. End explanations with a quick comprehension check or next micro-exercise so the student learns actively anytime day or night.`;
    } else if (userRole === 'interview-coach') {
      roleSystemInstruction += `\nRole Focus: Technical Interviewer. Grill the student on AI Engineering concepts, ask follow-up questions on trade-offs (e.g. latency vs. quality, quantization loss, attention complexity), and critique their answers constructively.`;
    } else if (userRole === 'code-architect') {
      roleSystemInstruction += `\nRole Focus: System & Code Architect. Focus on robust production code, scalable architecture diagrams (ASCII/Markdown), latency optimization, and memory constraints.`;
    } else if (userRole === 'general') {
      roleSystemInstruction += `\nRole Focus: Principal AI Mentor. Provide thorough, structured first-principles answers with clear intuition, equations, and code.`;
    }

    if (learnerContext && typeof learnerContext === 'object') {
      roleSystemInstruction += `\n\nStudent Progress Context:\n- Preferred Language: ${learnerContext.language || 'hinglish'}\n- Active Study Timeline: ${learnerContext.pace || '20-months'}\n- Completed Concepts: ${learnerContext.completedConceptsCount ?? 0} / ${learnerContext.totalConceptsCount ?? 0}\n- Completed Days: ${learnerContext.completedDaysCount ?? 0}\n- Current Streak: ${learnerContext.currentStreak ?? 0} days`;
    }

    // Normalize & sanitize conversation turns so Gemini always receives valid alternating user/model turns starting with user
    const rawNormalized = messages
      .map((m: { role?: string; content?: string; isLocalOnly?: boolean }) => {
        if (m?.isLocalOnly) return null;
        const text = String(m?.content || '').trim();
        if (!text) return null;
        return {
          role: m.role === 'model' ? ('model' as const) : ('user' as const),
          text,
        };
      })
      .filter((item): item is { role: 'user' | 'model'; text: string } => Boolean(item));

    // Strip leading 'model' greeting messages so contents always starts with a 'user' turn
    while (rawNormalized.length > 0 && rawNormalized[0].role === 'model') {
      rawNormalized.shift();
    }

    if (rawNormalized.length === 0) {
      res.status(400).json({ error: 'At least one user message is required.' });
      return;
    }

    // Merge consecutive same-role messages and cap at last 24 turns
    const mergedTurns: Array<{ role: 'user' | 'model'; text: string }> = [];
    for (const turn of rawNormalized.slice(-24)) {
      const prev = mergedTurns[mergedTurns.length - 1];
      if (prev && prev.role === turn.role) {
        prev.text = `${prev.text}\n\n${turn.text}`;
      } else {
        mergedTurns.push({ ...turn });
      }
    }

    const contents = mergedTurns.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    // Build deduplicated fallback sequence with thinking & search safeguards
    const rawAttempts: Array<{ modelName: string; useSearch: boolean; useThinking: boolean }> = [];
    const wantThinking = highThinking !== false;
    if (enableSearchGrounding && selectedModel === 'gemini-4-hydrogen') {
      rawAttempts.push({ modelName: 'gemini-4-hydrogen', useSearch: true, useThinking: wantThinking });
    }
    rawAttempts.push({
      modelName: selectedModel,
      useSearch: false,
      useThinking: selectedModel === 'gemini-4-hydrogen' && wantThinking,
    });
    if (selectedModel === 'gemini-4-hydrogen' && wantThinking) {
      rawAttempts.push({ modelName: 'gemini-4-hydrogen', useSearch: false, useThinking: false });
    }
    if (selectedModel !== 'gemini-3.1-flash-lite') {
      rawAttempts.push({ modelName: 'gemini-3.1-flash-lite', useSearch: false, useThinking: false });
    } else {
      rawAttempts.push({ modelName: 'gemini-4-hydrogen', useSearch: false, useThinking: false });
    }

    const seenKeys = new Set<string>();
    const attempts = rawAttempts.filter((a) => {
      const key = `${a.modelName}:${a.useSearch}:${a.useThinking}`;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });

    let response: any = null;
    let modelUsed = selectedModel;
    let lastError: any = null;

    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      try {
        const config: any = {
          systemInstruction: roleSystemInstruction,
        };
        if (attempt.useSearch) {
          config.tools = [{ googleSearch: {} }];
        }
        if (attempt.modelName === 'gemini-4-hydrogen' && attempt.useThinking) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
        }

        response = await ai.models.generateContent({
          model: attempt.modelName,
          contents,
          config,
        });
        modelUsed = attempt.modelName;
        break;
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err || '');
        const isQuotaOrRate = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
        console.warn(
          `Gemini attempt failed (${attempt.modelName}, search=${attempt.useSearch}, thinking=${attempt.useThinking}):`,
          isQuotaOrRate ? '429 RESOURCE_EXHAUSTED' : msg
        );
        if (i < attempts.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 300 * (i + 1)));
        }
      }
    }

    if (!response) {
      const errMsg = String(lastError?.message || 'Gemini API request failed');
      const isQuota = errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED');
      const isAuth =
        errMsg.includes('403') ||
        errMsg.includes('400') ||
        errMsg.includes('PERMISSION_DENIED') ||
        errMsg.includes('API_KEY_INVALID') ||
        errMsg.includes('API key');
      if (isQuota) {
        res.status(429).json({
          error:
            'Gemini API rate limit or free-tier quota was reached. Please wait a few seconds and retry, or configure a billing-enabled API key in Settings > Secrets.',
          code: 'RESOURCE_EXHAUSTED',
        });
        return;
      }
      if (isAuth) {
        res.status(403).json({
          error:
            'Gemini API key permission issue. Please verify your API key in Settings > Secrets.',
          code: 'PERMISSION_DENIED',
        });
        return;
      }
      res.status(502).json({
        error: `Unable to reach the AI Tutor right now (${errMsg.slice(0, 140)}). Please try again.`,
      });
      return;
    }

    const replyText =
      response.text ||
      'Hello! I am online and ready to help. What AI or ML topic should we explore right now?';

    // Extract search grounding sources if present
    const sources: Array<{ title: string; url: string }> = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (Array.isArray(groundingChunks)) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || chunk.web.uri,
            url: chunk.web.uri,
          });
        }
      });
    }

    res.json({
      reply: replyText,
      modelUsed,
      sources,
    });
  } catch (error: any) {
    console.error('Gemini Chat API Error:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate response from Gemini',
    });
  }
});

/**
 * Concept Quick Quiz Generator API (5 MCQs for a given Roadmap Concept ID via Gemini)
 */
app.post('/api/quiz/generate', async (req: Request, res: Response) => {
  try {
    const { conceptId, language = 'english' } = req.body || {};

    if (!conceptId || typeof conceptId !== 'string') {
      res.status(400).json({ error: 'conceptId is required' });
      return;
    }

    let matchedConcept: {
      id: string;
      title: string;
      description: string;
      hinglishDesc?: string;
      difficulty: string;
    } | null = null;
    let matchedPhase: { phaseNumber: number; title: string } | null = null;
    let matchedTrackTitle = 'AI Engineering';

    for (const phase of ROADMAP_PHASES) {
      const found = phase.concepts.find((c) => c.id === conceptId);
      if (found) {
        matchedConcept = found;
        matchedPhase = { phaseNumber: phase.phaseNumber, title: phase.title };
        break;
      }
    }

    if (!matchedConcept || !matchedPhase) {
      for (const career of ALL_40_TECH_CAREERS) {
        for (const phase of career.phases) {
          const found = phase.concepts.find((c) => c.id === conceptId);
          if (found) {
            matchedConcept = {
              id: found.id,
              title: found.title,
              description: found.description,
              hinglishDesc: found.hinglishDesc,
              difficulty: found.difficulty
            };
            matchedPhase = { phaseNumber: phase.phaseNumber, title: phase.title };
            matchedTrackTitle = career.title;
            break;
          }
        }
        if (matchedConcept) break;
      }
    }

    if (!matchedConcept || !matchedPhase) {
      res.status(404).json({ error: `Concept ID '${conceptId}' was not found in the roadmap.` });
      return;
    }

    const langDirective =
      language === 'hinglish'
        ? 'Write clear technical questions in English with helpful intuitive explanations (optionally adding brief Hinglish clarity where natural).'
        : 'Write crisp, interview-grade technical questions and explanations in English.';

    const prompt = `Generate a 5-question multiple-choice quiz to test deep understanding of this ${matchedTrackTitle} concept:
- Track: ${matchedTrackTitle}
- Phase ${matchedPhase.phaseNumber}: ${matchedPhase.title}
- Concept ID: ${matchedConcept.id}
- Concept Title: ${matchedConcept.title}
- Difficulty: ${matchedConcept.difficulty}
- Core Topics: ${matchedConcept.description}

Requirements:
1. Return exactly 5 distinct multiple-choice questions ranging from core intuition to practical edge cases or engineering trade-offs.
2. Each question must have exactly 4 plausible options and 1 unambiguous correct answer (correctIndex 0-3).
3. Include a concise 1-2 sentence explanation for why the correct answer is right.
4. ${langDirective}`;

    const attempts: Array<{ modelName: string; useHighThinking: boolean }> = [
      { modelName: 'gemini-4-hydrogen', useHighThinking: true },
      { modelName: 'gemini-3.1-flash-lite', useHighThinking: false }
    ];

    let response: any = null;
    let modelUsed = 'gemini-4-hydrogen';
    let lastError: any = null;

    for (const attempt of attempts) {
      try {
        const config: any = {
          systemInstruction:
            'You are a Principal AI Engineering Examiner creating accurate, unambiguous 5-question technical multiple-choice quizzes in strict JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING }
                  },
                  required: ['id', 'question', 'options', 'correctIndex', 'explanation']
                }
              }
            },
            required: ['questions']
          }
        };

        if (attempt.useHighThinking) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
        }

        response = await ai.models.generateContent({
          model: attempt.modelName,
          contents: prompt,
          config
        });
        modelUsed = attempt.modelName;
        break;
      } catch (err: any) {
        lastError = err;
        console.warn(`Quick Quiz Gemini attempt failed (${attempt.modelName}):`, err?.message || err);
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }

    if (!response) {
      const errMsg = String(lastError?.message || 'Gemini quiz generation failed');
      const isQuota = errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED');
      if (isQuota) {
        res.status(429).json({
          error:
            'Gemini API rate limit or free-tier quota was reached while generating the quiz. Please wait a few seconds and retry.',
          code: 'RESOURCE_EXHAUSTED'
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to generate quiz questions from Gemini right now. Please try again.'
      });
      return;
    }

    const rawJson = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawJson);
    const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];

    const normalizedQuestions = rawQuestions.slice(0, 5).map((q: any, idx: number) => {
      const opts = Array.isArray(q?.options)
        ? q.options.slice(0, 4).map((o: any) => String(o))
        : [];
      while (opts.length < 4) {
        opts.push(`Option ${String.fromCharCode(65 + opts.length)}`);
      }
      const rawIdx = Number(q?.correctIndex);
      const safeIdx = Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx <= 3 ? rawIdx : 0;

      return {
        id: String(q?.id || `q-${idx + 1}`),
        question: String(q?.question || `Question ${idx + 1}`),
        options: opts,
        correctIndex: safeIdx,
        explanation: String(
          q?.explanation || 'Review the core concept summary in this roadmap phase.'
        )
      };
    });

    if (normalizedQuestions.length === 0) {
      res.status(502).json({ error: 'Gemini returned an empty quiz payload. Please retry.' });
      return;
    }

    res.json({
      ok: true,
      conceptId: matchedConcept.id,
      conceptTitle: matchedConcept.title,
      phaseNumber: matchedPhase.phaseNumber,
      phaseTitle: matchedPhase.title,
      modelUsed,
      questions: normalizedQuestions
    });
  } catch (error: any) {
    console.error('Quick Quiz API Error:', error);
    res.status(500).json({
      error: error?.message || 'Failed to generate Quick Quiz from Gemini'
    });
  }
});

/**
 * AI Mock Technical & System Design Interviewer (Scoped to unlocked completedConcepts)
 */
app.post('/api/interview/ask', async (req: Request, res: Response) => {
  try {
    const {
      completedConcepts = [],
      focusConceptId = '',
      roleTarget = 'AI / LLM Engineer',
      mode = 'system-design',
      language = 'english',
      previousQuestions = []
    } = req.body || {};

    const unlockedIds = new Set(Array.isArray(completedConcepts) ? completedConcepts.map(String) : []);
    const unlockedDetails: Array<{ id: string; title: string; phaseTitle: string; description: string }> = [];

    for (const phase of ROADMAP_PHASES) {
      for (const c of phase.concepts) {
        if (unlockedIds.has(c.id)) {
          unlockedDetails.push({
            id: c.id,
            title: c.title,
            phaseTitle: `Phase ${phase.phaseNumber}: ${phase.title}`,
            description: c.description
          });
        }
      }
    }

    const targetedPool =
      focusConceptId && typeof focusConceptId === 'string'
        ? unlockedDetails.filter((d) => d.id === focusConceptId)
        : unlockedDetails;
    const effectivePool = targetedPool.length > 0 ? targetedPool : unlockedDetails;

    const scopeSummary =
      effectivePool.length > 0
        ? effectivePool
            .map((d) => `- [${d.id}] ${d.title} (${d.phaseTitle}): ${d.description}`)
            .join('\n')
        : '- [p0-1] Linear Algebra: Vectors, Matrices, Eigenvalues & SVD\n- [p0-2] Multivariable Calculus & Gradient Descent';

    const avoidList =
      Array.isArray(previousQuestions) && previousQuestions.length > 0
        ? `\nDo NOT repeat these recently asked questions:\n${previousQuestions.slice(0, 6).map((q: string) => `- ${q}`).join('\n')}`
        : '';

    const prompt = `Generate ONE realistic ${mode === 'system-design' ? 'AI System Design' : 'Deep Technical'} mock interview question for a candidate targeting "${roleTarget}".

CRITICAL CONSTRAINT: Ask strictly ONLY about concepts present in the candidate's UNLOCKED Syllabus below. Do not ask about unstudied topics!
Unlocked Concepts:
${scopeSummary}
${avoidList}

Requirements:
- Make it scenario-based and engineering-focused (e.g., scale constraints, failure modes, trade-offs, memory/latency math).
- Return focusConceptId matching one of the bracketed IDs above (e.g. "${effectivePool[0]?.id || 'p0-1'}").
- Language: ${language === 'hinglish' ? 'Crisp technical English question with optional brief Hinglish scenario framing.' : 'Crisp staff-engineer interview English.'}`;

    const attempts = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let response: any = null;
    let modelUsed = 'gemini-4-hydrogen';
    let lastError: any = null;

    for (const modelName of attempts) {
      try {
        const config: any = {
          systemInstruction:
            'You are a Staff AI Engineer conducting a rigorous technical interview strictly calibrated to the candidate syllabus in JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              focusConceptId: { type: Type.STRING },
              focusConceptTitle: { type: Type.STRING },
              constraints: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              hint: { type: Type.STRING }
            },
            required: ['question', 'focusConceptId', 'focusConceptTitle', 'constraints', 'hint']
          }
        };
        if (modelName === 'gemini-4-hydrogen') {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
        }
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config,
        });
        modelUsed = modelName;
        break;
      } catch (err: any) {
        lastError = err;
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (!response) {
      const msg = String(lastError?.message || 'Failed to generate interview question');
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({ error: 'Gemini API rate limit reached. Wait a moment and retry.' });
        return;
      }
      res.status(502).json({ error: 'Unable to generate mock interview question right now.' });
      return;
    }

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      ok: true,
      modelUsed,
      unlockedCount: unlockedDetails.length,
      promptData: {
        question: String(parsed.question || 'Explain the core trade-offs in your unlocked AI concept.'),
        focusConceptId: String(parsed.focusConceptId || unlockedDetails[0]?.id || 'p0-1'),
        focusConceptTitle: String(parsed.focusConceptTitle || unlockedDetails[0]?.title || 'AI Foundations'),
        constraints: Array.isArray(parsed.constraints) ? parsed.constraints.map(String).slice(0, 4) : [],
        hint: String(parsed.hint || 'Walk through assumptions, bottlenecks, and concrete failure modes.')
      }
    });
  } catch (error: any) {
    console.error('Interview Ask Error:', error);
    res.status(500).json({ error: error?.message || 'Failed to create interview question' });
  }
});

app.post('/api/interview/evaluate', async (req: Request, res: Response) => {
  try {
    const {
      question,
      focusConceptTitle = '',
      answerText,
      language = 'english'
    } = req.body || {};

    if (!question || !answerText || typeof answerText !== 'string' || answerText.trim().length < 20) {
      res.status(400).json({ error: 'Please write a structured engineering answer (at least 20 characters).' });
      return;
    }

    const prompt = `Evaluate this AI Engineering mock interview answer.

Question (${focusConceptTitle}):
"${String(question)}"

Candidate Answer:
"""
${answerText.trim()}
"""

Score strictly on 3 axes (0-100 each):
1. depthScore: Engineering depth, concrete mechanisms, math/memory/latency awareness.
2. edgeCasesScore: Failure modes, scaling bottlenecks, trade-offs, boundary conditions.
3. clarityScore: Structure, precision, communication polish.

Also provide:
- overallVerdict: Crisp 4-8 word hiring-bar signal (e.g. "Strong Mid-Level Signal · Needs Scale Metrics")
- strongPoints: 2-3 strengths
- missedPoints: 2-3 critical angles or edge cases missed
- followUpQuestion: 1 sharp realistic follow-up question probing deeper into their answer
- modelOutline: A concise 3-4 sentence senior-engineer reference outline.
Language: ${language === 'hinglish' ? 'Clear technical English with natural Hinglish coaching tips where helpful.' : 'Concise senior engineering English.'}`;

    const attempts = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let response: any = null;
    let modelUsed = 'gemini-4-hydrogen';
    let lastError: any = null;

    for (const modelName of attempts) {
      try {
        const config: any = {
          systemInstruction:
            'You are a Principal AI Interview Bar-Raiser returning strict calibrated interview feedback in JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              depthScore: { type: Type.INTEGER },
              edgeCasesScore: { type: Type.INTEGER },
              clarityScore: { type: Type.INTEGER },
              overallVerdict: { type: Type.STRING },
              strongPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              missedPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              followUpQuestion: { type: Type.STRING },
              modelOutline: { type: Type.STRING }
            },
            required: [
              'depthScore',
              'edgeCasesScore',
              'clarityScore',
              'overallVerdict',
              'strongPoints',
              'missedPoints',
              'followUpQuestion',
              'modelOutline'
            ]
          }
        };
        if (modelName === 'gemini-4-hydrogen') {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
        }
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config,
        });
        modelUsed = modelName;
        break;
      } catch (err: any) {
        lastError = err;
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (!response) {
      const msg = String(lastError?.message || 'Evaluation failed');
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({ error: 'Gemini API rate limit reached. Please retry shortly.' });
        return;
      }
      res.status(502).json({ error: 'Unable to evaluate interview answer right now.' });
      return;
    }

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const clamp = (n: any) => Math.min(100, Math.max(0, Math.round(Number(n) || 60)));

    res.json({
      ok: true,
      modelUsed,
      evaluation: {
        depthScore: clamp(parsed.depthScore),
        edgeCasesScore: clamp(parsed.edgeCasesScore),
        clarityScore: clamp(parsed.clarityScore),
        overallVerdict: String(parsed.overallVerdict || 'Evaluated'),
        strongPoints: Array.isArray(parsed.strongPoints) ? parsed.strongPoints.map(String).slice(0, 4) : [],
        missedPoints: Array.isArray(parsed.missedPoints) ? parsed.missedPoints.map(String).slice(0, 4) : [],
        followUpQuestion: String(parsed.followUpQuestion || ''),
        modelOutline: String(parsed.modelOutline || '')
      }
    });
  } catch (error: any) {
    console.error('Interview Evaluate Error:', error);
    res.status(500).json({ error: error?.message || 'Failed to evaluate interview response' });
  }
});

/**
 * Backend Progress Backup Snapshot API
 * Generates a structured JSON snapshot with integrity metadata and validates imported backups
 */
app.post('/api/backup/create', (req: Request, res: Response) => {
  try {
    const {
      pace = '20-months',
      completedConcepts = [],
      completedDays = [],
      streakState = null,
      reminderConfig = null,
      language = 'hinglish',
      userEmail = null,
    } = req.body || {};

    if (!Array.isArray(completedConcepts) || !Array.isArray(completedDays)) {
      res.status(400).json({ error: 'Invalid progress arrays in backup payload' });
      return;
    }

    const createdAt = new Date().toISOString();
    const payload = {
      app: 'TensorPlay AI Interactive Playground',
      schemaVersion: 2,
      createdAt,
      storageBackend: 'firebase-firestore',
      userEmail,
      data: {
        pace,
        language,
        completedConcepts: Array.from(new Set(completedConcepts.map(String))),
        completedDays: Array.from(new Set(completedDays.map(Number).filter((n: number) => Number.isFinite(n)))),
        streakState,
        reminderConfig,
      },
    };

    res.json({
      ok: true,
      backup: payload,
      stats: {
        conceptsCount: payload.data.completedConcepts.length,
        daysCount: payload.data.completedDays.length,
        createdAt,
      },
    });
  } catch (error: any) {
    console.error('Backup creation failed:', error);
    res.status(500).json({ error: error.message || 'Failed to create backup snapshot' });
  }
});

app.post('/api/backup/validate', (req: Request, res: Response) => {
  try {
    const candidate = req.body?.backup ?? req.body;
    const data = candidate?.data ?? candidate;

    if (!data || !Array.isArray(data.completedConcepts) || !Array.isArray(data.completedDays)) {
      res.status(400).json({ valid: false, error: 'Backup file missing completedConcepts or completedDays arrays' });
      return;
    }

    const sanitized = {
      pace: typeof data.pace === 'string' ? data.pace : '20-months',
      language: data.language === 'english' ? 'english' : 'hinglish',
      completedConcepts: Array.from(new Set(data.completedConcepts.map(String))),
      completedDays: Array.from(
        new Set(data.completedDays.map(Number).filter((n: number) => Number.isFinite(n) && n >= 1))
      ),
      streakState: data.streakState && typeof data.streakState === 'object' ? data.streakState : null,
      reminderConfig: data.reminderConfig && typeof data.reminderConfig === 'object' ? data.reminderConfig : null,
    };

    res.json({
      valid: true,
      data: sanitized,
    });
  } catch (error: any) {
    res.status(400).json({ valid: false, error: error.message || 'Invalid backup format' });
  }
});

/**
 * Gemini Intelligence 2: ML Dataset Leakage & Preprocessing Auditor (/api/dataset/audit)
 */
app.post('/api/dataset/audit', async (req: Request, res: Response) => {
  try {
    const {
      datasetName = 'Dataset',
      targetColumn = '',
      totalRows = 0,
      duplicateCount = 0,
      columnsSummary = [],
      sampleCsvHead = '',
      pythonCode = '',
      language = 'english',
    } = req.body || {};

    if (!targetColumn || !Array.isArray(columnsSummary)) {
      res.status(400).json({ error: 'targetColumn and columnsSummary are required' });
      return;
    }

    const langDirective =
      language === 'hinglish'
        ? 'Write verdict, findings, and interviewCoachTip in crisp Hinglish (technical ML terms in English + intuitive Roman Hindi explanation).'
        : 'Write crisp senior ML engineering English.';

    const prompt = `Perform an expert Machine Learning Data Quality & Train/Test Leakage Audit on this dataset and preprocessing script.

Dataset: ${datasetName}
Target Column: ${targetColumn}
Total Rows: ${totalRows} | Exact Duplicate Rows: ${duplicateCount}

Column Profiles:
${JSON.stringify(columnsSummary.slice(0, 18), null, 2)}

CSV Preview (first rows):
${String(sampleCsvHead).slice(0, 1400)}

User's Current Python Preprocessing Script:
\`\`\`python
${String(pythonCode).slice(0, 2000)}
\`\`\`

Tasks:
1. Identify subtle target leakage, post-event columns, ID memorization risks, skewed/outlier corruption, or train/test split mistakes (both in the CSV features and in the Python script).
2. Recommend an ordered leak-free preprocessing pipeline (split first -> fit imputer/IQR/scaler strictly on X_train -> transform X_test).
3. Provide a clean, executable pure-Python + NumPy snippet tailored specifically to these exact CSV headers ("${columnsSummary.map((c: any) => c.name).slice(0, 8).join(', ')}") using \`DATASET_CSV\` so it runs immediately in the browser Pyodide runner without sklearn dependency errors if possible (or standard csv + numpy).
4. ${langDirective}`;

    const attempts: Array<{ modelName: string; useHighThinking: boolean }> = [
      { modelName: 'gemini-4-hydrogen', useHighThinking: true },
      { modelName: 'gemini-3.1-flash-lite', useHighThinking: false },
    ];

    let response: any = null;
    let modelUsed = 'gemini-4-hydrogen';
    let lastError: any = null;

    for (const attempt of attempts) {
      try {
        const config: any = {
          systemInstruction:
            'You are a Principal ML Data Engineer auditing datasets and Python pipelines for target leakage, train/test contamination, and data corruption in strict JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              leakageRiskLevel: { type: Type.STRING },
              detectedFindings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              preprocessingSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              cleanPythonSnippet: { type: Type.STRING },
              interviewCoachTip: { type: Type.STRING },
            },
            required: [
              'verdict',
              'leakageRiskLevel',
              'detectedFindings',
              'preprocessingSteps',
              'cleanPythonSnippet',
              'interviewCoachTip',
            ],
          },
        };
        if (attempt.useHighThinking) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
        }
        response = await ai.models.generateContent({
          model: attempt.modelName,
          contents: prompt,
          config,
        });
        modelUsed = attempt.modelName;
        break;
      } catch (err: any) {
        lastError = err;
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (!response) {
      const msg = String(lastError?.message || 'Dataset audit failed');
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({ error: 'Gemini API rate limit reached. Please retry in a moment.' });
        return;
      }
      if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(403).json({ error: 'Gemini API key error. Check Settings > Secrets.' });
        return;
      }
      res.status(502).json({ error: 'Unable to audit dataset with Gemini right now.' });
      return;
    }

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      ok: true,
      modelUsed,
      audit: {
        verdict: String(parsed.verdict || 'Audit Complete'),
        leakageRiskLevel: String(parsed.leakageRiskLevel || 'Moderate'),
        detectedFindings: Array.isArray(parsed.detectedFindings)
          ? parsed.detectedFindings.map(String).slice(0, 6)
          : [],
        preprocessingSteps: Array.isArray(parsed.preprocessingSteps)
          ? parsed.preprocessingSteps.map(String).slice(0, 6)
          : [],
        cleanPythonSnippet: String(parsed.cleanPythonSnippet || ''),
        interviewCoachTip: String(parsed.interviewCoachTip || ''),
      },
    });
  } catch (error: any) {
    console.error('Dataset Audit Error:', error);
    res.status(500).json({ error: error?.message || 'Failed to audit dataset with Gemini' });
  }
});

/**
 * Gemini Intelligence 3: Normalized Database Schema, SQL & Analytics Assistant (/api/database/insights)
 */
app.post('/api/database/insights', async (req: Request, res: Response) => {
  try {
    const {
      tableName = '',
      tier = 'firestore',
      primaryKey = '',
      tableDescription = '',
      columns = [],
      sampleRows = [],
      allTableNames = [],
      userPrompt = 'Generate PostgreSQL DDL with foreign keys and an analytical Pandas snippet for this CSV table.',
      language = 'english',
    } = req.body || {};

    if (!tableName || !Array.isArray(columns)) {
      res.status(400).json({ error: 'tableName and columns array are required' });
      return;
    }

    const langDirective =
      language === 'hinglish'
        ? 'Write summary and modelingNote in clear Hinglish (technical SQL/DB terms in English + intuitive Roman Hindi).'
        : 'Write crisp senior data-engineering English.';

    const prompt = `You are a Principal Data Architect helping a developer work with the normalized 1NF CSV export tables from TensorPlay AI.

Active Table: ${tableName}.csv (${tier} tier · Primary Key: ${primaryKey})
Description: ${tableDescription}
Columns Schema:
${JSON.stringify(columns.slice(0, 25), null, 2)}

Sample Rows (truncated for privacy/size):
${JSON.stringify(sampleRows.slice(0, 8), null, 2)}

Related Tables Available in Export Bundle:
${Array.isArray(allTableNames) ? allTableNames.slice(0, 35).join(', ') : ''}

User Request:
"${String(userPrompt).slice(0, 600)}"

Requirements:
1. Give a crisp engineering answer addressing the user's exact request (summary).
2. Provide clean PostgreSQL SQL (CREATE TABLE or analytical SELECT/JOIN query referencing related tables where useful) in sqlQuery.
3. Provide clean Python pandas code loading "${tableName}.csv" (e.g. pd.read_csv(...)) for inspection or joins in pandasCode.
4. Provide one practical schema/indexing or data quality note in modelingNote.
5. ${langDirective}`;

    const attempts: Array<{ modelName: string; useHighThinking: boolean }> = [
      { modelName: 'gemini-4-hydrogen', useHighThinking: true },
      { modelName: 'gemini-3.1-flash-lite', useHighThinking: false },
    ];

    let response: any = null;
    let modelUsed = 'gemini-4-hydrogen';
    let lastError: any = null;

    for (const attempt of attempts) {
      try {
        const config: any = {
          systemInstruction:
            'You are a Principal Relational Database & Data Engineering Architect generating accurate PostgreSQL DDL/queries and Pandas scripts in strict JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              sqlQuery: { type: Type.STRING },
              pandasCode: { type: Type.STRING },
              modelingNote: { type: Type.STRING },
            },
            required: ['summary', 'sqlQuery', 'pandasCode', 'modelingNote'],
          },
        };
        if (attempt.useHighThinking) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
        }
        response = await ai.models.generateContent({
          model: attempt.modelName,
          contents: prompt,
          config,
        });
        modelUsed = attempt.modelName;
        break;
      } catch (err: any) {
        lastError = err;
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (!response) {
      const msg = String(lastError?.message || 'Database insights failed');
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({ error: 'Gemini API rate limit reached. Wait a moment and retry.' });
        return;
      }
      if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(403).json({ error: 'Gemini API key error. Check Settings > Secrets.' });
        return;
      }
      res.status(502).json({ error: 'Unable to query Gemini Schema Assistant right now.' });
      return;
    }

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      ok: true,
      modelUsed,
      insight: {
        summary: String(parsed.summary || ''),
        sqlQuery: String(parsed.sqlQuery || ''),
        pandasCode: String(parsed.pandasCode || ''),
        modelingNote: String(parsed.modelingNote || ''),
      },
    });
  } catch (error: any) {
    console.error('Database Insights Error:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate database insights' });
  }
});

/**
 * Shared Helper: Gemini 4 Hydrogen (ThinkingLevel.HIGH) + 3.1 Flash Lite fallback for structured JSON endpoints
 */
async function runGeminiJsonWithHighThinking(
  systemInstruction: string,
  prompt: string,
  responseSchema: any
): Promise<{ parsed: any; modelUsed: string }> {
  const attempts: Array<{ modelName: string; useHighThinking: boolean }> = [
    { modelName: 'gemini-4-hydrogen', useHighThinking: true },
    { modelName: 'gemini-3.1-flash-lite', useHighThinking: false },
  ];

  let response: any = null;
  let modelUsed = 'gemini-4-hydrogen';
  let lastError: any = null;

  for (const attempt of attempts) {
    try {
      const config: any = {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
      };
      if (attempt.useHighThinking) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }
      response = await ai.models.generateContent({
        model: attempt.modelName,
        contents: prompt,
        config,
      });
      modelUsed = attempt.modelName;
      break;
    } catch (err: any) {
      lastError = err;
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  if (!response) {
    throw lastError || new Error('Gemini request failed');
  }

  const parsed = JSON.parse((response.text ?? '{}').trim());
  return { parsed, modelUsed };
}

function handleGeminiRouteError(res: Response, err: any, fallbackMessage: string) {
  const msg = String(err?.message || fallbackMessage);
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    res.status(429).json({ error: 'Gemini API rate limit reached. Please retry in a moment.' });
    return;
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    res.status(403).json({ error: 'Gemini API key error. Check your key in Settings > Secrets.' });
    return;
  }
  res.status(502).json({ error: fallbackMessage });
}

/**
 * Focus AI Mode Encouraging Concept Tip (/api/focus/tip)
 */
app.post('/api/focus/tip', async (req: Request, res: Response) => {
  try {
    const {
      dayNumber = 1,
      phaseNumber = 0,
      focusArea = 'Concept',
      conceptTitle = '',
      learningGoal = '',
      handsOnTask = '',
      language = 'english',
      previousTip = '',
      careerTitle = 'AI Engineering',
    } = req.body || {};

    if (!conceptTitle && !learningGoal) {
      res.status(400).json({ error: 'conceptTitle or learningGoal is required.' });
      return;
    }

    const langDirective =
      language === 'hinglish'
        ? 'Write in warm, motivating Hinglish (keep technical terms in English, conversational encouragement in natural Roman Hindi).'
        : 'Write in warm, concise, encouraging senior engineering mentor English.';

    const avoidRepeat = previousTip
      ? `\nGive a fresh angle different from this previous tip:\n"${String(previousTip).slice(0, 300)}"`
      : '';

    const prompt = `The learner just enabled distraction-free "Focus AI" mode for a deep study session.

Current Daily Study Task:
- Career Track: ${String(careerTitle).slice(0, 100)}
- Day ${dayNumber} (Phase 0${phaseNumber} · ${focusArea})
- Concept Title: ${String(conceptTitle).slice(0, 240)}
- Learning Goal: ${String(learningGoal).slice(0, 600)}
- Hands-on Coding Task: ${String(handsOnTask).slice(0, 500)}${avoidRepeat}

Generate an encouraging, laser-focused study boost strictly tied to this exact concept:
1. encouragementHeadline: Short warm 6-10 word boost acknowledging why mastering this concept matters.
2. conceptTip: 2 crisp sentences sharing a concrete mental model, intuition shortcut, or common pitfall to watch for in this specific concept.
3. microChallenge: 1 quick 2-minute focus cue the learner can apply immediately during today's hands-on block.
4. mindsetAnchor: 1 brief calming closing line to stay present without overwhelm.

Style: ${langDirective}`;

    const { parsed, modelUsed } = await runGeminiJsonWithHighThinking(
      'You are an empathetic Principal Engineer & Mentor coaching a focused student in deep work mode. Return structured JSON only.',
      prompt,
      {
        type: Type.OBJECT,
        properties: {
          encouragementHeadline: { type: Type.STRING },
          conceptTip: { type: Type.STRING },
          microChallenge: { type: Type.STRING },
          mindsetAnchor: { type: Type.STRING },
        },
        required: [
          'encouragementHeadline',
          'conceptTip',
          'microChallenge',
          'mindsetAnchor',
        ],
      }
    );

    res.json({
      ok: true,
      modelUsed,
      tip: {
        encouragementHeadline: String(parsed.encouragementHeadline || ''),
        conceptTip: String(parsed.conceptTip || ''),
        microChallenge: String(parsed.microChallenge || ''),
        mindsetAnchor: String(parsed.mindsetAnchor || ''),
      },
    });
  } catch (err: any) {
    console.error('Focus AI Tip Error:', err);
    handleGeminiRouteError(res, err, 'Unable to generate Focus AI concept tip right now.');
  }
});

/**
 * Focus Mode Daily Progress Insights (/api/focus/insights)
 */
app.post('/api/focus/insights', async (req: Request, res: Response) => {
  try {
    const {
      dayNumber = 1,
      totalScheduleDays = 360,
      pace = '20-months',
      phaseNumber = 0,
      focusArea = 'Concept',
      activeTaskTitle = '',
      learningGoal = '',
      handsOnTask = '',
      isDayCompleted = false,
      todayFocusMinutes = 0,
      plannedDayMinutes = 120,
      completedConcepts = [],
      completedDaysCount = 0,
      language = 'english',
      careerId = 'master-ai',
    } = req.body || {};

    const completedIds = new Set(
      Array.isArray(completedConcepts) ? completedConcepts.map(String) : []
    );

    const isCustomCareer = typeof careerId === 'string' && careerId !== 'master-ai';
    const phasesSource = isCustomCareer ? generateCareerRoadmapPhases(careerId) : ROADMAP_PHASES;
    const careerTrackName = isCustomCareer ? getCareerTrackById(careerId).title : 'AI Engineering Master Plan';

    const allMasteredTitles: string[] = [];
    const activePhaseMastered: string[] = [];
    const activePhaseRemaining: string[] = [];
    let activePhaseTitle = `Phase ${phaseNumber}`;
    let totalRoadmapConcepts = 0;

    for (const phase of phasesSource) {
      totalRoadmapConcepts += phase.concepts.length;
      if (phase.phaseNumber === Number(phaseNumber)) {
        activePhaseTitle = `Phase ${phase.phaseNumber}: ${phase.title}`;
      }
      for (const c of phase.concepts) {
        if (completedIds.has(c.id)) {
          allMasteredTitles.push(`${c.title} (P${phase.phaseNumber})`);
          if (phase.phaseNumber === Number(phaseNumber)) {
            activePhaseMastered.push(c.title);
          }
        } else if (phase.phaseNumber === Number(phaseNumber)) {
          activePhaseRemaining.push(c.title);
        }
      }
    }

    const langDirective =
      language === 'hinglish'
        ? 'Write summaries and bullet items in crisp, motivating Hinglish (technical terms in English + intuitive Roman Hindi).'
        : 'Write crisp, motivating senior engineering coach English.';

    const prompt = `Generate a concise 3-point Daily Focus Insights summary for a learner studying in distraction-free Focus Mode.

Live Telemetry:
- Career Track: ${careerTrackName}
- Active Study Day: Day ${dayNumber} of ${totalScheduleDays} (${pace} track, Status: ${isDayCompleted ? 'Marked Complete' : 'In Progress'})
- Current Module: ${activePhaseTitle} · Focus Area: ${focusArea}
- Today's Topic: ${String(activeTaskTitle).slice(0, 220)}
- Today's Learning Goal: ${String(learningGoal).slice(0, 500)}
- Today's Hands-on Coding Task: ${String(handsOnTask).slice(0, 400)}
- Time Spent Today (Pomodoro + Focus session): ${Math.max(0, Math.round(Number(todayFocusMinutes) || 0))} minutes out of ${Math.max(30, Math.round(Number(plannedDayMinutes) || 120))} planned minutes
- Overall Completed Days: ${completedDaysCount}
- Roadmap Mastery: ${completedIds.size} of ${totalRoadmapConcepts} core concepts completed

Completed Concepts (Recent / Active Phase):
${activePhaseMastered.length > 0 ? activePhaseMastered.map((t) => `- ${t}`).join('\n') : allMasteredTitles.slice(-6).map((t) => `- ${t}`).join('\n') || '- Foundations onboarding'}

Uncompleted Concepts Remaining in ${activePhaseTitle}:
${activePhaseRemaining.length > 0 ? activePhaseRemaining.slice(0, 5).map((t) => `- ${t}`).join('\n') : '- Active phase concepts complete — ready for capstone / next phase'}

Produce a strictly structured 3-point summary:
1. headline: Short 5-8 word overall focus session verdict.
2. timeSpent:
   - metric: e.g. "${Math.max(0, Math.round(Number(todayFocusMinutes) || 0))}m / ${Math.max(30, Math.round(Number(plannedDayMinutes) || 120))}m"
   - summary: 1-2 sentences evaluating pacing, Pomodoro/focus effort, and note-taking momentum.
3. keyConceptsLearned:
   - metric: e.g. "${completedIds.size}/${totalRoadmapConcepts} Mastered"
   - summary: 1-2 sentences tying today's topic and completed roadmap concepts together.
   - items: 2-3 short bullet strings highlighting concrete learned concepts / takeaways.
4. remainingTasks:
   - metric: e.g. "${activePhaseRemaining.length} Left in P${phaseNumber}"
   - summary: 1-2 sentences prioritizing what to finish next in today's session and active phase.
   - items: 2-3 actionable short tasks (e.g. today's coding drill, retention quiz, or next uncompleted roadmap concept).

Style: ${langDirective}`;

    const { parsed, modelUsed } = await runGeminiJsonWithHighThinking(
      'You are an AI Engineering Study Coach generating an accurate 3-point daily progress summary (Time Spent, Key Concepts Learned, Remaining Tasks) in JSON.',
      prompt,
      {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          timeSpent: {
            type: Type.OBJECT,
            properties: {
              metric: { type: Type.STRING },
              summary: { type: Type.STRING },
            },
            required: ['metric', 'summary'],
          },
          keyConceptsLearned: {
            type: Type.OBJECT,
            properties: {
              metric: { type: Type.STRING },
              summary: { type: Type.STRING },
              items: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['metric', 'summary', 'items'],
          },
          remainingTasks: {
            type: Type.OBJECT,
            properties: {
              metric: { type: Type.STRING },
              summary: { type: Type.STRING },
              items: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['metric', 'summary', 'items'],
          },
        },
        required: ['headline', 'timeSpent', 'keyConceptsLearned', 'remainingTasks'],
      }
    );

    res.json({
      ok: true,
      modelUsed,
      insights: {
        headline: String(parsed.headline || `Day ${dayNumber} Focus Summary`),
        timeSpent: {
          metric: String(parsed.timeSpent?.metric || `${Math.round(Number(todayFocusMinutes) || 0)}m / ${plannedDayMinutes}m`),
          summary: String(parsed.timeSpent?.summary || ''),
        },
        keyConceptsLearned: {
          metric: String(parsed.keyConceptsLearned?.metric || `${completedIds.size}/${totalRoadmapConcepts}`),
          summary: String(parsed.keyConceptsLearned?.summary || ''),
          items: Array.isArray(parsed.keyConceptsLearned?.items)
            ? parsed.keyConceptsLearned.items.map(String).slice(0, 4)
            : [],
        },
        remainingTasks: {
          metric: String(parsed.remainingTasks?.metric || `${activePhaseRemaining.length} in P${phaseNumber}`),
          summary: String(parsed.remainingTasks?.summary || ''),
          items: Array.isArray(parsed.remainingTasks?.items)
            ? parsed.remainingTasks.items.map(String).slice(0, 4)
            : [],
        },
      },
    });
  } catch (err: any) {
    console.error('Focus Insights Error:', err);
    handleGeminiRouteError(res, err, 'Unable to generate Focus Mode insights right now.');
  }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});


// Setup Vite middleware in dev or static serving in production
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vitePkg = 'vite';
    const { createServer: createViteServer } = await import(/* @vite-ignore */ vitePkg);
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true,
        ws: {
          server: httpServer,
          path: '/__vite_hmr',
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Setup WebSocket server for Gemini Live API audio streaming (noServer so it coexists cleanly with Vite WS)
  const wss = new WebSocketServer({ noServer: true });
  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const pathname = new URL(request.url || '/', 'http://localhost').pathname;
      if (pathname === '/api/live') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs) => {
    console.log('Client connected to Gemini Live voice stream');
    let session: any = null;
    let closedEarly = false;
    const pendingAudioChunks: string[] = [];

    clientWs.on('message', (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        if (parsed.audio) {
          if (session) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
            });
          } else if (pendingAudioChunks.length < 30) {
            pendingAudioChunks.push(parsed.audio);
          }
        }
      } catch (err) {
        console.error('Error processing live audio payload:', err);
      }
    });

    clientWs.on('close', () => {
      closedEarly = true;
      try {
        session?.close?.();
      } catch {}
    });

    try {
      session = await (ai as any).live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== 1) return;
            for (const part of message.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
        },
      });

      if (closedEarly) {
        try {
          session?.close?.();
        } catch {}
        return;
      }

      // Flush any audio buffered while Live session was handshaking
      while (pendingAudioChunks.length > 0 && session) {
        const chunk = pendingAudioChunks.shift();
        if (chunk) {
          session.sendRealtimeInput({
            audio: { data: chunk, mimeType: 'audio/pcm;rate=16000' },
          });
        }
      }

      if (clientWs.readyState === 1) {
        clientWs.send(JSON.stringify({ ready: true }));
      }
    } catch (err: any) {
      console.error('Failed to initialize Gemini Live session:', err);
      if (clientWs.readyState === 1) {
        clientWs.send(
          JSON.stringify({ error: err?.message || 'Failed to start Live Voice Mentor session' })
        );
        clientWs.close();
      }
    }
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT} (HTTP + Live WebSocket)`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export { app };
export default app;
