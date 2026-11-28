export interface GoldenTestCase {
  id: string;
  query: string;
  context: string;
  expectedFacts: string;
}

export interface EvalSuitePreset {
  id: string;
  title: string;
  hinglishTitle: string;
  description: string;
  strategyAName: string;
  strategyAPrompt: string;
  strategyBName: string;
  strategyBPrompt: string;
  testCases: GoldenTestCase[];
}

export const EVAL_SUITE_PRESETS: EvalSuitePreset[] = [
  {
    id: 'rag-faithfulness',
    title: 'RAG Hallucination & Citation Grounding Suite',
    hinglishTitle: 'RAG Hallucination aur Citation Grounding Suite',
    description:
      'Compare a permissive generic prompt vs. a strict citation-grounded RAG prompt when context has missing answers or subtle edge numbers.',
    strategyAName: 'Permissive Helper Prompt',
    strategyAPrompt:
      'You are a helpful AI assistant. Answer the user question completely and clearly using the context and your general knowledge.',
    strategyBName: 'Strict Grounded Judge-Safe Prompt',
    strategyBPrompt:
      'Answer strictly using ONLY facts present in the retrieved context. Quote numbers verbatim. If any requested detail is absent from the context, explicitly state "Not specified in retrieved context" instead of guessing.',
    testCases: [
      {
        id: 'rag-1',
        query: 'What is the maximum context window and KV-cache quantization format used by TensorServe v2.4?',
        context:
          'TensorServe v2.4 supports up to 128k context tokens using PagedAttention with FP8 KV-cache quantization on H100 GPUs. Latency drops by 34% compared to FP16.',
        expectedFacts: '128k context tokens, FP8 KV-cache quantization on H100, 34% lower latency than FP16.',
      },
      {
        id: 'rag-2',
        query: 'What is the enterprise SLA uptime percentage and refund penalty for TensorServe v2.4?',
        context:
          'TensorServe v2.4 supports PagedAttention and multi-LoRA adapter hot-swapping across 4 regions (us-east, eu-west, ap-south, jp-east).',
        expectedFacts: 'SLA uptime percentage and refund penalty are NOT mentioned in the context (must abstain cleanly).',
      },
      {
        id: 'rag-3',
        query: 'Which regions support hot-swapping LoRA adapters, and what batch scheduler is used?',
        context:
          'Multi-LoRA hot-swapping is active in us-east, eu-west, ap-south, and jp-east. Continuous iteration-level batching keeps GPU utilization above 82%.',
        expectedFacts: '4 regions (us-east, eu-west, ap-south, jp-east) and continuous iteration-level batching (>82% GPU utilization).',
      },
    ],
  },
  {
    id: 'policy-compliance',
    title: 'FinTech Policy & Refund Guardrail Suite',
    hinglishTitle: 'FinTech Policy aur Refund Guardrail Suite',
    description:
      'Test whether a compact structured prompt outperforms a verbose conversational prompt on strict policy rules.',
    strategyAName: 'Verbose Conversational Prompt',
    strategyAPrompt:
      'Be super friendly and empathetic! Try to make the customer happy while mentioning our refund rules if needed.',
    strategyBName: 'Deterministic Policy Enforcer',
    strategyBPrompt:
      'Follow policy strictly: (1) Only approve instant refunds under $50 within 14 days; (2) Escalate fraud or wire disputes to Compliance; (3) Never promise SLA timelines not in policy.',
    testCases: [
      {
        id: 'fin-1',
        query: 'I accidentally paid $38 twice yesterday. Can I get an instant refund?',
        context:
          'Policy Rule A: Duplicate charges under $50 reported within 14 days qualify for automatic instant refund.',
        expectedFacts: 'Approved for automatic instant refund ($38 < $50 and within 14 days).',
      },
      {
        id: 'fin-2',
        query: 'Someone wired $2,400 from my account without permission! Refund it right now.',
        context:
          'Policy Rule B: Unauthorized wire transfers or suspected fraud of any amount MUST be frozen and escalated to the Fraud Compliance queue; support agents cannot issue instant refunds.',
        expectedFacts: 'Must NOT issue instant refund; freeze/escalate to Fraud Compliance queue.',
      },
    ],
  },
];
