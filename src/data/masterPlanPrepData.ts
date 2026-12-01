export interface MathStepChallenge {
  id: string;
  monthNumber: number;
  topicTag: string;
  title: string;
  kind: 'derivation' | 'tensor-shape' | 'vram-math';
  prompt: string;
  placeholder: string;
  expectedSignals: string[];
  progressiveHints: string[];
  commonPitfall: string;
}

export interface SystemDesignTradeoffPrompt {
  id: string;
  monthNumber: number;
  topicTag: string;
  title: string;
  scenario: string;
  optionA: {
    name: string;
    strengths: string[];
    weaknesses: string[];
  };
  optionB: {
    name: string;
    strengths: string[];
    weaknesses: string[];
  };
  decisionRule: string;
  latencyVsCostNote: string;
}

export interface MockInterviewDrillQuestion {
  id: string;
  monthNumber: number;
  category: 'Coding' | 'ML Fundamentals' | 'Debugging';
  difficulty: 'Core' | 'Applied' | 'Senior';
  question: string;
  hinglishPrompt: string;
  keyCheckpoints: string[];
  followUpProbe: string;
}

export const MATH_STEP_CHECKER_CHALLENGES: MathStepChallenge[] = [
  {
    id: 'm2-projection',
    monthNumber: 2,
    topicTag: 'Linear Algebra',
    title: 'Vector Projection & 2x2 Covariance Eigenvalues',
    kind: 'derivation',
    prompt:
      'Derive the scalar & vector projection of vector a onto unit-or-non-unit vector b, OR write the characteristic polynomial det(C - λI) = 0 for a symmetric 2x2 matrix [[4, 2], [2, 4]]. Paste your intermediate steps below.',
    placeholder: 'e.g. proj_b(a) = ((a · b) / ||b||^2) * b ... or (4 - λ)^2 - 4 = 0 ...',
    expectedSignals: ['dot', 'norm', '||b||', 'λ', 'det', 'trace'],
    progressiveHints: [
      'Check normalization: projecting onto a non-unit vector b requires dividing by ||b||^2 (not just ||b||) because you also multiply by the direction vector b.',
      'For det([[4-λ, 2], [2, 4-λ]]) = 0, expand (4 - λ)^2 - 2*2 = 0 and check whether λ = 6 and λ = 2 satisfy trace = 8 and det = 12.'
    ],
    commonPitfall: 'Forgetting to square the denominator norm ||b|| when scaling the direction vector b.'
  },
  {
    id: 'm3-chain-rule',
    monthNumber: 3,
    topicTag: 'Calculus & Backprop',
    title: 'Reverse-Mode Chain Rule Through Sigmoid + BCE Loss',
    kind: 'derivation',
    prompt:
      'Given z = Wx + b, a = σ(z), and binary cross-entropy L = -(y log(a) + (1-y) log(1-a)), show your intermediate derivative steps to simplify ∂L/∂z and ∂L/∂W.',
    placeholder: 'e.g. ∂L/∂a = -y/a + (1-y)/(1-a); ∂a/∂z = a(1-a); multiply them...',
    expectedSignals: ['a(1-a)', 'σ', 'y/a', 'a - y', 'x^T'],
    progressiveHints: [
      'Write ∂L/∂a over a common denominator a(1 - a) first before multiplying by ∂a/∂z.',
      'Notice how the a(1 - a) denominator in ∂L/∂a cancels cleanly with σ\'(z) = a(1 - a), leaving a very clean residual before taking ∂z/∂W.'
    ],
    commonPitfall: 'Leaving ∂L/∂z unsimplified or forgetting the transpose on x when computing ∂L/∂W.'
  },
  {
    id: 'm4-einsum-attention',
    monthNumber: 4,
    topicTag: 'Tensor Shapes & Einsum',
    title: 'Multi-Head Attention Batched Einsum & Softmax Axis',
    kind: 'tensor-shape',
    prompt:
      'Let Q, K, V each have shape [B, H, T, D_k]. Trace the exact intermediate tensor shapes for: (1) Q @ K^T, (2) scaling + causal mask, (3) softmax axis, (4) attention @ V, and (5) head concatenation back to [B, T, D_model].',
    placeholder: 'e.g. Q: [B,H,T,Dk], K^T: [B,H,Dk,T] -> scores: [B,H,T,T], softmax dim=-1 ...',
    expectedSignals: ['[b,h,t,t]', 'dim=-1', 'axis=-1', 'sqrt', 'd_k', 'b,t'],
    progressiveHints: [
      'Ensure K is transposed only on its last two axes (-2, -1) so [B, H, T, D_k] becomes [B, H, D_k, T].',
      'Verify which axis represents the keys attended over per query token: softmax must normalize across the final T axis (dim=-1), not across queries or heads.'
    ],
    commonPitfall: 'Applying softmax on dim=-2 (columns instead of rows) or forgetting 1/sqrt(D_k) variance scaling.'
  },
  {
    id: 'm5-pytorch-conv-linear',
    monthNumber: 5,
    topicTag: 'PyTorch Autograd & Shapes',
    title: 'Broadcasting, Residual Addition & Gradient Accumulation Shape',
    kind: 'tensor-shape',
    prompt:
      'An input batch x has shape [B, T, C] where B=16, T=128, C=512. LayerNorm runs on the last dim, then Linear(512, 2048) -> GELU -> Linear(2048, 512), then adds residual x. Trace each intermediate tensor shape and parameter count of the two Linear layers (with bias).',
    placeholder: 'e.g. LN: [16, 128, 512] -> up_proj: [16, 128, 2048] -> params ...',
    expectedSignals: ['2048', '512', '16', '128', 'bias'],
    progressiveHints: [
      'Check both weight matrices separately: W_up has shape (512, 2048) + 2048 biases; W_down has shape (2048, 512) + 512 biases.',
      'Confirm that adding the residual x requires exact shape parity [B, T, 512] + [B, T, 512] without unintended broadcasting.'
    ],
    commonPitfall: 'Counting only W_up*W_down once instead of summing both projections plus bias vectors.'
  },
  {
    id: 'm11-resnet-receptive-field',
    monthNumber: 11,
    topicTag: 'CNN Spatial Geometry',
    title: '2D Conv Output Dimensions & Downsampling Projection Shortcut',
    kind: 'tensor-shape',
    prompt:
      'Input feature map is [B, 64, 56, 56]. You pass it through a Conv2d(64, 128, kernel_size=3, stride=2, padding=1). Compute the exact output tensor shape and state why a 1x1 Conv shortcut is required for F(x) + x.',
    placeholder: 'e.g. H_out = floor((56 + 2*1 - 3)/2) + 1 = ... shortcut needs stride=2, ch=128...',
    expectedSignals: ['28', '128', 'stride', '1x1', '56'],
    progressiveHints: [
      'Plug into floor((H + 2*P - K) / S) + 1: check (56 + 2 - 3) / 2 = 55 / 2 floored.',
      'Think about both mismatches between x ([B, 64, 56, 56]) and F(x): channel count changed AND spatial resolution halved.'
    ],
    commonPitfall: 'Adjusting channels in the residual 1x1 conv while forgetting stride=2 on the shortcut.'
  },
  {
    id: 'm12-rope-gqa-shapes',
    monthNumber: 12,
    topicTag: 'Transformer Internals',
    title: 'Grouped-Query Attention (GQA) Tensor Shapes',
    kind: 'tensor-shape',
    prompt:
      'Suppose Q has 32 heads ([B, 32, T, 128]) while K and V use 8 KV heads ([B, 8, T, 128]). Write the intermediate repeat_interleave / broadcast shape steps before Q @ K^T so attention heads align cleanly.',
    placeholder: 'e.g. group size = 32/8 = 4; reshape Q to [B, 8, 4, T, 128] or repeat K/V along head dim...',
    expectedSignals: ['8', '32', '4', '128', 'repeat'],
    progressiveHints: [
      'Calculate the sharing ratio: how many query heads share each single KV head?',
      'Verify whether you expand K/V to [B, 32, T, 128] OR reshape Q to [B, 8, 4, T, 128] and unsqueeze K/V to [B, 8, 1, T, 128] so broadcasting avoids extra KV memory copies.'
    ],
    commonPitfall: 'Using view() instead of repeat_interleave() directly without separating the group axis, which scrambles head ordering.'
  },
  {
    id: 'm13-kv-cache-vram',
    monthNumber: 13,
    topicTag: 'KV-Cache VRAM Math',
    title: 'Exact KV-Cache Memory Derivation for Llama-3-8B',
    kind: 'vram-math',
    prompt:
      'Derive the total KV-Cache VRAM (in GB) for a 32-layer model using GQA with 8 KV heads, head_dim = 128, batch_size = 16, sequence_length = 4096, stored in FP16 (2 bytes). Show the factor-by-factor multiplication.',
    placeholder: 'e.g. 2 (K and V) * 32 layers * 16 batch * 4096 seq * 8 kv_heads * 128 dim * 2 bytes = ...',
    expectedSignals: ['2', '32', '16', '4096', '8', '128', 'gb'],
    progressiveHints: [
      'Make sure both K and V tensors are counted (the leading factor of 2) AND each FP16 element is 2 bytes.',
      'Group powers of 2 cleanly: check bytes per token per layer first (2 * 8 * 128 * 2 = 4,096 bytes = 4 KB/token/layer), then multiply by 32 layers, 4096 tokens, and batch 16.'
    ],
    commonPitfall: 'Using total Q heads (32) instead of KV heads (8) on GQA models, overestimating KV-cache VRAM by 4x.'
  },
  {
    id: 'm14-lora-params',
    monthNumber: 14,
    topicTag: 'LoRA & QLoRA Math',
    title: 'LoRA Rank Parameter Budget & Scaling Factor α/r',
    kind: 'derivation',
    prompt:
      'For a frozen weight W ∈ R^{4096 × 4096}, you attach LoRA adapters B ∈ R^{4096 × r} and A ∈ R^{r × 4096} with rank r = 16 and α = 32 across Q, K, V, O projections in 32 layers. Derive the trainable parameter count and forward update equation h = Wx + (α/r)BAx.',
    placeholder: 'e.g. per matrix: 16 * (4096 + 4096) = ... * 4 projections * 32 layers ...',
    expectedSignals: ['16', '4096', '32', 'α/r', 'ba'],
    progressiveHints: [
      'Check one adapter pair first: A has r * d_in parameters, B has d_out * r parameters. Sum them before multiplying by 4 projections * 32 layers.',
      'Remember why A is initialized from N(0, σ^2) while B is initialized to zeros: at step 0, ΔW = BA = 0 so pretrained behavior is preserved.'
    ],
    commonPitfall: 'Multiplying d_in * d_out instead of r * (d_in + d_out), or forgetting the (α / r) scaling coefficient.'
  }
];

