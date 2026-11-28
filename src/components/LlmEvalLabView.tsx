import React, { useMemo, useState } from 'react';
import {
  Scale,
  Plus,
  Trash2,
  Play,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { EVAL_SUITE_PRESETS, GoldenTestCase } from '../data/evalSuitesData';
import { Language } from '../types';

interface LlmEvalLabViewProps {
  language: Language;
}

interface EvalCaseResult {
  id: string;
  outputA: string;
  outputB: string;
  faithfulnessA: number;
  faithfulnessB: number;
  relevanceA: number;
  relevanceB: number;
  hallucinationRiskA: string;
  hallucinationRiskB: string;
  tokensA: number;
  tokensB: number;
  winner: string;
  judgeRationale: string;
}

interface EvalResponse {
  overallWinner: string;
  overallSummary: string;
  results: EvalCaseResult[];
}

export const LlmEvalLabView: React.FC<LlmEvalLabViewProps> = ({ language }) => {
  const isHinglish = language === 'hinglish';
  const [selectedPresetId, setSelectedPresetId] = useState<string>(EVAL_SUITE_PRESETS[0].id);
  const [strategyAName, setStrategyAName] = useState<string>(EVAL_SUITE_PRESETS[0].strategyAName);
  const [strategyAPrompt, setStrategyAPrompt] = useState<string>(EVAL_SUITE_PRESETS[0].strategyAPrompt);
  const [strategyBName, setStrategyBName] = useState<string>(EVAL_SUITE_PRESETS[0].strategyBName);
  const [strategyBPrompt, setStrategyBPrompt] = useState<string>(EVAL_SUITE_PRESETS[0].strategyBPrompt);
  const [testCases, setTestCases] = useState<GoldenTestCase[]>(EVAL_SUITE_PRESETS[0].testCases);

  const [newQuery, setNewQuery] = useState<string>('');
  const [newContext, setNewContext] = useState<string>('');
  const [newExpected, setNewExpected] = useState<string>('');

  const [isJudging, setIsJudging] = useState<boolean>(false);
  const [evalResult, setEvalResult] = useState<EvalResponse | null>(null);
  const [modelUsed, setModelUsed] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleLoadPreset = (presetId: string) => {
    const preset = EVAL_SUITE_PRESETS.find((p) => p.id === presetId) || EVAL_SUITE_PRESETS[0];
    setSelectedPresetId(preset.id);
    setStrategyAName(preset.strategyAName);
    setStrategyAPrompt(preset.strategyAPrompt);
    setStrategyBName(preset.strategyBName);
    setStrategyBPrompt(preset.strategyBPrompt);
    setTestCases(preset.testCases);
    setEvalResult(null);
    setError(null);
  };

  const handleAddCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuery.trim() || !newContext.trim() || testCases.length >= 6) return;
    setTestCases((prev) => [
      ...prev,
      {
        id: `custom-${Date.now().toString().slice(-4)}`,
        query: newQuery.trim(),
        context: newContext.trim(),
        expectedFacts: newExpected.trim() || 'Grounded strictly in context.',
      },
    ]);
    setNewQuery('');
    setNewContext('');
    setNewExpected('');
  };

  const handleRunEval = async () => {
    if (testCases.length === 0) return;
    setIsJudging(true);
    setError(null);

    try {
      const res = await fetch('/api/eval/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testCases,
          strategyA: { name: strategyAName, systemPrompt: strategyAPrompt },
          strategyB: { name: strategyBName, systemPrompt: strategyBPrompt },
          language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.evaluation) {
        throw new Error(data?.error || 'Failed to run LLM-as-a-Judge evaluation.');
      }
      setEvalResult(data.evaluation);
      setModelUsed(String(data.modelUsed || 'gemini-4-hydrogen'));
    } catch (err: any) {
      setError(err?.message || 'Unable to run evaluation suite right now.');
    } finally {
      setIsJudging(false);
    }
  };

  const metrics = useMemo(() => {
    if (!evalResult || evalResult.results.length === 0) return null;
    const n = evalResult.results.length;
    const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / n);
    const faithA = avg(evalResult.results.map((r) => r.faithfulnessA));
    const faithB = avg(evalResult.results.map((r) => r.faithfulnessB));
    const relA = avg(evalResult.results.map((r) => r.relevanceA));
    const relB = avg(evalResult.results.map((r) => r.relevanceB));
    const hallA = Math.round(
      (evalResult.results.filter((r) => /high|medium/i.test(r.hallucinationRiskA)).length / n) * 100
    );
    const hallB = Math.round(
      (evalResult.results.filter((r) => /high|medium/i.test(r.hallucinationRiskB)).length / n) * 100
    );
    const tokA = evalResult.results.reduce((s, r) => s + r.tokensA, 0);
    const tokB = evalResult.results.reduce((s, r) => s + r.tokensB, 0);
    // Estimate cost per 1,000 runs at ~$0.30 / 1M blended tokens
    const cost1kA = ((tokA / n) * 1000 * 0.0000003).toFixed(3);
    const cost1kB = ((tokB / n) * 1000 * 0.0000003).toFixed(3);
    return { faithA, faithB, relA, relB, hallA, hallB, tokA, tokB, cost1kA, cost1kB };
  }, [evalResult]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                LLMOps Evaluation &amp; Golden Test Harness
              </span>
              <span aria-hidden="true">·</span>
              <span>Gemini High Thinking Judge</span>
              {modelUsed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{modelUsed}</span>
                </>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isHinglish
                ? 'LLM Evaluation & Hallucination Judge Lab'
                : 'LLM Evaluation & Golden Test Suite Lab'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {isHinglish
                ? 'Golden test suite par do prompt/chunking strategies side-by-side run karein aur Gemini Judge se Faithfulness, Relevance, Hallucination Rate aur Token Cost score karein.'
                : 'Compare two system prompt or grounding strategies against golden facts. Gemini High Thinking evaluates Faithfulness, Relevance, Hallucination Risk, and projected Token Cost.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {EVAL_SUITE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedPresetId === preset.id
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {preset.id === 'rag-faithfulness' ? 'RAG Grounding Suite' : 'FinTech Policy Suite'}
              </button>
            ))}

            <button
              type="button"
              disabled={isJudging || testCases.length === 0}
              onClick={() => void handleRunEval()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isJudging ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isJudging ? 'Judging Suite...' : 'Run LLM-as-a-Judge'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Strategy A vs Strategy B Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
              STRATEGY A
            </span>
            <input
              type="text"
              value={strategyAName}
              onChange={(e) => setStrategyAName(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <textarea
            rows={4}
            value={strategyAPrompt}
            onChange={(e) => setStrategyAPrompt(e.target.value)}
            className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
              STRATEGY B
            </span>
            <input
              type="text"
              value={strategyBName}
              onChange={(e) => setStrategyBName(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <textarea
            rows={4}
            value={strategyBPrompt}
            onChange={(e) => setStrategyBPrompt(e.target.value)}
            className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
      </div>

      {/* Golden Test Cases */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Golden Test Cases ({testCases.length}/6)
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Each case includes Query + Context + Ground Truth Facts
          </span>
        </div>

        <div className="space-y-2.5">
          {testCases.map((tc, idx) => (
            <div
              key={tc.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1 text-xs flex-1 min-w-0">
                <div className="font-semibold text-slate-900 dark:text-white">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 mr-1.5">
                    #{idx + 1}
                  </span>
                  {tc.query}
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  <span className="font-mono text-[11px] font-semibold">Context:</span> {tc.context}
                </div>
                <div className="text-emerald-700 dark:text-emerald-400">
                  <span className="font-mono text-[11px] font-semibold">Expected Facts:</span>{' '}
                  {tc.expectedFacts}
                </div>
              </div>
              {testCases.length > 1 && (
                <button
                  type="button"
                  onClick={() => setTestCases((prev) => prev.filter((item) => item.id !== tc.id))}
                  className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0 self-start"
                  aria-label="Remove test case"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {testCases.length < 6 && (
          <form
            onSubmit={handleAddCase}
            className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-2"
          >
            <input
              type="text"
              value={newQuery}
              onChange={(e) => setNewQuery(e.target.value)}
              placeholder="New user query..."
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={newContext}
              onChange={(e) => setNewContext(e.target.value)}
              placeholder="Retrieved context snippet..."
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={newExpected}
              onChange={(e) => setNewExpected(e.target.value)}
              placeholder="Expected facts / abstention..."
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={!newQuery.trim() || !newContext.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Golden Case</span>
            </button>
          </form>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Evaluation Scorecard */}
      {evalResult && metrics && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span>JUDGE VERDICT: WINNER {evalResult.overallWinner}</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {evalResult.overallSummary}
              </p>
            </div>
          </div>

          {/* Aggregate Comparison Matrix */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                Faithfulness (A vs B)
              </div>
              <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.faithA}% vs{' '}
                <span className="text-emerald-600 dark:text-emerald-400">{metrics.faithB}%</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                Relevance (A vs B)
              </div>
              <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.relA}% vs{' '}
                <span className="text-indigo-600 dark:text-indigo-400">{metrics.relB}%</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                Hallucination Flag Rate
              </div>
              <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.hallA}% vs {metrics.hallB}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                Est. Cost / 1k Runs
              </div>
              <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                ${metrics.cost1kA} vs ${metrics.cost1kB}
              </div>
            </div>
          </div>

          {/* Per-Case Breakdown */}
          <div className="space-y-3">
            {evalResult.results.map((r, idx) => (
              <div
                key={r.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    Case #{idx + 1} · Winner: {r.winner}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Tokens A: {r.tokensA} · Tokens B: {r.tokensB}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {strategyAName}
                      </span>
                      <span className="tabular-nums">
                        Faith {r.faithfulnessA}% · Rel {r.relevanceA}% · Risk {r.hallucinationRiskA}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{r.outputA}</p>
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {strategyBName}
                      </span>
                      <span className="tabular-nums">
                        Faith {r.faithfulnessB}% · Rel {r.relevanceB}% · Risk {r.hallucinationRiskB}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{r.outputB}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  {/low/i.test(r.hallucinationRiskB) ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <span>
                    <strong>Judge Note:</strong> {r.judgeRationale}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
