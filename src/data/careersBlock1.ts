import { buildCareerTrack } from './careerCurriculumBuilder';
import { TechCareerTrack } from '../types';

export const CAREERS_BLOCK_1: TechCareerTrack[] = [
  buildCareerTrack({
    rank: 1,
    id: 'software-engineer',
    category: 'Software & Web',
    title: 'Software Engineer',
    hinglishTitle: 'Full-Stack Software Engineer (DSA + System Design)',
    salaryUSD: '$115,000 - $185,000 / year',
    salaryINR: '₹12,00,000 - ₹42,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect clean, modular production services and user-facing web applications',
      'Solve algorithmic efficiency bottlenecks and maintain automated test suites',
      'Design scalable databases, caching layers, and fault-tolerant microservices',
      'Lead code reviews, CI/CD release pipelines, and incident postmortems'
    ],
    skills: ['TypeScript / Python / Java', 'Data Structures & Algorithms', 'SQL & PostgreSQL', 'System Design', 'Git & CI/CD', 'Docker', 'REST / GraphQL APIs'],
    projects: ['Distributed Task Queue & Rate Limiter', 'Real-Time Collaborative Workspace App'],
    sectors: ['Big Tech (FAANG)', 'SaaS Platforms', 'FinTech', 'E-Commerce', 'Developer Tooling'],
    interviews: [
      {
        q: 'How do you design a distributed rate limiter supporting 100k RPS?',
        a: 'Use Redis with sliding-window log or token-bucket counters via atomic Lua scripts to avoid race conditions, sharding keys by user/IP across cluster nodes with local fallback quotas.',
        hinglish: 'Redis ke saath Token Bucket ya Sliding Window algorithm Lua script mein run karte hain taaki multi-server requests mein race condition na aaye.'
      },
      {
        q: 'When should you pick consistent hashing over modulo hashing?',
        a: 'Consistent hashing maps servers and keys onto a hash ring so adding/removing a cache node only remaps O(K/N) keys instead of triggering massive cache stampedes.',
        hinglish: 'Consistent hashing mein node add/remove karne par sirf kuch keys shift hoti hain, poora cache invalidate nahi hota.'
      }
    ],
    youtube: [
      {
        channel: 'take U forward (Striver)',
        url: 'https://www.youtube.com/@takeUforward',
        playlist: 'Striver A2Z DSA Course & System Design',
        query: 'striver a2z dsa course complete playlist',
        lang: 'English',
        phase: 2,
        why: 'Industry-benchmark structured DSA patterns from arrays to dynamic programming & graphs.'
      },
      {
        channel: 'Chai aur Code (Hitesh Choudhary)',
        url: 'https://www.youtube.com/@chaiaurcode',
        playlist: 'Complete Backend & JavaScript Engineering in Hindi',
        query: 'chai aur code backend javascript python hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Deep practical project-first software engineering in clear Hinglish.'
      },
      {
        channel: 'ByteByteGo',
        url: 'https://www.youtube.com/@ByteByteGo',
        playlist: 'Visual System Design & Distributed Systems',
        query: 'bytebytego system design architecture playlist',
        lang: 'English',
        phase: 3,
        why: 'Visual breakdown of load balancers, caching, message queues, and real FAANG architectures.'
      }
    ],
    phases: [
      {
        title: 'Core Programming, OOP & Git',
        hinglishTitle: 'Programming Foundations, OOP & Git',
        weeks: 4,
        overview: 'Write idiomatic Python/TypeScript, master OOP design patterns, and manage Git branching cleanly.',
        topics: [
          {
            title: 'Clean Code, Memory & Recursion Fundamentals',
            hinglish: 'Clean functions, call stack aur memory basics samjhein.',
            desc: 'Master stack vs heap allocation, recursion call trees, and writing modular single-responsibility code.',
            handsOn: 'Implement an immutable shopping cart ledger with pure functions and unit tests.',
            q: 'Why can deep recursion cause a stack overflow while iteration does not?',
            a: 'Each recursive call allocates a new stack frame; without tail-call optimization, deep recursion exhausts call-stack memory.'
          },
          {
            title: 'SOLID Principles & Design Patterns',
            hinglish: 'Factory, Strategy aur Singleton patterns practical code mein.',
            desc: 'Apply Dependency Inversion, Strategy, Observer, and Factory patterns to decouple production modules.',
            handsOn: 'Refactor a multi-gateway payment processor using Strategy Pattern interfaces.',
            q: 'What problem does Dependency Injection solve in unit testing?',
            a: 'It decouples business logic from concrete DB/HTTP clients so fast in-memory mocks can be injected during tests.'
          },
          {
            title: 'Git Rebase, Cherry-Pick & PR Hygiene',
            hinglish: 'Team workflows mein clean commits aur merge conflict resolution.',
            desc: 'Use interactive rebase, bisect for regression hunting, and clean feature branch workflows.',
            handsOn: 'Simulate a 3-branch merge conflict and cleanly resolve with git rebase -i.',
            q: 'When should you prefer git merge vs git rebase?',
            a: 'Rebase local private branches for linear history before PRs; never rebase shared public main branches.'
          }
        ]
      },
      {
        title: 'Data Structures & Algorithms Mastery',
        hinglishTitle: 'DSA Patterns & Coding Interview Prep',
        weeks: 8,
        overview: 'Master sliding windows, trees, graphs, heaps, and dynamic programming patterns.',
        topics: [
          {
            title: 'Arrays, HashMaps, Sliding Window & Two Pointers',
            hinglish: 'O(N) subarray aur string window patterns solve karein.',
            desc: 'Turn O(N^2) nested loops into O(N) linear scans using frequency maps and window invariants.',
            handsOn: 'Solve Longest Substring Without Repeating Characters & Subarray Sum Equals K with edge-case tests.',
            q: 'What is the worst-case lookup complexity of a hash table and why?',
            a: 'O(N) if catastrophic hash collisions occur, though amortized O(1) under uniform hashing.'
          },
          {
            title: 'Trees, Tries, Heaps & Graph Traversals',
            hinglish: 'BFS, DFS, Topological Sort aur Priority Queue applications.',
            desc: 'Traverse hierarchies, build autocomplete Tries, and detect dependency cycles using Kahn’s algorithm.',
            handsOn: 'Implement a Trie prefix autocomplete engine and Dijkstra shortest-path router.',
            q: 'When is BFS preferred over DFS on unweighted graphs?',
            a: 'BFS guarantees finding the shortest path in terms of edge count on unweighted graphs.'
          },
          {
            title: 'Dynamic Programming & Memoization',
            hinglish: 'Overlapping subproblems ko top-down se bottom-up DP mein convert karein.',
            desc: 'Identify state transitions for knapsack, edit distance, and interval scheduling problems.',
            handsOn: 'Write both memoized recursion and 1D space-optimized tabulation for Coin Change.',
            q: 'What two properties qualify a problem for Dynamic Programming?',
            a: 'Optimal substructure and overlapping subproblems.'
          }
        ]
      },
      {
        title: 'Backend APIs, Databases & Caching',
        hinglishTitle: 'Production APIs, SQL Indexing & Redis Caching',
        weeks: 6,
        overview: 'Design relational schemas, optimize B-Tree indexes, and cache hot reads with Redis.',
        topics: [
          {
            title: 'Relational Modeling, ACID & B-Tree Indexing',
            hinglish: 'PostgreSQL indexes aur query plans (EXPLAIN ANALYZE) samjhein.',
            desc: 'Design normalized tables, composite indexes, and transaction isolation levels.',
            handsOn: 'Write a SQL migration with foreign keys and benchmark indexed vs unindexed queries.',
            q: 'Why can over-indexing slow down write-heavy tables?',
            a: 'Every INSERT/UPDATE/DELETE must update every B-Tree index structure in addition to the heap table.'
          },
          {
            title: 'Redis Caching Strategies & Invalidation',
            hinglish: 'Cache-aside, write-through aur TTL jitter se thundering herd rokein.',
            desc: 'Prevent cache stampedes using singleflight locks and randomized TTL jitter.',
            handsOn: 'Implement a cache-aside wrapper with exponential TTL jitter and invalidation hooks.',
            q: 'What is a cache stampede and how do you mitigate it?',
            a: 'When a popular key expires and thousands of requests hit the DB concurrently; mitigated via request coalescing or early probabilistic refresh.'
          },
          {
            title: 'System Design: Sharding, Queues & Observability',
            hinglish: 'Kafka/SQS async queues aur structured tracing add karein.',
            desc: 'Decouple slow background jobs from synchronous API responses using idempotent consumers.',
            handsOn: 'Design an idempotent webhook processor using deduplication keys and dead-letter queues.',
            q: 'Why must message queue consumers be idempotent?',
            a: 'Distributed brokers typically guarantee at-least-once delivery, meaning duplicate deliveries can happen on retries.'
          }
        ]
      },
      {
        title: 'Testing, Docker, CI/CD & Production Shipping',
        hinglishTitle: 'Docker, Automated Testing & System Reliability',
        weeks: 4,
        overview: 'Containerize services, automate CI checks, and prepare for FAANG-level system design.',
        topics: [
          {
            title: 'Pytest / Jest Integration & Contract Testing',
            hinglish: 'API contract tests aur deterministic mocking likhein.',
            desc: 'Build automated unit + API integration test pyramids that block regressions in CI.',
            handsOn: 'Achieve 90%+ branch coverage on an order state-machine service.',
            q: 'What distinguishes a unit test from an integration test?',
            a: 'Unit tests isolate a single module in memory; integration tests verify real interactions across DB, network, or queues.'
          },
          {
            title: 'Docker Multi-Stage Builds & CI/CD Pipelines',
            hinglish: 'Slim production containers aur automated GitHub Actions build karein.',
            desc: 'Shrink image sizes with multi-stage Dockerfiles and zero-downtime rolling deploys.',
            handsOn: 'Write a multi-stage Dockerfile and GitHub Actions lint+test+build workflow.',
            q: 'Why run containers as a non-root user inside Dockerfiles?',
            a: 'It enforces least privilege so a container breakout vulnerability does not grant root host privileges.'
          },
          {
            title: 'End-to-End Capstone & Mock System Design',
            hinglish: 'Production capstone ship karein aur system design defend karein.',
            desc: 'Walk through capacity estimation, SLA targets, bottlenecks, and trade-offs end to end.',
            handsOn: 'Write a full Architecture Decision Record (ADR) and benchmark load latency.',
            q: 'How do you estimate QPS and storage for a URL shortener?',
            a: 'Start from DAU * writes/user/day divided by 86,400s for average QPS, multiply by 3x for peak, and size record bytes * 5 years.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 2,
    id: 'ai-ml-engineer',
    category: 'AI & Data',
    title: 'AI / Machine Learning Engineer',
    hinglishTitle: 'AI aur Machine Learning Production Engineer',
    salaryUSD: '$130,000 - $215,000 / year',
    salaryINR: '₹18,00,000 - ₹50,00,000+ / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Build end-to-end supervised and deep learning training and inference pipelines in PyTorch',
      'Engineer features without train/test data leakage and benchmark XGBoost vs neural models',
      'Scale distributed training, quantization, and model serving with low latency',
      'Monitor production drift, calibration, and business KPIs continuously'
    ],
    skills: ['Python & NumPy', 'PyTorch', 'Scikit-Learn & XGBoost', 'Transformers', 'MLflow / W&B', 'FastAPI Model Serving', 'Linear Algebra & Probability'],
    projects: ['Fraud Detection XGBoost Pipeline with Drift Alerts', 'Custom PyTorch Transformer Classifier'],
    sectors: ['AI Labs', 'Autonomous Vehicles', 'FinTech', 'HealthTech', 'E-Commerce Personalization'],
    interviews: [
      {
        q: 'Why does data leakage happen in preprocessing and how do you eliminate it?',
        a: 'Fitting scalers, imputers, or target encoders on the full dataset leaks test distribution statistics into training. Always split first and wrap transforms inside a Scikit-Learn Pipeline fit strictly on training folds.',
        hinglish: 'Split karne se pehle normalization karne par test set ka mean/std train mein leak ho jata hai. Hamesha split ke baad sirf train fold par scaler.fit() karein.'
      },
      {
        q: 'When would you choose Gradient Boosted Trees (XGBoost/LightGBM) over Deep Learning?',
        a: 'On structured tabular datasets with heterogeneous numerical/categorical columns and <1M rows, GBDTs train faster, handle missing values natively, and outperform MLPs cleanly.',
        hinglish: 'Tabular CSV data par XGBoost/LightGBM neural networks se faster train hote hain aur aksar higher accuracy dete hain.'
      }
    ],
    youtube: [
      {
        channel: 'CampusX',
        url: 'https://www.youtube.com/@campusx-official',
        playlist: '100 Days of Machine Learning & Deep Learning (Hindi)',
        query: 'campusx 100 days of machine learning playlist',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Best step-by-step Hindi mathematical derivations and hands-on Scikit-Learn/PyTorch intuition.'
      },
      {
        channel: 'Andrej Karpathy',
        url: 'https://www.youtube.com/@AndrejKarpathy',
        playlist: 'Neural Networks: Zero to Hero',
        query: 'andrej karpathy neural networks zero to hero playlist',
        lang: 'English',
        phase: 3,
        why: 'Builds backprop, micrograd, and GPT from absolute scratch in raw PyTorch.'
      },
      {
        channel: 'StatQuest with Josh Starmer',
        url: 'https://www.youtube.com/@statquest',
        playlist: 'Machine Learning & Statistics Clearly Explained',
        query: 'statquest machine learning complete playlist',
        lang: 'English',
        phase: 1,
        why: 'Crystal-clear visual explanations of XGBoost, ROC-AUC, PCA, and gradient descent.'
      }
    ],
    phases: [
      {
        title: 'Math Foundations & Python Vector Stack',
        hinglishTitle: 'Linear Algebra, Calculus & NumPy Mastery',
        weeks: 6,
        overview: 'Internalize vectors, gradients, probability distributions, and vectorized NumPy operations.',
        topics: [
          {
            title: 'Vectors, Matrices, SVD & Eigenvalues',
            hinglish: 'Dot products, cosine similarity aur PCA matrix math.',
            desc: 'Connect dot products to cosine similarity and eigen-decomposition to PCA compression.',
            handsOn: 'Implement cosine similarity matrix batching in pure NumPy without loops.',
            q: 'What does SVD decompose an arbitrary matrix M into?',
            a: 'M = U Sigma V^T, decomposing transformations into orthogonal rotation, axis scaling, and rotation.'
          },
          {
            title: 'Gradient Descent & Chain Rule Optimization',
            hinglish: 'Partial derivatives aur Adam optimizer intuition.',
            desc: 'Compare SGD, Momentum, and Adam adaptive learning rates on non-convex surfaces.',
            handsOn: 'Implement linear regression gradient descent from scratch in NumPy.',
            q: 'Why can an excessively large learning rate cause training loss to diverge?',
            a: 'Overshooting the valley minimum causes step updates to oscillate with growing magnitude.'
          },
          {
            title: 'Vectorized Pandas & Feature Hygiene',
            hinglish: 'Clean feature engineering aur leakage-free pipelines.',
            desc: 'Handle missingness, skewed features, and group aggregations reproducibly.',
            handsOn: 'Build an outlier-robust preprocessing sklearn ColumnTransformer pipeline.',
            q: 'Why should log transforms be applied before linear regression on right-skewed targets?',
            a: 'Log compression stabilizes variance and mitigates disproportionate leverage from extreme tail values.'
          }
        ]
      },
      {
        title: 'Classical ML & Tabular Mastery',
        hinglishTitle: 'Regression, Trees, Ensembles & Evaluation',
        weeks: 6,
        overview: 'Master bias-variance trade-offs, cross-validation, XGBoost, and calibration.',
        topics: [
          {
            title: 'Bias-Variance Trade-off & Cross-Validation',
            hinglish: 'Overfitting detect karna aur stratified k-fold use karna.',
            desc: 'Diagnose underfitting vs overfitting using learning curves and time-aware splits.',
            handsOn: 'Compare StratifiedKFold vs TimeSeriesSplit on synthetic churn timestamps.',
            q: 'Why use PR-AUC instead of Accuracy on 99:1 imbalanced fraud datasets?',
            a: 'A trivial all-zero model gets 99% accuracy while having zero recall; PR-AUC directly evaluates minority class precision/recall.'
          },
          {
            title: 'Random Forests, XGBoost & LightGBM',
            hinglish: 'Bagging vs Boosting internals aur hyperparameter tuning.',
            desc: 'Understand residual gradient boosting, tree depth regularization, and early stopping.',
            handsOn: 'Tune LightGBM with Optuna and inspect SHAP feature importances.',
            q: 'How does Bagging differ from Boosting in reducing error?',
            a: 'Bagging averages independent trees to reduce variance; Boosting trains sequential trees on residuals to reduce bias.'
          },
          {
            title: 'Unsupervised Clustering & Dimensionality Reduction',
            hinglish: 'K-Means, DBSCAN aur UMAP visualizations.',
            desc: 'Segment customer cohorts and reduce high-dimensional embeddings cleanly.',
            handsOn: 'Cluster user vectors using K-Means elbow curves and inspect silhouette scores.',
            q: 'Why can DBSCAN find non-spherical clusters where K-Means fails?',
            a: 'DBSCAN groups points by local density connectivity rather than minimizing Euclidean distance to single centroids.'
          }
        ]
      },
      {
        title: 'Deep Learning & PyTorch Internals',
        hinglishTitle: 'PyTorch Autograd, CNNs & Attention Architecture',
        weeks: 8,
        overview: 'Build neural nets, ResNets, and Transformer encoders from scratch in PyTorch.',
        topics: [
          {
            title: 'PyTorch Tensors, Autograd & Training Loops',
            hinglish: 'zero_grad(), backward() aur step() loop mastery.',
            desc: 'Write custom Dataset/DataLoader pipelines with mixed precision (bf16/fp16) and gradient clipping.',
            handsOn: 'Train a multi-layer classifier on tabular/image tensors with cosine annealing LR.',
            q: 'Why must optimizer.zero_grad() be called on every training step in PyTorch?',
            a: 'PyTorch accumulates gradients into .grad buffers by default, which would otherwise sum gradients across batches.'
          },
          {
            title: 'Normalization, Residual Connections & Regularization',
            hinglish: 'BatchNorm vs LayerNorm aur Skip Connections.',
            desc: 'Solve vanishing gradients using residual skip paths, Dropout, and LayerNorm.',
            handsOn: 'Implement LayerNorm forward pass in NumPy and verify zero-mean unit-variance.',
            q: 'Why do Transformers prefer LayerNorm over BatchNorm?',
            a: 'Sequence lengths vary and batch sizes can be small; LayerNorm normalizes across feature dims per token independently.'
          },
          {
            title: 'Self-Attention & Transformer Architecture',
            hinglish: 'Q, K, V matrices aur Multi-Head Attention from scratch.',
            desc: 'Implement causal masking, scaled dot-product attention, and positional encodings.',
            handsOn: 'Write a MultiHeadAttention forward pass verifying (B, H, T, D) tensor shapes.',
            q: 'Why do decoder LLMs apply an upper-triangular -inf mask before softmax?',
            a: 'To enforce causal autoregression so token t cannot attend to future tokens > t.'
          }
        ]
      },
      {
        title: 'Production ML Serving & Drift Monitoring',
        hinglishTitle: 'FastAPI Inference, ONNX & Production Reliability',
        weeks: 4,
        overview: 'Export optimized models, build FastAPI inference endpoints, and track drift.',
        topics: [
          {
            title: 'Model Serialization, ONNX & Batching',
            hinglish: 'PyTorch models ko fast inference runtime mein export karein.',
            desc: 'Benchmark PyTorch eager vs TorchScript/ONNX Runtime latency.',
            handsOn: 'Wrap a trained model in an async FastAPI batching endpoint.',
            q: 'Why call model.eval() and torch.no_grad() during inference?',
            a: 'model.eval() disables training Dropout/BatchNorm updates, and no_grad() skips storing activation graphs for VRAM savings.'
          },
          {
            title: 'Data Drift, Concept Drift & Shadow Deploys',
            hinglish: 'Production model degradation ko early detect karein.',
            desc: 'Track PSI feature distributions and run shadow deployments before full traffic shift.',
            handsOn: 'Write a Population Stability Index (PSI) drift detector script in Python.',
            q: 'What is the difference between covariate shift and concept drift?',
            a: 'Covariate shift changes input distribution P(X); concept drift changes the true input-to-label relationship P(Y|X).'
          },
          {
            title: 'ML Experiment Tracking & Reproducibility',
            hinglish: 'Seed locking, data versioning aur MLflow artifacts.',
            desc: 'Guarantee reproducible training runs across GPUs, datasets, and hyperparams.',
            handsOn: 'Log hyperparams, confusion matrix, and serialized weights in a reproducible runner.',
            q: 'Why log dataset hashes alongside model checkpoints?',
            a: 'Without exact data snapshot lineage, identical code cannot reproduce or audit historical model behavior.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 3,
    id: 'generative-ai-engineer',
    category: 'AI & Data',
    title: 'Generative AI Engineer',
    hinglishTitle: 'GenAI, RAG, Fine-Tuning & Agent Systems Engineer',
    salaryUSD: '$135,000 - $220,000 / year',
    salaryINR: '₹20,00,000 - ₹52,00,000+ / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Architect hybrid RAG pipelines combining dense vectors, BM25, and Cross-Encoder reranking',
      'Build stateful tool-calling AI agents with guardrails, retries, and evaluation suites',
      'Fine-tune open-weights models via QLoRA/DPO and optimize token cost with caching',
      'Run automated LLM-as-a-Judge faithfulness and hallucination CI gates'
    ],
    skills: ['Python & Asyncio', 'Gemini / OpenAI SDKs', 'Hybrid RAG & Reranking', 'LangGraph / Agents', 'LoRA / QLoRA', 'Structured Outputs & Eval', 'Vector DBs (Qdrant/pgvector)'],
    projects: ['Hybrid GraphRAG Enterprise Copilot with Ragas Eval', 'Multi-Step Tool-Calling Research Agent'],
    sectors: ['AI Startups', 'Enterprise SaaS', 'LegalTech', 'Customer Support Automation', 'EdTech'],
    interviews: [
      {
        q: 'How do you eliminate hallucinations in enterprise RAG workflows?',
        a: 'Combine semantic + BM25 hybrid retrieval, cross-encoder reranking, strict citation prompts with explicit abstention clauses, and automated faithfulness judges evaluating groundedness against retrieved chunks.',
        hinglish: 'Hybrid retrieval + reranking ke saath strict citation instruction aur LLM-as-a-Judge faithfulness audit use karte hain.'
      },
      {
        q: 'Why does LoRA add zero inference latency after deployment?',
        a: 'Once trained, low-rank deltas (alpha/r)*BA can be mathematically merged directly into frozen base weights W = W0 + (alpha/r)*BA before serving.',
        hinglish: 'Training ke baad BA ko directly W0 mein add/merge kar diya jata hai, toh inference ke time extra matrix multiply nahi lagta.'
      }
    ],
    youtube: [
      {
        channel: 'Krish Naik',
        url: 'https://www.youtube.com/@krishnaik06',
        playlist: 'Complete Generative AI Course with LangChain, RAG & Agents',
        query: 'krish naik generative ai langchain rag playlist',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Comprehensive end-to-end GenAI workflows, vector DBs, and agent orchestration.'
      },
      {
        channel: 'Sam Witteveen',
        url: 'https://www.youtube.com/@samwitteveenai',
        playlist: 'LangGraph, Gemini & Production Agent Architectures',
        query: 'sam witteveen langgraph agents gemini playlist',
        lang: 'English',
        phase: 3,
        why: 'Deep practical walkthroughs of state graphs, memory, and modern reasoning SDKs.'
      },
      {
        channel: 'CampusX',
        url: 'https://www.youtube.com/@campusx-official',
        playlist: 'Generative AI using LangChain (Hindi)',
        query: 'campusx generative ai langchain hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Crystal-clear Hinglish explanations of embeddings, splitters, and RAG retrievers.'
      }
    ],
    phases: [
      {
        title: 'LLM APIs, Structured Outputs & Prompt Architecture',
        hinglishTitle: 'Prompt Engineering, JSON Schemas & Token Economics',
        weeks: 4,
        overview: 'Master streaming APIs, strict JSON schema outputs, context budgeting, and prompt caching.',
        topics: [
          {
            title: 'System Prompts, Few-Shot & Schema Enforcement',
            hinglish: 'Strict JSON schema outputs aur prompt injection defenses.',
            desc: 'Design deterministic structured extraction prompts and prefix-cache friendly templates.',
            handsOn: 'Build a JSON invoice extractor with Pydantic validation and retry-on-parse-error.',
            q: 'Why keep static system instructions and shared examples at the very start of prompts?',
            a: 'Prefix prompt caching reuses KV states only for identical leading token prefixes, cutting cost and TTFT.'
          },
          {
            title: 'BPE Tokenization & Context Budget Math',
            hinglish: 'Token limits, thinking budgets aur cost compression.',
            desc: 'Budget system, RAG context, conversation history, and thinking tokens across long contexts.',
            handsOn: 'Calculate token cost and cache ROI across 10k daily queries.',
            q: 'Why do JSON keys and non-English scripts often consume more tokens per word?',
            a: 'Subword BPE tokenizers split rare punctuation and less-frequent Unicode sequences into smaller byte/character fragments.'
          },
          {
            title: 'Streaming SSE & Latency Optimization',
            hinglish: 'Time-to-First-Token (TTFT) aur streaming UX build karein.',
            desc: 'Stream Server-Sent Events cleanly from backend proxies without blocking threads.',
            handsOn: 'Implement an async SSE token relay endpoint with graceful abort handling.',
            q: 'What is the difference between TTFT and Inter-Token Latency (ITL)?',
            a: 'TTFT measures prompt prefill delay until token 1 arrives; ITL measures autoregressive decode speed per token.'
          }
        ]
      },
      {
        title: 'Production RAG & Vector Retrieval',
        hinglishTitle: 'Chunking, Hybrid Search & Reranking Pipelines',
        weeks: 6,
        overview: 'Build semantic + lexical hybrid RAG systems with golden eval suites.',
        topics: [
          {
            title: 'Document Chunking & Metadata Filtering',
            hinglish: 'Overlap chunking, parent-child docs aur metadata filters.',
            desc: 'Choose recursive vs semantic chunk boundaries and attach ACL/source metadata.',
            handsOn: 'Write a markdown-aware chunker preserving section headers inside every chunk.',
            q: 'Why does naive fixed-character splitting hurt RAG precision?',
            a: 'It slices mid-sentence or separates table headers from rows, destroying local semantic meaning.'
          },
          {
            title: 'Dense + BM25 Hybrid Search & Reciprocal Rank Fusion',
            hinglish: 'Exact keywords aur semantic meaning dono capture karein.',
            desc: 'Fuse dense cosine retrieval with sparse BM25 scores and rerank top candidates.',
            handsOn: 'Implement Reciprocal Rank Fusion (RRF) combining two ranked chunk lists.',
            q: 'Why does dense retrieval alone struggle on part IDs or error codes?',
            a: 'Embedding models compress phrasing semantics rather than preserving exact arbitrary alphanumeric tokens.'
          },
          {
            title: 'LLM-as-a-Judge & Golden Eval Suites',
            hinglish: 'Faithfulness, relevance aur hallucination metrics automate karein.',
            desc: 'Score prompt and chunking A/B strategies against golden ground-truth facts.',
            handsOn: 'Evaluate two RAG system prompts across 5 golden Q&A pairs for faithfulness.',
            q: 'Why avoid changing prompts without an evaluation harness?',
            a: 'Fixing one edge case manually often silently regresses accuracy on dozens of other query patterns.'
          }
        ]
      },
      {
        title: 'Autonomous Tool-Calling Agents',
        hinglishTitle: 'ReAct Loops, Memory & Guardrail Sandboxes',
        weeks: 6,
        overview: 'Orchestrate stateful tool-calling graphs with loop protection and human approval.',
        topics: [
          {
            title: 'Function Calling & ReAct State Machines',
            hinglish: 'Thought -> Tool Call -> Observation cycles reliably build karein.',
            desc: 'Design typed tool schemas, deterministic argument validation, and retry backoff.',
            handsOn: 'Implement a multi-step agent dispatcher enforcing max_steps and duplicate-call loop checks.',
            q: 'How do you stop an agent from looping infinitely on a failing tool?',
            a: 'Track (tool, args) history hashes, enforce hard max-step budgets, and fall back gracefully after 2 consecutive identical errors.'
          },
          {
            title: 'Working, Episodic & Semantic Agent Memory',
            hinglish: 'Long conversations ko summarize aur persist karein.',
            desc: 'Balance rolling window buffers with vector-backed long-term user facts.',
            handsOn: 'Build a thread summarizer compressing turns older than N messages.',
            q: 'What is the risk of dumping unbounded chat history into every agent turn?',
            a: 'Token cost scales quadratically over turns while stale tool observations dilute attention.'
          },
          {
            title: 'Prompt Injection Defense & Human-in-the-Loop Gates',
            hinglish: 'Write actions aur untrusted web content ko isolate karein.',
            desc: 'Wrap untrusted retrieved pages cleanly and gate destructive tool executions.',
            handsOn: 'Write a guardrail validator rejecting write/delete tool calls without approval token.',
            q: 'What makes indirect prompt injection harder to stop than direct user jailbreaks?',
            a: 'Malicious commands hide inside third-party emails, docs, or web pages retrieved mid-execution.'
          }
        ]
      },
      {
        title: 'Fine-Tuning, Quantization & Serving',
        hinglishTitle: 'QLoRA, DPO Alignment & vLLM Deployment',
        weeks: 4,
        overview: 'Adapt open-weight SLMs/LLMs on domain data and serve efficiently.',
        topics: [
          {
            title: 'Synthetic Dataset Curation & Deduplication',
            hinglish: 'High-signal instruction pairs aur quality filtering.',
            desc: 'Generate, filter, and deduplicate domain training pairs before fine-tuning.',
            handsOn: 'Write a MinHash/Jaccard near-duplicate filter for instruction JSONL datasets.',
            q: 'Why can 1,000 curated examples beat 100,000 noisy scraped rows in SFT?',
            a: 'SFT teaches format and behavior style; noisy or conflicting examples degrade instruction adherence.'
          },
          {
            title: 'LoRA, QLoRA & DPO Preference Alignment',
            hinglish: 'Rank r, alpha aur DPO loss math samjhein.',
            desc: 'Fine-tune adapters in 4-bit NF4 and align model preferences without PPO instability.',
            handsOn: 'Calculate trainable adapter parameter savings vs full fine-tuning.',
            q: 'Why is QLoRA base weight stored in NF4 while compute happens in bf16?',
            a: 'NF4 cuts weight VRAM by ~4x while dequantizing on the fly to bf16 preserves gradient numerical stability.'
          },
          {
            title: 'VRAM Sizing, KV Cache & vLLM Continuous Batching',
            hinglish: 'PagedAttention aur GPU memory math calculate karein.',
            desc: 'Estimate weight + KV cache + activation VRAM for T4/L4/A100/H100 deployments.',
            handsOn: 'Size GPU count needed for a 70B INT4 model serving 32 concurrent 8k contexts.',
            q: 'How does KV caching speed up autoregressive generation?',
            a: 'It caches previously computed Key/Value projections so decoding step t only computes projections for the newest token.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 4,
    id: 'data-scientist',
    category: 'AI & Data',
    title: 'Data Scientist',
    hinglishTitle: 'Statistical Modeling, Experimentation & ML Data Scientist',
    salaryUSD: '$120,000 - $195,000 / year',
    salaryINR: '₹15,00,000 - ₹40,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Design rigorous A/B tests, power analyses, and causal inference studies',
      'Develop predictive churn, demand forecasting, and propensity models',
      'Translate noisy business problems into measurable KPIs and hypotheses',
      'Communicate uncertainty bounds and actionable insights to executives'
    ],
    skills: ['Python & R', 'Probability & Hypothesis Testing', 'SQL Window Functions', 'A/B Testing & Causal Inference', 'Scikit-Learn', 'Time-Series Forecasting', 'Storytelling'],
    projects: ['Bayesian A/B Testing & Uplift Simulator', 'Multi-Horizon Retail Demand Forecaster'],
    sectors: ['E-Commerce', 'Streaming & Social', 'FinTech Credit Risk', 'Ride-Hailing & Logistics', 'Healthcare'],
    interviews: [
      {
        q: 'What is "peeking" in A/B testing and how do you avoid inflating false positives?',
        a: 'Repeatedly checking p-values before reaching pre-computed sample size inflates Type-I error far above 5%. Fix sample horizon beforehand via power analysis or use sequential/always-valid testing boundaries.',
        hinglish: 'Sample size poora hone se pehle baar-baar p-value check karke test rokne se false positive rate badh jata hai.'
      },
      {
        q: 'How do you handle Simpson’s Paradox in funnel conversion metrics?',
        a: 'Aggregate conversion rates can reverse subgroup trends when traffic mix shifts across segments. Always stratify or apply regression adjustment over key confounding segments like device/country.',
        hinglish: 'Overall average trend galat dikh sakta hai agar user segments (jaise mobile vs desktop) ka ratio badal gaya ho—hamesha segment-wise check karein.'
      }
    ],
    youtube: [
      {
        channel: 'CampusX',
        url: 'https://www.youtube.com/@campusx-official',
        playlist: 'Data Science & Statistics Mentorship (Hindi)',
        query: 'campusx statistics for data science hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Deep intuition on hypothesis testing, CLT, p-values, and ML workflows in Hindi.'
      },
      {
        channel: 'StatQuest with Josh Starmer',
        url: 'https://www.youtube.com/@statquest',
        playlist: 'Statistics & Probability Fundamentals',
        query: 'statquest statistics fundamentals p value playlist',
        lang: 'English',
        phase: 1,
        why: 'Unmatched visual clarity on confidence intervals, logistic regression, and survival analysis.'
      },
      {
        channel: 'Krish Naik',
        url: 'https://www.youtube.com/@krishnaik06',
        playlist: 'Complete Data Science Roadmap & End-to-End Projects',
        query: 'krish naik end to end data science projects playlist',
        lang: 'Hindi / Hinglish',
        phase: 3,
        why: 'Practical end-to-end feature selection, EDA, and deployment workflows.'
      }
    ],
    phases: [
      {
        title: 'Statistics, Probability & SQL Mastery',
        hinglishTitle: 'Distributions, Hypothesis Testing & Complex SQL',
        weeks: 5,
        overview: 'Build rock-solid probability intuition and analytical SQL window mastery.',
        topics: [
          {
            title: 'Distributions, Bayes Theorem & Central Limit Theorem',
            hinglish: 'Normal, Binomial, Poisson aur CLT intuition.',
            desc: 'Quantify uncertainty with confidence intervals and Bayesian prior updating.',
            handsOn: 'Simulate Central Limit Theorem convergence from skewed exponential samples in Python.',
            q: 'What does a 95% confidence interval actually mean?',
            a: 'Under repeated sampling experiments, 95% of constructed intervals contain the true population parameter.'
          },
          {
            title: 'Hypothesis Testing, Power & Multiple Comparisons',
            hinglish: 't-tests, chi-square aur Bonferroni correction.',
            desc: 'Size experiment sample counts using MDE, statistical power (80%), and alpha (5%).',
            handsOn: 'Calculate minimum sample size per variant for a 2% conversion lift.',
            q: 'What is Type II error (Beta) and how does sample size affect it?',
            a: 'Failing to reject a false null hypothesis (false negative); larger samples reduce Type II error and raise statistical power.'
          },
          {
            title: 'Analytical SQL: Window Functions & Cohorts',
            hinglish: 'RANK, LAG, LEAD aur retention cohort queries.',
            desc: 'Compute 7-day rolling retention, user LTV, and funnel drop-offs natively in SQL.',
            handsOn: 'Write a SQL retention cohort query grouping signups by week and active month.',
            q: 'Difference between RANK() and DENSE_RANK() on tied scores?',
            a: 'RANK leaves gaps after ties (1, 1, 3), whereas DENSE_RANK assigns consecutive integers (1, 1, 2).'
          }
        ]
      },
      {
        title: 'EDA, Feature Engineering & Predictive ML',
        hinglishTitle: 'EDA, Outlier Analysis & Predictive Models',
        weeks: 6,
        overview: 'Turn messy behavioral logs into calibrated predictive features.',
        topics: [
          {
            title: 'Exploratory Data Analysis & Missingness Diagnostics',
            hinglish: 'MCAR, MAR, MNAR aur correlation traps.',
            desc: 'Identify spurious correlations, skewed distributions, and target leakage early.',
            handsOn: 'Audit a customer churn CSV for leakage columns and missingness patterns.',
            q: 'Why can dropping all rows with missing values bias your model?',
            a: 'If missingness correlates with the outcome (MNAR/MAR), listwise deletion skews sample distribution.'
          },
          {
            title: 'Regression, Regularization & Classification Calibration',
            hinglish: 'Ridge, Lasso, Logistic Regression aur probability calibration.',
            desc: 'Predict calibrated probabilities using Platt scaling / isotonic regression.',
            handsOn: 'Compare Brier scores before and after probability calibration on imbalanced targets.',
            q: 'Why prefer L1 (Lasso) over L2 (Ridge) when expecting sparse features?',
            a: 'L1 absolute penalties produce diamond constraint corners that drive weak weights to exact zero.'
          },
          {
            title: 'Tree Ensembles & SHAP Explainability',
            hinglish: 'XGBoost predictions ko business stakeholders ke liye explain karein.',
            desc: 'Use Shapley values to explain local and global prediction drivers transparently.',
            handsOn: 'Train an XGBoost propensity model and summarize top 5 SHAP drivers.',
            q: 'What advantage does SHAP have over built-in split-count importance?',
            a: 'SHAP gives game-theoretically consistent, directional per-feature attributions even for correlated inputs.'
          }
        ]
      },
      {
        title: 'Experimentation, A/B Testing & Causal Inference',
        hinglishTitle: 'A/B Testing, CUPED & Uplift Modeling',
        weeks: 5,
        overview: 'Measure true causal impact when randomized tests are noisy or infeasible.',
        topics: [
          {
            title: 'A/B Experiment Design, Guardrail Metrics & SRM',
            hinglish: 'Sample Ratio Mismatch (SRM) aur novelty effects pakdein.',
            desc: 'Detect telemetry bugs via chi-square SRM checks and track latency guardrails.',
            handsOn: 'Implement a chi-square Sample Ratio Mismatch check in Python.',
            q: 'What does a failed Sample Ratio Mismatch check tell you?',
            a: 'Traffic split deviates significantly from intended ratio, meaning experiment randomization or logging is broken.'
          },
          {
            title: 'Variance Reduction (CUPED) & Multi-Armed Bandits',
            hinglish: 'Pre-experiment metrics se faster A/B conclusions nikalein.',
            desc: 'Shrink experiment runtime using pre-period covariate adjustment (CUPED).',
            handsOn: 'Demonstrate variance reduction on synthetic pre/post user spend metrics.',
            q: 'When should you prefer Thompson Sampling bandits over fixed A/B tests?',
            a: 'When minimizing regret (lost conversions) during short promotional campaigns matters more than pure post-hoc inference.'
          },
          {
            title: 'Quasi-Experiments: Diff-in-Diff & Propensity Matching',
            hinglish: 'Jab randomization possible na ho tab causal impact measure karein.',
            desc: 'Estimate treatment effects from observational logs using Difference-in-Differences.',
            handsOn: 'Compute a Diff-in-Diff estimator across treatment/control regions.',
            q: 'What is the key parallel trends assumption in Difference-in-Differences?',
            a: 'Without treatment, treated and control groups would have followed parallel outcome trajectories over time.'
          }
        ]
      },
      {
        title: 'Time-Series Forecasting & Executive Impact',
        hinglishTitle: 'Forecasting Models & Stakeholder Storytelling',
        weeks: 4,
        overview: 'Forecast demand with seasonality/holidays and present clear business ROI.',
        topics: [
          {
            title: 'Time-Series Decomposition, ARIMA & Prophet',
            hinglish: 'Trend, seasonality aur holiday spikes model karein.',
            desc: 'Respect temporal ordering in backtesting using expanding-window CV.',
            handsOn: 'Evaluate forecast WAPE/MAPE across 4 rolling temporal cutoff folds.',
            q: 'Why can random k-fold CV produce artificially great time-series scores?',
            a: 'Random splits leak future observations into training folds for nearby autocorrelated timestamps.'
          },
          {
            title: 'Quantile Forecasts & Uncertainty Intervals',
            hinglish: 'Point estimates ke saath P10/P50/P90 intervals deliver karein.',
            desc: 'Support inventory safety-stock decisions with calibrated prediction bands.',
            handsOn: 'Train quantile gradient boosted regressors for 10th, 50th, and 90th percentiles.',
            q: 'Why do supply-chain teams prefer quantile forecasts over mean predictions?',
            a: 'Stockouts and overstocking have asymmetric financial costs better managed via upper/lower quantiles.'
          },
          {
            title: 'Executive Readouts & Metric Trees',
            hinglish: 'Complex model outputs ko crisp ROI recommendations mein badlein.',
            desc: 'Tie precision/recall thresholds directly to profit, CAC, or retention uplift.',
            handsOn: 'Compute optimal probability threshold maximizing net profit under false-positive cost.',
            q: 'How do you translate model AUC improvement into stakeholder value?',
            a: 'Simulate decision threshold impact on incremental revenue, cost saved, or conversion lift.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 5,
    id: 'data-analyst',
    category: 'AI & Data',
    title: 'Data Analyst',
    hinglishTitle: 'SQL, BI Dashboards & Business Data Analyst',
    salaryUSD: '$80,000 - $135,000 / year',
    salaryINR: '₹6,00,000 - ₹20,00,000 / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Write clean analytical SQL queries across multi-million-row warehouses',
      'Build interactive executive dashboards in Power BI, Tableau, or Looker',
      'Clean raw operational datasets and audit KPI definitions for consistency',
      'Conduct funnel, cohort, and root-cause analyses explaining metric swings'
    ],
    skills: ['Advanced SQL', 'Excel / Google Sheets', 'Power BI / Tableau', 'Python (Pandas)', 'KPI & Funnel Analysis', 'Data Cleaning', 'Business Storytelling'],
    projects: ['E-Commerce Revenue & Retention Power BI Suite', 'SaaS Funnel Drop-Off SQL Investigation'],
    sectors: ['Retail & D2C', 'Banking', 'Consulting', 'Media', 'SaaS Operations'],
    interviews: [
      {
        q: 'Difference between WHERE and HAVING clauses in SQL?',
        a: 'WHERE filters individual rows before aggregation, whereas HAVING filters grouped buckets after GROUP BY aggregation completes.',
        hinglish: 'WHERE group karne se pehle individual rows filter karta hai, aur HAVING GROUP BY ke baad aggregated groups ko filter karta hai.'
      },
      {
        q: 'If Daily Active Users dropped 12% yesterday, how do you investigate systematically?',
        a: 'Verify logging pipeline health first, check seasonality/holidays, then segment the drop by platform (iOS/Android/Web), region, app version, and new vs returning users to isolate the exact root cause.',
        hinglish: 'Pehle tracking/data bug rule out karein, phir OS (Android/iOS), country, aur recent app release se slice karke root cause pakdein.'
      }
    ],
    youtube: [
      {
        channel: 'Alex The Analyst',
        url: 'https://www.youtube.com/@AlexTheAnalyst',
        playlist: 'Data Analyst Bootcamp (SQL, Excel, Tableau, Power BI, Python)',
        query: 'alex the analyst data analyst bootcamp complete playlist',
        lang: 'English',
        phase: 1,
        why: 'Complete beginner-to-job-ready roadmap across SQL, BI dashboards, and portfolio builds.'
      },
      {
        channel: 'Rishabh Mishra',
        url: 'https://www.youtube.com/@RishabhMishraOfficial',
        playlist: 'SQL, Power BI & Python Data Analytics (Hindi)',
        query: 'rishabh mishra sql power bi data analyst hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Practical Indian market Data Analyst interviews, SQL drills, and Power BI end-to-end projects.'
      },
      {
        channel: 'Chandoo',
        url: 'https://www.youtube.com/@chandoo_',
        playlist: 'Excel Power Query, Pivot Tables & BI Dashboards',
        query: 'chandoo excel power bi dashboard playlist',
        lang: 'English',
        phase: 1,
        why: 'Industry-leading spreadsheet modeling and clean visual chart discipline.'
      }
    ],
    phases: [
      {
        title: 'Spreadsheets, KPIs & Data Thinking',
        hinglishTitle: 'Excel Mastery, Pivot Tables & Metric Frameworks',
        weeks: 3,
        overview: 'Master XLOOKUP, Power Query, pivot modeling, and clean metric definitions.',
        topics: [
          {
            title: 'Advanced Excel Formulas & Power Query',
            hinglish: 'INDEX-MATCH, XLOOKUP aur automated Power Query cleaning.',
            desc: 'Clean messy exports reproducibly without manual copy-paste errors.',
            handsOn: 'Build an automated revenue summary table with XLOOKUP and dynamic array filters.',
            q: 'Why prefer XLOOKUP/INDEX-MATCH over VLOOKUP?',
            a: 'VLOOKUP breaks if columns are inserted and cannot look up to the left cleanly.'
          },
          {
            title: 'Business KPI Trees & Funnel Math',
            hinglish: 'CAC, LTV, Churn aur North Star metrics decompose karein.',
            desc: 'Break top-line revenue down into traffic, conversion, AOV, and repeat rate drivers.',
            handsOn: 'Map a SaaS ARR metric tree decomposing expansion vs churn.',
            q: 'Why can high top-of-funnel signups mask declining product health?',
            a: 'Paid ad spikes boost signups while Month-1 retention collapses underneath.'
          },
          {
            title: 'Data Quality Auditing & Normalization',
            hinglish: 'Duplicates, timezone mismatches aur null traps fix karein.',
            desc: 'Catch join fan-outs, duplicate IDs, and currency unit bugs before charting.',
            handsOn: 'Audit a multi-currency order table for duplicate transactions and FX mismatches.',
            q: 'What causes row explosion after a SQL LEFT JOIN?',
            a: 'Joining on a non-unique key with multiple matching rows in the right table multiplies row counts.'
          }
        ]
      },
      {
        title: 'SQL Mastery for Analytics',
        hinglishTitle: 'CTEs, Window Functions & Query Tuning',
        weeks: 5,
        overview: 'Write modular SQL analytics queries with CTEs and window frames.',
        topics: [
          {
            title: 'Joins, Aggregations & Multi-Step CTEs',
            hinglish: 'Readable CTE pipelines aur safe LEFT JOIN filters.',
            desc: 'Structure complex business logic cleanly using Common Table Expressions.',
            handsOn: 'Write a 3-CTE query computing monthly Net Revenue Retention (NRR).',
            q: 'Why does filtering a LEFT JOIN table in WHERE turn it into an INNER JOIN?',
            a: 'Checking a non-null condition on the right table discards unmatched NULL rows after the join.'
          },
          {
            title: 'Window Functions: ROW_NUMBER, LAG & Moving Averages',
            hinglish: '7-day moving average aur sessionization queries likhein.',
            desc: 'Compute running totals, deduplication, and period-over-period deltas.',
            handsOn: 'Deduplicate latest customer status per user_id using ROW_NUMBER() OVER PARTITION.',
            q: 'How does ROWS BETWEEN 6 PRECEDING AND CURRENT ROW work?',
            a: 'It evaluates an aggregate across a sliding 7-row window ending at the current row.'
          },
          {
            title: 'Query Execution Order & Performance',
            hinglish: 'SQL logical execution order aur partition pruning.',
            desc: 'Avoid SELECT * on columnar warehouses and filter partition columns early.',
            handsOn: 'Refactor an unindexed correlated subquery into an efficient window/join query.',
            q: 'In what logical order does SQL execute SELECT, FROM, WHERE, GROUP BY, HAVING?',
            a: 'FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.'
          }
        ]
      },
      {
        title: 'BI Visualization: Power BI & Tableau',
        hinglishTitle: 'DAX Modeling, Interactive Dashboards & Design',
        weeks: 4,
        overview: 'Design clean star-schema data models and intuitive decision dashboards.',
        topics: [
          {
            title: 'Star Schema & DAX Measures',
            hinglish: 'Fact vs Dimension tables aur CALCULATE measures.',
            desc: 'Avoid flat mega-tables by modeling clean 1-to-many star schemas.',
            handsOn: 'Design a Sales Star Schema with Date, Customer, Product dims and YoY DAX.',
            q: 'Difference between a Calculated Column and a Measure in Power BI?',
            a: 'Calculated columns are computed row-by-row at refresh and stored in RAM; measures evaluate dynamically at query filter context.'
          },
          {
            title: 'Visual Hierarchy & Executive Chart Selection',
            hinglish: 'Pie charts se bachein, bar/line clarity choose karein.',
            desc: 'Pair KPIs, comparisons, and drill-through tooltips without visual clutter.',
            handsOn: 'Redesign a cluttered 10-chart dashboard into a focused 4-visual executive brief.',
            q: 'Why avoid dual-axis line charts with mismatched scales?',
            a: 'Arbitrary scaling visually manufactures fake correlations or intersections.'
          },
          {
            title: 'Cohort Retention & Funnel Diagnostics',
            hinglish: 'User drop-off stages aur cohort heatmaps analyze karein.',
            desc: 'Build heatmaps showing acquisition channel quality over 90 days.',
            handsOn: 'Create a 12-week signup retention heatmap matrix.',
            q: 'What makes cohort charts superior to blended retention averages?',
            a: 'Blended averages mix mature loyal users with brand-new signups, hiding onboarding regressions.'
          }
        ]
      },
      {
        title: 'Python Pandas Automation & Portfolio',
        hinglishTitle: 'Pandas Automation, Storytelling & Case Studies',
        weeks: 4,
        overview: 'Automate recurring reporting in Python and ship domain case studies.',
        topics: [
          {
            title: 'Pandas Data Cleaning & GroupBy Pipelines',
            hinglish: 'Messy CSVs ko Python scripts se clean aur reshape karein.',
            desc: 'Replace brittle manual spreadsheet steps with reproducible Python notebooks.',
            handsOn: 'Parse messy date formats, impute nulls, and export clean summary CSVs in Pandas.',
            q: 'Why prefer vectorized Pandas ops over .iterrows() loops?',
            a: 'Vectorized C/NumPy operations avoid Python interpreter loop overhead and run 50-100x faster.'
          },
          {
            title: 'Root-Cause Investigation & Metric Alerts',
            hinglish: 'Anomaly detection aur actionable executive briefs.',
            desc: 'Write structured root-cause memos backed by segmented evidence.',
            handsOn: 'Perform a full 5-dimension slice analysis on a synthetic revenue dip dataset.',
            q: 'What should every weekly metric alert include before escalating?',
            a: 'Baseline comparison, affected user segments, pipeline freshness check, and top candidate causes.'
          },
          {
            title: 'Portfolio Capstone & SQL Whiteboard Prep',
            hinglish: 'End-to-end portfolio projects aur live SQL case prep.',
            desc: 'Present clean business recommendations in under 3 minutes per case.',
            handsOn: 'Publish a full SQL + Dashboard case study with quantified business impact.',
            q: 'How do you structure a 2-minute project walkthrough in interviews?',
            a: 'Business problem -> Data audited -> Key finding -> Decision changed / ROI delivered.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 6,
    id: 'data-engineer',
    category: 'AI & Data',
    title: 'Data Engineer',
    hinglishTitle: 'ETL, Spark, Warehouses & Streaming Data Engineer',
    salaryUSD: '$125,000 - $195,000 / year',
    salaryINR: '₹15,00,000 - ₹42,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect scalable batch (Spark, dbt) and streaming (Kafka, Flink) pipelines',
      'Model Lakehouse architectures using Parquet, Iceberg/Delta Lake, and Snowflake/BigQuery',
      'Guarantee idempotency, schema evolution, and automated data quality SLAs',
      'Optimize warehouse partitioning, clustering, and compute spend'
    ],
    skills: ['Python & PySpark', 'SQL & Data Modeling', 'Apache Airflow / Dagster', 'Kafka Streaming', 'dbt Core', 'Iceberg / Delta Lake', 'Snowflake / BigQuery'],
    projects: ['CDC Streaming Lakehouse with Kafka + Iceberg', 'End-to-End dbt + Airflow Financial Warehouse'],
    sectors: ['Cloud Data Platforms', 'AdTech', 'FinTech', 'Logistics', 'AI Infrastructure'],
    interviews: [
      {
        q: 'How do you handle a Spark shuffle skew where one partition takes 95% of job time?',
        a: 'Identify skewed join keys via Spark UI, enable Adaptive Query Execution (AQE), broadcast small dimension tables, or salt skewed keys before joining.',
        hinglish: 'Spark UI mein skewed key pakad kar small table ko broadcast karein ya skewed keys par random salt prefix add karein.'
      },
      {
        q: 'Why do modern Lakehouses use Apache Iceberg or Delta Lake over raw Parquet files?',
        a: 'They add an ACID transaction log, time-travel snapshots, schema evolution, and safe concurrent reads/writes over object storage.',
        hinglish: 'Raw Parquet par ACID transactions nahi hote; Iceberg/Delta S3 par atomic commits aur time-travel support add karte hain.'
      }
    ],
    youtube: [
      {
        channel: 'Manish Kumar (PySpark & Data Engineering)',
        url: 'https://www.youtube.com/@manishkumar2719',
        playlist: 'Complete PySpark, Spark Internals & Azure/AWS Data Engineering (Hindi)',
        query: 'manish kumar pyspark data engineering hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Deep Hindi breakdown of Spark execution plans, partitioning, and real interview scenarios.'
      },
      {
        channel: 'Zach Wilson (DataExpert.io)',
        url: 'https://www.youtube.com/@eczachly_',
        playlist: 'Data Engineering Bootcamp (Data Modeling, Spark, Kafka, Iceberg)',
        query: 'zach wilson data engineering bootcamp playlist',
        lang: 'English',
        phase: 3,
        why: 'Staff-level dimensional modeling, idempotency, and modern Iceberg Lakehouse patterns.'
      },
      {
        channel: 'Darshil Parmar',
        url: 'https://www.youtube.com/@DarshilParmar',
        playlist: 'End-to-End AWS, Kafka & Snowflake Data Engineering Projects',
        query: 'darshil parmar data engineering project playlist',
        lang: 'English',
        phase: 3,
        why: 'Hands-on cloud projects connecting Python, S3, Glue, Snowflake, and Kafka.'
      }
    ],
    phases: [
      {
        title: 'Data Modeling & Columnar Storage',
        hinglishTitle: 'Kimball Modeling, Parquet & Warehouse Fundamentals',
        weeks: 4,
        overview: 'Design slowly changing dimensions, idempotent schemas, and columnar files.',
        topics: [
          {
            title: 'Kimball Dimensional Modeling & SCD Type 2',
            hinglish: 'Fact/Dimension tables aur historical tracking (SCD-2).',
            desc: 'Model valid_from / valid_to history rows cleanly without breaking downstream joins.',
            handsOn: 'Write a SQL MERGE statement maintaining an SCD Type 2 customer tier table.',
            q: 'When choose SCD Type 2 over SCD Type 1?',
            a: 'Whenever historical reports need the attribute value as it existed at transaction time rather than today.'
          },
          {
            title: 'Columnar Formats: Parquet, Compression & Partitioning',
            hinglish: 'Row vs Columnar storage, predicate pushdown aur Z-ordering.',
            desc: 'Understand row groups, min/max column stats, and why small-file problems hurt S3.',
            handsOn: 'Benchmark CSV vs Snappy Parquet file size and column-pruned read speed.',
            q: 'Why does Parquet dramatically speed up analytical SUM queries vs CSV?',
            a: 'Analytical engines read only needed columns and skip entire row groups using min/max page metadata.'
          },
          {
            title: 'Idempotent Backfills & Late-Arriving Data',
            hinglish: 'Re-runnable pipelines bina duplicate rows create kiye.',
            desc: 'Design partition-overwrite and MERGE upserts so retries never corrupt data.',
            handsOn: 'Build an idempotent daily incremental loader using date watermarks.',
            q: 'What makes a data pipeline idempotent?',
            a: 'Running the pipeline multiple times for the same partition/date produces the exact same target state.'
          }
        ]
      },
      {
        title: 'Distributed Processing with PySpark',
        hinglishTitle: 'Spark Architecture, Shuffles & Optimization',
        weeks: 6,
        overview: 'Master Spark DAGs, Catalyst optimizer, broadcast joins, and OOM fixes.',
        topics: [
          {
            title: 'Spark Architecture: Driver, Executors & Lazy DAGs',
            hinglish: 'Transformations vs Actions aur stage boundaries.',
            desc: 'Understand narrow vs wide transformations and why shuffles trigger stage splits.',
            handsOn: 'Inspect a PySpark .explain(True) physical plan for Exchange shuffle nodes.',
            q: 'Difference between repartition() and coalesce() in Spark?',
            a: 'repartition() performs a full shuffle to evenly redistribute data; coalesce() merges partitions locally without full shuffle when reducing count.'
          },
          {
            title: 'Join Strategies & Data Skew Mitigation',
            hinglish: 'Broadcast Hash Join vs Sort-Merge Join & Salting.',
            desc: 'Prevent straggler tasks and executor OOMs via AQE and key salting.',
            handsOn: 'Apply key salting to balance a skewed 10M-row PySpark join.',
            q: 'When does Spark automatically choose Broadcast Hash Join?',
            a: 'When one side is smaller than spark.sql.autoBroadcastJoinThreshold (default 10MB).'
          },
          {
            title: 'Window Analytics & Structured Streaming',
            hinglish: 'Spark watermarking aur stateful stream aggregations.',
            desc: 'Aggregate tumbling/sliding windows while bounding state memory via watermarks.',
            handsOn: 'Build a 5-minute tumbling window event aggregator with watermark drop rules.',
            q: 'Why are watermarks required in stateful streaming aggregations?',
            a: 'They tell the engine when late events for old windows can stop being tracked so state store memory stays bounded.'
          }
        ]
      },
      {
        title: 'Orchestration, dbt & Lakehouse Tables',
        hinglishTitle: 'Airflow DAGs, dbt Tests & Iceberg Tables',
        weeks: 5,
        overview: 'Automate dependency graphs, CI data contracts, and Iceberg ACID tables.',
        topics: [
          {
            title: 'Airflow / Dagster Orchestration & Sensor Patterns',
            hinglish: 'DAG scheduling, retries, SLAs aur dynamic task mapping.',
            desc: 'Avoid heavy computation inside Airflow workers by delegating to Spark/Warehouse.',
            handsOn: 'Write a parameterized Airflow DAG with upstream data readiness sensors.',
            q: 'Difference between execution_date (logical_date) and actual run time in Airflow?',
            a: 'logical_date marks the start of the data interval being processed, running after the interval closes.'
          },
          {
            title: 'dbt Transformations & Data Quality Contracts',
            hinglish: 'dbt staging/mart models, incremental runs aur schema tests.',
            desc: 'Enforce unique, not_null, accepted_values, and freshness gates before BI dashboards.',
            handsOn: 'Author staging + fact dbt models with automated YAML schema tests.',
            q: 'Why run dbt tests in staging before publishing to marts?',
            a: 'Catching broken upstream schemas early stops bad data from polluting executive reports.'
          },
          {
            title: 'Apache Iceberg / Delta Lake & CDC Ingestion',
            hinglish: 'Debezium CDC aur ACID time-travel snapshots.',
            desc: 'Capture operational Postgres WAL changes cleanly into Iceberg Lakehouse layers.',
            handsOn: 'Model Bronze -> Silver -> Gold Medallion tables with compaction rules.',
            q: 'How does log-based CDC (Debezium) beat periodic SQL polling?',
            a: 'It reads database transaction logs asynchronously with minimal DB load and captures hard deletes accurately.'
          }
        ]
      },
      {
        title: 'Kafka Streaming & Cloud Cost Optimization',
        hinglishTitle: 'Kafka Partitions, Consumer Groups & FinOps',
        weeks: 4,
        overview: 'Scale event streams reliably and monitor warehouse compute budgets.',
        topics: [
          {
            title: 'Kafka Topics, Partitions & Consumer Offsets',
            hinglish: 'Ordering guarantees, partitions aur consumer rebalancing.',
            desc: 'Maintain key ordering per partition and handle schema registry compatibility.',
            handsOn: 'Build a producer/consumer script verifying per-key partition ordering.',
            q: 'Can Kafka guarantee global ordering across 10 partitions?',
            a: 'No; Kafka strictly guarantees ordering only within a single partition.'
          },
          {
            title: 'Warehouse FinOps & Query Cost Tuning',
            hinglish: 'Snowflake/BigQuery clustering keys aur auto-suspend savings.',
            desc: 'Eliminate full-table scans and runaway dashboard refresh queries.',
            handsOn: 'Optimize a warehouse table layout with partition + clustering keys.',
            q: 'Why does high-cardinality clustering hurt small tables?',
            a: 'Clustering overhead outweighs pruning gains unless tables reach multi-gigabyte/terabyte scale.'
          },
          {
            title: 'Observability & End-to-End Lineage',
            hinglish: 'Row-count anomaly checks, OpenLineage aur SLA alerting.',
            desc: 'Trace metric regressions quickly back to upstream ingestion tasks.',
            handsOn: 'Build a pipeline freshness & row-count anomaly circuit breaker.',
            q: 'What is a Data Contract between backend and data engineers?',
            a: 'A versioned schema & SLA agreement preventing upstream app teams from silently breaking analytics pipelines.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 7,
    id: 'cloud-engineer',
    category: 'Cloud, DevOps & Security',
    title: 'Cloud Engineer',
    hinglishTitle: 'AWS / Azure / GCP Infrastructure & Networking Engineer',
    salaryUSD: '$115,000 - $175,000 / year',
    salaryINR: '₹12,00,000 - ₹34,00,000 / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect secure VPC networks, subnets, NAT gateways, and load balancers',
      'Automate cloud infrastructure provisioning using Terraform / OpenTofu IaC',
      'Enforce zero-trust IAM policies, KMS encryption, and secret rotation',
      'Optimize multi-region reliability, serverless workloads, and FinOps billing'
    ],
    skills: ['AWS / GCP / Azure', 'Terraform (IaC)', 'Linux & Networking (VPC/DNS)', 'IAM & Zero-Trust Security', 'Containers (ECS/EKS)', 'CloudWatch / Monitoring', 'FinOps'],
    projects: ['Multi-AZ Production VPC + ECS Terraform Module', 'Serverless Event Pipeline with Least-Privilege IAM'],
    sectors: ['Cloud Providers', 'Enterprise IT', 'FinTech', 'SaaS', 'Managed Services'],
    interviews: [
      {
        q: 'How do private subnets reach the internet for security patches without exposing inbound access?',
        a: 'Route outbound 0.0.0.0/0 traffic from private subnets through a NAT Gateway placed inside a public subnet; unsolicited inbound connections cannot traverse NAT back in.',
        hinglish: 'Private subnet ka outbound traffic public subnet mein rakhe NAT Gateway ke through jata hai, par bahar se koi direct connect nahi kar sakta.'
      },
      {
        q: 'Why store Terraform state remotely with state locking instead of local git commits?',
        a: 'Remote backends (S3 + DynamoDB/native lock) prevent concurrent team runs from corrupting infrastructure state and keep sensitive secrets out of Git.',
        hinglish: 'Remote state locking se do engineers ek saath terraform apply karke infra corrupt nahi karte aur secrets git mein leak nahi hote.'
      }
    ],
    youtube: [
      {
        channel: 'Abhishek Veeramalla',
        url: 'https://www.youtube.com/@AbhishekVeeramalla',
        playlist: 'AWS Zero to Hero & Terraform Course',
        query: 'abhishek veeramalla aws zero to hero terraform playlist',
        lang: 'English',
        phase: 2,
        why: 'Hands-on enterprise AWS, VPC networking, IAM, and Terraform labs with real production context.'
      },
      {
        channel: 'TrainWithShubham',
        url: 'https://www.youtube.com/@TrainWithShubham',
        playlist: 'AWS & Cloud Engineering Zero to Pro (Hindi)',
        query: 'trainwithshubham aws cloud hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Practical cloud deployment walkthroughs in clear Hinglish.'
      },
      {
        channel: 'freeCodeCamp Cloud',
        url: 'https://www.youtube.com/@freecodecamp',
        playlist: 'AWS Solutions Architect & Cloud Foundations',
        query: 'freecodecamp aws solutions architect associate full course',
        lang: 'English',
        phase: 1,
        why: 'Structured foundational cloud certification and deep VPC/IAM mental models.'
      }
    ],
    phases: [
      {
        title: 'Linux, Networking & DNS Core',
        hinglishTitle: 'Linux Shell, TCP/IP, Subnetting & DNS',
        weeks: 4,
        overview: 'Master CIDR math, routing tables, TLS handshakes, and Linux diagnostics.',
        topics: [
          {
            title: 'CIDR Subnetting, Routing & Security Groups',
            hinglish: 'IPv4 CIDR blocks, public vs private subnets aur stateful firewalls.',
            desc: 'Design non-overlapping multi-tier VPC CIDR ranges cleanly.',
            handsOn: 'Split 10.0.0.0/16 cleanly into 2 public and 4 private subnets across 2 AZs.',
            q: 'Difference between Security Groups and Network ACLs in AWS?',
            a: 'Security Groups are stateful allow-only firewalls at instance level; NACLs are stateless allow/deny lists at subnet level.'
          },
          {
            title: 'DNS Resolution, TLS & Load Balancers',
            hinglish: 'Route53 records, HTTPS certificates aur ALB vs NLB.',
            desc: 'Route global users safely with health checks and TLS termination.',
            handsOn: 'Trace DNS A/CNAME resolution and TLS handshake latency with dig and curl.',
            q: 'When choose a Network Load Balancer (L4) over an Application Load Balancer (L7)?',
            a: 'Choose NLB for ultra-low latency, static IPs, or non-HTTP TCP/UDP protocols; ALB for HTTP path/host routing.'
          },
          {
            title: 'Linux Process, Storage & Systemd Debugging',
            hinglish: 'lsof, ss, journalctl aur disk IOPS checks.',
            desc: 'Troubleshoot port conflicts, permission denied issues, and memory pressure on cloud VMs.',
            handsOn: 'Write a bash health-check script auditing open sockets, disk %, and systemd units.',
            q: 'What does chmod 600 on an SSH private key enforce?',
            a: 'Owner read/write only with zero group/world permissions, required by OpenSSH.'
          }
        ]
      },
      {
        title: 'Core Cloud Compute, Storage & IAM',
        hinglishTitle: 'IAM Least Privilege, S3, EC2/ECS & Serverless',
        weeks: 5,
        overview: 'Implement zero-trust IAM policies, lifecycle storage, and serverless triggers.',
        topics: [
          {
            title: 'Zero-Trust IAM Roles, Policies & KMS',
            hinglish: 'Long-lived access keys chhodein, temporary IAM roles use karein.',
            desc: 'Write least-privilege resource policies, permission boundaries, and KMS envelope encryption.',
            handsOn: 'Author a strict IAM JSON policy scoped to one specific S3 bucket prefix.',
            q: 'Why attach IAM Instance Profiles/IRSA instead of embedding API keys in env files?',
            a: 'Short-lived rotated STS tokens eliminate static credential leaks.'
          },
          {
            title: 'Object Storage, CDN & Lifecycle Tiers',
            hinglish: 'S3 versioning, CloudFront caching aur Glacier archival rules.',
            desc: 'Secure private buckets with Origin Access Control and cost lifecycle transitions.',
            handsOn: 'Configure lifecycle rules moving logs to Infrequent Access after 30 days.',
            q: 'How does CloudFront Origin Access Control protect private S3 origins?',
            a: 'Bucket policy allows reads exclusively from signed CloudFront service principals, blocking direct public S3 URLs.'
          },
          {
            title: 'Managed Containers (ECS/Fargate) & Serverless Lambdas',
            hinglish: 'Event-driven Lambda functions aur container auto-scaling.',
            desc: 'Pick right compute abstraction balancing cold starts, cost, and long-running state.',
            handsOn: 'Design an S3-upload -> SQS -> Serverless Worker pipeline with DLQ.',
            q: 'How do you mitigate serverless Lambda cold starts on critical APIs?',
            a: 'Minimize bundle size, avoid heavy VPC ENIs where unnecessary, or configure Provisioned Concurrency.'
          }
        ]
      },
      {
        title: 'Infrastructure as Code with Terraform',
        hinglishTitle: 'Terraform Modules, Remote State & Drift Checks',
        weeks: 5,
        overview: 'Codify reproducible multi-environment infrastructure cleanly.',
        topics: [
          {
            title: 'Terraform Providers, Resources & Plan/Apply',
            hinglish: 'Declarative HCL syntax, variables aur outputs.',
            desc: 'Manage reproducible cloud environments across dev/staging/prod.',
            handsOn: 'Author a reusable Terraform VPC + Subnet module with input validations.',
            q: 'What happens during terraform plan?',
            a: 'Terraform refreshes live API state, builds a dependency graph, and previews exact create/update/destroy diffs.'
          },
          {
            title: 'Remote State Locking & Workspaces',
            hinglish: 'Team-safe remote state backends aur blast-radius isolation.',
            desc: 'Separate stateful database layers from fast-changing app compute states.',
            handsOn: 'Configure remote backend state locking with isolated env tfvars.',
            q: 'Why isolate production database Terraform state from stateless compute state?',
            a: 'Limits blast radius so accidental compute refactors never threaten persistent data volumes.'
          },
          {
            title: 'Secrets Manager, OIDC & GitOps Infra Deploy',
            hinglish: 'GitHub OIDC keyless cloud auth aur automated plan PR comments.',
            desc: 'Deploy Terraform changes automatically on PR merge using short-lived OIDC tokens.',
            handsOn: 'Design a PR CI pipeline running tflint, checkov security scan, and terraform plan.',
            q: 'Why scan Terraform HCL with Checkov or tfsec in CI?',
            a: 'Catches public S3 buckets, open 0.0.0.0/0 SSH ports, and unencrypted EBS disks before provisioning.'
          }
        ]
      },
      {
        title: 'Multi-Region Resilience, Logging & FinOps',
        hinglishTitle: 'High Availability, Alerting & Cloud Billing Optimization',
        weeks: 4,
        overview: 'Build self-healing architectures and slash wasted cloud spend.',
        topics: [
          {
            title: 'Multi-AZ Failover, Health Checks & Backups',
            hinglish: 'RTO vs RPO metrics aur automated cross-region backups.',
            desc: 'Architect active-passive vs active-active failover within target SLA budgets.',
            handsOn: 'Define RTO/RPO targets and chaos failover drill checklist for a web stack.',
            q: 'Difference between RTO (Recovery Time Objective) and RPO (Recovery Point Objective)?',
            a: 'RTO is max acceptable downtime duration; RPO is max acceptable data loss window.'
          },
          {
            title: 'Centralized Cloud Logging & Budget Anomaly Alerts',
            hinglish: 'CloudWatch alarms, log retention caps aur cost anomaly detectors.',
            desc: 'Eliminate unbounded log storage costs and orphaned unattached volumes.',
            handsOn: 'Write a cloud cost audit checklist targeting NAT Gateway, idle GPUs, and snapshots.',
            q: 'Why can NAT Gateway data processing charges spike unexpectedly?',
            a: 'Routing high-volume S3/ECR downloads through NAT instead of free VPC Gateway Endpoints incurs per-GB fees.'
          },
          {
            title: 'Cloud Architecture Review & Migration Plan',
            hinglish: 'Well-Architected Framework audit aur live defense.',
            desc: 'Evaluate workloads across Security, Reliability, Performance, Cost, and Ops.',
            handsOn: 'Complete a Well-Architected audit rubric for a 3-tier cloud workload.',
            q: 'What are the first 3 actions after taking over an undocumented legacy cloud account?',
            a: 'Enable billing alerts + CloudTrail audit logs, lock root MFA/IAM keys, and map public ingress points.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 8,
    id: 'devops-engineer',
    category: 'Cloud, DevOps & Security',
    title: 'DevOps Engineer',
    hinglishTitle: 'CI/CD, Docker, Kubernetes & GitOps DevOps Engineer',
    salaryUSD: '$120,000 - $185,000 / year',
    salaryINR: '₹12,00,000 - ₹36,00,000 / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Build automated CI/CD release pipelines with canary & blue-green rollouts',
      'Operate Kubernetes clusters, Helm charts, ArgoCD GitOps, and ingress meshes',
      'Automate infrastructure provisioning with Terraform and Ansible',
      'Instrument full-stack observability via Prometheus, Grafana, and OpenTelemetry'
    ],
    skills: ['Docker & Containers', 'Kubernetes & Helm', 'GitHub Actions / Jenkins', 'Terraform & Ansible', 'ArgoCD GitOps', 'Prometheus & Grafana', 'Linux & Bash/Python'],
    projects: ['GitOps Kubernetes Platform with ArgoCD & Prometheus', 'Zero-Downtime Blue-Green CI/CD Pipeline'],
    sectors: ['SaaS Enterprises', 'Cloud-Native Startups', 'Banking Platforms', 'E-Commerce'],
    interviews: [
      {
        q: 'Explain what happens inside Kubernetes when a Pod runs out of memory (OOMKilled).',
        a: 'When container RSS exceeds its memory limit cgroup, the Linux kernel OOM killer terminates the process with exit code 137. Kubelet marks the container OOMKilled and restarts it according to restartPolicy with CrashLoopBackOff backoff.',
        hinglish: 'Container memory limit cross karne par Linux kernel exit code 137 ke saath kill kar deta hai aur Pod CrashLoopBackOff mein chala jata hai.'
      },
      {
        q: 'How does Pull-based GitOps (ArgoCD) improve security over Push-based CI/CD?',
        a: 'ArgoCD runs inside the cluster and pulls signed manifests from Git, so external CI runners never need cluster-admin kubeconfig credentials.',
        hinglish: 'ArgoCD cluster ke andar se Git repo poll karta hai, isliye external GitHub/Jenkins runners ko Kubernetes admin keys dene ki zaroorat nahi padti.'
      }
    ],
    youtube: [
      {
        channel: 'TechWorld with Nana',
        url: 'https://www.youtube.com/@TechWorldwithNana',
        playlist: 'Docker, Kubernetes & Full DevOps Bootcamp',
        query: 'techworld with nana kubernetes docker devops full course',
        lang: 'English',
        phase: 2,
        why: 'Crystal-clear animations of Pods, Services, Ingress, Volumes, and CI/CD flows.'
      },
      {
        channel: 'Abhishek Veeramalla',
        url: 'https://www.youtube.com/@AbhishekVeeramalla',
        playlist: 'DevOps Zero to Hero Complete Course',
        query: 'abhishek veeramalla devops zero to hero playlist',
        lang: 'English',
        phase: 1,
        why: 'Real-world enterprise DevOps projects covering Jenkins, ArgoCD, Terraform, and K8s.'
      },
      {
        channel: 'TrainWithShubham',
        url: 'https://www.youtube.com/@TrainWithShubham',
        playlist: 'Complete DevOps Roadmap & Projects in Hindi',
        query: 'trainwithshubham devops hindi complete playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Beginner-friendly Hinglish explanations of Linux, Git, Docker, and Kubernetes.'
      }
    ],
    phases: [
      {
        title: 'Linux, Scripting & Networking',
        hinglishTitle: 'Linux Internals, Bash Automation & Git',
        weeks: 4,
        overview: 'Automate OS maintenance in Bash/Python and inspect system bottlenecks.',
        topics: [
          {
            title: 'Linux Kernel, Cgroups, Namespaces & File Permissions',
            hinglish: 'Containers ke peeche ka Linux isolation mechanism samjhein.',
            desc: 'Understand how namespaces isolate PIDs/network and cgroups cap CPU/memory.',
            handsOn: 'Write a strict bash deploy script using set -euo pipefail and log rotation.',
            q: 'What are the two core Linux primitives powering Docker containers?',
            a: 'Namespaces (isolation of processes, network, mounts) and cgroups (CPU/memory resource limits).'
          },
          {
            title: 'Nginx Reverse Proxy, SSL & Load Balancing',
            hinglish: 'Nginx reverse proxy, upstream health checks aur gzip tuning.',
            desc: 'Configure TLS termination, rate limits, and graceful config reloads.',
            handsOn: 'Write an Nginx reverse-proxy config routing /api and static assets separately.',
            q: 'Difference between nginx -s reload and systemctl restart nginx?',
            a: 'Reload spawns new workers cleanly and drains existing connections without dropping active requests.'
          },
          {
            title: 'Python & Bash Automation for Ops',
            hinglish: 'API health checks, log parsers aur webhook bots script karein.',
            desc: 'Replace error-prone manual CLI sequences with tested automation scripts.',
            handsOn: 'Write a Python CLI polling service health endpoints and reporting latency percentiles.',
            q: 'Why start production bash scripts with set -euo pipefail?',
            a: 'Exits immediately on failed commands, unset variables, or mid-pipeline failures instead of silently continuing.'
          }
        ]
      },
      {
        title: 'Containers & Docker Mastery',
        hinglishTitle: 'Dockerfiles, Layer Caching & Compose Stacks',
        weeks: 4,
        overview: 'Build slim, secure container images and multi-service local stacks.',
        topics: [
          {
            title: 'Docker Layer Caching & Multi-Stage Builds',
            hinglish: 'Distroless / Alpine images aur build cache optimization.',
            desc: 'Order COPY package manifests before app code to avoid rebuilding deps on every edit.',
            handsOn: 'Shrink a Node/Python image from 1GB+ down below 150MB using multi-stage builds.',
            q: 'Difference between CMD and ENTRYPOINT in a Dockerfile?',
            a: 'ENTRYPOINT sets the fixed executable; CMD provides default arguments that docker run arguments can override.'
          },
          {
            title: 'Docker Networking, Volumes & Compose',
            hinglish: 'Bridge networks, persistent DB volumes aur healthcheck deps.',
            desc: 'Orchestrate app + Postgres + Redis locally with readiness dependencies.',
            handsOn: 'Write a docker-compose.yml waiting on Postgres pg_isready before starting API.',
            q: 'Why never store database data inside the container writable layer?',
            a: 'Container writable layers are ephemeral and vanish permanently when the container is replaced.'
          },
          {
            title: 'Container Security Scanning (Trivy) & SBOMs',
            hinglish: 'Base image CVEs scan karein aur non-root users enforce karein.',
            desc: 'Block critical CVEs in CI before pushing images to registries.',
            handsOn: 'Run Trivy vulnerability thresholds and configure non-root USER directives.',
            q: 'What is a Software Bill of Materials (SBOM)?',
            a: 'A machine-readable inventory of all packages and transitive dependencies inside an image or binary.'
          }
        ]
      },
      {
        title: 'CI/CD Pipelines & GitOps Automation',
        hinglishTitle: 'GitHub Actions, Canary Deploys & Secrets',
        weeks: 4,
        overview: 'Ship safe, repeatable releases on every merged PR.',
        topics: [
          {
            title: 'CI Pipelines: Build, Lint, Test & Artifacts',
            hinglish: 'Parallel test runners, dependency caches aur artifact signing.',
            desc: 'Keep CI feedback loops under 5 minutes with smart caching and matrix testing.',
            handsOn: 'Build a multi-job GitHub Actions pipeline with test gating before image push.',
            q: 'Why pin third-party GitHub Actions to full commit SHAs in production?',
            a: 'Mutable version tags like @v2 can be hijacked upstream; commit SHAs guarantee immutable code execution.'
          },
          {
            title: 'Deployment Strategies: Blue-Green vs Canary',
            hinglish: 'Zero-downtime traffic shifting aur instant rollback.',
            desc: 'Test new builds on 5% canary traffic against error-rate gates before full rollout.',
            handsOn: 'Document an automated canary promotion & rollback state diagram.',
            q: 'When prefer Canary over Blue-Green deployment?',
            a: 'When you want gradual blast-radius exposure on live traffic rather than switching 100% of users at once.'
          },
          {
            title: 'ArgoCD GitOps & Drift Reconciliation',
            hinglish: 'Declarative Git repo ko cluster truth banayein.',
            desc: 'Sync Helm/Kustomize overlays continuously and revert manual kubectl drift.',
            handsOn: 'Configure dev/staging/prod Kustomize overlays driven by a single base.',
            q: 'What does ArgoCD self-heal do if someone runs kubectl edit directly in prod?',
            a: 'It detects cluster state drift against Git and automatically reconciles back to Git manifests.'
          }
        ]
      },
      {
        title: 'Kubernetes & Observability Stack',
        hinglishTitle: 'K8s Pods, HPA, Helm, Prometheus & Grafana',
        weeks: 6,
        overview: 'Operate resilient Kubernetes workloads with full golden-signal telemetry.',
        topics: [
          {
            title: 'Kubernetes Pods, Deployments, Services & Ingress',
            hinglish: 'Liveness vs Readiness probes aur ClusterIP/Ingress routing.',
            desc: 'Ensure rolling updates never send traffic before apps finish warming up.',
            handsOn: 'Author Deployment + Service + Ingress YAML with proper readinessProbe paths.',
            q: 'Difference between Liveness Probe and Readiness Probe?',
            a: 'Readiness removes a pod from Service endpoints temporarily; Liveness restarts the container completely.'
          },
          {
            title: 'Resource Requests/Limits, HPA & Pod Disruption Budgets',
            hinglish: 'CPU throttling avoid karein aur PodDisruptionBudget set karein.',
            desc: 'Balance cluster packing efficiency with HorizontalPodAutoscaler rules.',
            handsOn: 'Configure HPA scaling on CPU/custom RPS metrics plus minAvailable PDB.',
            q: 'Why set PodDisruptionBudgets (PDB) on critical services?',
            a: 'Prevents voluntary node drains or cluster upgrades from killing all replicas simultaneously.'
          },
          {
            title: 'Prometheus Metrics, Grafana & Alerting',
            hinglish: 'Latency p99, error budgets aur actionable pager alerts.',
            desc: 'Instrument RED metrics (Rate, Errors, Duration) and cut noisy alert fatigue.',
            handsOn: 'Write PromQL queries calculating 5m p95 latency and 5xx error ratio.',
            q: 'Why alert on p95/p99 latency instead of average latency?',
            a: 'Averages hide severe tail slowdowns affecting 1 in 20 users.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 9,
    id: 'cybersecurity-professional',
    category: 'Cloud, DevOps & Security',
    title: 'Cybersecurity Professional',
    hinglishTitle: 'SOC Analyst, Incident Response & Blue-Team Security Pro',
    salaryUSD: '$105,000 - $175,000 / year',
    salaryINR: '₹10,00,000 - ₹32,00,000 / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Monitor SIEM alerts, investigate intrusions, and triage phishing/malware incidents',
      'Harden endpoints, Active Directory/IAM, and cloud environments against lateral movement',
      'Conduct vulnerability management, CVSS prioritization, and threat hunting',
      'Execute incident containment, forensic timelines, and SOC-2/ISO-27001 controls'
    ],
    skills: ['Network Security & Wireshark', 'SIEM (Splunk / Elastic / Sentinel)', 'MITRE ATT&CK', 'IAM & Zero-Trust', 'Incident Response & Forensics', 'Linux & PowerShell', 'Cloud Security'],
    projects: ['Home-Lab SIEM Threat Hunting & Alert Ruleset', 'Automated Phishing Triage & IOC Enrichment Script'],
    sectors: ['Banks & FinTech', 'Defense & GovTech', 'Managed SOCs (MSSP)', 'Cloud Providers', 'Healthcare'],
    interviews: [
      {
        q: 'Walk through your incident response steps if an employee workstation executes suspicious PowerShell.',
        a: '1) Isolate host via EDR to block C2 lateral movement without wiping volatile RAM, 2) Capture process tree/command line & IOCs, 3) Check IAM/SSO login logs for compromised tokens, 4) Revoke sessions, eradicate persistence, and write post-incident lessons.',
        hinglish: 'Sabse pehle EDR se machine network isolate karein (RAM wipe na karein), process logs aur stolen session tokens check karke revoke karein.'
      },
      {
        q: 'How do you prioritize patching when 200 new CVEs drop simultaneously?',
        a: 'Rank by exploitability & exposure rather than CVSS score alone: prioritize CISA KEV (actively exploited), internet-facing assets, and lack of compensating WAF/segmentation controls.',
        hinglish: 'Sirf CVSS number nahi dekhte—internet-exposed servers aur CISA KEV actively exploited vulnerabilities ko top priority dete hain.'
      }
    ],
    youtube: [
      {
        channel: 'John Hammond',
        url: 'https://www.youtube.com/@_JohnHammond',
        playlist: 'Malware Analysis, Threat Hunting & Blue Team Labs',
        query: 'john hammond blue team incident response playlist',
        lang: 'English',
        phase: 3,
        why: 'Real-world incident walkthroughs, log forensics, and attack-defense mechanics.'
      },
      {
        channel: 'NetworkChuck',
        url: 'https://www.youtube.com/@NetworkChuck',
        playlist: 'Networking, Linux & Cybersecurity Foundations',
        query: 'networkchuck cybersecurity linux networking playlist',
        lang: 'English',
        phase: 1,
        why: 'High-energy hands-on networking, Wireshark, and home security lab setups.'
      },
      {
        channel: 'WsCube Tech Cyber Security',
        url: 'https://www.youtube.com/@wscubetech',
        playlist: 'Complete Cyber Security & Ethical Hacking in Hindi',
        query: 'wscube tech cyber security full course hindi',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Structured Hindi cybersecurity fundamentals, cryptography, and network defense.'
      }
    ],
    phases: [
      {
        title: 'Networking, OS Internals & Cryptography',
        hinglishTitle: 'TCP/IP Packets, Windows/Linux Internals & TLS',
        weeks: 4,
        overview: 'Read packet captures, understand OS privilege models, and master crypto primitives.',
        topics: [
          {
            title: 'OSI Layers, Packet Inspection & Wireshark',
            hinglish: 'TCP handshake, DNS queries aur malicious traffic pakadna.',
            desc: 'Analyze HTTP, DNS tunneling, and abnormal TCP beacons inside PCAP traces.',
            handsOn: 'Filter a sample PCAP in Wireshark to isolate suspicious beaconing IPs.',
            q: 'Why can DNS traffic be abused for data exfiltration?',
            a: 'Outbound port 53 DNS lookups are rarely blocked, allowing attackers to encode stolen bytes inside subdomain queries.'
          },
          {
            title: 'Windows Active Directory, Kerberos & Linux Auth',
            hinglish: 'Kerberos tickets, sudoers aur privilege escalation paths.',
            desc: 'Audit Windows Event IDs (4624/4625/4688) and Linux /var/log/auth.log anomalies.',
            handsOn: 'Map Windows brute-force vs Pass-the-Hash detection indicators.',
            q: 'What does Windows Event ID 4688 log when command-line auditing is enabled?',
            a: 'New process creation along with parent process and exact CLI arguments.'
          },
          {
            title: 'Hashing, Symmetric/Asymmetric Crypto & PKI',
            hinglish: 'AES-GCM, RSA/ECC, Salted Hashing & Certificate Chains.',
            desc: 'Distinguish encryption from hashing and spot weak cipher configurations.',
            handsOn: 'Compare Argon2/bcrypt password hashing vs raw SHA-256 in Python.',
            q: 'Why is raw SHA-256 insecure for storing user passwords?',
            a: 'SHA-256 is built for speed, enabling billions of GPU guesses per second without per-user salts and memory-hard work factors.'
          }
        ]
      },
      {
        title: 'SIEM Monitoring, Threat Hunting & MITRE',
        hinglishTitle: 'Splunk/Elastic Queries & MITRE ATT&CK Mapping',
        weeks: 5,
        overview: 'Write high-signal SIEM detections mapped to MITRE ATT&CK tactics.',
        topics: [
          {
            title: 'SIEM Log Ingestion & Sigma Detection Rules',
            hinglish: 'False positives kam karte hue high-fidelity alerts likhein.',
            desc: 'Correlate firewall, EDR, and SSO logs using vendor-agnostic Sigma rules.',
            handsOn: 'Write a Sigma YAML detection rule for impossible-travel SSO logins.',
            q: 'What causes alert fatigue in SOCs and how do you fix it?',
            a: 'Low-signal un-tuned rules flooding queues; fixed via baselining, enrichment, and risk-based correlation.'
          },
          {
            title: 'MITRE ATT&CK Tactics & Kill Chain Analysis',
            hinglish: 'Initial Access se Persistence aur Exfiltration trace karein.',
            desc: 'Map attacker TTPs systematically to identify coverage blind spots.',
            handsOn: 'Map a ransomware intrusion report across MITRE ATT&CK matrix stages.',
            q: 'Why focus detections on TTP behaviors rather than just file MD5 hashes?',
            a: 'Attackers change file hashes trivially by flipping 1 byte; behaviors (TTPs) are far harder to alter.'
          },
          {
            title: 'Email Security (SPF/DKIM/DMARC) & Phishing Triage',
            hinglish: 'Spoofed headers aur malicious attachment sandboxing.',
            desc: 'Inspect email MIME headers, SPF/DKIM failures, and credential-harvesting links.',
            handsOn: 'Inspect a raw email header identifying forged Reply-To vs Return-Path.',
            q: 'How do SPF, DKIM, and DMARC work together?',
            a: 'SPF authorizes sender IPs, DKIM cryptographically signs headers/body, and DMARC enforces alignment policy.'
          }
        ]
      },
      {
        title: 'Vulnerability Management & Cloud Security',
        hinglishTitle: 'Patch Triage, IAM Hardening & Cloud Posture',
        weeks: 5,
        overview: 'Reduce attack surface across endpoints, APIs, and AWS/Azure tenants.',
        topics: [
          {
            title: 'Vulnerability Scanning & Risk Prioritization',
            hinglish: 'EPSS, KEV aur compensating controls ke saath triage karein.',
            desc: 'Coordinate remediation SLAs cleanly with engineering teams.',
            handsOn: 'Rank 10 sample CVEs into P0/P1/P2 SLAs based on exposure + exploitability.',
            q: 'Difference between a Vulnerability Scan and a Penetration Test?',
            a: 'Scanners automate known signature detection broadly; pentesters manually chain flaws to prove real business exploit paths.'
          },
          {
            title: 'Cloud Security Posture (CSPM) & IAM Auditing',
            hinglish: 'Exposed buckets, over-privileged roles aur IMDSv2 hardening.',
            desc: 'Lock down cloud metadata endpoints and alert on suspicious STS AssumeRole bursts.',
            handsOn: 'Write an IAM audit checklist catching wildcard *:* administrative policies.',
            q: 'Why enforce IMDSv2 on cloud compute instances?',
            a: 'IMDSv2 requires session-oriented PUT headers that block simple SSRF GET exploits from stealing IAM role credentials.'
          },
          {
            title: 'Zero-Trust Network Segmentation & MFA',
            hinglish: 'FIDO2 phishing-resistant MFA aur micro-segmentation.',
            desc: 'Eliminate flat internal trust so one compromised laptop cannot reach prod DBs.',
            handsOn: 'Design a zero-trust access diagram separating corp laptops from prod SSH/DBs.',
            q: 'Why is FIDO2/WebAuthn stronger than SMS or push-notification MFA?',
            a: 'WebAuthn binds cryptographic challenges to the exact TLS origin domain, stopping Adversary-in-the-Middle phishing.'
          }
        ]
      },
      {
        title: 'Incident Response, Forensics & GRC',
        hinglishTitle: 'Playbooks, Forensics & SOC-2 Compliance',
        weeks: 4,
        overview: 'Lead structured containment playbooks and enterprise security compliance.',
        topics: [
          {
            title: 'PICERL Incident Response Lifecycle',
            hinglish: 'Preparation, Identification, Containment, Eradication, Recovery.',
            desc: 'Run tabletop exercises and preserve forensic evidence chains.',
            handsOn: 'Author a Ransomware Containment Runbook with clear decision gates.',
            q: 'Why avoid rebooting a live compromised server immediately during forensics?',
            a: 'Rebooting destroys volatile RAM artifacts holding unencrypted malware payloads and active network sockets.'
          },
          {
            title: 'Python SOAR Automation & Threat Intel',
            hinglish: 'VirusTotal/AbuseIPDB API enrichment scripts likhein.',
            desc: 'Automate repetitive IP/hash lookups and Slack/Jira alert enrichment.',
            handsOn: 'Write a Python script parsing log IPs and scoring risk against blocklists.',
            q: 'What is SOAR in modern security operations?',
            a: 'Security Orchestration, Automation, and Response platforms automating triage enrichment and containment.'
          },
          {
            title: 'GRC: SOC-2, ISO-27001 & Audit Readiness',
            hinglish: 'Access reviews, encryption policies aur evidence automation.',
            desc: 'Translate security engineering controls into verifiable compliance artifacts.',
            handsOn: 'Map 8 engineering controls (MFA, backups, encryption) to SOC-2 Trust criteria.',
            q: 'Difference between Security Compliance and actual Security Posture?',
            a: 'Compliance verifies point-in-time policy checklists; true security posture continuously prevents/detects real attackers.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 10,
    id: 'penetration-tester',
    category: 'Cloud, DevOps & Security',
    title: 'Penetration Tester / Ethical Hacker',
    hinglishTitle: 'Offensive Security, Web App Pentester & Red Teamer',
    salaryUSD: '$115,000 - $190,000 / year',
    salaryINR: '₹10,00,000 - ₹35,00,000+ / year',
    demandLevel: 'High',
    responsibilities: [
      'Execute authorized web, API, mobile, and Active Directory penetration tests',
      'Exploit OWASP Top-10 flaws (IDOR, SSRF, SQLi, XSS, Auth bypass) safely with PoCs',
      'Write custom Python/Bash exploit automation and Burp Suite extensions',
      'Deliver clear executive & developer remediation reports with retest verification'
    ],
    skills: ['OWASP Top-10 & API Security', 'Burp Suite Pro', 'Nmap & Network Recon', 'Active Directory Attacks', 'Python Exploit Scripting', 'Linux & Windows PrivEsc', 'Report Writing'],
    projects: ['OWASP Juice Shop Complete Exploitation & Fix Dossier', 'Automated Subdomain & API Auth Scanner'],
    sectors: ['Security Consultancies', 'FinTech', 'Bug Bounty Platforms', 'Enterprise Red Teams', 'SaaS'],
    interviews: [
      {
        q: 'Explain IDOR (Broken Object Level Authorization) and how developers properly fix it.',
        a: 'IDOR occurs when an API trusts a user-supplied object ID (/api/orders/1042) without verifying ownership. Fix by deriving user identity strictly from verified server session tokens and enforcing row-level authorization checks on every query.',
        hinglish: 'Jab API URL mein ID change karne par kisi aur user ka data dikh jaye. Fix: session token se user_id check karke database query mein ownership filter lagayein.'
      },
      {
        q: 'How does Server-Side Request Forgery (SSRF) escalate inside AWS/GCP clouds?',
        a: 'An attacker tricks the server into fetching internal metadata IPs (169.254.169.254), extracting temporary IAM role credentials unless IMDSv2 and egress allowlists block metadata access.',
        hinglish: 'Attacker server se internal 169.254.169.254 metadata endpoint call karwa kar cloud IAM credentials chura sakta hai.'
      }
    ],
    youtube: [
      {
        channel: 'The Cyber Mentor (TCM Security)',
        url: 'https://www.youtube.com/@TCMSecurityAcademy',
        playlist: 'Practical Ethical Hacking Full Course',
        query: 'tcm security practical ethical hacking full course',
        lang: 'English',
        phase: 2,
        why: 'Industry-standard hands-on methodology from recon to Active Directory exploitation.'
      },
      {
        channel: 'IppSec',
        url: 'https://www.youtube.com/@ippsec',
        playlist: 'HackTheBox Pentesting & Privilege Escalation Walkthroughs',
        query: 'ippsec hackthebox walkthrough playlist',
        lang: 'English',
        phase: 3,
        why: 'Elite methodical enumeration, exploitation, and privilege escalation mastery.'
      },
      {
        channel: 'Bitten Tech',
        url: 'https://www.youtube.com/@BittenTech',
        playlist: 'Ethical Hacking, Burp Suite & Bug Bounty in Hindi',
        query: 'bitten tech burp suite bug bounty hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Clear Hinglish demonstrations of web vulnerabilities and bug bounty recon.'
      }
    ],
    phases: [
      {
        title: 'Reconnaissance, Enumeration & Scripting',
        hinglishTitle: 'Nmap, Subdomain Recon & Python Scripting',
        weeks: 4,
        overview: 'Master systematic service enumeration and attack-surface mapping.',
        topics: [
          {
            title: 'Passive & Active Network Recon (Nmap/Masscan)',
            hinglish: 'Port scanning, service banners aur OS fingerprinting.',
            desc: 'Map exposed services cleanly without crashing fragile legacy ports.',
            handsOn: 'Interpret SYN vs Connect scans and write Nmap NSE service discovery checklists.',
            q: 'Why does a TCP SYN (-sS) scan avoid completing the full 3-way handshake?',
            a: 'It sends RST immediately after receiving SYN-ACK, reducing connection state overhead and logging noise.'
          },
          {
            title: 'Web Recon, Content Discovery & JS Analysis',
            hinglish: 'Subdomains, hidden API endpoints aur leaked JS routes dhundhna.',
            desc: 'Audit client JS bundles for undocumented internal routes and misconfigured buckets.',
            handsOn: 'Inspect sample bundled JS sources for hardcoded dev endpoints safely.',
            q: 'Why check source maps (.js.map) during authorized web pentests?',
            a: 'Exposed source maps reconstruct full original pre-minified frontend code and API contracts.'
          },
          {
            title: 'Python Request Automation & Fuzzing',
            hinglish: 'Custom auth brute/enumeration aur parameter fuzzing scripts.',
            desc: 'Build threaded Python tools testing rate limits and auth edge cases.',
            handsOn: 'Write a Python script validating CORS misconfigurations against Origin headers.',
            q: 'Why is Access-Control-Allow-Origin: * combined with Allow-Credentials: true invalid or dangerous?',
            a: 'Browsers block literal * with credentials, but reflecting arbitrary Origin headers dynamically allows cross-site session theft.'
          }
        ]
      },
      {
        title: 'Web & API Vulnerability Exploitation',
        hinglishTitle: 'Burp Suite, OWASP Top-10 & Auth Bypass',
        weeks: 6,
        overview: 'Test web apps and REST/GraphQL APIs inside Burp Suite systematically.',
        topics: [
          {
            title: 'Burp Suite Proxy, Repeater & Intruder Workflows',
            hinglish: 'HTTP requests intercept, replay aur tamper karna seekhein.',
            desc: 'Compare responses across unauthenticated, low-priv, and admin sessions.',
            handsOn: 'Build an Autorize-style horizontal & vertical access control test matrix.',
            q: 'Difference between Horizontal and Vertical Privilege Escalation?',
            a: 'Horizontal accesses another peer user’s resources; Vertical gains higher admin/privileged capabilities.'
          },
          {
            title: 'Injection Flaws: SQLi, SSTI & Command Injection',
            hinglish: 'Parameterized queries vs unsafe string concatenation.',
            desc: 'Detect blind time-based SQL injection and template injection safely.',
            handsOn: 'Identify vulnerable string-concat SQL vs safe prepared statement Python code.',
            q: 'Why do prepared statements neutralize SQL injection completely?',
            a: 'Database engines compile SQL structure separately from bound user values, treating inputs purely as data literals.'
          },
          {
            title: 'XSS, CSRF, JWT Flaws & SSRF Chains',
            hinglish: 'JWT alg:none, stored XSS aur SSRF metadata chains.',
            desc: 'Audit JWT signature verification, SameSite cookies, and URL fetchers.',
            handsOn: 'Audit a JWT decoder snippet checking algorithm pinning and exp validation.',
            q: 'How does HttpOnly protect cookies against XSS session hijacking?',
            a: 'JavaScript document.cookie cannot read HttpOnly cookies, blocking exfiltration even if XSS executes.'
          }
        ]
      },
      {
        title: 'Linux, Windows & Active Directory',
        hinglishTitle: 'Privilege Escalation & AD Lateral Movement',
        weeks: 5,
        overview: 'Master post-exploitation enumeration and Active Directory security audits.',
        topics: [
          {
            title: 'Linux Privilege Escalation Vectors',
            hinglish: 'SUID binaries, sudo -l misconfigs aur cron permissions.',
            desc: 'Audit weak file permissions, writable PATH scripts, and kernel exposures.',
            handsOn: 'Create a 10-point Linux host hardening & privesc checklist.',
            q: 'Why is an unrestricted sudo rule on vim or less equivalent to root shell?',
            a: 'Interactive pagers/editors support spawning subshells (!/bin/sh) that inherit root privileges.'
          },
          {
            title: 'Windows & Active Directory Enumeration',
            hinglish: 'BloodHound attack paths, Kerberoasting & SPNs.',
            desc: 'Map shortest attack paths from compromised user to Domain Admin.',
            handsOn: 'Trace how BloodHound graphs expose nested group admin delegations.',
            q: 'What is Kerberoasting and how do defenders prevent it?',
            a: 'Attackers request TGS service tickets for SPN accounts to crack offline; defended via long random gMSA passwords and AES encryption.'
          },
          {
            title: 'Pivoting, Tunneling & Clean Cleanup',
            hinglish: 'Chisel/SSH SOCKS proxies aur zero-artifact testing.',
            desc: 'Traverse segmented internal labs responsibly while logging every change.',
            handsOn: 'Diagram an SSH dynamic SOCKS proxy (-D) pivot across a bastion.',
            q: 'Why track every uploaded test artifact during an engagement?',
            a: 'Unremoved web shells or test accounts left after testing create real backdoors for attackers.'
          }
        ]
      },
      {
        title: 'Reporting, Bug Bounty & Remediation',
        hinglishTitle: 'CVSS Scoring, PoCs & Executive Pentest Reports',
        weeks: 3,
        overview: 'Communicate risk crisply so engineering teams actually fix findings.',
        topics: [
          {
            title: 'Reproducible PoCs & Risk Severity Calibration',
            hinglish: 'Actionable steps, curl commands aur business impact.',
            desc: 'Avoid raw scanner dumps by writing clean reproduction steps and patch diffs.',
            handsOn: 'Write a 1-page critical vulnerability report with exact fix snippet.',
            q: 'What separates an elite pentest report from a noisy automated scan?',
            a: 'Chained business-impact PoCs, zero false positives, and framework-specific remediation patches.'
          },
          {
            title: 'Mobile & Cloud Pentest Basics',
            hinglish: 'APK decompilation, hardcoded secrets aur S3 misconfigs.',
            desc: 'Check certificate pinning, exported Android intents, and cloud storage ACLs.',
            handsOn: 'Audit a sample AndroidManifest.xml for exported=true component risks.',
            q: 'Why should mobile apps never embed backend master secrets inside client code?',
            a: 'Anyone can decompile APK/IPA binaries and inspect strings/network traffic directly.'
          },
          {
            title: 'Rules of Engagement & Legal Ethics',
            hinglish: 'Scope boundaries, safe harbor aur responsible disclosure.',
            desc: 'Operate strictly within signed Rules of Engagement and bug bounty scope.',
            handsOn: 'Draft a safe pre-engagement scope & emergency stop-contact sheet.',
            q: 'What should you do immediately if you accidentally pivot onto an out-of-scope IP?',
            a: 'Stop testing immediately, preserve timestamps/logs, and notify the engagement point of contact.'
          }
        ]
      }
    ]
  })
];
