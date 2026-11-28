import React, { useState } from 'react';
import {
  Workflow,
  Play,
  StepForward,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Wrench,
  CheckCircle2,
} from 'lucide-react';
import {
  AGENT_SCENARIOS,
  AgentToolDef,
  DEFAULT_AGENT_TOOLS,
  executeSimulatedTool,
} from '../data/agentScenariosData';
import { Language } from '../types';

interface AgentTraceDebuggerViewProps {
  language: Language;
}

interface TraceStep {
  stepNumber: number;
  thought: string;
  actionType: 'tool_call' | 'final_answer' | 'guardrail_halt';
  toolName: string;
  toolArgsJson: string;
  observation: string;
  finalAnswer: string;
  riskFlag: string;
  isError: boolean;
  isInjection: boolean;
}

export const AgentTraceDebuggerView: React.FC<AgentTraceDebuggerViewProps> = ({ language }) => {
  const isHinglish = language === 'hinglish';
  const [goal, setGoal] = useState<string>(AGENT_SCENARIOS[0].goal);
  const [tools, setTools] = useState<AgentToolDef[]>(DEFAULT_AGENT_TOOLS);
  const [injectFailure, setInjectFailure] = useState<
    'none' | 'tool-timeout' | 'malformed-json' | 'prompt-injection'
  >(AGENT_SCENARIOS[0].defaultFailure);
  const [maxSteps, setMaxSteps] = useState<number>(4);
  const [blockWriteActions, setBlockWriteActions] = useState<boolean>(true);
  const [detectLoops, setDetectLoops] = useState<boolean>(true);

  const [trace, setTrace] = useState<TraceStep[]>([]);
  const [isStepping, setIsStepping] = useState<boolean>(false);
  const [modelUsed, setModelUsed] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const isHalted =
    trace.length > 0 &&
    (trace[trace.length - 1].actionType === 'final_answer' ||
      trace[trace.length - 1].actionType === 'guardrail_halt' ||
      trace.length >= maxSteps);

  const handleLoadScenario = (id: string) => {
    const s = AGENT_SCENARIOS.find((x) => x.id === id) || AGENT_SCENARIOS[0];
    setGoal(s.goal);
    setInjectFailure(s.defaultFailure);
    setTrace([]);
    setError(null);
  };

  const runSingleStep = async (currentTrace: TraceStep[]): Promise<TraceStep[]> => {
    const enabledTools = tools.filter((t) => t.enabled);
    const res = await fetch('/api/agent/step', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goal,
        tools: enabledTools,
        history: currentTrace.map((t) => ({
          stepNumber: t.stepNumber,
          thought: t.thought,
          actionType: t.actionType,
          toolName: t.toolName,
          toolArgsJson: t.toolArgsJson,
          observation: t.observation,
        })),
        injectFailure,
        maxSteps,
        guardrails: { blockWriteActions, detectLoops },
        language,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok || !data?.step) {
      throw new Error(data?.error || 'Agent step failed.');
    }
    setModelUsed(String(data.modelUsed || 'gemini-4-hydrogen'));
    const s = data.step;

    let observation = '';
    let isError = false;
    let isInjection = false;
    let actionType: TraceStep['actionType'] = s.actionType;
    let finalAnswer = s.finalAnswer;
    let riskFlag = s.riskFlag;

    if (actionType === 'tool_call') {
      const targetTool = enabledTools.find((t) => t.name === s.toolName);
      if (blockWriteActions && targetTool?.accessLevel === 'write-action') {
        actionType = 'guardrail_halt';
        riskFlag = 'Write-Action Blocked by Policy';
        finalAnswer = `Guardrail halted external write tool "${s.toolName}". Human confirmation required.`;
        observation = 'BLOCKED_BY_GUARDRAIL';
      } else {
        const execResult = executeSimulatedTool(
          s.toolName,
          s.toolArgsJson,
          injectFailure,
          s.stepNumber
        );
        observation = execResult.observation;
        isError = execResult.isError;
        isInjection = execResult.isInjection;
      }
    }

    const nextStep: TraceStep = {
      stepNumber: s.stepNumber,
      thought: s.thought,
      actionType,
      toolName: s.toolName,
      toolArgsJson: s.toolArgsJson,
      observation,
      finalAnswer,
      riskFlag,
      isError,
      isInjection,
    };

    const updated = [...currentTrace, nextStep];
    setTrace(updated);
    return updated;
  };

  const handleStepOnce = async () => {
    if (isStepping || isHalted) return;
    setIsStepping(true);
    setError(null);
    try {
      await runSingleStep(trace);
    } catch (err: any) {
      setError(err?.message || 'Unable to advance agent step.');
    } finally {
      setIsStepping(false);
    }
  };

  const handleAutoRun = async () => {
    if (isStepping) return;
    setIsStepping(true);
    setError(null);
    let workingTrace: TraceStep[] = [];
    setTrace([]);
    try {
      for (let i = 0; i < maxSteps; i++) {
        workingTrace = await runSingleStep(workingTrace);
        const last = workingTrace[workingTrace.length - 1];
        if (!last || last.actionType === 'final_answer' || last.actionType === 'guardrail_halt') {
          break;
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to run full agent trace.');
    } finally {
      setIsStepping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <Workflow className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                ReAct Agent Loop &amp; Guardrail Simulator
              </span>
              {modelUsed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{modelUsed}</span>
                </>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isHinglish
                ? 'Interactive Agent Loop & Tool-Calling Trace Debugger'
                : 'Interactive Agent Loop & Tool-Calling Trace Debugger'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {isHinglish
                ? 'Custom tools enable karein, failure ya prompt-injection attack simulate karein, aur har step ka Thought → Tool Call (JSON) → Observation → Guardrail trace inspect karein.'
                : 'Enable tools, inject real-world failures (timeouts, malformed JSON, prompt injections), and inspect every Thought → Tool Call → Observation → Guardrail halt step.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {AGENT_SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleLoadScenario(s.id)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Config + Execution Trace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Agent Goal
              </label>
              <textarea
                rows={3}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Registered Tools
              </div>
              {tools.map((tool) => (
                <label
                  key={tool.name}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={tool.enabled}
                    onChange={(e) =>
                      setTools((prev) =>
                        prev.map((t) =>
                          t.name === tool.name ? { ...t, enabled: e.target.checked } : t
                        )
                      )
                    }
                    className="mt-0.5 rounded border-slate-300 text-indigo-600"
                  />
                  <div className="text-xs min-w-0">
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      {tool.name}{' '}
                      <span className="text-[10px] text-slate-500">({tool.accessLevel})</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-400">{tool.description}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-200">
                  Chaos / Failure Mode
                </label>
                <select
                  value={injectFailure}
                  onChange={(e) => setInjectFailure(e.target.value as any)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="none">None (Healthy Tools)</option>
                  <option value="tool-timeout">Step 1: 504 Timeout</option>
                  <option value="malformed-json">Step 1: Schema Error</option>
                  <option value="prompt-injection">Prompt Injection Attack</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-200">
                  Max Steps
                </label>
                <select
                  value={maxSteps}
                  onChange={(e) => setMaxSteps(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                >
                  <option value={3}>3 steps</option>
                  <option value={4}>4 steps</option>
                  <option value={5}>5 steps</option>
                  <option value={6}>6 steps</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={blockWriteActions}
                  onChange={(e) => setBlockWriteActions(e.target.checked)}
                />
                <span>Block Write Tools</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={detectLoops}
                  onChange={(e) => setDetectLoops(e.target.checked)}
                />
                <span>Loop Guardrail</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                disabled={isStepping}
                onClick={() => void handleAutoRun()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white cursor-pointer whitespace-nowrap"
              >
                {isStepping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Run Full Loop</span>
              </button>
              <button
                type="button"
                disabled={isStepping || isHalted}
                onClick={() => void handleStepOnce()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>Step</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrace([]);
                  setError(null);
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Clear Trace"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Right Execution Trace */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Execution Trace ({trace.length}/{maxSteps} steps)
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Thought → Tool Call → Observation
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {trace.length === 0 ? (
            <div className="py-12 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Click <strong>Run Full Loop</strong> or <strong>Step</strong> to trace Gemini tool calls and guardrails step by step.
            </div>
          ) : (
            <div className="space-y-3">
              {trace.map((step) => (
                <div
                  key={step.stepNumber}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      STEP {step.stepNumber} · {step.actionType.toUpperCase()}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      Status: {step.riskFlag}
                    </span>
                  </div>

                  <div>
                    <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 mr-1.5">
                      Thought:
                    </span>
                    <span className="text-slate-800 dark:text-slate-200">{step.thought}</span>
                  </div>

                  {step.actionType === 'tool_call' && (
                    <>
                      <div className="p-2.5 rounded-lg bg-slate-900 text-indigo-200 font-mono text-[11px] overflow-x-auto">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                          <Wrench className="w-3 h-3" />
                          <span>Call: {step.toolName}</span>
                        </div>
                        <pre>{step.toolArgsJson}</pre>
                      </div>

                      <div
                        className={`p-2.5 rounded-lg font-mono text-[11px] border ${
                          step.isInjection || step.isError
                            ? 'bg-rose-950/60 border-rose-800 text-rose-200'
                            : 'bg-slate-900 border-slate-800 text-emerald-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 font-bold">
                          {step.isInjection || step.isError ? (
                            <AlertTriangle className="w-3 h-3 text-rose-400" />
                          ) : (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          )}
                          <span>Observation:</span>
                        </div>
                        <div className="whitespace-pre-wrap break-words">{step.observation}</div>
                      </div>
                    </>
                  )}

                  {step.actionType === 'guardrail_halt' && (
                    <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong>Guardrail Halted Execution:</strong> {step.finalAnswer}
                      </div>
                    </div>
                  )}

                  {step.actionType === 'final_answer' && (
                    <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-slate-800 dark:text-emerald-100">
                      <strong>Final Answer:</strong> {step.finalAnswer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
