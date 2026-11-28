export interface LandmarkPaper {
  id: string;
  title: string;
  yearAndVenue: string;
  authors: string;
  abstractSnippet: string;
  coreBreakthrough: string;
  englishIntuition: string;
  hinglishIntuition: string;
  equations: Array<{ formula: string; plainMeaning: string }>;
  minimalCode: string;
  interviewQAs: Array<{ question: string; answer: string }>;
}

export const LANDMARK_PAPERS: LandmarkPaper[] = [
  {
    id: 'attention-2017',
    title: 'Attention Is All You Need (Transformer)',
    yearAndVenue: 'NeurIPS 2017 · Vaswani et al.',
    authors: 'Ashish Vaswani, Noam Shazeer, Niki Parmar, et al.',
    abstractSnippet:
      'We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely. Scaled Dot-Product Attention computes attention weights as softmax(QK^T / sqrt(d_k))V.',
    coreBreakthrough:
      'Replaced sequential O(T) RNN recurrence with parallelizable O(1) path-length Self-Attention across all tokens.',
    englishIntuition:
      'Every token projects into a Query (what I am looking for), a Key (what I advertise), and a Value (what information I carry). Dot products score compatibility in parallel across the entire sequence, enabling massive GPU scaling.',
    hinglishIntuition:
      'Har token teen vectors banata hai: Query (mujhe kya chahiye), Key (mere paas kya tag hai), aur Value (actual info). RNN ki tarah word-by-word wait karne ke bajaye saare words ek saath parallel mein communicate karte hain.',
    equations: [
      {
        formula: 'Attention(Q, K, V) = softmax((Q K^T) / sqrt(d_k)) V',
        plainMeaning:
          'Divide by sqrt(d_k) so large embedding dimensions do not push dot products into tiny-gradient softmax saturation regions.',
      },
      {
        formula: 'MultiHead(Q, K, V) = Concat(head_1, ..., head_h) W^O',
        plainMeaning:
          'Splits hidden dimension into h subspaces so different heads attend simultaneously to syntax, coreference, and long-range facts.',
      },
    ],
    minimalCode: `import numpy as np

def self_attention(X, Wq, Wk, Wv):
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    d_k = Q.shape[-1]
    scores = (Q @ K.T) / np.sqrt(d_k)
    scores -= scores.max(axis=-1, keepdims=True)
    probs = np.exp(scores) / np.exp(scores).sum(axis=-1, keepdims=True)
    return probs @ V

rng = np.random.default_rng(0)
X = rng.normal(size=(4, 8))
out = self_attention(X, rng.normal(size=(8, 8)), rng.normal(size=(8, 8)), rng.normal(size=(8, 8)))
print("Output shape:", out.shape)`,
    interviewQAs: [
      {
        question: 'Why divide QK^T by sqrt(d_k)?',
        answer:
          'For independent zero-mean unit-variance entries, the dot product variance scales linearly with d_k. Dividing by sqrt(d_k) restores unit variance so softmax avoids vanishing gradients.',
      },
      {
        question: 'What is the main memory bottleneck of standard Transformer attention?',
        answer:
          'Materializing the N x N attention matrix scales quadratically O(N^2) in sequence length, which FlashAttention later solved via SRAM tiling.',
      },
    ],
  },
  {
    id: 'lora-2021',
    title: 'LoRA: Low-Rank Adaptation of Large Language Models',
    yearAndVenue: 'ICLR 2022 · Hu et al.',
    authors: 'Edward Hu, Yelong Shen, Phillip Wallis, et al.',
    abstractSnippet:
      'LoRA freezes the pre-trained model weights and injects trainable rank decomposition matrices into each layer of the Transformer architecture, greatly reducing the number of trainable parameters for downstream tasks.',
    coreBreakthrough:
      'Fine-tunes a tiny low-rank residual BA (rank r << d) instead of updating full d x k weight matrices, cutting optimizer memory by >90%.',
    englishIntuition:
      'Task adaptation updates live in a low intrinsic dimension. Instead of storing Adam moments for billions of weights, freeze W0 and train two thin matrices B (d x r) and A (r x k), then merge W = W0 + (alpha/r)BA for zero inference latency.',
    hinglishIntuition:
      'Poore LLM ke billion weights update karne ke bajaye W0 ko freeze rakho, aur sirf do chhoti rank-r matrices A aur B train karo. Deployment ke time W0 + BA merge ho jata hai, toh inference mein zero extra latency lagti hai!',
    equations: [
      {
        formula: 'h = W_0 x + (alpha / r) * B (A x)',
        plainMeaning:
          'A is initialized with Gaussian noise and B with zeros so BA = 0 at step 0, guaranteeing identical initial predictions before training.',
      },
    ],
    minimalCode: `import numpy as np

d_in, d_out, rank, alpha = 64, 64, 4, 8.0
W0 = np.random.randn(d_in, d_out) * 0.02
A = np.random.randn(d_in, rank) * 0.01
B = np.zeros((rank, d_out)) # starts at zero!

x = np.random.randn(2, d_in)
h = x @ W0 + (alpha / rank) * ((x @ A) @ B)
trainable = A.size + B.size
print(f"Base params: {W0.size} | LoRA trainable: {trainable} ({100*trainable/W0.size:.1f}%)")`,
    interviewQAs: [
      {
        question: 'Why initialize LoRA matrix B to zeros and A to Gaussian?',
        answer:
          'So the adapter delta W = BA starts at exact zero on step 0, preserving the pretrained model behavior without initial noise shock.',
      },
      {
        question: 'How does QLoRA improve upon LoRA?',
        answer:
          'QLoRA stores the frozen base model W0 in 4-bit NormalFloat (NF4) with double quantization and paged optimizers while computing gradients through bf16 LoRA adapters.',
      },
    ],
  },
  {
    id: 'dpo-2023',
    title: 'Direct Preference Optimization (DPO)',
    yearAndVenue: 'NeurIPS 2023 · Rafailov et al.',
    authors: 'Rafael Rafailov, Archit Sharma, Eric Mitchell, Chelsea Finn, et al.',
    abstractSnippet:
      'We show that the Bradley-Terry reward objective in RLHF can be reparameterized analytically in terms of the optimal policy, allowing alignment directly from preference pairs without training a separate reward model or running PPO.',
    coreBreakthrough:
      'Eliminates unstable PPO RL loops and separate reward models by optimizing human preferences directly via a closed-form binary cross-entropy loss.',
    englishIntuition:
      'Using the closed-form optimal RLHF policy, the reward equals beta * log(pi(y|x) / pi_ref(y|x)). Substituting this into Bradley-Terry pairs turns alignment into simple classification: push up chosen log-prob relative to reference, push down rejected log-prob.',
    hinglishIntuition:
      'PPO aur alag Reward Model ki complexity khatam! DPO ek simple mathematical trick se chosen answer ki probability badhata hai aur rejected answer ki probability ghatata hai, reference model se zyada drift hue bina.',
    equations: [
      {
        formula: 'L_DPO = -log sigma( beta * (log(pi(y_w|x)/pi_ref(y_w|x)) - log(pi(y_l|x)/pi_ref(y_l|x))) )',
        plainMeaning:
          'Directly maximizes the implicit reward margin between winning (y_w) and losing (y_l) completions regularized by beta against pi_ref.',
      },
    ],
    minimalCode: `import numpy as np

def dpo_loss(logp_w, logp_l, ref_logp_w, ref_logp_l, beta=0.1):
    logits = beta * ((logp_w - ref_logp_w) - (logp_l - ref_logp_l))
    return -np.log(1.0 / (1.0 + np.exp(-logits)))

loss = dpo_loss(-1.2, -3.4, -1.8, -2.0, beta=0.1)
print("DPO sample loss:", round(float(loss), 4))`,
    interviewQAs: [
      {
        question: 'What role does beta play in the DPO objective?',
        answer:
          'Beta controls KL-divergence strength from the reference policy pi_ref; smaller beta allows larger style shifts, while larger beta tightly anchors to the base SFT distribution.',
      },
    ],
  },
  {
    id: 'flashattention-2022',
    title: 'FlashAttention-2: IO-Aware Exact Attention',
    yearAndVenue: 'ICLR 2024 · Tri Dao',
    authors: 'Tri Dao, Daniel Y. Fu, Stefano Ermon, Christopher Ré',
    abstractSnippet:
      'Standard attention is memory-bandwidth bound because it repeatedly reads and writes the N x N attention matrix to slow GPU HBM. FlashAttention tiles Q, K, V in fast on-chip SRAM and uses online softmax rescaling to avoid ever materializing N x N in HBM.',
    coreBreakthrough:
      'Achieves exact attention with O(N) memory instead of O(N^2) and 2-4x wall-clock speedup simply by minimizing HBM memory reads/writes.',
    englishIntuition:
      'GPU math FLOPs are way faster than GPU HBM memory bandwidth. Instead of writing an N x N matrix back to HBM before softmax, FlashAttention loads small tiles of K and V into super-fast SRAM, updates running softmax max & sum on the fly, and writes only the final output.',
    hinglishIntuition:
      'GPU compute fast hai, lekin HBM memory se data lana slow hai. FlashAttention poora N x N matrix HBM par save karne ke bajaye chhote-chhote blocks fast on-chip SRAM mein process karta hai (online softmax rescaling ke saath).',
    equations: [
      {
        formula: 'm_new = max(m_old, m_block); l_new = e^(m_old - m_new) * l_old + sum(e^(S_block - m_new))',
        plainMeaning:
          'Online softmax invariant: tracks running max m and normalizer l tile-by-tile so exact softmax is computed without storing the full row.',
      },
    ],
    minimalCode: `import numpy as np

# Online softmax tile merge demo (1D row)
row = np.array([1.2, 3.5, 0.4, 2.8, 4.1, -0.5])
blocks = [row[:3], row[3:]]

m, l, acc = -np.inf, 0.0, 0.0
for blk in blocks:
    m_new = max(m, float(blk.max()))
    l = l * np.exp(m - m_new) + float(np.exp(blk - m_new).sum())
    m = m_new

exact_logsumexp = np.log(np.exp(row).sum())
online_logsumexp = m + np.log(l)
print("Exact vs Online LogSumExp:", round(exact_logsumexp, 6), round(online_logsumexp, 6))`,
    interviewQAs: [
      {
        question: 'Does FlashAttention approximate attention?',
        answer:
          'No! It computes mathematically exact attention (up to floating-point rounding) using online softmax tiling; the speedup comes entirely from HBM I/O reduction.',
      },
    ],
  },
];
