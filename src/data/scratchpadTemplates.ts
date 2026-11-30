export interface ScratchpadTemplate {
  id: string;
  title: string;
  description: string;
  kind: 'notes' | 'code';
  tags: string[];
  categories: string[]; // 'ai' | 'software' | 'data' | 'cloud' | 'general'
  content: string;
  recommended?: boolean;
}

const RAW_TEMPLATES: Omit<ScratchpadTemplate, 'recommended'>[] = [
  {
    id: 'numpy-softmax-gd',
    title: 'Softmax & Gradient Step (Runnable Python)',
    description: 'Runs inline in Pyodide with NumPy — computes softmax probabilities, cross-entropy loss, and one SGD update.',
    kind: 'code',
    tags: ['Code', 'Formula'],
    categories: ['ai', 'data', 'general'],
    content: `import numpy as np

def softmax(logits: np.ndarray) -> np.ndarray:
    shifted = logits - np.max(logits, axis=-1, keepdims=True)
    exp_vals = np.exp(shifted)
    return exp_vals / np.sum(exp_vals, axis=-1, keepdims=True)

# Toy linear classifier logits & one-hot target
logits = np.array([[2.1, 0.8, -0.4]])
target = np.array([[1.0, 0.0, 0.0]])

probs = softmax(logits)
loss = -np.sum(target * np.log(probs + 1e-9))

# Gradient of cross-entropy w.r.t logits is simply (probs - target)
grad_logits = probs - target
lr = 0.1
updated_logits = logits - lr * grad_logits
new_probs = softmax(updated_logits)

print("Initial probs:", np.round(probs[0], 4))
print(f"Cross-Entropy Loss: {loss:.4f}")
print("Updated probs after 1 step:", np.round(new_probs[0], 4))`
  },
  {
    id: 'rag-chunker',
    title: 'RAG Overlap Chunker + Search (Runnable)',
    description: 'Pure Python sliding-window chunker with overlap and keyword scoring — runs immediately in Pyodide.',
    kind: 'code',
    tags: ['Code', 'Ideas'],
    categories: ['ai', 'data', 'software'],
    content: `def chunk_text(text: str, chunk_size: int = 18, overlap: int = 5):
    words = text.split()
    step = max(1, chunk_size - overlap)
    chunks = []
    for i in range(0, len(words), step):
        segment = words[i : i + chunk_size]
        if segment:
            chunks.append(" ".join(segment))
        if i + chunk_size >= len(words):
            break
    return chunks

def retrieve_top_k(query: str, chunks: list[str], k: int = 2):
    q_terms = set(query.lower().split())
    scored = []
    for idx, ch in enumerate(chunks):
        c_terms = set(ch.lower().split())
        overlap_score = len(q_terms & c_terms) / (len(q_terms) + 1e-6)
        scored.append((overlap_score, idx, ch))
    return sorted(scored, reverse=True)[:k]

doc = (
    "Transformers use multi-head self-attention to weigh token relationships in parallel. "
    "Chunking with overlap prevents context loss across paragraph boundaries in RAG pipelines. "
    "Vector indexes like HNSW speed up approximate nearest-neighbor retrieval."
)

chunks = chunk_text(doc, chunk_size=14, overlap=4)
print(f"Generated {len(chunks)} overlapping chunks:")
for idx, c in enumerate(chunks):
    print(f"  [{idx}] {c}")

print("\\nTop matches for 'overlap context retrieval':")
for score, idx, c in retrieve_top_k("overlap context retrieval", chunks):
    print(f"  score={score:.2f} chunk={idx}: {c}")`
  },
  {
    id: 'pytorch-training-loop',
    title: 'PyTorch Training Loop (AdamW + AMP)',
    description: 'Production PyTorch training & validation loop template with gradient clipping and cosine scheduler.',
    kind: 'code',
    tags: ['Code', 'Review'],
    categories: ['ai', 'data'],
    content: `# PyTorch Standard Training & Eval Loop Template
import torch
import torch.nn as nn

def train_epoch(model, loader, optimizer, criterion, device, max_grad_norm=1.0):
    model.train()
    total_loss = 0.0
    for batch_x, batch_y in loader:
        batch_x, batch_y = batch_x.to(device), batch_y.to(device)
        optimizer.zero_grad(set_to_none=True)

        logits = model(batch_x)
        loss = criterion(logits, batch_y)
        loss.backward()

        torch.nn.utils.clip_grad_norm_(model.parameters(), max_grad_norm)
        optimizer.step()
        total_loss += loss.item()
    return total_loss / max(1, len(loader))

@torch.no_grad()
def evaluate(model, loader, criterion, device):
    model.eval()
    total_loss, correct, total = 0.0, 0, 0
    for batch_x, batch_y in loader:
        batch_x, batch_y = batch_x.to(device), batch_y.to(device)
        logits = model(batch_x)
        total_loss += criterion(logits, batch_y).item()
        correct += (logits.argmax(dim=-1) == batch_y).sum().item()
        total += batch_y.size(0)
    return total_loss / max(1, len(loader)), correct / max(1, total)`
  },
  {
    id: 'sql-window-query',
    title: 'SQL Window Analytics Query',
    description: 'Ranking, LAG comparison, and 7-day rolling average pattern for analytics & data engineering.',
    kind: 'code',
    tags: ['Code', 'Review'],
    categories: ['data', 'software', 'cloud'],
    content: `-- PostgreSQL Window Functions: Rolling Metrics & Session Ranking
WITH daily_stats AS (
  SELECT
    user_id,
    DATE(event_timestamp) AS study_date,
    SUM(minutes_studied) AS daily_mins
  FROM study_sessions
  WHERE event_timestamp >= CURRENT_DATE - INTERVAL '30 days'
  GROUP BY user_id, DATE(event_timestamp)
)
SELECT
  user_id,
  study_date,
  daily_mins,
  LAG(daily_mins) OVER (PARTITION BY user_id ORDER BY study_date) AS prev_day_mins,
  ROUND(
    AVG(daily_mins) OVER (
      PARTITION BY user_id
      ORDER BY study_date
      ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ), 1
  ) AS rolling_7d_avg,
  DENSE_RANK() OVER (PARTITION BY study_date ORDER BY daily_mins DESC) AS daily_rank
FROM daily_stats
ORDER BY study_date DESC, daily_rank ASC;`
  },
  {
    id: 'react-debounce-hook',
    title: 'React Custom Debounce + Abort Hook',
    description: 'Type-safe TypeScript hook for debounced search inputs and race-condition-free API calls.',
    kind: 'code',
    tags: ['Code', 'Ideas'],
    categories: ['software', 'general'],
    content: `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

// Usage with AbortController inside an async search effect:
// const controller = new AbortController();
// fetch(\`/api/search?q=\${encodeURIComponent(debouncedQuery)}\`, { signal: controller.signal });
// return () => controller.abort();`
  },
  {
    id: 'api-retry-backoff',
    title: 'Exponential Backoff Retry (Runnable Python)',
    description: 'Pure Python retry decorator with jitter for resilient LLM/API calls — runs in Pyodide.',
    kind: 'code',
    tags: ['Code', 'To-do'],
    categories: ['cloud', 'software', 'ai'],
    content: `import random

def compute_backoff_schedule(retries: int = 5, base_delay: float = 0.5, cap: float = 8.0):
    schedule = []
    for attempt in range(retries):
        exp_delay = min(cap, base_delay * (2 ** attempt))
        jitter = random.uniform(0, exp_delay * 0.25)
        schedule.append(round(exp_delay + jitter, 3))
    return schedule

delays = compute_backoff_schedule(retries=5, base_delay=0.4)
for idx, d in enumerate(delays, start=1):
    print(f"Attempt {idx}: wait {d}s before retry")`
  },
  {
    id: 'ml-latex-study-note',
    title: 'Markdown + LaTeX Concept Note',
    description: 'Rich study note with interactive checklist, comparison table, code fence, and Softmax/SGD math.',
    kind: 'notes',
    tags: ['Formula', 'To-do', 'Review'],
    categories: ['ai', 'data', 'general'],
    content: `# Core Optimization & Attention Notes

## Action Checklist
- [ ] Derive gradient of cross-entropy + softmax by hand
- [x] Verify numerical stability with max-logit subtraction
- [ ] Implement cosine learning rate warmup

## Key Formulas

Inline loss: $\\mathcal{L}(\\theta) = -\\sum_i y_i \\log \\hat{y}_i$

Softmax probability distribution:
$$\\text{softmax}(z_i) = \\frac{e^{z_i - \\max(z)}}{\\sum_{j=1}^{K} e^{z_j - \\max(z)}}$$

Gradient descent parameter update:
$$\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)$$

## Optimizer Quick Comparison

| Optimizer | Memory Overhead | Best Used For |
| --- | --- | --- |
| SGD + Momentum | Low (1x state) | Vision CNNs, sharp generalization |
| AdamW | High (2x states) | Transformers, LLM fine-tuning |

\`\`\`python
# Numerically stable log-sum-exp trick
m = logits.max()
log_probs = logits - m - np.log(np.exp(logits - m).sum())
\`\`\`

> Tip: Switch to **Preview** mode above to render formulas and check off boxes interactively.`
  },
  {
    id: 'system-design-note',
    title: 'System Design & Checklist Note',
    description: 'Structured Markdown note for latency budgets, architecture trade-offs, and study tasks.',
    kind: 'notes',
    tags: ['To-do', 'Ideas'],
    categories: ['software', 'cloud', 'general'],
    content: `# Architecture Review Template

## Requirements Checklist
- [ ] Define p95 latency target (< 150ms) and QPS peak
- [ ] Identify read/write ratio and caching strategy
- [ ] Plan circuit breaker + idempotency keys

## Latency Budget Breakdown

| Stage | Budget | Strategy |
| --- | --- | --- |
| Edge / Auth | 15 ms | JWT verification at gateway |
| Cache Lookup | 5 ms | Redis cluster read-through |
| DB / Compute | 80 ms | Indexed read replica + batching |

> Key Insight: Always measure **tail latency (p99)** instead of average response time.`
  }
];