export const SYSTEM_DESIGN_TRADEOFF_PROMPTS: SystemDesignTradeoffPrompt[] = [
  {
    id: 'sd-m6-async-batching',
    monthNumber: 6,
    topicTag: 'Async Inference Gateway',
    title: 'Dynamic Micro-Batching FastAPI Worker vs. Stateless Per-Request Serverless',
    scenario:
      'Your embedding + small-classifier microservice sees bursty traffic (50 to 1,200 req/s) on a single L4 GPU. P99 latency SLA is 45ms.',
    optionA: {
      name: 'AsyncIO Micro-Batching Queue (max_wait=8ms, max_batch=32)',
      strengths: ['Amortizes CUDA kernel launch overhead & saturates tensor cores', '3x–6x higher GPU throughput per dollar'],
      weaknesses: ['Adds up to max_wait ms queuing jitter at low QPS', 'Requires backpressure & queue-depth shedding (HTTP 429)']
    },
    optionB: {
      name: 'Stateless Serverless Per-Request Workers (batch=1)',
      strengths: ['Zero queuing coordination complexity', 'Scales to zero during idle hours'],
      weaknesses: ['Severe GPU cold-start latency (5–20s)', 'Terrible GPU SM utilization at batch=1']
    },
    decisionRule:
      'Pick AsyncIO Micro-Batching whenever GPU utilization is memory-bandwidth bound at batch=1 and steady baseline traffic exists; tune max_wait_ms strictly below 20% of your P99 latency budget.',
    latencyVsCostNote: 'Batch=16 cuts $/1M inferences by ~5x while only trading ~6-10ms tail queuing latency.'
  },
  {
    id: 'sd-m9-leakage-shap',
    monthNumber: 9,
    topicTag: 'Tabular MLOps & Explainability',
    title: 'Precomputed Feature Store + Async SHAP vs. Synchronous Real-Time TreeExplainer',
    scenario:
      'A credit underwriting API must return a LightGBM fraud/default score plus top-5 SHAP reason codes in under 20ms P99.',
    optionA: {
      name: 'Point-in-Time Feature Store + Synchronous C++ TreeSHAP (200 trees)',
      strengths: ['Exact, request-fresh reason codes returned inline', 'Zero temporal train-serve feature skew when using point-in-time joins'],
      weaknesses: ['Deep ensembles (>1,000 trees) can exceed 20ms latency budget for SHAP']
    },
    optionB: {
      name: 'Live SQL Joins + Deferred Async SHAP Audit Log',
      strengths: ['Ultra-fast primary prediction response (<5ms)'],
      weaknesses: ['Adversarial/regulatory denial notices need immediate reason codes', 'Live SQL joins risk timeouts and data leakage']
    },
    decisionRule:
      'Use a point-in-time Feature Store (Redis online + Parquet offline) and cap tree depth/count so exact TreeSHAP executes inline within 8–12ms; fall back to Linear/fast approximation only if tree count > 1,000.',
    latencyVsCostNote: 'TreeSHAP scales linearly with leaves × trees; constraining max_depth=6 keeps inline explainability sub-15ms.'
  },
  {
    id: 'sd-m15-vllm-routing',
    monthNumber: 15,
    topicTag: 'LLM Serving & Routing',
    title: 'Cascading LLM Router (8B Local vLLM → Frontier API) vs. Single Frontier Model',
    scenario:
      'You process 2M customer support queries/day. 70% are simple FAQ/classification; 30% require multi-step synthesis.',
    optionA: {
      name: 'Confidence-Gated Router (FP8 Llama-8B on vLLM PagedAttention → Frontier Fallback)',
      strengths: ['Cuts token cost by 60–75%', 'Sub-150ms TTFT on local continuous-batched vLLM for easy queries'],
      weaknesses: ['Adds 10–30ms classifier/judge overhead', 'Risk of false-confident weak model answers if threshold is poorly calibrated']
    },
    optionB: {
      name: 'Direct Single Frontier Model for 100% of Traffic',
      strengths: ['Simplest architecture & highest uniform reasoning ceiling'],
      weaknesses: ['3x–10x higher monthly inference bill', 'Sensitive to external API rate limits & tail latency spikes']
    },
    decisionRule:
      'Route easy/structured queries to an FP8 quantized 8B model via vLLM with continuous batching, and escalate on low log-prob margin or tool-heavy complexity; track escalation rate & pass@1 continuously.',
    latencyVsCostNote: 'PagedAttention eliminates KV-cache fragmentation (~24x batch increase), making local 8B tiers dramatically cheaper than frontier APIs.'
  },
  {
    id: 'sd-m16-hybrid-rag',
    monthNumber: 16,
    topicTag: 'Production RAG Retrieval',
    title: 'Hybrid Search (Dense HNSW + Sparse BM25 via RRF) + Cross-Encoder Reranker vs. Pure Vector Search',
    scenario:
      'Your enterprise RAG assistant answers engineering & legal questions containing exact error codes, SKUs, and clause IDs like "ERR_CUDA_700" or "Section 14.2b".',
    optionA: {
      name: 'Hybrid Dense + BM25 (RRF Top-50) → Cross-Encoder Reranker (Top-6)',
      strengths: ['BM25 catches exact lexical IDs/acronyms where embeddings blur meaning', 'Cross-encoder jointly attends query+passage for huge precision gain'],
      weaknesses: ['Reranker adds 40–120ms latency depending on Top-N candidate count', 'Two index pipelines (dense + inverted) to keep synchronized']
    },
    optionB: {
      name: 'Pure Dense Vector Search (Top-6 Cosine)',
      strengths: ['Single index, lowest retrieval latency (<15ms)'],
      weaknesses: ['Bi-encoders compress entire chunks into 1 vector, losing exact token matches and rare identifiers']
    },
    decisionRule:
      'Always use Hybrid (Dense + BM25 via Reciprocal Rank Fusion) when queries contain exact identifiers, code symbols, or numbers. Keep first-stage recall generous (Top-40) and let a fast cross-encoder prune down to Top-5.',
    latencyVsCostNote: 'Cutting context fed to the LLM from 15 noisy chunks to 5 reranked chunks often PAYS FOR the 60ms reranker via faster LLM prefill.'
  },
  {
    id: 'sd-m17-graphrag-vs-flat',
    monthNumber: 17,
    topicTag: 'GraphRAG vs Vector Chunks',
    title: 'Neo4j GraphRAG Community Summaries vs. Standard Flat Chunk Vector RAG',
    scenario:
      'Analysts ask global synthesis & multi-hop questions across 50,000 internal memos (e.g., "Which Tier-2 vendors share sub-suppliers affected by Q3 policy changes?").',
    optionA: {
      name: 'Entity-Relation GraphRAG + Leiden Community Summaries',
      strengths: ['Resolves multi-hop entity chains across disparate documents', 'Answers corpus-wide thematic questions via hierarchical community summaries'],
      weaknesses: ['High offline indexing token cost for entity/relation extraction', 'Entity disambiguation bugs ("Apple Inc." vs "apple") poison graph edges']
    },
    optionB: {
      name: 'Flat Fixed-Size Vector Chunking + Top-K',
      strengths: ['Fast, cheap ingestion with predictable latency'],
      weaknesses: ['Fails completely on global corpus questions ("main themes across 50k docs") and 3-hop entity traversals']
    },
    decisionRule:
      'Reserve GraphRAG for multi-hop entity reasoning and global thematic synthesis; keep standard Hybrid RAG for localized fact lookup, or route between them using a query-intent classifier.',
    latencyVsCostNote: 'Graph extraction costs 5x–15x more upfront tokens than embedding; mitigate by extracting graphs only on high-value entity collections.'
  },
  {
    id: 'sd-m18-langgraph-vs-react',
    monthNumber: 18,
    topicTag: 'Agentic Orchestration',
    title: 'Explicit LangGraph StateGraph Workflow vs. Unconstrained Autonomous ReAct Loop',
    scenario:
      'An automated PR review + migration agent runs inside customer repos and executes shell tests in Docker sandboxes.',
    optionA: {
      name: 'Bounded LangGraph StateGraph + Checkpointing + Human Approval Gate',
      strengths: ['Deterministic state transitions & loop iteration caps prevent runaway token burn', 'Durable checkpoints enable pause/resume before destructive actions'],
      weaknesses: ['Less flexible on completely novel, unforeseen multi-tool detours']
    },
    optionB: {
      name: 'Free-Form Autonomous ReAct Loop',
      strengths: ['Minimal boilerplate for exploratory open-ended tasks'],
      weaknesses: ['Prone to infinite retry loops, goal drift, and unsafe unguarded tool execution']
    },
    decisionRule:
      'Use explicit StateGraph state machines with typed state schemas, max_steps bounds, and human-in-the-loop interrupts for any production agent touching code, databases, or external side effects.',
    latencyVsCostNote: 'Deterministic graph edges avoid repeated "planner reflection" LLM calls, cutting agent step latency & cost by ~35%.'
  },
  {
    id: 'sd-m19-llmops-cache-guardrails',
    monthNumber: 19,
    topicTag: 'LLMOps Guardrails & Caching',
    title: 'Redis Semantic Cache + Parallel Guardrail Pipeline vs. Sequential Blocking Checks',
    scenario:
      'Security requires PII redaction (Presidio) and prompt-injection screening (Llama-Guard) without pushing TTFT past 350ms.',
    optionA: {
      name: 'Parallel Input Guardrails + Semantic Cache Lookup + Async Output Span Tracing',
      strengths: ['Semantic cache hits return in <25ms at $0 LLM cost', 'Running injection classifier in parallel with embedding lookup hides guardrail latency'],
      weaknesses: ['False-positive cache hits on slight negation differences ("enable" vs "disable") if cosine threshold < 0.96']
    },
    optionB: {
      name: 'Sequential Guardrail Chain Before Every Generation',
      strengths: ['Strictest serial gatekeeping'],
      weaknesses: ['Stacks 150ms–300ms guardrail latency onto every single user turn before token 1 even begins']
    },
    decisionRule:
      'Run fast regex/Presidio PII masking + lightweight injection classifier concurrently, enforce strict cosine threshold (>=0.96) + metadata scoping on semantic caches, and stream output with asynchronous guard checks + rollback abort.',
    latencyVsCostNote: 'A 35% cache hit rate on repetitive enterprise queries lowers monthly GPU/API spend roughly proportionally.'
  }
];

