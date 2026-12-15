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
