import React, { useRef, useState } from 'react';
import {
  FileSearch,
  Sparkles,
  Play,
  Loader2,
  BookOpen,
  Code2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sigma,
  RotateCcw,
} from 'lucide-react';
import { LANDMARK_PAPERS } from '../data/researchPapersData';
import { Language } from '../types';
import { ensurePyodideScriptLoaded } from '../utils/pyodideRuntime';

interface PaperDeconstructorViewProps {
  language: Language;
}

interface DeconstructedPaper {
  title: string;
  yearAndVenue: string;
  coreBreakthrough: string;
  intuition: string;
  equations: Array<{ formula: string; plainMeaning: string }>;
  minimalCode: string;
  interviewQAs: Array<{ question: string; answer: string }>;
}

export const PaperDeconstructorView: React.FC<PaperDeconstructorViewProps> = ({ language }) => {
  const isHinglish = language === 'hinglish';
  const [selectedId, setSelectedId] = useState<string>(LANDMARK_PAPERS[0].id);
  const [customMode, setCustomMode] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customInput, setCustomInput] = useState<string>('');

  const [aiPaper, setAiPaper] = useState<DeconstructedPaper | null>(null);
  const [aiModelUsed, setAiModelUsed] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [revealedQAs, setRevealedQAs] = useState<Record<number, boolean>>({ 0: true });
  const [codeDraft, setCodeDraft] = useState<string>(LANDMARK_PAPERS[0].minimalCode);
  const [pyState, setPyState] = useState<'idle' | 'loading' | 'running' | 'ready'>(() =>
    window.__neuroforgePyodideInstance ? 'ready' : 'idle'
  );
  const [pyStdout, setPyStdout] = useState<string>('');
  const [pyStderr, setPyStderr] = useState<string | null>(null);
  const numpyReadyRef = useRef<boolean>(false);

  const activePreset = LANDMARK_PAPERS.find((p) => p.id === selectedId) || LANDMARK_PAPERS[0];

  const displayedPaper: DeconstructedPaper =
    aiPaper || {
      title: activePreset.title,
      yearAndVenue: activePreset.yearAndVenue,
      coreBreakthrough: activePreset.coreBreakthrough,
      intuition: isHinglish ? activePreset.hinglishIntuition : activePreset.englishIntuition,
      equations: activePreset.equations,
      minimalCode: activePreset.minimalCode,
      interviewQAs: activePreset.interviewQAs,
    };

  const handleSelectPreset = (paperId: string) => {
    const found = LANDMARK_PAPERS.find((p) => p.id === paperId);
    if (!found) return;
    setCustomMode(false);
    setAiPaper(null);
    setAiModelUsed(null);
    setErrorMsg(null);
    setSelectedId(found.id);
    setCodeDraft(found.minimalCode);
    setPyStdout('');
    setPyStderr(null);
    setRevealedQAs({ 0: true });
  };

  const handleDeconstruct = async (useCustom: boolean) => {
    const paperTitle = useCustom ? customTitle.trim() : activePreset.title;
    const paperInput = useCustom
      ? customInput.trim()
      : `${activePreset.abstractSnippet}\nKey equations: ${activePreset.equations
          .map((e) => e.formula)
          .join(' | ')}`;

    if (!paperInput && !paperTitle) {
      setErrorMsg(
        isHinglish
          ? 'Please paper ka title ya abstract/notes paste karein.'
          : 'Provide a paper title, abstract, or notes to deconstruct.'
      );
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/papers/deconstruct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperTitle, paperInput, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to deconstruct paper');
      }
      setAiPaper(data.paper);
      setAiModelUsed(data.modelUsed || 'gemini-4-hydrogen');
      setCodeDraft(data.paper.minimalCode || '');
      setPyStdout('');
      setPyStderr(null);
      setRevealedQAs({ 0: true });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to run Gemini Research Paper Deconstructor.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunSnippet = async () => {
    setPyStderr(null);
    setPyStdout('');
    try {
      let pyodide = window.__neuroforgePyodideInstance;
      if (!pyodide) {
        setPyState('loading');
        pyodide = await ensurePyodideScriptLoaded();
      }
      setPyState('running');
      if (!numpyReadyRef.current) {
        await pyodide.loadPackage('numpy');
        numpyReadyRef.current = true;
      }
      const outBuf: string[] = [];
      const errBuf: string[] = [];
      pyodide.setStdout({ batched: (txt: string) => outBuf.push(txt) });
      pyodide.setStderr({ batched: (txt: string) => errBuf.push(txt) });
      await pyodide.runPythonAsync(codeDraft);
      setPyStdout(outBuf.join('\n') || '(Executed cleanly with no stdout output)');
      if (errBuf.length > 0) setPyStderr(errBuf.join('\n'));
      setPyState('ready');
    } catch (err: any) {
      setPyStderr(String(err?.message || err));
      setPyState('ready');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
              <FileSearch className="w-4 h-4" />
              <span>Equations → Code → Intuition</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Research Paper Deconstructor
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {isHinglish
                ? 'Landmark AI papers ko 4 hisso mein samjhein: plain intuition, equation breakdown, runnable NumPy code, aur interview Q&As — ya apna koi bhi paper abstract paste karein.'
                : 'Break down landmark AI architectures into mental models, equation-by-equation translations, runnable NumPy implementations, and interview Q&As.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleDeconstruct(customMode)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {isLoading
                  ? 'Deconstructing...'
                  : customMode
                  ? 'Analyze Custom Paper (Gemini)'
                  : 'Deep-Dive with Gemini'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Landmark Library + Custom Abstract Input */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                Curated Paper Library
              </h2>
              <button
                type="button"
                onClick={() => {
                  setCustomMode((prev) => !prev);
                  setErrorMsg(null);
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {customMode ? 'Back to Library' : '+ Paste Custom Paper'}
              </button>
            </div>

            {!customMode ? (
              <div className="space-y-2">
                {LANDMARK_PAPERS.map((p) => {
                  const active = selectedId === p.id && !aiPaper;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-400 dark:border-indigo-700'
                          : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                        {p.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                        {p.yearAndVenue}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Paper Title
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g., GraphRAG or RoPE (Rotary Embeddings)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Abstract / Equations / Notes
                  </label>
                  <textarea
                    rows={7}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder={
                      isHinglish
                        ? 'Paper ka abstract, loss formula, ya rough notes paste karein...'
                        : 'Paste abstract, key equations, or arXiv summary notes...'
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleDeconstruct(true)}
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Deconstruct Custom Paper</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Abstract Preview */}
          {!customMode && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                Abstract Snapshot
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activePreset.abstractSnippet}
              </p>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                Authors: {activePreset.authors}
              </div>
            </div>
          )}
        </div>

        {/* Right Workspace: 4-Part Breakdown */}
        <div className="lg:col-span-8 space-y-5">
          {/* Paper Title & Core Breakthrough */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                {displayedPaper.yearAndVenue}
              </span>
              {aiModelUsed && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    Generated via {aiModelUsed}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(selectedId)}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {displayedPaper.title}
            </h2>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Core Architectural Breakthrough
              </div>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {displayedPaper.coreBreakthrough}
              </p>
            </div>
          </div>

          {/* Part 1: Plain Intuition */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <span>1. {isHinglish ? 'Plain Hinglish / Mental Model' : 'Plain-English Mental Model'}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {displayedPaper.intuition}
            </p>
          </div>

          {/* Part 2: Equation-by-Equation Translation */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Sigma className="w-4 h-4 text-cyan-500" />
              <span>2. Equation-by-Equation Translation</span>
            </div>
            <div className="space-y-3">
              {displayedPaper.equations.map((eq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5"
                >
                  <div className="font-mono text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 overflow-x-auto">
                    {eq.formula}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {eq.plainMeaning}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Part 3: Minimal Runnable Python/NumPy Implementation */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Code2 className="w-4 h-4 text-emerald-500" />
                <span>3. Minimal Runnable Python / NumPy Implementation</span>
              </div>
              <button
                type="button"
                onClick={handleRunSnippet}
                disabled={pyState === 'loading' || pyState === 'running'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {pyState === 'loading' || pyState === 'running' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>
                  {pyState === 'loading'
                    ? 'Loading NumPy...'
                    : pyState === 'running'
                    ? 'Running...'
                    : 'Run in Browser Python'}
                </span>
              </button>
            </div>

            <textarea
              rows={Math.min(16, Math.max(7, codeDraft.split('\n').length + 1))}
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              spellCheck={false}
              className="w-full p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {(pyStdout || pyStderr) && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs space-y-1.5">
                {pyStdout && (
                  <pre className="text-emerald-700 dark:text-emerald-300 whitespace-pre-wrap">
                    {pyStdout}
                  </pre>
                )}
                {pyStderr && (
                  <pre className="text-rose-600 dark:text-rose-400 whitespace-pre-wrap">
                    {pyStderr}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* Part 4: Paper Interview Q&A Check */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              <span>4. Research Interview Check Questions</span>
            </div>
            <div className="space-y-2.5">
              {displayedPaper.interviewQAs.map((qa, idx) => {
                const open = Boolean(revealedQAs[idx]);
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setRevealedQAs((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="w-full flex items-center justify-between gap-3 p-3.5 text-left cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/70 transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        Q{idx + 1}. {qa.question}
                      </span>
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {open && (
                      <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {qa.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
