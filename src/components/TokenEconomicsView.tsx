import React, { useMemo, useState } from 'react';
import {
  Gauge,
  Sparkles,
  Loader2,
  Coins,
  Layers,
  CheckCircle2,
  Split,
} from 'lucide-react';
import { Language } from '../types';

interface TokenEconomicsViewProps {
  language: Language;
}

interface PromptAbResult {
  outputA: string;
  outputB: string;
  clarityScoreA: number;
  clarityScoreB: number;
  winner: string;
  judgeVerdict: string;
  compressionTip: string;
}

// Client-side approximate BPE subword tokenizer for instant visual feedback
function tokenizePreview(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/(\s+|[A-Za-z]{1,4}|[0-9]+|[^\sA-Za-z0-9])/g);
  return matches ? matches.slice(0, 180) : [];
}

function estimateTokens(text: string): number {
  if (!text.trim()) return 0;
  const subwords = text.match(/([A-Za-z]{1,4}|[0-9]+|[^\sA-Za-z0-9])/g);
  return subwords ? subwords.length : Math.ceil(text.length / 4);
}

const TOKEN_CHIP_SHADES = [
  'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-200',
  'bg-cyan-100 text-cyan-900 dark:bg-cyan-950/70 dark:text-cyan-200',
  'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200',
  'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200',
  'bg-violet-100 text-violet-900 dark:bg-violet-950/70 dark:text-violet-200',
];