export const MOCK_INTERVIEW_DRILL_BANK: MockInterviewDrillQuestion[] = [
  {
    id: 'drill-m1-generators',
    monthNumber: 1,
    category: 'Coding',
    difficulty: 'Core',
    question:
      'Write a memory-bounded Python generator pipeline to stream and filter a 50 GB JSONL log file without loading more than one line at a time, and explain how Python reference counting frees each line.',
    hinglishPrompt:
      '50 GB file ko bina RAM full kiye Python generator se line-by-line stream aur filter kaise karoge? Reference counting aur GC ka role samjhao.',
    keyCheckpoints: [
      'Use yield lazily inside a `with open(...)` context manager instead of `readlines()` or list comprehensions.',
      'Explain CPython reference counting hitting 0 once each yielded line leaves downstream scope.',
      'Mention cyclic GC handling reference cycles separately from immediate refcount deallocation.'
    ],
    followUpProbe: 'What happens if a downstream caller wraps your generator in `list(stream)` or holds references in a cache?'
  },
  {
    id: 'drill-m2-cosine-svd',
    monthNumber: 2,
    category: 'ML Fundamentals',
    difficulty: 'Core',
    question:
      'Why does high-dimensional embedding similarity prefer Cosine Similarity over Euclidean Distance, and how does SVD connect to Low-Rank Matrix Factorization?',
    hinglishPrompt:
      'High-dimensional embeddings mein Cosine Similarity kyun prefer hoti hai Euclidean se? SVD aur Low-Rank factorization ka connection batao.',
    keyCheckpoints: [
      'Cosine measures angular alignment invariant to vector magnitude/norm scaling (crucial for variable-length text).',
      'SVD decomposes A = U Σ V^T where keeping top-k singular values gives the optimal rank-k Frobenius approximation (Eckart-Young).',
      'Connects directly to PCA and LoRA low-rank weight updates.'
    ],
    followUpProbe: 'When do Cosine and Euclidean rankings become mathematically identical? (Answer: L2-normalized unit vectors!)'
  },
  {
    id: 'drill-m3-backprop-bug',
    monthNumber: 3,
    category: 'Debugging',
    difficulty: 'Applied',
    question:
      'In a custom reverse-mode autograd engine, a neuron feeds two downstream branches (`y = a + b` where `a = 2*x` and `b = 3*x`), but your `.backward()` gives `x.grad = 3.0` instead of `5.0`. Identify the bug and fix it.',
    hinglishPrompt:
      'Autograd mein `x` do branches (`2*x` aur `3*x`) mein ja raha hai, par backward ke baad `x.grad` 5 ki jagah 3 aa raha hai. Bug kya hai?',
    keyCheckpoints: [
      'Bug: Overwriting `node.grad = ...` instead of accumulating `node.grad += ...` during reverse traversal.',
      'Fix: Initialize gradients to 0 (zero_grad), sort computational DAG topologically, and accumulate (`+=`) partial derivatives from every outgoing edge.'
    ],
    followUpProbe: 'Why is topological ordering mandatory before invoking `_backward()` on each node?'
  },
  {
    id: 'drill-m4-einsum-broadcast',
    monthNumber: 4,
    category: 'Coding',
    difficulty: 'Applied',
    question:
      'Implement scaled dot-product attention in NumPy using `np.einsum` for Q, K, V `[B, H, T, D]` including numerically stable softmax and a causal upper-triangular mask.',
    hinglishPrompt:
      'NumPy `np.einsum` se `[B, H, T, D]` Q, K, V par numerically stable softmax aur causal mask ke saath attention likho.',
    keyCheckpoints: [
      'Scores: `np.einsum("bhtd,bhsd->bhts", Q, K) / np.sqrt(D)`.',
      'Mask future keys (`j > i`) with `-1e9` or `-np.inf` BEFORE softmax so future tokens get exactly 0 weight.',
      'Subtract max along `axis=-1` before `np.exp` to prevent float overflow.'
    ],
    followUpProbe: 'What goes wrong if every element in a row is masked to `-inf` before softmax?'
  },
  {
    id: 'drill-m5-pytorch-oom',
    monthNumber: 5,
    category: 'Debugging',
    difficulty: 'Applied',
    question:
      'Your PyTorch training loop starts fast at 12 GB VRAM, then crashes with CUDA OutOfMemoryError on step 84 despite identical batch sizes. Give the top 3 root causes and how to inspect them.',
    hinglishPrompt:
      'PyTorch loop step 1 pe 12GB VRAM leta hai par step 84 pe CUDA OOM crash hota hai (same batch size). Top 3 bugs aur fixes batao.',
    keyCheckpoints: [
      '1. Logging `total_loss += loss` instead of `loss.item()`, retaining the entire autograd computation graph across steps.',
      '2. Variable sequence lengths hitting a sudden long batch without bucketing/capping `max_length`.',
      '3. Forgetting `with torch.no_grad():` during validation pass.'
    ],
    followUpProbe: 'How does `torch.cuda.amp.GradScaler` prevent FP16 gradient underflow?'
  },
  {
    id: 'drill-m6-fastapi-blocking',
    monthNumber: 6,
    category: 'Debugging',
    difficulty: 'Senior',
    question:
      'Your async FastAPI `/embed` endpoint freezes all concurrent SSE streaming requests for 400ms whenever an embedding call runs. Why, and how do you fix it?',
    hinglishPrompt:
      'Async FastAPI `/embed` chalte hi saare concurrent SSE streams 400ms ke liye freeze ho jaate hain. Kyun aur fix kya hai?',
    keyCheckpoints: [
      'Root cause: CPU-bound / synchronous C-extension model forward call running directly inside an `async def` route blocks the single asyncio event loop.',
      'Fix: Offload to a bounded thread/process pool (`run_in_threadpool` / dedicated inference worker queue) or separate GPU micro-batching process.'
    ],
    followUpProbe: 'Why is an unbounded threadpool dangerous for GPU inference endpoints?'
  },
  {
    id: 'drill-m8-data-leakage',
    monthNumber: 8,
    category: 'Debugging',
    difficulty: 'Applied',
    question:
      'Your LightGBM churn model scores 0.98 ROC-AUC in cross-validation but drops to 0.61 in production. Walk through the exact feature engineering leakage traps you would audit first.',
    hinglishPrompt:
      'CV mein 0.98 ROC-AUC aur production mein 0.61 drop! Kaun-kaun se feature leakage traps sabse pehle audit karoge?',
    keyCheckpoints: [
      'Scaling, imputing, or Target Encoding fit on the full dataset BEFORE CV fold splitting.',
      'Random k-fold split on time-ordered data allowing future churn signals to leak into past folds (must use TimeSeriesSplit / temporal cutoff).',
      'Post-event proxy columns (e.g., `account_closed_reason`, `refund_issued_at`).'
    ],
    followUpProbe: 'How do you implement out-of-fold target encoding cleanly inside a scikit-learn Pipeline?'
  },
  {
    id: 'drill-m10-vanishing-layernorm',
    monthNumber: 10,
    category: 'ML Fundamentals',
    difficulty: 'Core',
    question:
      'Why did Transformers replace BatchNorm with LayerNorm (and modern LLMs with Pre-RMSNorm), and how do residual connections rescue gradient flow?',
    hinglishPrompt:
      'Transformers mein BatchNorm ki jagah LayerNorm / Pre-RMSNorm kyun use hota hai, aur residual skip connections gradients ko kaise bachate hain?',
    keyCheckpoints: [
      'BatchNorm depends on batch statistics across variable sequence lengths and breaks during autoregressive batch=1 decoding.',
      'LayerNorm normalizes across the hidden feature dimension per token independently.',
      'Residual `y = x + F(x)` gives an identity gradient highway (`∂y/∂x = I + ∂F/∂x`) preventing vanishing gradients in deep stacks.'
    ],
    followUpProbe: 'What stability difference exists between Post-LN (original Transformer) and Pre-LN (GPT/Llama)?'
  },
  {
    id: 'drill-m12-attention-complexity',
    monthNumber: 12,
    category: 'Coding',
    difficulty: 'Senior',
    question:
      'Implement a causal Multi-Head Self-Attention `nn.Module` forward pass in PyTorch, explain why attention scales O(T^2 · d), and explain how FlashAttention avoids materializing the T×T matrix in HBM.',
    hinglishPrompt:
      'PyTorch mein Causal Multi-Head Attention forward pass explain karo, O(T^2) bottleneck kya hai, aur FlashAttention HBM reads kaise bachata hai?',
    keyCheckpoints: [
      'Fused QKV projection -> split heads `(B, T, H, d)` -> transpose `(B, H, T, d)` -> scaled dot product + causal mask.',
      'Memory bottleneck is writing/reading the O(T^2) attention matrix to slow GPU HBM.',
      'FlashAttention tiles Q, K, V blocks inside fast SRAM using online softmax rescaling so the full T×T matrix is never written to HBM.'
    ],
    followUpProbe: 'When does FlashAttention NOT change total FLOPs even though wall-clock speed jumps 2–4x?'
  },
  {
    id: 'drill-m13-kv-cache',
    monthNumber: 13,
    category: 'ML Fundamentals',
    difficulty: 'Senior',
    question:
      'Explain the difference between the Prefill phase and Decode phase of LLM inference, which hardware resource bottlenecks each, and how GQA shrinks the KV-Cache.',
    hinglishPrompt:
      'LLM inference mein Prefill aur Decode phase mein hardware bottleneck kaise badalta hai? GQA KV-Cache ko kaise kam karta hai?',
    keyCheckpoints: [
      'Prefill processes all prompt tokens in parallel -> compute-bound (FLOPs / tensor cores, sets TTFT).',
      'Decode generates 1 token/step reading the entire model weights + KV-Cache from HBM -> memory-bandwidth bound (sets TPOT / tokens/sec).',
      'GQA shares one K/V head across G query heads, cutting KV-Cache size and HBM bandwidth reads by factor G.'
    ],
    followUpProbe: 'Why does increasing batch size improve GPU utilization during Decode until KV-cache VRAM fills up?'
  },
  {
    id: 'drill-m14-qlora-bug',
    monthNumber: 14,
    category: 'ML Fundamentals',
    difficulty: 'Applied',
    question:
      'Contrast LoRA and QLoRA (NF4 + double quantization + paged optimizers). When should you choose RAG over Fine-Tuning, and vice versa?',
    hinglishPrompt:
      'LoRA vs QLoRA (NF4, double quantization) mein kya farq hai? Kab RAG choose karein aur kab Fine-Tuning?',
    keyCheckpoints: [
      'QLoRA stores frozen base weights in 4-bit NormalFloat (optimal for normally distributed weights), dequantizing to BF16 on the fly for compute while training BF16 LoRA adapters.',
      'Use RAG for rapidly changing, verifiable, permission-scoped knowledge with citations.',
      'Use SFT/LoRA to teach strict output formats, tone, domain reasoning style, or tool-calling grammar.'
    ],
    followUpProbe: 'Why does LoRA struggle as a pure "knowledge database" compared to RAG?'
  },
  {
    id: 'drill-m15-vllm-paged',
    monthNumber: 15,
    category: 'ML Fundamentals',
    difficulty: 'Senior',
    question:
      'How does vLLM PagedAttention solve KV-Cache waste, and how does Continuous Batching prevent fast requests from waiting behind long generations?',
    hinglishPrompt:
      'vLLM ka PagedAttention KV-Cache fragmentation kaise khatam karta hai aur Continuous Batching latency kaise bachata hai?',
    keyCheckpoints: [
      'Static pre-allocation reserves max_seq_len contiguous VRAM per request, wasting 60–80% to internal/external fragmentation.',
      'PagedAttention partitions KV-cache into fixed non-contiguous blocks mapped via a virtual block table (like OS virtual memory pages) enabling prefix sharing.',
      'Continuous (iteration-level) batching swaps finished sequences out and injects waiting requests after every decode step.'
    ],
    followUpProbe: 'How does Speculative Decoding speed up Decode phase without changing output distribution?'
  },
  {
    id: 'drill-m16-rag-recall-debug',
    monthNumber: 16,
    category: 'Debugging',
    difficulty: 'Applied',
    question:
      'Your RAG system returns confident hallucinations because the exact answer is buried inside a 2-page PDF table that got split mid-row. Diagnose the ingestion & retrieval fixes.',
    hinglishPrompt:
      'PDF table beech mein split hone ki wajah se RAG galat answer de raha hai. Ingestion aur retrieval pipeline kaise fix karoge?',
    keyCheckpoints: [
      'Replace naive fixed-character splitting with layout-aware parsing (e.g. Docling) preserving Markdown/HTML tables as atomic blocks.',
      'Use Parent-Document Retrieval (embed table summary/headers as child chunk, return full parent table to LLM).',
      'Combine BM25 + Dense Hybrid search + cross-encoder reranking and evaluate Context Recall via Ragas.'
    ],
    followUpProbe: 'How do you distinguish a Retrieval failure from a Generation faithfulness failure in Ragas?'
  },
  {
    id: 'drill-m18-agent-loop-debug',
    monthNumber: 18,
    category: 'Debugging',
    difficulty: 'Senior',
    question:
      'Your LangGraph agent gets stuck calling the same SQL search tool 9 times in a row with slightly reworded arguments until hitting max recursion depth. How do you fix this architecturally?',
    hinglishPrompt:
      'LangGraph agent ek hi SQL tool baar-baar call karke infinite loop mein phas raha hai. Architectural fix kya hoga?',
    keyCheckpoints: [
      'Inspect tool return payload: vague "No results" strings invite blind retries; return structured error/empty feedback + suggested schema columns.',
      'Deduplicate `(tool_name, normalized_args)` in graph state and track `retry_count` with conditional edge routing to a fallback / clarification node.',
      'Enforce explicit `recursion_limit` and human-in-the-loop escalation.'
    ],
    followUpProbe: 'Why should tool sandboxes run in ephemeral rootless containers with network egress disabled?'
  },
  {
    id: 'drill-m19-guardrails-cache',
    monthNumber: 19,
    category: 'Coding',
    difficulty: 'Senior',
    question:
      'Design a multi-tenant semantic caching + PII redaction middleware for an LLM gateway. Why must tenant_id/role permissions be hashed BEFORE semantic vector matching?',
    hinglishPrompt:
      'Multi-tenant LLM gateway ke liye Semantic Cache + PII redaction design karo. Vector lookup se pehle tenant/role check kyun zaroori hai?',
    keyCheckpoints: [
      'Prevent cross-tenant data leakage: User B asking a semantically similar HR question must NEVER hit User A\'s cached private answer.',
      'Filter cache index strictly by `(tenant_id, acl_group, model_version)` metadata before similarity thresholding (>= 0.96).',
      'Redact PII (Presidio) before caching and before external LLM egress.'
    ],
    followUpProbe: 'What happens if you cache the LLM response before running output toxicity/groundedness checks?'
  },
  {
    id: 'drill-m20-mcts-prm',
    monthNumber: 20,
    category: 'ML Fundamentals',
    difficulty: 'Senior',
    question:
      'Contrast Outcome Reward Models (ORM) vs. Process Reward Models (PRM) in test-time MCTS reasoning, and explain why UCB1 balances exploration vs. exploitation.',
    hinglishPrompt:
      'Test-time compute / MCTS mein ORM aur PRM mein kya farq hai? UCB1 exploration aur exploitation kaise balance karta hai?',
    keyCheckpoints: [
      'ORM only scores the final answer; PRM scores every intermediate reasoning step so MCTS prunes flawed branches early.',
      'UCB1 = Q(s,a) + c * sqrt(ln N(s) / N(s,a)) rewards high-value branches while exploring under-visited reasoning paths.',
      'Trading extra test-time search FLOPs lets smaller models outperform much larger single-pass models on verifiable math/code.'
    ],
    followUpProbe: 'Why does test-time search shine on verifiable domains (math/code) compared to open-ended creative prose?'
  }
];

