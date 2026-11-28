export interface TensorDrillSpec {
  id: string;
  number: number;
  title: string;
  category: 'Tensor Shapes' | 'Attention & KV' | 'AI Algorithms' | 'Tokenization';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeLimitSec: number;
  prompt: string;
  hinglishPrompt: string;
  expectedSignature: string;
  starterCode: string;
  solutionCode: string;
  verificationLabels: string[];
  testHarnessCode: string;
}

export const TENSOR_DRILLS: TensorDrillSpec[] = [
  {
    id: 'drill-mha-reshape',
    number: 1,
    title: 'Multi-Head Attention Reshape & Transpose (B, T, C) → (B, H, T, D)',
    category: 'Attention & KV',
    difficulty: 'Intermediate',
    timeLimitSec: 360,
    prompt:
      'Given tensor x of shape (B, T, C) and num_heads H where C = H * D, implement split_heads(x, H) returning shape (B, H, T, D) WITHOUT mixing batch/time dimensions. Then implement merge_heads(q) returning (B, T, C).',
    hinglishPrompt:
      'Tensor x (shape B, T, C) aur num_heads H diya hai (jahan C = H * D). split_heads(x, H) likhein jo (B, H, T, D) return kare bina axes corrupt kiye, aur merge_heads(q) jo wapas (B, T, C) banaye.',
    expectedSignature: 'split_heads(x, H) -> (B, H, T, D), merge_heads(q) -> (B, T, C)',
    starterCode: `import numpy as np

def split_heads(x: np.ndarray, num_heads: int) -> np.ndarray:
    B, T, C = x.shape
    head_dim = C // num_heads
    # BUG/TODO: Reshape and transpose properly to (B, num_heads, T, head_dim)
    return x.reshape(B, num_heads, T, head_dim)

def merge_heads(q: np.ndarray) -> np.ndarray:
    B, H, T, D = q.shape
    # TODO: Transpose back to (B, T, H, D) and reshape to (B, T, H * D)
    return q.reshape(B, T, H * D)

x = np.arange(2 * 3 * 8, dtype=np.float32).reshape(2, 3, 8)
q = split_heads(x, 2)
print("split shape:", q.shape)
print("roundtrip exact:", np.allclose(merge_heads(q), x))`,
    solutionCode: `import numpy as np

def split_heads(x: np.ndarray, num_heads: int) -> np.ndarray:
    B, T, C = x.shape
    head_dim = C // num_heads
    return x.reshape(B, T, num_heads, head_dim).transpose(0, 2, 1, 3)

def merge_heads(q: np.ndarray) -> np.ndarray:
    B, H, T, D = q.shape
    return q.transpose(0, 2, 1, 3).reshape(B, T, H * D)`,
    verificationLabels: [
      'split_heads returns shape (B, H, T, D)',
      'Token embeddings remain contiguous per head (no cross-token mixing)',
      'merge_heads(split_heads(x, H)) exactly equals x',
    ],
    testHarnessCode: `
_x = np.arange(2 * 4 * 12, dtype=np.float32).reshape(2, 4, 12)
_q = split_heads(_x, 3)
assert _q.shape == (2, 3, 4, 4), f"Expected (2, 3, 4, 4), got {_q.shape}"
assert np.allclose(_q[0, 1, 2], _x[0, 2, 4:8]), "Wrong axis order! Must reshape (B,T,H,D) then transpose(0,2,1,3)"
_back = merge_heads(_q)
assert _back.shape == _x.shape and np.allclose(_back, _x), "merge_heads failed roundtrip"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-einsum-attn',
    number: 2,
    title: 'Scaled Dot-Product Attention with np.einsum & Causal Mask',
    category: 'Attention & KV',
    difficulty: 'Advanced',
    timeLimitSec: 420,
    prompt:
      'Compute causal scaled dot-product attention scores using np.einsum over Q, K of shape (B, H, T, D), apply a lower-triangular causal mask (-1e9 for future tokens j > i), apply stable softmax along the last axis, and multiply by V.',
    hinglishPrompt:
      'Q aur K (shape B, H, T, D) par np.einsum se scaled dot-product scores nikalein, future tokens (j > i) par -1e9 causal mask lagayein, stable softmax karein, aur V se multiply karein.',
    expectedSignature: 'causal_attention(Q, K, V) -> (B, H, T, D)',
    starterCode: `import numpy as np

def causal_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:
    B, H, T, D = Q.shape
    # TODO: Use np.einsum('bhid,bhjd->bhij', Q, K) / np.sqrt(D)
    scores = np.zeros((B, H, T, T), dtype=np.float32)
    # TODO: Mask future positions (upper triangle k=1) with -1e9
    # TODO: Stable softmax on axis=-1
    weights = scores
    # TODO: Return weighted sum over V using np.einsum('bhij,bhjd->bhid', weights, V)
    return np.zeros_like(V)

rng = np.random.default_rng(7)
q = rng.normal(size=(1, 2, 4, 8)).astype(np.float32)
k = rng.normal(size=(1, 2, 4, 8)).astype(np.float32)
v = rng.normal(size=(1, 2, 4, 8)).astype(np.float32)
out = causal_attention(q, k, v)
print("out shape:", out.shape)`,
    solutionCode: `import numpy as np

def causal_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:
    B, H, T, D = Q.shape
    scores = np.einsum('bhid,bhjd->bhij', Q, K) / np.sqrt(D)
    mask = np.triu(np.ones((T, T), dtype=bool), k=1)
    scores = np.where(mask, -1e9, scores)
    scores = scores - np.max(scores, axis=-1, keepdims=True)
    exp_s = np.exp(scores)
    weights = exp_s / np.sum(exp_s, axis=-1, keepdims=True)
    return np.einsum('bhij,bhjd->bhid', weights, V)`,
    verificationLabels: [
      'Output matches shape (B, H, T, D)',
      'Token 0 attends ONLY to V[:, :, 0, :] (strict causality)',
      'Output is invariant to future token edits in K/V',
    ],
    testHarnessCode: `
_rng = np.random.default_rng(42)
_Q = _rng.normal(size=(2, 2, 5, 4)).astype(np.float32)
_K = _rng.normal(size=(2, 2, 5, 4)).astype(np.float32)
_V = _rng.normal(size=(2, 2, 5, 4)).astype(np.float32)
_out1 = causal_attention(_Q, _K, _V)
assert _out1.shape == (2, 2, 5, 4), f"Wrong output shape: {_out1.shape}"
assert np.allclose(_out1[:, :, 0, :], _V[:, :, 0, :], atol=1e-5), "Position 0 must equal V[:,:,0,:]"
_K2 = _K.copy()
_V2 = _V.copy()
_K2[:, :, 4, :] += 50.0
_V2[:, :, 4, :] += 50.0
_out2 = causal_attention(_Q, _K2, _V2)
assert np.allclose(_out1[:, :, :4, :], _out2[:, :, :4, :], atol=1e-5), "Future leakage detected!"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-broadcast-layernorm',
    number: 3,
    title: 'Broadcasting Fix: Feature-Wise LayerNorm over Last Axis',
    category: 'Tensor Shapes',
    difficulty: 'Beginner',
    timeLimitSec: 300,
    prompt:
      'Implement layer_norm(x, eps=1e-5) for a 3D activation tensor x of shape (B, T, D). Normalize across the LAST axis D only, using keepdims=True so broadcasting succeeds cleanly without shape errors.',
    hinglishPrompt:
      '3D tensor x (shape B, T, D) ke liye layer_norm(x, eps=1e-5) likhein. Sirf LAST axis D par normalize karein aur keepdims=True use karein taaki broadcasting sahi chale.',
    expectedSignature: 'layer_norm(x, eps=1e-5) -> (B, T, D)',
    starterCode: `import numpy as np

def layer_norm(x: np.ndarray, eps: float = 1e-5) -> np.ndarray:
    # BUG: mean/var without axis=-1 or keepdims=True causes wrong norm or ValueError!
    mean = np.mean(x)
    var = np.var(x)
    return (x - mean) / np.sqrt(var + eps)

x = np.array([[[1.0, 2.0, 3.0, 4.0], [10.0, 20.0, 30.0, 40.0]]])
y = layer_norm(x)
print("Row means:", y.mean(axis=-1))`,
    solutionCode: `import numpy as np

def layer_norm(x: np.ndarray, eps: float = 1e-5) -> np.ndarray:
    mean = np.mean(x, axis=-1, keepdims=True)
    var = np.var(x, axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + eps)`,
    verificationLabels: [
      'Preserves input shape (B, T, D)',
      'Every token vector has mean ~ 0.0 along axis=-1',
      'Every token vector has unit variance ~ 1.0 along axis=-1',
    ],
    testHarnessCode: `
_x = np.array([[[1.0, 2.0, 3.0, 4.0], [10.0, 20.0, 30.0, 40.0]], [[5.0, 5.0, 9.0, 9.0], [0.0, 3.0, 6.0, 9.0]]])
_y = layer_norm(_x)
assert _y.shape == _x.shape, f"Shape mismatch: {_y.shape}"
assert np.allclose(_y.mean(axis=-1), 0.0, atol=1e-5), "Last-axis mean must be 0"
assert np.allclose(_y.var(axis=-1), 1.0, atol=1e-3), "Last-axis variance must be 1"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-kv-cache',
    number: 4,
    title: 'KV-Cache Autoregressive Append & Step Slicing',
    category: 'Attention & KV',
    difficulty: 'Intermediate',
    timeLimitSec: 360,
    prompt:
      'Implement kv_cache_step(k_cache, v_cache, k_new, v_new, step_idx) where cache tensors have shape (B, H, MAX_T, D) and new token k_new/v_new have shape (B, H, 1, D). Write k_new/v_new into slot step_idx and return (k_slice, v_slice) of shape (B, H, step_idx + 1, D).',
    hinglishPrompt:
      'k_cache aur v_cache (B, H, MAX_T, D) mein index step_idx par k_new, v_new (B, H, 1, D) write karein aur 0..step_idx tak ka active KV slice return karein.',
    expectedSignature: 'kv_cache_step(k_cache, v_cache, k_new, v_new, step_idx) -> (k_active, v_active)',
    starterCode: `import numpy as np

def kv_cache_step(k_cache, v_cache, k_new, v_new, step_idx: int):
    # TODO: Insert k_new[:, :, 0, :] and v_new[:, :, 0, :] at position step_idx
    # TODO: Return active prefix slice [: , :, :step_idx + 1, :]
    return k_cache, v_cache

kc = np.zeros((1, 2, 8, 4), dtype=np.float32)
vc = np.zeros((1, 2, 8, 4), dtype=np.float32)
k0 = np.ones((1, 2, 1, 4), dtype=np.float32) * 3.0
v0 = np.ones((1, 2, 1, 4), dtype=np.float32) * 7.0
ks, vs = kv_cache_step(kc, vc, k0, v0, 0)
print("Active K shape:", ks.shape)`,
    solutionCode: `import numpy as np

def kv_cache_step(k_cache, v_cache, k_new, v_new, step_idx: int):
    k_cache[:, :, step_idx:step_idx + 1, :] = k_new
    v_cache[:, :, step_idx:step_idx + 1, :] = v_new
    return k_cache[:, :, :step_idx + 1, :], v_cache[:, :, :step_idx + 1, :]`,
    verificationLabels: [
      'Writes new token at exact step_idx slot',
      'Returns active prefix slice of length step_idx + 1',
      'Preserves earlier cached tokens untouched',
    ],
    testHarnessCode: `
_kc = np.zeros((1, 2, 6, 4), dtype=np.float32)
_vc = np.zeros((1, 2, 6, 4), dtype=np.float32)
_k0 = np.ones((1, 2, 1, 4), dtype=np.float32) * 2.0
_v0 = np.ones((1, 2, 1, 4), dtype=np.float32) * 5.0
_ks0, _vs0 = kv_cache_step(_kc, _vc, _k0, _v0, 0)
assert _ks0.shape == (1, 2, 1, 4) and np.allclose(_ks0, 2.0), "Step 0 failed"
_k1 = np.ones((1, 2, 1, 4), dtype=np.float32) * 9.0
_v1 = np.ones((1, 2, 1, 4), dtype=np.float32) * 4.0
_ks1, _vs1 = kv_cache_step(_kc, _vc, _k1, _v1, 1)
assert _ks1.shape == (1, 2, 2, 4), f"Expected (1,2,2,4), got {_ks1.shape}"
assert np.allclose(_ks1[:, :, 0, :], 2.0) and np.allclose(_ks1[:, :, 1, :], 9.0), "Cache overwrite bug"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-cosine-matrix',
    number: 5,
    title: 'Vectorized All-Pairs Cosine Similarity Matrix (No Loops)',
    category: 'Tensor Shapes',
    difficulty: 'Beginner',
    timeLimitSec: 300,
    prompt:
      'Implement cosine_similarity_matrix(A, B) for query matrix A (N, D) and document matrix B (M, D), returning an (N, M) matrix of cosine similarities without Python for-loops.',
    hinglishPrompt:
      'Bina for-loop lagaye A (N, D) aur B (M, D) ke beech (N, M) cosine similarity matrix return karein.',
    expectedSignature: 'cosine_similarity_matrix(A, B) -> (N, M)',
    starterCode: `import numpy as np

def cosine_similarity_matrix(A: np.ndarray, B: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    # TODO: L2 normalize rows of A and B safely with eps, then compute A_norm @ B_norm.T
    return np.zeros((A.shape[0], B.shape[0]))

A = np.array([[1.0, 0.0], [1.0, 1.0]])
B = np.array([[1.0, 0.0], [0.0, 1.0], [2.0, 2.0]])
print(cosine_similarity_matrix(A, B).round(3))`,
    solutionCode: `import numpy as np

def cosine_similarity_matrix(A: np.ndarray, B: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    A_norm = A / np.maximum(np.linalg.norm(A, axis=1, keepdims=True), eps)
    B_norm = B / np.maximum(np.linalg.norm(B, axis=1, keepdims=True), eps)
    return A_norm @ B_norm.T`,
    verificationLabels: [
      'Returns exact (N, M) similarity matrix',
      'Identical direction vectors score 1.0 regardless of magnitude',
      'Orthogonal vectors score 0.0 and handles zero vectors safely',
    ],
    testHarnessCode: `
_A = np.array([[3.0, 0.0], [1.0, 1.0], [0.0, 0.0]])
_B = np.array([[5.0, 0.0], [0.0, 2.0], [2.0, 2.0]])
_S = cosine_similarity_matrix(_A, _B)
assert _S.shape == (3, 3), f"Expected (3,3), got {_S.shape}"
assert np.isclose(_S[0, 0], 1.0) and np.isclose(_S[0, 1], 0.0), "Cosine math incorrect"
assert np.isclose(_S[1, 2], 1.0), "Magnitude invariance failed"
assert not np.isnan(_S).any(), "Zero vector caused NaN"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-topk-temperature',
    number: 6,
    title: 'Top-K Logits Filtering & Temperature Softmax',
    category: 'AI Algorithms',
    difficulty: 'Intermediate',
    timeLimitSec: 360,
    prompt:
      'Implement top_k_probs(logits, k, temperature=1.0) for a 1D logits array (V,). Scale by temperature, mask all tokens outside the top-k highest logits to -inf, and return a valid probability distribution summing to 1.0.',
    hinglishPrompt:
      '1D logits array (V,) par temperature scaling karein, sirf top-k logits ko rakhkar baaki ko -inf mask karein, aur sum=1.0 wali probability distribution return karein.',
    expectedSignature: 'top_k_probs(logits, k, temperature=1.0) -> probs (V,)',
    starterCode: `import numpy as np

def top_k_probs(logits: np.ndarray, k: int, temperature: float = 1.0) -> np.ndarray:
    scaled = logits.astype(np.float64) / max(temperature, 1e-5)
    # TODO: Zero out / -inf mask everything below the k-th largest logit
    # TODO: Apply stable softmax
    return np.ones_like(scaled) / len(scaled)

logits = np.array([1.0, 4.0, 2.0, 0.5, 3.5])
print("Top-2 probs:", top_k_probs(logits, k=2, temperature=0.8).round(3))`,
    solutionCode: `import numpy as np

def top_k_probs(logits: np.ndarray, k: int, temperature: float = 1.0) -> np.ndarray:
    scaled = logits.astype(np.float64) / max(temperature, 1e-5)
    k = max(1, min(k, len(scaled)))
    threshold = np.partition(scaled, -k)[-k]
    filtered = np.where(scaled >= threshold, scaled, -np.inf)
    filtered = filtered - np.max(filtered)
    exp_v = np.exp(filtered)
    return exp_v / np.sum(exp_v)`,
    verificationLabels: [
      'Non-top-K indices have probability exactly 0.0',
      'Probabilities sum to 1.0 with no NaN/overflow',
      'Lower temperature sharpens probability mass onto max logit',
    ],
    testHarnessCode: `
_logits = np.array([1.0, 4.0, 2.0, 0.5, 3.5])
_p = top_k_probs(_logits, k=2, temperature=1.0)
assert _p.shape == _logits.shape and np.isclose(_p.sum(), 1.0), "Probs must sum to 1"
assert np.isclose(_p[0], 0.0) and np.isclose(_p[2], 0.0) and np.isclose(_p[3], 0.0), "Non-top-2 tokens not zeroed"
assert _p[1] > _p[4] > 0, "Top-2 probabilities invalid"
_p_cold = top_k_probs(_logits, k=2, temperature=0.2)
assert _p_cold[1] > _p[1], "Lower temperature must sharpen distribution"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-lru-cache',
    number: 7,
    title: 'O(1) LRU Prompt/Embedding Cache (OrderedDict)',
    category: 'AI Algorithms',
    difficulty: 'Intermediate',
    timeLimitSec: 360,
    prompt:
      'Implement an O(1) LRUCache(capacity) class for caching prompt embeddings with get(key) -> value or -1 (marking key as recently used) and put(key, value) (evicting least recently used when full).',
    hinglishPrompt:
      'Prompt embeddings cache karne ke liye O(1) LRUCache(capacity) class likhein with get(key) (hit par recent mark karein, miss par -1) aur put(key, value) (full hone par oldest evict karein).',
    expectedSignature: 'class LRUCache(capacity): get(key), put(key, value)',
    starterCode: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.store = OrderedDict()

    def get(self, key: str):
        # TODO: Return -1 if missing; move_to_end(key) if present
        return -1

    def put(self, key: str, value):
        # TODO: Update or insert key; move_to_end; popitem(last=False) if over capacity
        pass

cache = LRUCache(2)
cache.put("p1", [0.1, 0.2])
cache.put("p2", [0.3, 0.4])
print("get p1:", cache.get("p1"))
cache.put("p3", [0.5, 0.6])
print("get p2 (evicted):", cache.get("p2"))`,
    solutionCode: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.store = OrderedDict()

    def get(self, key: str):
        if key not in self.store:
            return -1
        self.store.move_to_end(key)
        return self.store[key]

    def put(self, key: str, value):
        if key in self.store:
            self.store.move_to_end(key)
        self.store[key] = value
        if len(self.store) > self.capacity:
            self.store.popitem(last=False)`,
    verificationLabels: [
      'get() refreshes recency order on cache hit',
      'put() evicts least-recently-used key when capacity exceeded',
      'put() updates existing key without evicting wrong item',
    ],
    testHarnessCode: `
_c = LRUCache(2)
_c.put("a", 1)
_c.put("b", 2)
assert _c.get("a") == 1, "Hit failed"
_c.put("c", 3)
assert _c.get("b") == -1, "Least recently used key 'b' was not evicted"
assert _c.get("a") == 1 and _c.get("c") == 3, "Remaining keys missing"
_c.put("a", 10)
_c.put("d", 4)
assert _c.get("c") == -1 and _c.get("a") == 10, "Update recency failed"
print("ALL_DRILL_TESTS_PASSED")`,
  },
  {
    id: 'drill-bpe-merge',
    number: 8,
    title: 'Mini BPE Tokenizer: Count Adjacent Pairs & Merge Most Frequent',
    category: 'Tokenization',
    difficulty: 'Advanced',
    timeLimitSec: 420,
    prompt:
      'Implement bpe_merge_step(token_ids) which finds the most frequent adjacent integer pair (a, b) in token_ids (tie-break by earliest or any max) and replaces every non-overlapping occurrence of (a, b) with new_id = max(token_ids) + 1.',
    hinglishPrompt:
      'bpe_merge_step(token_ids) implement karein: sabse zyada repeat hone wala adjacent pair (a, b) dhundhein aur uski saari occurrences ko new_id = max(token_ids) + 1 se merge karein.',
    expectedSignature: 'bpe_merge_step(token_ids: list[int]) -> (merged_ids, best_pair)',
    starterCode: `from collections import Counter

def bpe_merge_step(token_ids: list[int]):
    if len(token_ids) < 2:
        return token_ids, None
    # TODO: Count adjacent pairs zip(token_ids, token_ids[1:])
    # TODO: Pick best_pair with highest frequency
    # TODO: Build merged list replacing (a, b) with max(token_ids) + 1
    return token_ids, None

ids = [1, 2, 3, 1, 2, 4, 1, 2]
merged, pair = bpe_merge_step(ids)
print("Merged pair:", pair, "->", merged)`,
    solutionCode: `from collections import Counter

def bpe_merge_step(token_ids: list[int]):
    if len(token_ids) < 2:
        return token_ids, None
    counts = Counter(zip(token_ids, token_ids[1:]))
    best_pair = max(counts, key=counts.get)
    new_id = max(token_ids) + 1
    out = []
    i = 0
    while i < len(token_ids):
        if i < len(token_ids) - 1 and (token_ids[i], token_ids[i + 1]) == best_pair:
            out.append(new_id)
            i += 2
        else:
            out.append(token_ids[i])
            i += 1
    return out, best_pair`,
    verificationLabels: [
      'Identifies most frequent adjacent byte pair',
      'Replaces pairs non-overlapping left-to-right',
      'Assigns new_id = max(token_ids) + 1',
    ],
    testHarnessCode: `
_m, _p = bpe_merge_step([1, 2, 3, 1, 2, 4, 1, 2])
assert _p == (1, 2), f"Expected pair (1, 2), got {_p}"
assert _m == [5, 3, 5, 4, 5], f"Expected [5, 3, 5, 4, 5], got {_m}"
_m2, _p2 = bpe_merge_step([7, 7, 7, 7])
assert _p2 == (7, 7) and _m2 == [8, 8], f"Non-overlapping merge failed: {_m2}"
print("ALL_DRILL_TESTS_PASSED")`,
  },
];