function inferCareerBuckets(careerId: string): string[] {
  const id = (careerId || 'master-ai').toLowerCase();
  if (
    id === 'master-ai' ||
    id.includes('ai') ||
    id.includes('ml') ||
    id.includes('nlp') ||
    id.includes('vision') ||
    id.includes('llm') ||
    id.includes('robotics') ||
    id.includes('research')
  ) {
    return ['ai', 'data'];
  }
  if (id.includes('data') || id.includes('analytics') || id.includes('quant') || id.includes('bi')) {
    return ['data', 'ai'];
  }
  if (
    id.includes('cloud') ||
    id.includes('devops') ||
    id.includes('sre') ||
    id.includes('sec') ||
    id.includes('platform') ||
    id.includes('kubernetes')
  ) {
    return ['cloud', 'software'];
  }
  if (
    id.includes('frontend') ||
    id.includes('backend') ||
    id.includes('full-stack') ||
    id.includes('web') ||
    id.includes('mobile') ||
    id.includes('software')
  ) {
    return ['software', 'cloud'];
  }
  return ['general', 'ai'];
}

export function getStarterTemplatesForCareer(careerId: string): ScratchpadTemplate[] {
  const buckets = inferCareerBuckets(careerId);
  const scored = RAW_TEMPLATES.map((tpl, idx) => {
    const matchRank = tpl.categories.findIndex((cat) => buckets.includes(cat));
    const recommended = matchRank === 0 || tpl.categories.includes(buckets[0]);
    return {
      template: { ...tpl, recommended },
      score: recommended ? 100 - idx : 10 - idx
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.template);
}
