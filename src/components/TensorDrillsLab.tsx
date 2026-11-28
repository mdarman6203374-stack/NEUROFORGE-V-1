import React, { useEffect, useRef, useState } from 'react';
import {
  Terminal,
  Play,
  FlaskConical,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Pause,
  Eye,
} from 'lucide-react';
import { TENSOR_DRILLS, TensorDrillSpec } from '../data/tensorDrillsData';
import { Language } from '../types';
import { ensurePyodideScriptLoaded } from '../utils/pyodideRuntime';

interface TensorDrillsLabProps {
  language: Language;
}

interface DrillHintResult {
  diagnostic: string;
  shapeWalkthrough: string;
  hintSteps: string[];
  keySnippet: string;
}

const SOLVED_DRILLS_KEY = 'tensorplay_solved_drills_v1';

export const TensorDrillsLab: React.FC<TensorDrillsLabProps> = ({ language }) => {
  const isHinglish = language === 'hinglish';
  const [selectedId, setSelectedId] = useState<string>(TENSOR_DRILLS[0].id);
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SOLVED_DRILLS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const activeDrill: TensorDrillSpec =
    TENSOR_DRILLS.find((d) => d.id === selectedId) || TENSOR_DRILLS[0];
  const activeCode = codeMap[activeDrill.id] ?? activeDrill.starterCode;

  // Countdown timer
  const [secondsLeft, setSecondsLeft] = useState<number>(activeDrill.timeLimitSec);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Pyodide execution state
  const [runtimeState, setRuntimeState] = useState<'idle' | 'loading' | 'running' | 'ready'>(() =>
    window.__neuroforgePyodideInstance ? 'ready' : 'idle'
  );
  const [stdout, setStdout] = useState<string>('');
  const [stderr, setStderr] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Array<{ label: string; passed: boolean }>>([]);
  const numpyLoadedRef = useRef<boolean>(false);

  // Gemini Hint state
  const [hintLoading, setHintLoading] = useState<boolean>(false);
  const [hintResult, setHintResult] = useState<DrillHintResult | null>(null);
  const [hintError, setHintError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SOLVED_DRILLS_KEY, JSON.stringify(solvedIds));
    } catch {}
  }, [solvedIds]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [timerRunning, secondsLeft]);

  const handleSelectDrill = (drill: TensorDrillSpec) => {
    setSelectedId(drill.id);
    setSecondsLeft(drill.timeLimitSec);
    setTimerRunning(false);
    setStdout('');
    setStderr(null);
    setTestResults([]);
    setHintResult(null);
    setHintError(null);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRunCode = async (withTests: boolean) => {
    setStdout('');
    setStderr(null);
    setTestResults([]);

    try {
      setRuntimeState(window.__neuroforgePyodideInstance ? 'running' : 'loading');
      const pyodide = await ensurePyodideScriptLoaded();
      if (!numpyLoadedRef.current) {
        setRuntimeState('loading');
        await pyodide.loadPackage('numpy');
        numpyLoadedRef.current = true;
      }
      setRuntimeState('running');

      const escapedUser = JSON.stringify(activeCode);
      const escapedTest = JSON.stringify(withTests ? activeDrill.testHarnessCode : '');

      const wrapper = `
import sys, io, traceback
_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout = _buf
sys.stderr = _buf
_ns = {}
_err = ""
try:
    exec(${escapedUser}, _ns)
    if ${escapedTest}.strip():
        exec(${escapedTest}, _ns)
except Exception:
    _err = traceback.format_exc()
finally:
    sys.stdout = _old_out
    sys.stderr = _old_err
(_buf.getvalue(), _err)
`;

      const pyResult = await pyodide.runPythonAsync(wrapper);
      const outText = String(pyResult.get(0) ?? '').trim();
      const errText = String(pyResult.get(1) ?? '').trim();
      if (typeof pyResult?.destroy === 'function') pyResult.destroy();

      setStdout(outText);
      if (errText) {
        setStderr(errText);
        if (withTests) {
          setTestResults(activeDrill.verificationLabels.map((label) => ({ label, passed: false })));
        }
      } else if (withTests) {
        const passedAll = outText.includes('ALL_DRILL_TESTS_PASSED');
        setTestResults(
          activeDrill.verificationLabels.map((label) => ({ label, passed: passedAll }))
        );
        if (passedAll) {
          setTimerRunning(false);
          setSolvedIds((prev) => (prev.includes(activeDrill.id) ? prev : [...prev, activeDrill.id]));
        }
      }
      setRuntimeState('ready');
    } catch (err: any) {
      setRuntimeState('idle');
      setStderr(err?.message || 'Python runtime failed.');
    }
  };

  const handleAskHint = async () => {
    setHintLoading(true);
    setHintError(null);
    try {
      const res = await fetch('/api/drills/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drillTitle: activeDrill.title,
          drillCategory: activeDrill.category,
          problemPrompt: isHinglish ? activeDrill.hinglishPrompt : activeDrill.prompt,
          userCode: activeCode,
          testOutput: stderr || stdout,
          language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.hint) {
        throw new Error(data?.error || 'Could not generate Gemini drill hint.');
      }
      setHintResult(data.hint);
    } catch (err: any) {
      setHintError(err?.message || 'Unable to reach Gemini Drill Coach right now.');
    } finally {
      setHintLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Timed AI Interview Coding Arena
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {solvedIds.length}/{TENSOR_DRILLS.length} Drills Solved
            </span>
            <span aria-hidden="true">·</span>
            <span>Browser Python + NumPy</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isHinglish
              ? 'PyTorch Tensor Shape & AI Engineering Coding Drills'
              : 'Tensor Shape Puzzles & AI Coding Interview Drills'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isHinglish
              ? 'Broadcasting, einsum, Multi-Head Attention reshapes, KV-cache slicing, Top-K sampling, LRU Cache aur BPE merge drills live Python unit tests ke saath solve karein.'
              : 'Practice exact AI coding interview rounds directly in browser Python: tensor broadcasting, einsum, MHA transposes, KV-cache slicing, cosine batching, LRU cache, and BPE.'}
          </p>
        </div>

        {/* Timer Controls */}
        <div className="flex items-center gap-2 shrink-0 p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <Clock className="w-4 h-4 text-indigo-500 ml-1" />
          <span
            className={`font-mono text-base font-bold tabular-nums px-2 ${
              secondsLeft <= 60 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
            }`}
          >
            {formatTimer(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer whitespace-nowrap"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(activeDrill.timeLimitSec);
            }}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            title="Reset timer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Split Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Drill Catalog */}
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-4 space-y-2">
          <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 px-1 pb-1">
            8 Core Interview Drills
          </div>
          {TENSOR_DRILLS.map((d) => {
            const isSelected = d.id === activeDrill.id;
            const isSolved = solvedIds.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelectDrill(d)}
                className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-700 text-indigo-900 dark:text-indigo-100'
                    : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5 ${
                    isSolved
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {String(d.number).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold leading-snug line-clamp-2">{d.title}</div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                    {d.category} · {d.difficulty}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Problem & Code Runner */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>
                Drill {String(activeDrill.number).padStart(2, '0')} · {activeDrill.category} ·{' '}
                {activeDrill.difficulty}
              </span>
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                {activeDrill.expectedSignature}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeDrill.title}</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {isHinglish ? activeDrill.hinglishPrompt : activeDrill.prompt}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <span className="text-xs font-mono text-emerald-400">
                {runtimeState === 'loading'
                  ? 'LOADING NUMPY WASM...'
                  : runtimeState === 'running'
                  ? 'RUNNING TESTS...'
                  : 'PYTHON 3.12 + NUMPY READY'}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCodeMap((prev) => ({ ...prev, [activeDrill.id]: activeDrill.starterCode }));
                    setStdout('');
                    setStderr(null);
                    setTestResults([]);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCodeMap((prev) => ({ ...prev, [activeDrill.id]: activeDrill.solutionCode }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Reveal Solution</span>
                </button>
                <button
                  type="button"
                  disabled={hintLoading}
                  onClick={() => void handleAskHint()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-indigo-500/60 bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-200 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {hintLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Ask Gemini Hint</span>
                </button>
                <button
                  type="button"
                  disabled={runtimeState === 'loading' || runtimeState === 'running'}
                  onClick={() => void handleRunCode(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Run</span>
                </button>
                <button
                  type="button"
                  disabled={runtimeState === 'loading' || runtimeState === 'running'}
                  onClick={() => void handleRunCode(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Run Unit Tests</span>
                </button>
              </div>
            </div>

            <textarea
              rows={14}
              value={activeCode}
              onChange={(e) => setCodeMap((prev) => ({ ...prev, [activeDrill.id]: e.target.value }))}
              spellCheck={false}
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-emerald-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
              aria-label="Tensor drill Python editor"
            />

            {(stdout || stderr || testResults.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-mono text-slate-400">Console Output</div>
                  {stderr ? (
                    <pre className="text-[11px] font-mono text-rose-300 whitespace-pre-wrap break-words">
                      {stderr}
                    </pre>
                  ) : (
                    <pre className="text-[11px] font-mono text-emerald-300 whitespace-pre-wrap break-words">
                      {stdout || '(No stdout)'}
                    </pre>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-mono text-slate-400">Unit Test Assertions</div>
                  {testResults.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Click Run Unit Tests to grade your shape &amp; logic assertions.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {testResults.map((t, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg border ${
                            t.passed
                              ? 'bg-emerald-950/50 border-emerald-800 text-emerald-200'
                              : 'bg-rose-950/50 border-rose-800 text-rose-200'
                          }`}
                        >
                          {t.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          )}
                          <span className="font-mono text-[11px]">{t.label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {hintError && (
            <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
              {hintError}
            </div>
          )}

          {hintResult && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span>Gemini Tensor &amp; Shape Hint</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {hintResult.diagnostic}
              </p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300">
                {hintResult.shapeWalkthrough}
              </div>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
                {hintResult.hintSteps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
              {hintResult.keySnippet && (
                <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto">
                  {hintResult.keySnippet}
                </pre>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