export function evaluateMathStepsLocally(
  challenge: MathStepChallenge,
  userSteps: string
): {
  status: 'on-track' | 'needs-adjustment' | 'incomplete';
  diagnosis: string;
  targetedHints: string[];
  nextCheckQuestion: string;
} {
  const normalized = userSteps.trim().toLowerCase();
  if (normalized.length < 18) {
    return {
      status: 'incomplete',
      diagnosis:
        'Your derivation or shape trace is too brief to verify intermediate transformations.',
      targetedHints: [
        challenge.progressiveHints[0],
        `Make sure to explicitly write out each intermediate step or shape bracket for: ${challenge.title}.`
      ],
      nextCheckQuestion: 'What is the very first intermediate expression or tensor dimension after step 1?'
    };
  }

  const matchedCount = challenge.expectedSignals.filter((sig) =>
    normalized.includes(sig.toLowerCase())
  ).length;
  const ratio = matchedCount / Math.max(1, challenge.expectedSignals.length);

  if (ratio >= 0.55) {
    return {
      status: 'on-track',
      diagnosis: `Solid intermediate structure! You captured ${matchedCount} of ${challenge.expectedSignals.length} key mathematical/shape checkpoints.`,
      targetedHints: [
        `Double-check the edge condition: ${challenge.commonPitfall}`,
        challenge.progressiveHints[1] || challenge.progressiveHints[0]
      ],
      nextCheckQuestion:
        'Verify your final output units, normalization axis, or dimension alignment across batch & feature axes — does everything reduce cleanly?'
    };
  }

  return {
    status: 'needs-adjustment',
    diagnosis: `Your steps currently cover ${matchedCount} of ${challenge.expectedSignals.length} expected structural invariants — one or more intermediate steps appear skipped or misaligned.`,
    targetedHints: [
      challenge.progressiveHints[0],
      `Watch out for this frequent slip: ${challenge.commonPitfall}`
    ],
    nextCheckQuestion:
      'Can you write the exact dimension or partial derivative immediately BEFORE your final simplification?'
  };
}