export const TokenEconomicsView: React.FC<TokenEconomicsViewProps> = ({ language }) => {
  const isHinglish = language === 'hinglish';

  // Live Tokenizer Playground
  const [sampleText, setSampleText] = useState<string>(
    'System: Answer strictly using [Chunk 1..3]. Explain FlashAttention-2 online softmax tiling in 3 bullet points without hallucinating latency benchmarks.'
  );

  // Context Window Budget State
  const [contextWindowLimit, setContextWindowLimit] = useState<number>(32768);
  const [systemTokens, setSystemTokens] = useState<number>(850);
  const [ragTokens, setRagTokens] = useState<number>(6400);
  const [historyTokens, setHistoryTokens] = useState<number>(3200);
  const [thinkingTokens, setThinkingTokens] = useState<number>(4096);

  // Prompt Caching Savings Simulator
  const [dailyRequests, setDailyRequests] = useState<number>(25000);
  const [cacheHitRate, setCacheHitRate] = useState<number>(75);
  const [inputCostPer1M, setInputCostPer1M] = useState<number>(1.25);

  // Prompt A/B Tester
  const [promptA, setPromptA] = useState<string>(
    'You are a helpful AI assistant. Please read the provided context carefully and give a thorough, friendly answer to the user question with examples.'
  );
  const [promptB, setPromptB] = useState<string>(
    'Role: Staff RAG Engineer. Cite [Chunk #]. Max 3 crisp bullets. If missing from context, reply strictly: "INSUFFICIENT_CONTEXT".'
  );
  const [contextSnippet, setContextSnippet] = useState<string>(
    '[Chunk 1] LoRA freezes pretrained base weights W0 and trains low-rank matrices A (d x r) and B (r x k), cutting optimizer memory by over 90%. Inference latency adds 0ms once W = W0 + BA is merged.'
  );
  const [testInput, setTestInput] = useState<string>(
    'Does LoRA increase production inference latency after deployment, and what happens if base weights are quantized?'
  );

  const [abResult, setAbResult] = useState<PromptAbResult | null>(null);
  const [abModelUsed, setAbModelUsed] = useState<string | null>(null);
  const [abLoading, setAbLoading] = useState<boolean>(false);
  const [abError, setAbError] = useState<string | null>(null);

  const tokenPieces = useMemo(() => tokenizePreview(sampleText), [sampleText]);
  const estimatedTokenCount = useMemo(() => estimateTokens(sampleText), [sampleText]);

  const totalUsedTokens = systemTokens + ragTokens + historyTokens + thinkingTokens;
  const utilizationPct = Math.min(100, Math.round((totalUsedTokens / contextWindowLimit) * 100));
  const headroomTokens = Math.max(0, contextWindowLimit - totalUsedTokens);

  const cachingMetrics = useMemo(() => {
    const cachedPrefixTokens = systemTokens + ragTokens;
    const uncachedMonthlyCost =
      (dailyRequests * 30 * (cachedPrefixTokens + historyTokens) * inputCostPer1M) / 1_000_000;
    const hitFraction = cacheHitRate / 100;
    // Cached reads typically get ~75% discount on prefix tokens
    const effectivePrefixCost =
      cachedPrefixTokens * (1 - hitFraction) + cachedPrefixTokens * hitFraction * 0.25;
    const cachedMonthlyCost =
      (dailyRequests * 30 * (effectivePrefixCost + historyTokens) * inputCostPer1M) / 1_000_000;
    const monthlySavings = Math.max(0, uncachedMonthlyCost - cachedMonthlyCost);
    return {
      uncachedMonthlyCost,
      cachedMonthlyCost,
      monthlySavings,
    };
  }, [dailyRequests, cacheHitRate, inputCostPer1M, systemTokens, ragTokens, historyTokens]);

  const promptATokens = useMemo(() => estimateTokens(promptA), [promptA]);
  const promptBTokens = useMemo(() => estimateTokens(promptB), [promptB]);

  const handleRunAbTest = async () => {
    if (!promptA.trim() || !promptB.trim() || !testInput.trim()) {
      setAbError('Prompt A, Prompt B, and Test Input are required.');
      return;
    }
    setAbLoading(true);
    setAbError(null);
    try {
      const res = await fetch('/api/prompts/ab-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptA,
          promptB,
          contextSnippet,
          testInput,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Prompt A/B test failed');
      setAbResult(data.comparison);
      setAbModelUsed(data.modelUsed || 'gemini-4-hydrogen');
    } catch (err: any) {
      setAbError(err?.message || 'Unable to execute Prompt A/B comparison.');
    } finally {
      setAbLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
            <Gauge className="w-4 h-4" />
            <span>Subwords · Context Budget · Prompt Caching · A/B Lab</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Token Economics & Prompt A/B Tester
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {isHinglish
              ? 'Dekhein prompt tokens mein kaise split hota hai, context window budget plan karein, prompt caching savings calculate karein, aur Prompt A vs B ko live compare karein.'
              : 'Inspect BPE-style token splitting, budget context windows across System/RAG/History/Thinking tokens, estimate prompt-caching ROI, and A/B test prompts side by side.'}
          </p>
        </div>
      </div>

      {/* Row 1: Subword Visualizer + Context Window Budget & Caching */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Token Split Visualizer */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Subword Token Visualizer
            </h2>
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span>{sampleText.length} chars</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                ~{estimatedTokenCount} tokens
              </span>
            </div>
          </div>

          <textarea
            rows={4}
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder="Type or paste any prompt to inspect token boundaries..."
            className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 min-h-[96px] leading-7">
            {tokenPieces.length === 0 ? (
              <span className="text-xs text-slate-400">Token breakdown appears here...</span>
            ) : (
              <div className="flex flex-wrap gap-1 font-mono text-xs">
                {tokenPieces.map((tok, idx) =>
                  /^\s+$/.test(tok) ? (
                    <span key={idx} className="text-slate-400 select-none">
                      ·
                    </span>
                  ) : (
                    <span
                      key={idx}
                      className={`px-1 py-0.5 rounded ${
                        TOKEN_CHIP_SHADES[idx % TOKEN_CHIP_SHADES.length]
                      }`}
                    >
                      {tok}
                    </span>
                  )
                )}
              </div>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Subword chunks mirror BPE splits (~3.8 chars/token for English technical prose; non-ASCII & JSON symbols consume extra tokens).
          </p>
        </div>

        {/* Context Window Budget + Caching Savings */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Layers className="w-4 h-4 text-indigo-500" />
                <span>Context Window Budget</span>
              </div>
              <select
                value={contextWindowLimit}
                onChange={(e) => setContextWindowLimit(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-slate-200"
              >
                <option value={8192}>8k Window</option>
                <option value={32768}>32k Window</option>
                <option value={128000}>128k Window</option>
                <option value={1000000}>1M Window</option>
              </select>
            </div>

            {/* Stacked Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-indigo-600 h-full"
                  style={{ width: `${Math.min(100, (systemTokens / contextWindowLimit) * 100)}%` }}
                  title="System Prompt"
                />
                <div
                  className="bg-cyan-500 h-full"
                  style={{ width: `${Math.min(100, (ragTokens / contextWindowLimit) * 100)}%` }}
                  title="RAG Context"
                />
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${Math.min(100, (historyTokens / contextWindowLimit) * 100)}%` }}
                  title="Chat History"
                />
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${Math.min(100, (thinkingTokens / contextWindowLimit) * 100)}%` }}
                  title="Thinking Budget"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>
                  Used: {totalUsedTokens.toLocaleString()} ({utilizationPct}%)
                </span>
                <span
                  className={
                    totalUsedTokens > contextWindowLimit
                      ? 'text-rose-500 font-bold'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }
                >
                  {totalUsedTokens > contextWindowLimit
                    ? `Overflow by ${(totalUsedTokens - contextWindowLimit).toLocaleString()} tok`
                    : `${headroomTokens.toLocaleString()} output headroom`}
                </span>
              </div>
            </div>

            {/* 4 Allocation Sliders */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>System Prompt</span>
                  <span className="font-mono tabular-nums">{systemTokens}</span>
                </span>
                <input
                  type="range"
                  min={200}
                  max={8000}
                  step={100}
                  value={systemTokens}
                  onChange={(e) => setSystemTokens(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>RAG Chunks</span>
                  <span className="font-mono tabular-nums">{ragTokens}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={64000}
                  step={400}
                  value={ragTokens}
                  onChange={(e) => setRagTokens(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Chat History</span>
                  <span className="font-mono tabular-nums">{historyTokens}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={32000}
                  step={400}
                  value={historyTokens}
                  onChange={(e) => setHistoryTokens(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Thinking Budget</span>
                  <span className="font-mono tabular-nums">{thinkingTokens}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={16384}
                  step={512}
                  value={thinkingTokens}
                  onChange={(e) => setThinkingTokens(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>
            </div>
          </div>

          {/* Prompt Caching Savings Calculator */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Coins className="w-4 h-4 text-emerald-500" />
                <span>Prompt Caching Monthly ROI</span>
              </div>
              <span className="text-sm font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                Save ${cachingMetrics.monthlySavings.toFixed(0)}/mo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Req / Day</span>
                  <span className="font-mono tabular-nums">{dailyRequests.toLocaleString()}</span>
                </span>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={dailyRequests}
                  onChange={(e) => setDailyRequests(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Cache Hit %</span>
                  <span className="font-mono tabular-nums">{cacheHitRate}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={5}
                  value={cacheHitRate}
                  onChange={(e) => setCacheHitRate(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>$/1M In Tok</span>
                  <span className="font-mono tabular-nums">${inputCostPer1M.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={0.15}
                  max={5}
                  step={0.05}
                  value={inputCostPer1M}
                  onChange={(e) => setInputCostPer1M(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums pt-1 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <span>Uncached: ${cachingMetrics.uncachedMonthlyCost.toFixed(2)}/mo</span>
              <span>With Prefix Cache: ${cachingMetrics.cachedMonthlyCost.toFixed(2)}/mo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Live Prompt A/B Tester */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Split className="w-4 h-4 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Prompt A/B Tester (Accuracy vs Token Efficiency)
            </h2>
          </div>

          <button
            type="button"
            onClick={handleRunAbTest}
            disabled={abLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {abLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{abLoading ? 'Running A/B Eval...' : 'Run Prompt A vs B (Gemini)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Prompt A (Verbose Baseline)
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                ~{promptATokens} tokens
              </span>
            </div>
            <textarea
              rows={3}
              value={promptA}
              onChange={(e) => setPromptA(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Prompt B (Compressed Strict)
              </span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                ~{promptBTokens} tokens
              </span>
            </div>
            <textarea
              rows={3}
              value={promptB}
              onChange={(e) => setPromptB(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Shared RAG Context Snippet
            </label>
            <textarea
              rows={2}
              value={contextSnippet}
              onChange={(e) => setContextSnippet(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Shared Test User Query
            </label>
            <textarea
              rows={2}
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {abError && (
          <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
            {abError}
          </div>
        )}

        {abResult && (
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Winner: {abResult.winner}</span>
              </div>
              {abModelUsed && (
                <span className="text-[11px] font-mono text-slate-400">{abModelUsed}</span>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-200">Output A</span>
                  <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    Clarity: {abResult.clarityScoreA}/100
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {abResult.outputA}
                </p>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-200">Output B</span>
                  <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    Clarity: {abResult.clarityScoreB}/100
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {abResult.outputB}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <div className="font-mono uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Judge Verdict
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {abResult.judgeVerdict}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <div className="font-mono uppercase tracking-wider text-[11px] text-emerald-600 dark:text-emerald-400 mb-1">
                  Token Compression Tip
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {abResult.compressionTip}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
