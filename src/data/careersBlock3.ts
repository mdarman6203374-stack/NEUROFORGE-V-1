import { buildCareerTrack } from './careerCurriculumBuilder';
import { TechCareerTrack } from '../types';

export const CAREERS_BLOCK_3: TechCareerTrack[] = [
  buildCareerTrack({
    rank: 21,
    id: 'fpga-vlsi-engineer',
    category: 'Hardware, Quant & Deep Tech',
    title: 'FPGA / VLSI Engineer',
    hinglishTitle: 'RTL Design, SystemVerilog, UVM Verification & Silicon Engineer',
    salaryUSD: '$130,000 - $210,000 / year',
    salaryINR: '₹14,00,000 - ₹45,00,000+ / year',
    demandLevel: 'High',
    responsibilities: [
      'Architect synthesizable RTL pipelines in SystemVerilog/Verilog and High-Level Synthesis (HLS)',
      'Verify complex SoC/ASIC subsystems using UVM testbenches, constrained-random tests, and assertions',
      'Close timing (STA setup/hold checks), resolve clock-domain crossings (CDC), and optimize LUT/DSP area',
      'Design hardware accelerators for AI inference, DSP pipelines, and ultra-low-latency networking'
    ],
    skills: ['Verilog & SystemVerilog', 'UVM Verification & SVA', 'Static Timing Analysis (STA)', 'Clock Domain Crossing (CDC)', 'AXI4 / AXI-Stream Protocols', 'Vivado / Quartus FPGA', 'CMOS & ASIC Physical Design'],
    projects: ['Systolic Array INT8 Matrix Multiplier on FPGA', 'AXI-Stream High-Speed Packet Parser with UVM Testbench'],
    sectors: ['Semiconductors (NVIDIA/AMD/Intel/Qualcomm)', 'HFT Low-Latency Trading', 'Aerospace & Telecom 5G', 'AI ASIC Startups', 'Automotive SoCs'],
    interviews: [
      {
        q: 'Explain Setup Time and Hold Time violations in Static Timing Analysis and how you fix each.',
        a: 'Setup violation happens when data arrives too late before the next active clock edge; fix by lowering clock frequency, pipelining/retiming combinational logic, or upsizing cells. Hold violation happens when data arrives too fast corrupting the previous cycle; fix by inserting delay buffers on the data path (lowering frequency does NOT fix hold violations).',
        hinglish: 'Setup fail matlab data clock edge ke pehle late pahuncha (pipeline ya clock kam karke fix hota hai); Hold fail matlab data bohot jaldi aa gaya (buffer delay daalkar fix hota hai, clock slow karne se nahi).'
      },
      {
        q: 'Why can’t a single 2-FF synchronizer safely pass a multi-bit binary counter across asynchronous clock domains?',
        a: 'Multi-bit signals switching simultaneously suffer unequal routing skew, so destination FFs can sample half-old/half-new bits (garbage values). Convert counters to Gray code (only 1 bit flips per step) or use an async FIFO with Gray-coded pointers.',
        hinglish: 'Multi-bit binary count ek saath kayi bits badalta hai aur clock skew se corrupt value sample ho sakti hai; isliye Gray code ya Async FIFO use karte hain.'
      }
    ],
    youtube: [
      {
        channel: 'Neso Academy',
        url: 'https://www.youtube.com/@nesoacademy',
        playlist: 'Digital Electronics, FSMs & Verilog Fundamentals',
        query: 'neso academy digital electronics verilog playlist',
        lang: 'English',
        phase: 1,
        why: 'Crystal-clear Indian engineering foundation on Boolean logic, flip-flops, and finite state machines.'
      },
      {
        channel: 'NANDLand',
        url: 'https://www.youtube.com/@nandland',
        playlist: 'FPGA Architecture, Verilog & Timing Closure Made Simple',
        query: 'nandland fpga verilog tutorial playlist',
        lang: 'English',
        phase: 2,
        why: 'Practical hands-on FPGA LUT, BRAM, FIFO, and synthesis pitfall explanations.'
      },
      {
        channel: 'VLSI Academy',
        url: 'https://www.youtube.com/@VLSIAcademy',
        playlist: 'Static Timing Analysis (STA), Physical Design & Interview Prep',
        query: 'vlsi academy static timing analysis interview',
        lang: 'English',
        phase: 3,
        why: 'Focused interview-ready derivations of setup/hold slack, OCV, and clock tree synthesis.'
      }
    ],
    phases: [
      {
        title: 'Digital Logic, CMOS & Synthesizable Verilog',
        hinglishTitle: 'Combinational vs Sequential Logic, Blocking vs Non-Blocking',
        weeks: 5,
        overview: 'Write glitch-free, latch-free synthesizable RTL matching real silicon hardware.',
        topics: [
          {
            title: 'Blocking (=) vs Non-Blocking (<=) & Unintended Latches',
            hinglish: 'Combinational blocks mein `=` aur sequential FF mein `<=` rules.',
            desc: 'Prevent simulation-synthesis mismatches and incomplete `if/case` inferred latches.',
            handsOn: 'Write a parameterized synchronous counter and Moore/Mealy FSM with zero latches.',
            q: 'What causes an unintended transparent latch during Verilog synthesis?',
            a: 'Assigning a signal conditionally inside a combinational `always @(*)` block without specifying a default value for all branches.'
          },
          {
            title: 'Finite State Machines (Mealy vs Moore) & Pipelining',
            hinglish: 'Critical path break karne ke liye pipeline registers add karna.',
            desc: 'Boost Fmax throughput cleanly with valid/ready AXI-style pipeline stages.',
            handsOn: 'Pipeline a 3-stage MAC (Multiply-Accumulate) datapath increasing clock Fmax.',
            q: 'Difference between Throughput and Latency in a pipelined hardware datapath?',
            a: 'Latency is cycles from input to first output; Throughput is outputs produced per clock cycle once the pipeline is full.'
          },
          {
            title: 'FPGA Primitives: LUTs, Flip-Flops, BRAM & DSP48',
            hinglish: 'Distributed RAM vs Block RAM aur DSP slice inference.',
            desc: 'Structure RTL arrays so Vivado/Quartus infers true dual-port BRAM instead of wasting LUTs.',
            handsOn: 'Write synchronous-read memory RTL verifying clean BRAM inference rules.',
            q: 'Why can adding an async reset to a large memory array force LUTs instead of Block RAM?',
            a: 'Dedicated FPGA BRAM primitives lack asynchronous whole-array reset pins.'
          }
        ]
      },
      {
        title: 'Clock Domain Crossing (CDC), Reset & AXI Buses',
        hinglishTitle: 'Metastability, MTBF, Async FIFOs & AXI4-Stream',
        weeks: 6,
        overview: 'Eliminate metastability and integrate clean AXI DMA interfaces across IP blocks.',
        topics: [
          {
            title: 'Metastability, 2-FF Synchronizers & Async FIFOs',
            hinglish: 'Gray-coded read/write pointers aur full/empty flag generation.',
            desc: 'Transfer multi-bit streams safely across unrelated clock domains.',
            handsOn: 'Trace binary-to-Gray pointer conversion and synchronization across an async FIFO.',
            q: 'What happens physically inside a flip-flop when a setup/hold window is violated?',
            a: 'The internal latch enters a metastable intermediate voltage state resolving unpredictably after extra delay.'
          },
          {
            title: 'Reset Architecture: Synchronous vs Asynchronous Recovery',
            hinglish: 'Async assert, sync deassert reset bridge design.',
            desc: 'Guarantee clean deterministic release from reset across all registers on the same edge.',
            handsOn: 'Code a 2-stage reset synchronizer eliminating reset release metastability.',
            q: 'Why synchronize reset de-assertion even if reset assertion is asynchronous?',
            a: 'Async de-assertion near a clock edge violates reset recovery timing, leaving half the FSM initialized and half stale.'
          },
          {
            title: 'AXI4-Lite & AXI4-Stream Handshakes (`tvalid` / `tready`)',
            hinglish: 'Backpressure rules aur deadlock-free valid/ready protocols.',
            desc: 'Never wait on `tready` before asserting `tvalid`—prevent AXI protocol deadlocks cleanly.',
            handsOn: 'Implement a skid buffer breaking combinational `tready` backpressure paths.',
            q: 'Why does the AXI spec forbid a master from waiting for `tready` before asserting `tvalid`?',
            a: 'If the slave also waits for `tvalid` before asserting `tready`, both sides deadlock forever.'
          }
        ]
      },
      {
        title: 'Static Timing Analysis (STA) & SystemVerilog Verification',
        hinglishTitle: 'Slack Math, SVA Assertions & UVM Constrained Random',
        weeks: 5,
        overview: 'Close timing cleanly and catch corner-case protocol bugs with formal/UVM.',
        topics: [
          {
            title: 'Setup/Hold Timing Slack & Timing Constraints (SDC/XDC)',
            hinglish: 'Clock skew, uncertainty, false paths aur multicycle constraints.',
            desc: 'Write clean `create_clock`, input/output delay, and CDC false-path constraints.',
            handsOn: 'Calculate exact setup and hold slack given Tclk, Tc2q, Tcomb, Tsetup, Thold, and skew.',
            q: 'Why is `set_false_path` dangerous if applied blindly to real single-clock data paths?',
            a: 'It tells the router to ignore timing checks on that path, masking true setup/hold silicon failures.'
          },
          {
            title: 'SystemVerilog Assertions (SVA) & Functional Coverage',
            hinglish: 'Concurrent property assertions (`|->`, `|=>`) aur covergroups.',
            desc: 'Encode protocol invariants directly inside interfaces so bugs fail immediately at source.',
            handsOn: 'Write SVA assertions verifying `tvalid` stays stable until `tready` handshake completes.',
            q: 'Why combine Directed Tests with Constrained-Random Verification + Functional Coverage?',
            a: 'Directed tests miss unexpected simultaneous corner cases; constrained-random explores edge combinations until coverage hits 100%.'
          },
          {
            title: 'UVM Architecture: Drivers, Monitors & Scoreboards',
            hinglish: 'Reusable verification components aur TLM FIFO reference checks.',
            desc: 'Compare DUT outputs cycle-by-cycle against a golden SystemVerilog/Python model.',
            handsOn: 'Diagram a UVM testbench topology connecting Sequencer -> Driver -> DUT -> Monitor -> Scoreboard.',
            q: 'Why should a UVM Monitor never drive DUT signals?',
            a: 'Passive monitors ensure the same agent works identically in active driving or passive protocol checking configurations.'
          }
        ]
      },
      {
        title: 'AI Hardware Accelerators & Physical Design Basics',
        hinglishTitle: 'Systolic Arrays, Quantized MACs & ASIC Tapeout Flow',
        weeks: 4,
        overview: 'Bridge RTL architecture with AI matrix acceleration and ASIC physical constraints.',
        topics: [
          {
            title: 'Systolic Array Architecture for Matrix Multiply',
            hinglish: 'Weight-stationary dataflows aur MAC reuse inside AI NPUs/TPUs.',
            desc: 'Minimize expensive external DRAM bandwidth by passing partial sums locally between PEs.',
            handsOn: 'Trace a 2x2 systolic array wave computing matrix multiply C = A * B step by step.',
            q: 'Why do AI accelerators (TPUs) use 2D systolic arrays instead of scalar CPU cores?',
            a: 'Each fetched weight/activation is reused across dozens of neighbor MAC units without hitting SRAM/DRAM every cycle.'
          },
          {
            title: 'Low-Power VLSI Techniques: Clock Gating & DVFS',
            hinglish: 'Dynamic switching power `P = alpha * C * V^2 * f` optimization.',
            desc: 'Cut dynamic power sharply via glitch-free ICG clock gating and voltage scaling.',
            handsOn: 'Analyze power reduction from lowering Vdd 20% + gating idle vector lanes.',
            q: 'Why is reducing supply voltage Vdd far more effective for power than just lowering frequency?',
            a: 'Dynamic power scales quadratically with voltage (`V^2`), whereas frequency scales only linearly.'
          },
          {
            title: 'RTL-to-GDSII Overview (Synthesis, PnR, DRC/LVS)',
            hinglish: 'Floorplanning, Clock Tree Synthesis (CTS) aur tapeout signoff.',
            desc: 'Understand how RTL area, congestion, and IR drop shape physical chip viability.',
            handsOn: 'Review a clean RTL-to-GDSII signoff checklist covering DRC, LVS, STA, and IR drop.',
            q: 'Difference between DRC (Design Rule Check) and LVS (Layout vs Schematic)?',
            a: 'DRC checks manufacturing geometry spacings/widths; LVS verifies physical polygons match the electrical netlist.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 22,
    id: 'database-engineer',
    category: 'Cloud, DevOps & Security',
    title: 'Database Engineer',
    hinglishTitle: 'PostgreSQL / Distributed DB Internals, Tuning & Reliability Engineer',
    salaryUSD: '$125,000 - $195,000 / year',
    salaryINR: '₹15,00,000 - ₹42,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect high-availability database topologies (PostgreSQL, MySQL, CockroachDB, Vector DBs)',
      'Diagnose MVCC bloat, vacuum stalls, lock contention, and slow B-Tree/GIN/HNSW query plans',
      'Lead zero-downtime schema migrations, sharding/partitioning strategies, and PITR DR drills',
      'Automate database-as-code Terraform provisioning, connection pooling, and query observability'
    ],
    skills: ['PostgreSQL Internals (MVCC/WAL)', 'Query Tuning (EXPLAIN BUFFERS)', 'Replication & High Availability', 'Partitioning & Sharding', 'PgBouncer & Connection Tuning', 'Zero-Downtime Migrations', 'Backup / PITR Automation'],
    projects: ['Zero-Downtime Partitioned PostgreSQL Telemetry Engine', 'Automated HA Cluster Failover & Chaos Verification Lab'],
    sectors: ['FinTech Core Ledgers', 'Cloud SaaS Platforms', 'E-Commerce', 'DBaaS Providers', 'AI Vector Storage Platforms'],
    interviews: [
      {
        q: 'How does PostgreSQL MVCC work, and why can long-running idle transactions trigger severe table bloat?',
        a: 'MVCC keeps old tuple versions on heap pages so concurrent readers see consistent snapshots without write locks. Autovacuum cannot reclaim dead tuples newer than the oldest open transaction `xmin`, causing unbounded table/index bloat and eventual XID wraparound risk.',
        hinglish: 'MVCC purane row versions rakhta hai taaki readers block na hon; agar koi transaction ghanton khuli rahe toh autovacuum dead rows clean nahi kar paata aur table bloat ho jati hai.'
      },
      {
        q: 'How do you add a NOT NULL column or create an index on a 500M-row production table without locking traffic?',
        a: 'Create indexes with `CREATE INDEX CONCURRENTLY` (avoids write locks). Add NOT NULL constraints by first adding `CHECK (col IS NOT NULL) NOT VALID` (brief metadata lock), validating via `VALIDATE CONSTRAINT` (allows reads/writes), then promoting safely.',
        hinglish: '`CREATE INDEX CONCURRENTLY` bina table lock ke index banata hai, aur `NOT VALID` + `VALIDATE CONSTRAINT` se 500M rows par outage nahi aata.'
      }
    ],
    youtube: [
      {
        channel: 'Hussein Nasser',
        url: 'https://www.youtube.com/@hnasr',
        playlist: 'Database Engineering Deep Dives (MVCC, WAL, B-Trees)',
        query: 'hussein nasser database engineering mvcc wal playlist',
        lang: 'English',
        phase: 1,
        why: 'Best intuitive breakdown of B-Tree page splits, WAL durability, MVCC, and isolation anomalies.'
      },
      {
        channel: 'CMU Database Group (Andy Pavlo)',
        url: 'https://www.youtube.com/@CMUDatabaseGroup',
        playlist: 'Intro & Advanced Database Systems Internals',
        query: 'cmu database systems andy pavlo playlist',
        lang: 'English',
        phase: 2,
        why: 'World-renowned deep architectural lectures on buffer pools, lock managers, and query optimizers.'
      },
      {
        channel: 'pganalyze',
        url: 'https://www.youtube.com/@pganalyze',
        playlist: '5mins of Postgres: Query Plans, Indexing & Vacuuming',
        query: 'pganalyze 5mins of postgres index vacuum',
        lang: 'English',
        phase: 3,
        why: 'Crisp real-world PostgreSQL production troubleshooting of GIN, HNSW, bloat, and planner quirks.'
      }
    ],
    phases: [
      {
        title: 'Storage Engines, B-Trees & Query Optimization',
        hinglishTitle: 'Heap Pages, Indexes (B-Tree/GIN/BRIN/HNSW) & EXPLAIN',
        weeks: 5,
        overview: 'Read query plans fluently and design compact, index-friendly schemas.',
        topics: [
          {
            title: 'B-Tree vs LSM-Tree & Postgres Index Types',
            hinglish: 'B-Tree, Partial, Covering (INCLUDE), GIN aur BRIN indexes.',
            desc: 'Choose Covering indexes for Index-Only Scans and BRIN for huge append-only logs.',
            handsOn: 'Replace an expensive table heap lookup with a covering `(status) INCLUDE (amount)` index.',
            q: 'When can a BRIN index replace a 20GB B-Tree index with just a few megabytes?',
            a: 'On naturally ordered append-only timestamp/serial columns where physical heap page order correlates with value ranges.'
          },
          {
            title: 'Reading EXPLAIN (ANALYZE, BUFFERS) Execution Plans',
            hinglish: 'Shared hit vs read, Nested Loop vs Hash Join aur row estimate skew.',
            desc: 'Fix bad planner estimates caused by correlated columns (`CREATE STATISTICS`) or stale `ANALYZE`.',
            handsOn: 'Diagnose a slow multi-join plan fixing row-count misestimation via extended statistics.',
            q: 'Why can a query look fast on warm cache yet stall horribly in production?',
            a: '`shared read` disk page fetches vs `shared hit` RAM buffer hits expose cold-cache physical I/O bottlenecks.'
          },
          {
            title: 'Pgvector HNSW / IVFFlat Hybrid Vector Indexing',
            hinglish: 'AI apps ke liye filtered vector + relational SQL queries.',
            desc: 'Tune `ef_search` and pre-filter strategies cleanly inside PostgreSQL.',
            handsOn: 'Benchmark filtered pgvector similarity queries with and without partial HNSW indexes.',
            q: 'Why can `WHERE tenant_id = X ORDER BY embedding <-> q LIMIT 5` return fewer than 5 results with ANN indexes?',
            a: 'Post-filtering checks `tenant_id` after scanning top `ef_search` global neighbors, discarding non-tenant candidates.'
          }
        ]
      },
      {
        title: 'MVCC, Vacuuming & Concurrency Control',
        hinglishTitle: 'Transactions, Locks, Bloat Control & Wraparound Safety',
        weeks: 5,
        overview: 'Keep multi-terabyte transactional databases healthy under heavy churn.',
        topics: [
          {
            title: 'MVCC Tuple Visibility, HOT Updates & Autovacuum',
            hinglish: 'fillfactor tuning aur dead tuple bloat prevention.',
            desc: 'Configure per-table aggressive autovacuum thresholds for high-churn queue tables.',
            handsOn: 'Compute autovacuum trigger thresholds for a 10M-row table updating 500k rows/hour.',
            q: 'How do PostgreSQL HOT (Heap-Only Tuple) updates eliminate index write amplification?',
            a: 'If updated columns aren’t indexed and free space exists on the same 8KB page, indexes stay untouched.'
          },
          {
            title: 'Lock Queues, Lock Timeouts & Deadlock Avoidance',
            hinglish: 'ALTER TABLE queue blocking reads/writes se kaise bachein.',
            desc: 'Always set `lock_timeout` on DDL migrations so waiting `ACCESS EXCLUSIVE` locks never stall traffic.',
            handsOn: 'Write a safe migration wrapper enforcing `SET lock_timeout = "2s"` with retry backoff.',
            q: 'Why can a single `ALTER TABLE` waiting for an open SELECT freeze ALL subsequent queries on that table?',
            a: 'Postgres grants locks FIFO; queries arriving behind the queued `ACCESS EXCLUSIVE` lock wait behind it.'
          },
          {
            title: 'Write-Ahead Log (WAL), Checkpoints & Replication',
            hinglish: 'Sync vs Async replication, RPO=0 aur checkpoint I/O spikes.',
            desc: 'Smooth disk write bursts by tuning `checkpoint_completion_target` and `max_wal_size`.',
            handsOn: 'Compare async replica lag vs synchronous standby commit latency impact.',
            q: 'Why does the WAL ensure ACID Durability even if RAM dirty buffers aren’t flushed on commit?',
            a: 'Sequential WAL bytes flush to disk synchronously on COMMIT, enabling crash replay reconstruction.'
          }
        ]
      },
      {
        title: 'High Availability, Partitioning & Sharding',
        hinglishTitle: 'Patroni Failover, PgBouncer, Declarative Partitioning & Citus',
        weeks: 5,
        overview: 'Scale beyond single-node limits cleanly with partitioning and automated HA.',
        topics: [
          {
            title: 'HA Failover Architecture (Patroni, etcd, Split-Brain Guard)',
            hinglish: 'Quorum consensus se dual-primary split-brain rokein.',
            desc: 'Automate primary promotion cleanly with zero split-brain data divergence.',
            handsOn: 'Trace a Patroni + etcd leader lease loss and standby promotion timeline.',
            q: 'What is Split-Brain in database HA and how does etcd quorum prevent it?',
            a: 'Two nodes believing they are writable primary simultaneously; DCS leader lease fencing demotes isolated primaries.'
          },
          {
            title: 'Declarative Range/Hash Partitioning & Retention Drops',
            hinglish: 'DELETE ki jagah instant `DROP TABLE partition` lifecycle.',
            desc: 'Keep working indexes tiny in RAM by slicing multi-year logs into monthly partitions.',
            handsOn: 'Design monthly range partitioning allowing instant zero-bloat 90-day pruning.',
            q: 'Why is dropping an old monthly partition orders of magnitude cheaper than `DELETE FROM logs WHERE created < ...`?',
            a: 'DROP unlinks partition files immediately with zero WAL tuple tombstones or vacuum bloat.'
          },
          {
            title: 'Horizontal Sharding vs Read Replicas vs NewSQL',
            hinglish: 'Tenant shard keys, cross-shard joins aur CockroachDB/Vitess.',
            desc: 'Pick distribution keys matching 95%+ single-shard tenant queries cleanly.',
            handsOn: 'Evaluate colocation keys (`org_id`) for multi-tenant SaaS sharding.',
            q: 'When should you shard vs upgrade vertical hardware + read replicas?',
            a: 'Stay single-primary until write IOPS/CPU/backup limits saturate, because cross-shard transactions add major operational complexity.'
          }
        ]
      },
      {
        title: 'Backups, Zero-Downtime Migrations & DB Security',
        hinglishTitle: 'pgBackRest PITR, Expand-Contract Migrations & Row-Level Security',
        weeks: 4,
        overview: 'Guarantee audit compliance, encryption, and effortless rollback during schema changes.',
        topics: [
          {
            title: 'Expand-and-Contract Zero-Downtime Schema Migrations',
            hinglish: 'Rolling app deploys mein breaking column rename se bachein.',
            desc: 'Support both old and new app code simultaneously across multi-step migrations.',
            handsOn: 'Write a 4-phase Expand -> Dual-Write -> Backfill -> Contract rename plan.',
            q: 'Why does renaming a column directly in a rolling deploy cause 500 errors?',
            a: 'Old application pods running during rollout immediately fail querying the vanished old column name.'
          },
          {
            title: 'Point-in-Time Recovery (PITR) & Backup Verification',
            hinglish: 'Accidental `DROP/DELETE` se exact timestamp second tak recovery.',
            desc: 'Stream continuous WAL archives to immutable object storage and test automated restores.',
            handsOn: 'Document an RPO < 60s / RTO < 15m pgBackRest restore runbook.',
            q: 'Why can’t daily `pg_dump` alone guarantee low RPO for transactional databases?',
            a: 'A `pg_dump` loses up to 24 hours of committed data since the previous night and slows large DBs heavily.'
          },
          {
            title: 'PostgreSQL Row-Level Security (RLS) & Audit Logging',
            hinglish: 'Database engine level par multi-tenant data isolation.',
            desc: 'Enforce tenant isolation inside Postgres policies as defense-in-depth behind API checks.',
            handsOn: 'Write a `CREATE POLICY` enforcing `tenant_id = current_setting("app.tenant_id")` isolation.',
            q: 'Why enforce tenant isolation via Postgres RLS alongside application WHERE clauses?',
            a: 'A missed SQL `WHERE` clause in new app code can never leak cross-tenant rows when RLS guards every query.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 23,
    id: 'mlops-engineer',
    category: 'AI & Data',
    title: 'MLOps Engineer',
    hinglishTitle: 'LLMOps, GPU Serving, Feature Stores & ML Platform Engineer',
    salaryUSD: '$135,000 - $215,000 / year',
    salaryINR: '₹20,00,000 - ₹50,00,000+ / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Run high-throughput GPU inference engines (vLLM, TensorRT-LLM, Triton) on Kubernetes',
      'Automate reproducible training/fine-tuning DAGs, model registries, and canary eval gates',
      'Build real-time online/offline Feature Stores (Feast/Redis/Parquet) preventing training-serving skew',
      'Monitor LLM token latency (TTFT/ITL), GPU utilization, cost attribution, and drift'
    ],
    skills: ['Python & FastAPI', 'vLLM / Triton Inference', 'Kubernetes & NVIDIA GPU Operator', 'MLflow / W&B Registries', 'Feature Stores & Airflow/Dagster', 'Prometheus, Grafana & Langfuse', 'Quantization (FP8/AWQ/GGUF)'],
    projects: ['vLLM Multi-LoRA Serving Gateway with Langfuse Telemetry', 'Automated Drift-Triggered Retraining & Canary Rollout Pipeline'],
    sectors: ['AI Cloud Platforms', 'Enterprise AI Infrastructure', 'E-Commerce Personalization', 'Autonomous Driving', 'FinTech Fraud ML'],
    interviews: [
      {
        q: 'What is Training-Serving Skew and how does a Feature Store prevent it?',
        a: 'Training-serving skew occurs when offline training Python transforms differ slightly from online serving logic (e.g., different null imputation or rolling window bounds), silently ruining live accuracy. A Feature Store enforces one shared feature definition writing both historical offline snapshots and low-latency Redis online lookups.',
        hinglish: 'Training notebook aur live API mein feature calculation alag hone se skew aata hai; Feature Store offline aur online dono ke liye ek hi feature logic maintain karta hai.'
      },
      {
        q: 'How does Continuous Batching in vLLM dramatically improve GPU throughput over static batching?',
        a: 'Static batching forces all requests in a batch to wait until the longest generation finishes, leaving GPUs idle. Continuous (iteration-level) batching swaps finished requests out immediately at each token step and injects waiting requests in seamlessly.',
        hinglish: 'Static batching mein chote answers ko lamba answer khatam hone ka wait karna padta hai; Continuous batching har token step par finished slots turant naye requests ko de deta hai.'
      }
    ],
    youtube: [
      {
        channel: 'Krish Naik',
        url: 'https://www.youtube.com/@krishnaik06',
        playlist: 'Complete MLOps & LLMOps End-to-End Bootcamp',
        query: 'krish naik mlops complete playlist mlflow docker',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Practical end-to-end MLflow, DVC, Dagshub, Docker, and cloud ML CI/CD tutorials.'
      },
      {
        channel: 'Mark Hennessey / Full Stack Deep Learning',
        url: 'https://www.youtube.com/@FullStackDeepLearning',
        playlist: 'LLM Serving, GPU Optimization & Production MLOps',
        query: 'full stack deep learning llmops gpu serving',
        lang: 'English',
        phase: 3,
        why: 'Production systems insights covering vLLM, quantization, eval harnesses, and GPU clusters.'
      },
      {
        channel: 'Abhishek Veeramalla',
        url: 'https://www.youtube.com/@AbhishekVeeramalla',
        playlist: 'Kubernetes, ArgoCD & CI/CD Infrastructure for MLOps',
        query: 'abhishek veeramalla kubernetes argocd cicd playlist',
        lang: 'English',
        phase: 1,
        why: 'Rock-solid Kubernetes + GitOps deployment foundations essential for GPU platforms.'
      }
    ],
    phases: [
      {
        title: 'Reproducible Pipelines, Registries & Feature Stores',
        hinglishTitle: 'MLflow, Data Versioning & Skew-Free Feature Pipelines',
        weeks: 5,
        overview: 'Eliminate "works on my notebook" issues with deterministic data/code lineage.',
        topics: [
          {
            title: 'Experiment Tracking, Model Registry & Promotion Gates',
            hinglish: 'Dev -> Staging -> Production model lifecycle automation.',
            desc: 'Tag model artifacts with Git SHA, dataset hash, and golden eval metrics before promotion.',
            handsOn: 'Build an automated model promotion gate checking F1 >= 0.90 and p95 < 40ms.',
            q: 'Why store preprocessing scalers/tokenizers bundled inside the same model artifact?',
            a: 'Deploying updated weights against an old vocabulary/scaler version causes silent garbage outputs.'
          },
          {
            title: 'Online vs Offline Feature Stores & Point-in-Time Joins',
            hinglish: 'Training-serving skew aur future label leakage elimination.',
            desc: 'Compute historical rolling features strictly as-of event timestamp without leaking future rows.',
            handsOn: 'Write a point-in-time ASOF join pairing fraud transactions with prior 24h user velocity.',
            q: 'Why does naive `LEFT JOIN` between orders and user_profile snapshots leak future data?',
            a: 'Joining current profile state onto historical orders exposes future user tier/chargeback changes.'
          },
          {
            title: 'Orchestrated Training DAGs & Spot GPU Checkpointing',
            hinglish: 'Kubeflow / Airflow / Dagster pipelines aur preemption recovery.',
            desc: 'Save resumable optimizer+model checkpoints to S3 so cheap Spot GPUs never lose hours.',
            handsOn: 'Write a resilient training checkpoint manager keeping top-2 best validation checkpoints.',
            q: 'How do Spot/Preemptible GPU instances save 60–75% training spend safely?',
            a: 'Frequent async checkpointing to object storage lets training resume seamlessly within 2 minutes of node preemption.'
          }
        ]
      },
      {
        title: 'High-Throughput GPU Serving & Quantization',
        hinglishTitle: 'vLLM, PagedAttention, FP8/AWQ & Multi-LoRA Serving',
        weeks: 6,
        overview: 'Serve LLMs and multimodal models at maximum tokens/sec per GPU dollar.',
        topics: [
          {
            title: 'KV Cache Math, PagedAttention & Continuous Batching',
            hinglish: 'Prefill compute-bound vs Decode memory-bandwidth bound physics.',
            desc: 'Size GPU VRAM accurately for weights + KV cache across concurrent context lengths.',
            handsOn: 'Compute KV-cache GB required for Llama-3-8B (GQA) serving 64 concurrent 8k requests.',
            q: 'How does Grouped-Query Attention (GQA) slash KV-cache VRAM overhead?',
            a: 'Multiple query heads share fewer Key/Value heads, shrinking cached KV tensor size 4x–8x.'
          },
          {
            title: 'Quantization: FP8, AWQ, GPTQ & GGUF Trade-Offs',
            hinglish: 'Perplexity vs throughput benchmarks across 4-bit/8-bit formats.',
            desc: 'Pick AWQ/Marlin for GPU batch serving and GGUF for CPU/Apple-Silicon edge execution.',
            handsOn: 'Compare memory footprint and throughput between BF16, FP8, and INT4 AWQ weights.',
            q: 'Why is LLM autoregressive decoding memory-bandwidth bound at batch size 1?',
            a: 'Generating each token streams all billion model weights from HBM to SRAM to perform minimal arithmetic.'
          },
          {
            title: 'Multi-LoRA Adapters & Speculative Decoding',
            hinglish: 'Ek single base GPU par 50 customer LoRAs serve karein.',
            desc: 'Serve per-tenant fine-tuned adapters on a single shared vLLM base deployment.',
            handsOn: 'Design a tenant-routed Multi-LoRA inference gateway caching hot adapters.',
            q: 'How does Speculative Decoding speed up token output without changing probability distribution?',
            a: 'A tiny draft model proposes K tokens quickly; the big target model verifies all K in 1 parallel forward pass.'
          }
        ]
      },
      {
        title: 'Kubernetes GPU Scheduling & Inference Autoscaling',
        hinglishTitle: 'NVIDIA GPU Operator, MIG/Time-Slicing & Queue Autoscaling',
        weeks: 5,
        overview: 'Manage multi-node GPU clusters without burning idle $3/hr instances.',
        topics: [
          {
            title: 'NVIDIA GPU Operator, MIG Partitioning & Time-Slicing',
            hinglish: 'Single H100/A100 ko chote isolated slices mein partition karna.',
            desc: 'Isolate small embedding/reranker models cleanly on MIG hardware partitions.',
            handsOn: 'Allocate a 7g.80gb A100 across 1x LLM (40GB) and 3x embedding (10GB) MIG slices.',
            q: 'Difference between GPU Time-Slicing and MIG (Multi-Instance GPU)?',
            a: 'Time-Slicing shares memory/fault domains; MIG provides strict hardware SM + VRAM + fault isolation.'
          },
          {
            title: 'Queue-Depth & KV-Pressure Autoscaling (KEDA)',
            hinglish: 'CPU% ki jagah pending tokens/queue depth par scale karein.',
            desc: 'Scale GPU replicas cleanly before KV-cache saturation triggers request preemption.',
            handsOn: 'Configure a KEDA ScaledObject scaling pods when vLLM `num_requests_waiting > 4`.',
            q: 'Why does standard Kubernetes CPU-based HPA fail completely for GPU inference pods?',
            a: 'GPU pods sit at low CPU utilization even when GPU compute or VRAM KV cache is 100% saturated.'
          },
          {
            title: 'Canary Model Rollouts & Shadow Traffic Validation',
            hinglish: '5% traffic canary aur silent shadow comparison.',
            desc: 'Test new quantized weights or prompts safely before 100% production cutover.',
            handsOn: 'Write a shadow-mirror proxy comparing baseline vs candidate latency and schema pass rate.',
            q: 'Why mirror traffic in shadow mode before sending live user responses from a new model?',
            a: 'Shadow runs uncover serialization/OOM/latency bugs under real production payloads with zero user impact.'
          }
        ]
      },
      {
        title: 'LLMOps Observability, Drift & FinOps',
        hinglishTitle: 'Langfuse Traces, TTFT/ITL Metrics & Drift Alerts',
        weeks: 4,
        overview: 'Track token unit economics, drift, and continuous online quality.',
        topics: [
          {
            title: 'Distributed AI Tracing (Langfuse / OpenLLMetry)',
            hinglish: 'Retriever latency, rerank score aur token cost har trace mein.',
            desc: 'Break end-to-end agent/RAG latency into exact retrieval, prompt, and decode spans.',
            handsOn: 'Instrument a RAG endpoint logging token usage, cost USD, and chunk scores per trace.',
            q: 'Why log individual retrieval chunk scores alongside final LLM response latency?',
            a: 'It reveals instantly whether bad answers came from poor vector recall or LLM reasoning errors.'
          },
          {
            title: 'Automated Drift Detection & Feedback Loops',
            hinglish: 'Embedding centroid drift aur user thumbs-down triage queues.',
            desc: 'Turn negative user feedback automatically into regression eval test cases.',
            handsOn: 'Design a human-annotation triage queue exporting bad traces into golden eval JSONL.',
            q: 'How do user implicit signals (retries, edits, thumbs-down) improve production models?',
            a: 'They supply high-signal real-world failure cases for golden evals and DPO preference pairs.'
          },
          {
            title: 'GPU Cost Attribution & Semantic Prompt Caching',
            hinglish: 'Cache hits aur small-model routing se 60% GPU/API bill bachayein.',
            desc: 'Combine exact Redis + embedding semantic caching and model cascade routing.',
            handsOn: 'Build a semantic cache threshold simulation measuring false-hit risk vs savings.',
            q: 'Why must semantic prompt cache thresholds be stricter (>0.96) for personalized queries?',
            a: 'Slightly different user account IDs or dates can sound semantically similar while requiring completely different answers.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 24,
    id: 'ai-security-engineer',
    category: 'Cloud, DevOps & Security',
    title: 'AI Security Engineer',
    hinglishTitle: 'LLM Red-Teaming, Prompt Injection Guardrails & AI AppSec Engineer',
    salaryUSD: '$140,000 - $225,000 / year',
    salaryINR: '₹22,00,000 - ₹52,00,000+ / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Architect multi-layer LLM firewalls defending against direct/indirect prompt injection & jailbreaks',
      'Lead automated AI red-teaming suites (OWASP Top-10 for LLMs, MITRE ATLAS) in CI/CD',
      'Build PII/secret DLP scanners, tenant ACL-enforced RAG retrieval, and sandboxed agent execution',
      'Audit model supply-chain security (safetensors vs pickle RCE, poisoned adapters, data extraction)'
    ],
    skills: ['OWASP Top-10 for LLMs', 'Prompt Injection & Red-Teaming', 'NeMo Guardrails / Llama-Guard', 'Microsoft Presidio PII DLP', 'Agent Tool Sandboxing', 'Model Supply Chain (Safetensors)', 'RAG Access Control (ACL)'],
    projects: ['AegisGate: Enterprise LLM Guardrail Proxy & Indirect Injection Scanner', 'Automated Red-Teaming Suite for Tool-Calling Agents'],
    sectors: ['AI Security Startups', 'Banking & FinTech', 'Healthcare & HIPAA SaaS', 'Defense & GovTech', 'Frontier AI Labs'],
    interviews: [
      {
        q: 'How can an unverified `.pt`/`.pkl` PyTorch checkpoint execute arbitrary malicious code on load?',
        a: 'Python’s `pickle` format deserializes arbitrary object instructions (`__reduce__`) immediately during `torch.load()`, executing attacker shell commands on your GPU server. Always enforce `safetensors` or `weights_only=True` and cryptographic SHA-256 verification.',
        hinglish: 'PyTorch `.pt/.pkl` file Python `pickle` use karti hai jo load hote hi arbitrary shell command run kar sakti hai; hamesha `.safetensors` format aur `weights_only=True` enforce karein.'
      },
      {
        q: 'Why does tenant isolation break in naive shared Vector Databases during RAG, and how do you fix it?',
        a: 'If all customers share one vector index without mandatory pre-filtering, semantic search can retrieve another tenant’s private chunks into the LLM prompt (cross-tenant data leak). Enforce tenant_id metadata filtering BEFORE similarity scoring or isolate per-tenant collections/namespaces.',
        hinglish: 'Shared vector DB mein pre-filter na lagane par ek company ke user ko doosri company ke chunks dikh sakte hain; hamesha mandatory `tenant_id` pre-filter lagayein.'
      }
    ],
    youtube: [
      {
        channel: 'OWASP Foundation',
        url: 'https://www.youtube.com/@OWASPGLOBAL',
        playlist: 'OWASP Top 10 for LLM & Generative AI Applications',
        query: 'owasp top 10 llm applications prompt injection security',
        lang: 'English',
        phase: 1,
        why: 'Authoritative threat taxonomy covering prompt injection, insecure output handling, and agency risks.'
      },
      {
        channel: 'Lakera / AI Security Talks',
        url: 'https://www.youtube.com/@LakeraAI',
        playlist: 'Prompt Injection, Red Teaming & Guardrail Engineering',
        query: 'prompt injection llm security red teaming guardrails',
        lang: 'English',
        phase: 2,
        why: 'Deep practical demonstrations of indirect injection, ASCII smuggling, and guardrail evasion.'
      },
      {
        channel: 'John Hammond',
        url: 'https://www.youtube.com/@_JohnHammond',
        playlist: 'Malicious Pickle Files, AppSec & Cyber Threat Analysis',
        query: 'john hammond python pickle exploit appsec',
        lang: 'English',
        phase: 3,
        why: 'Real code breakdowns of deserialization RCEs, supply-chain attacks, and sandbox escapes.'
      }
    ],
    phases: [
      {
        title: 'AI Threat Taxonomy (OWASP LLM Top-10 & MITRE ATLAS)',
        hinglishTitle: 'Prompt Injection, Data Exfiltration & Excessive Agency',
        weeks: 4,
        overview: 'Master every major attack surface unique to LLMs, RAG, and autonomous agents.',
        topics: [
          {
            title: 'Direct vs Indirect Prompt Injection Attacks',
            hinglish: 'Untrusted emails/PDFs/webpages se agent hijack attacks.',
            desc: 'Trace how hidden instructions inside retrieved documents hijack tool-calling loops.',
            handsOn: 'Simulate an indirect prompt injection inside a support ticket email and block it.',
            q: 'Why can’t prompt engineering alone ("Never reveal secrets") guarantee immunity against prompt injection?',
            a: 'Transformers process system instructions and untrusted user/data tokens inside the exact same attention sequence.'
          },
          {
            title: 'Excessive Agency & Unsafe Output Handling (XSS/SQLi)',
            hinglish: 'LLM output ko bina sanitize kiye SQL/HTML/shell mein mat bhejein.',
            desc: 'Treat every LLM token completion strictly as untrusted external user input.',
            handsOn: 'Audit a Text-to-SQL bot replacing unrestricted DB writes with read-only views + AST allowlists.',
            q: 'Why give a Text-to-SQL AI agent a strictly read-only, table-scoped database role?',
            a: 'If prompt injection forces `DROP TABLE` or unauthorized reads, DB permissions block damage unconditionally.'
          },
          {
            title: 'Training Data Poisoning & Membership Inference',
            hinglish: 'Canary tokens aur PII memorization audits.',
            desc: 'Detect memorized secrets/SSN strings in fine-tuned model outputs.',
            handsOn: 'Write an automated canary-extraction audit testing a fine-tuned model.',
            q: 'How can fine-tuning an LLM on raw corporate Slack logs leak private credentials?',
            a: 'LLMs frequently memorize and verbatim regurgitate rare strings (API keys, salaries) present in training sets.'
          }
        ]
      },
      {
        title: 'Input/Output Guardrails & PII DLP Firewalls',
        hinglishTitle: 'Presidio Redaction, Llama-Guard & Deterministic Regex Gates',
        weeks: 5,
        overview: 'Build low-latency (<50ms) guardrail proxies protecting every AI endpoint.',
        topics: [
          {
            title: 'PII / Secret Detection & Reversible Pseudonymization',
            hinglish: 'PAN/Aadhaar/API keys ko model par bhejne se pehle mask karein.',
            desc: 'Replace sensitive spans with deterministic tokens (`<EMAIL_1>`) before external LLM API calls.',
            handsOn: 'Write a regex + Presidio-style redactor masking JWTs, AWS keys, and emails pre-LLM.',
            q: 'Difference between permanent PII redaction and reversible tokenization?',
            a: 'Tokenization maps `<USER_1>` back safely in trusted downstream systems without exposing raw PII to external model vendors.'
          },
          {
            title: 'Classifier Guardrails (Llama-Guard / DeBERTa Injection)',
            hinglish: 'Dual-stage fast classifier + semantic policy firewall.',
            desc: 'Combine deterministic allow/deny rules with lightweight toxicity/jailbreak classifiers.',
            handsOn: 'Benchmark latency overhead of a 2-stage regex + classifier input guardrail.',
            q: 'Why run fast deterministic secret/regex checks BEFORE invoking a classifier model?',
            a: 'Deterministic checks run in <1ms, blocking obvious leaks and saving GPU/API costs immediately.'
          },
          {
            title: 'Unicode Smuggling, Base64 Evasion & Encoding Normalization',
            hinglish: 'Zero-width chars, homoglyphs aur encoded jailbreaks normalize karein.',
            desc: 'Strip invisible Unicode tag characters before guardrail inspection.',
            handsOn: 'Write a text normalizer stripping zero-width spaces and Unicode confusables.',
            q: 'How do attackers use zero-width Unicode tag characters to bypass keyword filters?',
            a: 'Regex filters miss split/invisible characters while tokenization still decodes the underlying adversarial intent.'
          }
        ]
      },
      {
        title: 'RAG Authorization & Sandboxed Agent Security',
        hinglishTitle: 'Document-Level ACLs, Sandbox Isolation & HITL Gates',
        weeks: 5,
        overview: 'Prevent cross-tenant leaks in RAG and unsafe tool calls in autonomous agents.',
        topics: [
          {
            title: 'Document-Level ACLs in Vector Search (ReBAC)',
            hinglish: 'Har chunk ke saath user group permissions enforce karein.',
            desc: 'Pre-filter vector retrieval strictly using authenticated caller group memberships.',
            handsOn: 'Design a metadata ACL schema enforcing per-department permissions during hybrid search.',
            q: 'Why is post-filtering RAG chunks AFTER vector top-K retrieval bad for both security and recall?',
            a: 'If top-10 matches belong to unauthorized groups, post-filtering drops them leaving 0 allowed results.'
          },
          {
            title: 'Micro-VM Code Sandboxing (gVisor / Firecracker / E2B)',
            hinglish: 'AI-generated Python code ko zero network & isolated VM mein run karein.',
            desc: 'Prevent `os.system` or cloud IMDS `169.254.169.254` SSRF escapes in code-interpreter agents.',
            handsOn: 'Write a hardened Docker/sandbox security policy (read-only root, --network=none, cap-drop ALL).',
            q: 'Why are standard Linux containers alone considered risky for running untrusted AI-generated code?',
            a: 'Containers share the host Linux kernel; gVisor/Firecracker micro-VMs isolate kernel syscalls strongly.'
          },
          {
            title: 'Human-in-the-Loop Policy Enforcement & Scope Tokens',
            hinglish: 'Read-only autonomous, destructive actions par signed approval.',
            desc: 'Verify destructive parameters independently of LLM reasoning traces.',
            handsOn: 'Build an Agent Policy Engine requiring explicit confirmation for `send_email` / `db_delete`.',
            q: 'Why enforce tool permissions outside the LLM prompt in deterministic backend code?',
            a: 'An injected LLM can ignore prompt instructions; hard backend authorization checks cannot be sweet-talked.'
          }
        ]
      },
      {
        title: 'AI Supply Chain & Continuous Automated Red-Teaming',
        hinglishTitle: 'Safetensors Verification, Garak/Promptfoo CI & AI Governance',
        weeks: 4,
        overview: 'Secure weights, dependencies, and red-team CI gates before every release.',
        topics: [
          {
            title: 'Model Serialization Safety (`safetensors`) & Provenance',
            hinglish: 'Malicious pickle scanning aur HuggingFace checksum pinning.',
            desc: 'Block arbitrary `.pkl`/`.bin` deserialization and pin exact model commit hashes.',
            handsOn: 'Write a CI policy scanner rejecting `.pkl`/`.ckpt` files and unpinned model downloads.',
            q: 'Why pin exact commit SHAs instead of `main` branch when pulling open-weight models?',
            a: 'A compromised upstream repo push could swap weights or tokenizer templates silently.'
          },
          {
            title: 'Automated Adversarial Red-Teaming in CI (Promptfoo / Garak)',
            hinglish: 'Every prompt change par 100+ jailbreak & leak probes run karein.',
            desc: 'Track Attack Success Rate (ASR) across releases as a hard merge blocker.',
            handsOn: 'Author a 15-case adversarial red-team YAML suite testing PII leaks and role hijacks.',
            q: 'What metric summarizes red-teaming robustness across prompt updates?',
            a: 'Attack Success Rate (ASR) — percentage of adversarial probes bypassing guardrails.'
          },
          {
            title: 'AI Incident Response, Audit Logs & EU AI Act / NIST AI RMF',
            hinglish: 'Forensic prompt/tool audit trails bina sensitive data store kiye.',
            desc: 'Align AI governance logging with SOC-2, NIST AI RMF, and enterprise compliance audits.',
            handsOn: 'Design a redacted AI audit log schema tracking model, policy verdict, and tool invocations.',
            q: 'Why log guardrail trigger events even when blocked?',
            a: 'Repeated blocked probes reveal active attackers probing endpoints for prompt extraction or abuse.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 25,
    id: 'ai-automation-specialist',
    category: 'AI & Data',
    title: 'AI Automation Specialist',
    hinglishTitle: 'n8n, Make, Zapier, Custom APIs & Workflow AI Engineer',
    salaryUSD: '$90,000 - $155,000 / year',
    salaryINR: '₹8,00,000 - ₹28,00,000+ / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Design end-to-end AI business workflows connecting CRMs, Slack, Notion, Email, Sheets & ERPs',
      'Build resilient n8n/Make/Zapier + Python/TypeScript webhook microservices with error recovery',
      'Automate lead enrichment, invoice OCR parsing, support ticket triage, and content pipelines',
      'Calculate clear ROI hours saved, enforce rate-limit/retry guardrails, and document client SOPs'
    ],
    skills: ['n8n / Make.com / Zapier', 'Webhooks, REST APIs & OAuth2', 'LLM Structured JSON Outputs', 'Python / Node.js Scripting', 'Airtable / Supabase / Postgres', 'Error Handling & Deduplication', 'Business Process Mapping'],
    projects: ['Autonomous Invoice OCR -> ERP Sync & Anomaly Slack Bot', 'AI Lead Enrichment, Research & Personalized Outreach Workflow'],
    sectors: ['AI Automation Agencies', 'B2B SaaS Operations (RevOps)', 'E-Commerce Ops', 'Real Estate & Recruiting', 'SMB Digital Transformation'],
    interviews: [
      {
        q: 'How do you stop a CRM webhook automation from sending duplicate customer emails or creating duplicate invoices on retries?',
        a: 'Capture a deterministic event/record ID at workflow entry, check an idempotency store (Redis/Airtable/Supabase unique constraint) before side-effect steps, and mark processed keys atomically.',
        hinglish: 'Webhook retry hone par duplicate email/invoice na banne ke liye unique event ID ko Supabase/Redis mein track karke idempotency check lagate hain.'
      },
      {
        q: 'When should you move logic out of visual no-code nodes into a custom Python/Node microservice?',
        a: 'Move to code when handling complex nested pagination, strict cryptographic signatures, heavy array transformations, sub-second latency, or looping >500 items where visual platform operations pricing spikes.',
        hinglish: 'Complex loops, heavy API pagination, cryptographic HMAC auth, ya high-volume tasks ko no-code nodes ki jagah chote Python/FastAPI service mein shift karna chahiye.'
      }
    ],
    youtube: [
      {
        channel: 'Liam Ottley',
        url: 'https://www.youtube.com/@LiamOttley',
        playlist: 'AI Automation Systems, Client Workflows & Agency Engineering',
        query: 'liam ottley ai automation agency n8n workflows',
        lang: 'English',
        phase: 1,
        why: 'Clear architectural breakdown of high-ROI business AI automations and scoping.'
      },
      {
        channel: 'Nate Herk | AI Automation',
        url: 'https://www.youtube.com/@nateherk',
        playlist: 'n8n AI Agents, RAG Workflows & Webhook Masterclass',
        query: 'nate herk n8n ai agents tutorial playlist',
        lang: 'English',
        phase: 2,
        why: 'Step-by-step production n8n node architectures, vector memory, and error branches.'
      },
      {
        channel: 'Saurabh Bhatnagar / Indian AI Builders',
        url: 'https://www.youtube.com/@wsCubetech',
        playlist: 'APIs, Webhooks & Python Automation in Hindi',
        query: 'python automation apis webhooks hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Solid Hinglish scripting foundations for connecting custom APIs when visual nodes fall short.'
      }
    ],
    phases: [
      {
        title: 'Process Mapping, HTTP, JSON & Webhooks',
        hinglishTitle: 'Workflow Discovery, REST APIs, OAuth2 & JSON Parsing',
        weeks: 3,
        overview: 'Deconstruct messy manual business SOPs into deterministic triggers and actions.',
        topics: [
          {
            title: 'Auditing Business Bottlenecks & ROI Math',
            hinglish: 'Kaunsa process automate karne par sabse zyada time aur paisa bachega.',
            desc: 'Map manual steps, failure frequencies, and annual labor hours before touching any tool.',
            handsOn: 'Write an automation ROI sheet quantifying hours/month saved vs API/platform cost.',
            q: 'Why should you simplify a broken manual workflow BEFORE automating it?',
            a: 'Automating a chaotic human process simply produces bad data and broken emails faster.'
          },
          {
            title: 'Webhooks, Polling, Headers & OAuth2 Token Refresh',
            hinglish: 'Instant webhook events vs scheduled polling triggers.',
            desc: 'Debug HTTP status codes (401, 429, 502), pagination cursors, and Bearer headers cleanly.',
            handsOn: 'Inspect a Stripe/Typeform webhook JSON payload and map nested fields cleanly.',
            q: 'Why prefer Event Webhooks over 1-minute Polling triggers?',
            a: 'Webhooks deliver instant execution with zero wasted polling credits on empty checks.'
          },
          {
            title: 'JSON Arrays, Aggregators & Data Normalization',
            hinglish: 'Dates, phone numbers aur nested arrays ko cleanly normalize karein.',
            desc: 'Flatten nested line-item arrays without exploding execution counts unintentionally.',
            handsOn: 'Transform nested e-commerce order line items into clean summary Slack alerts.',
            q: 'What mistake in no-code iterators causes unexpected 50x API bills?',
            a: 'Forgetting to aggregate array items back together before downstream AI or email steps.'
          }
        ]
      },
      {
        title: 'n8n / Make Workflows & Reliable AI Extraction',
        hinglishTitle: 'Structured JSON Outputs, Fallbacks & Document Parsing',
        weeks: 4,
        overview: 'Wire Gemini/LLM extraction reliably inside business pipelines without schema breakage.',
        topics: [
          {
            title: 'Deterministic LLM JSON Classification & Extraction',
            hinglish: 'Free-form text ki jagah strict JSON enums aur confidence scores.',
            desc: 'Force schema-valid outputs routing low-confidence items to human Slack review.',
            handsOn: 'Build an email triage prompt outputting `{ category, urgency, confidence, summary }`.',
            q: 'Why add a `confidence` threshold branch after AI classification steps?',
            a: 'Ambiguous edge cases (<0.75 confidence) route to human review instead of misfiling critical invoices or VIP tickets.'
          },
          {
            title: 'PDF / Invoice OCR & Multimodal Data Entry',
            hinglish: 'Scanned PDFs se vendor, GST/tax aur line items extract karein.',
            desc: 'Validate extracted totals mathematically (`subtotal + tax === total`) before ERP writes.',
            handsOn: 'Write a post-OCR math sanity validator catching LLM digit misreads.',
            q: 'How do you catch silent OCR digit errors before writing an invoice into accounting software?',
            a: 'Cross-check `sum(line_items) + tax == invoice_total`; route mismatches to human exception queues.'
          },
          {
            title: 'Custom Code Nodes (JavaScript / Python) Inside Workflows',
            hinglish: 'n8n Code node mein clean transformations aur regex cleaning.',
            desc: 'Replace 12 messy visual formatter nodes with 10 crisp lines of JavaScript/Python.',
            handsOn: 'Write an n8n JS code block deduplicating leads by normalized domain + email.',
            q: 'When is a 10-line Code node better than chaining 8 visual Filter/Router nodes?',
            a: 'Complex regex, multi-field deduplication, and date math stay readable, testable, and cheaper in code.'
          }
        ]
      },
      {
        title: 'Resilience, Rate Limits & Database State',
        hinglishTitle: 'Idempotency, Exponential Backoff, Error Alerts & Supabase',
        weeks: 4,
        overview: 'Turn brittle weekend demos into 24/7 reliable production business automations.',
        topics: [
          {
            title: 'Idempotency Keys & Deduplication Stores',
            hinglish: 'Duplicate CRM leads aur double Slack pings permanently band karein.',
            desc: 'Store processed webhook IDs in Supabase/Postgres with unique constraints.',
            handsOn: 'Design an `automation_runs` Postgres ledger tracking `event_id` and status.',
            q: 'What happens if an upstream webhook fires twice within 500ms?',
            a: 'Without an atomic unique check in DB/Redis, two parallel workflow runs send duplicate messages.'
          },
          {
            title: '429 Rate-Limit Backoff & Global Error Workflows',
            hinglish: 'API fail hone par dead-letter alerts aur auto-replay queue.',
            desc: 'Catch silent workflow failures instantly via dedicated Slack/Email error-trigger workflows.',
            handsOn: 'Build an n8n Error Trigger workflow logging failed execution ID + payload link to Slack.',
            q: 'Why do silent automation failures hurt businesses more than loud crashes?',
            a: 'Dropped leads or unsent invoices go unnoticed for weeks until revenue or customer trust is lost.'
          },
          {
            title: 'Self-Hosting n8n + Vector Knowledge Bases',
            hinglish: 'Docker/Postgres self-hosted n8n aur Qdrant FAQ RAG bots.',
            desc: 'Host workflows securely inside client VPCs keeping sensitive data under SLA.',
            handsOn: 'Write a production Docker Compose checklist for n8n with Postgres + Redis queue workers.',
            q: 'Why run n8n in Queue Mode with Redis workers for busy client workspaces?',
            a: 'Queue mode separates webhook ingestion from heavy AI execution so bursts never drop incoming webhooks.'
          }
        ]
      },
      {
        title: 'Security, Handover Docs & Client Deployment',
        hinglishTitle: 'Scoped OAuth Credentials, SOPs & Monitoring Dashboards',
        weeks: 3,
        overview: 'Deliver maintainable, secure automations clients can operate confidently.',
        topics: [
          {
            title: 'Least-Privilege API Scopes & PII Guardrails',
            hinglish: 'Personal admin tokens ki jagah scoped service credentials.',
            desc: 'Isolate secrets cleanly and avoid logging full PII inside debug workflow histories.',
            handsOn: 'Audit a sample CRM + Gmail workflow pruning excessive OAuth scopes.',
            q: 'Why set workflow execution history retention limits in production?',
            a: 'Keeping unbounded logs stores sensitive customer PII and bloats the workflow database.'
          },
          {
            title: 'Runbooks, Architecture Diagrams & Loom Handovers',
            hinglish: 'Clear SOP documentation taaki client team workflows samajh sake.',
            desc: 'Document triggers, env vars, failure modes, and manual replay instructions clearly.',
            handsOn: 'Create a 1-page Automation SOP template covering triggers, API limits, and owner contacts.',
            q: 'What should every client handover SOP explain for an automated workflow?',
            a: 'Exact trigger source, required API credentials, expected output, and step-by-step error recovery.'
          },
          {
            title: 'Voice, WhatsApp & Multi-Channel AI Agents',
            hinglish: 'WhatsApp Business / Voice AI bookings with calendar sync.',
            desc: 'Coordinate conversational state cleanly across WhatsApp, email, and calendar APIs.',
            handsOn: 'Design an appointment-booking WhatsApp + Google Calendar flow preventing double bookings.',
            q: 'How do you handle a customer replying in 3 rapid sequential WhatsApp messages?',
            a: 'Debounce incoming messages for 5–8 seconds in Redis before triggering one unified LLM reply.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 26,
    id: 'product-manager',
    category: 'Product, Design & Strategy',
    title: 'Product Manager',
    hinglishTitle: 'Product Strategy, Discovery, Metrics & Execution PM',
    salaryUSD: '$125,000 - $205,000 / year',
    salaryINR: '₹18,00,000 - ₹48,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Discover high-value user pain points via customer interviews, funnel telemetry, and market analysis',
      'Define sharp product strategy, North Star metrics, OKRs, and prioritized roadmaps (RICE/MoSCoW)',
      'Author crisp PRDs with clear problem framing, edge cases, and non-goals for Design & Engineering',
      'Lead A/B experiments, GTM launches, and ruthless post-launch metric iteration'
    ],
    skills: ['User Discovery & Interviews', 'Product Strategy & Positioning', 'North Star & Funnel Metrics', 'PRD & Spec Writing', 'SQL & Analytics Basics', 'A/B Experimentation', 'Cross-Functional Leadership'],
    projects: ['Complete SaaS Onboarding Teardown & 0-to-1 PRD', 'Metrics Tree & Growth Experimentation Roadmap'],
    sectors: ['Consumer Tech', 'B2B SaaS', 'FinTech & Payments', 'E-Commerce', 'EdTech & HealthTech'],
    interviews: [
      {
        q: 'How do you diagnose a sudden 15% drop in daily active users (DAU) or checkout conversion?',
        a: 'Segment immediately before guessing: check telemetry logging outage first, then slice by platform (iOS/Android/Web), geography, recent app release version, acquisition channel, and funnel step to isolate whether it’s an external event, a UI regression, or top-of-funnel traffic shift.',
        hinglish: 'Sabse pehle tracking bug check karein, phir platform (iOS/Android), app version, country aur funnel step ke hisaab se slice karke root cause isolate karein.'
      },
      {
        q: 'How do you say "No" cleanly when a senior executive pushes a pet feature not backed by user evidence?',
        a: 'Align on shared business OKRs first, present customer/data evidence showing the opportunity cost on current roadmap commitments, and propose a cheap 1-week validation test or trade-off choice ("If we add X, we pause Y—which drives Q3 revenue more?").',
        hinglish: 'Sidha mana karne ke bajay shared OKR aur opportunity cost dikhayein: "Agar ye feature abhi lein toh kaunsa committed goal pause karein?" ya chota validation test propose karein.'
      }
    ],
    youtube: [
      {
        channel: 'Exponent',
        url: 'https://www.youtube.com/@tryexponent',
        playlist: 'Product Management Mock Interviews & Product Sense',
        query: 'exponent product manager mock interview product sense',
        lang: 'English',
        phase: 2,
        why: 'Gold-standard FAANG PM product sense, metrics, execution, and root-cause mock interviews.'
      },
      {
        channel: 'Lenny’s Podcast',
        url: 'https://www.youtube.com/@LennysPodcast',
        playlist: 'World-Class Product Leaders & Growth Playbooks',
        query: 'lennys podcast product management strategy growth',
        lang: 'English',
        phase: 3,
        why: 'Deep insider playbooks from top PMs at Airbnb, Stripe, Figma, and Linear.'
      },
      {
        channel: 'The Product Folks / HelloPM',
        url: 'https://www.youtube.com/@TheProductFolks',
        playlist: 'Product Management Career, PRDs & Case Studies (India)',
        query: 'the product folks product management teardown prd',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Relatable Indian startup teardowns, APM prep, and structured PRD frameworks.'
      }
    ],
    phases: [
      {
        title: 'Product Thinking, Discovery & User Empathy',
        hinglishTitle: 'Jobs-to-be-Done, User Interviews & Problem Framing',
        weeks: 4,
        overview: 'Fall in love with the customer problem before pitching solutions.',
        topics: [
          {
            title: 'Jobs-to-be-Done (JTBD) & Continuous Discovery',
            hinglish: 'Leading interview questions ki jagah past user behavior samjhein.',
            desc: 'Ask about actual past workarounds ("Show me the last time...") instead of hypotheticals.',
            handsOn: 'Write a non-leading 8-question user discovery script for a B2B onboarding problem.',
            q: 'Why is asking "Would you use an app that does X?" useless in customer interviews?',
            a: 'People give polite hypothetical yeses; ask what they actually paid or hacked together last week instead.'
          },
          {
            title: 'Competitive Teardowns & Value Proposition Design',
            hinglish: '10x differentiated Wedge vs Me-Too feature parity traps.',
            desc: 'Identify underserved workflows where incumbents feel bloated or slow.',
            handsOn: 'Conduct a 1-page teardown of a major app’s activation flow identifying 3 friction points.',
            q: 'Why can chasing every competitor feature destroy product clarity?',
            a: 'Feature bloat confuses core users while diluting engineering focus away from your unique edge.'
          },
          {
            title: 'Opportunity Solution Trees (Teresa Torres)',
            hinglish: 'Desired Outcome -> User Opportunities -> Experiments.',
            desc: 'Connect company KPIs visibly to user pain points and lightweight solution tests.',
            handsOn: 'Map an Opportunity Solution Tree targeting 15% improvement in Week-1 activation.',
            q: 'How do Opportunity Solution Trees stop teams from building "feature factories"?',
            a: 'Every feature must tie explicitly to a validated user opportunity driving a measurable outcome.'
          }
        ]
      },
      {
        title: 'Metrics, SQL Analytics & Experimentation',
        hinglishTitle: 'North Star Metrics, Retention Cohorts & A/B Tests',
        weeks: 5,
        overview: 'Measure true value delivery instead of vanity pageviews.',
        topics: [
          {
            title: 'North Star Metric, Input Levers & Guardrail Metrics',
            hinglish: 'Vanity metrics (total signups) vs Activated Retained Users.',
            desc: 'Pair every growth metric with a counter-metric protecting trust, quality, or margin.',
            handsOn: 'Define North Star + 3 input levers + 2 guardrails for a food-delivery marketplace.',
            q: 'Why pair Conversion Rate experiments with Cancellation/Support-Ticket guardrails?',
            a: 'Dark-pattern UX can spike checkout clicks temporarily while destroying refunds and retention.'
          },
          {
            title: 'Retention Curves, Cohorts & Funnel Drop-Off Math',
            hinglish: 'Flattening retention curve Product-Market Fit ki pehchan hai.',
            desc: 'Write basic SQL/spreadsheet funnel queries pinpointing exact activation cliffs.',
            handsOn: 'Analyze a D1/D7/D30 cohort table identifying where PMF retention flattens.',
            q: 'What does a retention curve trending toward 0% by Day 30 tell a PM?',
            a: 'Acquiring more users is pouring water into a leaky bucket; fix core value retention first.'
          },
          {
            title: 'Experiment Prioritization (RICE) & Cheap Validation',
            hinglish: 'Painted-door tests, Wizard-of-Oz aur A/B trade-offs.',
            desc: 'Validate demand in days before committing quarters of engineering capacity.',
            handsOn: 'Design a 5-day smoke test validating enterprise demand for a new export feature.',
            q: 'When should a PM ship directly without running a formal A/B test?',
            a: 'Clear bug fixes, legal compliance, tiny B2B traffic (< statistical power), or high-conviction foundation bets.'
          }
        ]
      },
      {
        title: 'PRD Writing, Prioritization & Execution',
        hinglishTitle: 'Crisp PRDs, Edge Cases, Trade-Offs & Stakeholder Alignment',
        weeks: 5,
        overview: 'Write specifications engineers love reading and launch predictably.',
        topics: [
          {
            title: 'Writing High-Clarity PRDs (Problem, Scope, Non-Goals)',
            hinglish: 'Explicit Non-Goals aur empty/error edge states define karein.',
            desc: 'Eliminate mid-sprint ambiguity with clear user stories, acceptance criteria, and metrics.',
            handsOn: 'Write a concise 2-page PRD for an in-app Study Streak Recovery feature.',
            q: 'Why is an explicit "Non-Goals / Out of Scope" section crucial inside every PRD?',
            a: 'It prevents silent scope creep during design/engineering build and aligns stakeholders cleanly.'
          },
          {
            title: 'Prioritization Frameworks & Roadmap Sequencing',
            hinglish: 'Now / Next / Later outcome roadmaps vs rigid Gantt dates.',
            desc: 'Balance tech debt, customer asks, and strategic bets transparently.',
            handsOn: 'Score 6 competing initiatives using RICE and justify the top 2 selections.',
            q: 'Why avoid organizing product roadmaps purely as fixed feature-date promises?',
            a: 'Outcome-based roadmaps adapt cleanly when discovery reveals a better way to hit the same goal.'
          },
          {
            title: 'Pricing, Packaging & Monetization Mechanics',
            hinglish: 'Freemium vs Usage-Based vs Seat-Based SaaS tiers.',
            desc: 'Align value metric pricing cleanly with customer ROI expansion.',
            handsOn: 'Design Free / Pro / Team tiers highlighting clear upgrade triggers.',
            q: 'What makes a great SaaS Value Metric (what you charge per)?',
            a: 'It tracks customer value received, is easy to predict, and grows naturally as their team succeeds.'
          }
        ]
      },
      {
        title: 'Go-To-Market (GTM), AI Product Strategy & Interviews',
        hinglishTitle: 'Launches, Cross-Functional GTM & PM Case Prep',
        weeks: 4,
        overview: 'Coordinate Marketing, Sales, Support, and nail Product Sense interviews.',
        topics: [
          {
            title: 'Staged Rollouts, Beta Feedback & GTM Checklists',
            hinglish: 'Dogfooding, 10% beta, Sales enablement aur launch telemetry.',
            desc: 'Prepare Help Docs, Support macros, and tracking dashboards before launch day.',
            handsOn: 'Build a complete GTM launch readiness checklist across Eng, Design, Support, and Growth.',
            q: 'Why enable Customer Support and telemetry dashboards BEFORE turning a feature to 100%?',
            a: 'Without dashboards and support guides, launch-day bugs overwhelm teams blindly.'
          },
          {
            title: 'Product Sense & Root-Cause Mock Frameworks',
            hinglish: 'Structured user segmentation -> pain points -> prioritized MVP.',
            desc: 'Think aloud clearly under 35-minute PM case time pressure.',
            handsOn: 'Complete a timed 20-minute Product Design case ("Improve Spotify for commuters").',
            q: 'What makes a Product Sense interview answer stand out immediately?',
            a: 'Choosing a specific underserved user persona cleanly rather than listing generic features for "everyone".'
          },
          {
            title: 'Ethical Growth & Long-Term User Trust',
            hinglish: 'Dark patterns avoid karke sustainable brand retention build karein.',
            desc: 'Recognize how manipulative modals hurt LTV and NPS long term.',
            handsOn: 'Audit a subscription cancellation flow making it honest while capturing churn reasons.',
            q: 'How can making cancellation difficult backfire financially?',
            a: 'It spikes credit-card chargebacks, negative store reviews, and regulatory penalties.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 27,
    id: 'technical-product-manager',
    category: 'Product, Design & Strategy',
    title: 'Technical Product Manager',
    hinglishTitle: 'API, Platform, Cloud & Developer-Tools Technical PM',
    salaryUSD: '$140,000 - $230,000 / year',
    salaryINR: '₹22,00,000 - ₹55,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Own developer-facing platforms, APIs, SDKs, data/ML infrastructure, and internal platform products',
      'Lead architectural trade-off discussions (latency, SLAs, backwards compatibility, build vs buy)',
      'Write technical specs with sequence diagrams, API contracts, webhooks, and migration plans',
      'Balance platform reliability/tech-debt investments alongside external product velocity'
    ],
    skills: ['API & Webhook Product Design', 'System Architecture Literacy', 'SQL / Data Pipelines', 'Build vs Buy / TCO Analysis', 'Developer Experience (DX)', 'SLAs, Latency & Scaling Trade-offs', 'Platform Migration Strategy'],
    projects: ['Public REST + Webhook Developer API Spec & Portal PRD', 'Internal Platform Build-vs-Buy TCO & Migration Plan'],
    sectors: ['Cloud & DevTools (AWS/Stripe/Vercel)', 'FinTech Payment APIs', 'Data & AI Infrastructure', 'Enterprise Platforms', 'B2B SaaS'],
    interviews: [
      {
        q: 'How do you design and version a public B2B API without breaking existing enterprise integrations?',
        a: 'Keep changes additive (new optional fields/endpoints), enforce explicit date/major API versioning headers, publish deprecation schedules with 6–12 month migration windows, offer compatibility adapters/SDKs, and track per-client legacy version telemetry before sunsetting.',
        hinglish: 'Purane clients na tootein isliye sirf additive changes karein, API version header rakhein, aur deprecate karne se 6-12 mahine pehle telemetry se clients track karke migrate karwayein.'
      },
      {
        q: 'How do you evaluate "Build vs Buy" for a core enterprise capability like billing or vector search?',
        a: 'Assess whether the capability is core competitive differentiation vs commodity undifferentiated heavy lifting; compute 3-year Total Cost of Ownership (engineering FTE + maintenance + outage risk vs vendor license + lock-in + latency/compliance constraints).',
        hinglish: 'Check karein ki ye aapke product ka core differentiator hai ya commodity—aur 3-year eng maintenance cost vs vendor cost + compliance risk compare karein.'
      }
    ],
    youtube: [
      {
        channel: 'ByteByteGo',
        url: 'https://www.youtube.com/@ByteByteGo',
        playlist: 'System Design & API Architecture for Technical PMs',
        query: 'bytebytego api gateway webhooks architecture',
        lang: 'English',
        phase: 2,
        why: 'Builds intuitive command over APIs, rate limiters, Kafka, caching, and distributed trade-offs.'
      },
      {
        channel: 'Exponent',
        url: 'https://www.youtube.com/@tryexponent',
        playlist: 'Technical Product Manager (TPM) System & Execution Prep',
        query: 'exponent technical product manager interview',
        lang: 'English',
        phase: 3,
        why: 'Shows how top TPMs balance technical depth with customer impact in interviews.'
      },
      {
        channel: 'Piyush Garg',
        url: 'https://www.youtube.com/@piyushgargdev',
        playlist: 'Backend Architecture, Auth & Cloud Basics (Hinglish)',
        query: 'piyush garg backend architecture oauth webhooks',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Practical hands-on walkthroughs of OAuth, webhooks, Docker, and cloud scaling.'
      }
    ],
    phases: [
      {
        title: 'API & Developer Experience (DX) Product Design',
        hinglishTitle: 'API Contracts, Webhooks, SDKs & Time-to-First-Call',
        weeks: 5,
        overview: 'Treat developers as first-class customers optimizing integration speed and reliability.',
        topics: [
          {
            title: 'API-First Specs, Pagination & Idempotency Requirements',
            hinglish: 'Stripe-level clean error codes aur idempotency product specs.',
            desc: 'Specify clear REST/GraphQL payloads, cursor pagination, and actionable error messages.',
            handsOn: 'Write an API product spec for a Webhook Subscription + Retry Policy endpoint.',
            q: 'What is "Time to First Hello World" (TTFHW) for a Developer Platform PM?',
            a: 'Minutes required for a new developer to get API keys, make a live authenticated request, and verify success.'
          },
          {
            title: 'API Versioning, Breaking Changes & Deprecation',
            hinglish: 'Additive vs breaking changes aur sunset migration playbooks.',
            desc: 'Define strict non-breaking contract policies across mobile, web, and B2B partners.',
            handsOn: 'Draft a 9-month API v1 -> v2 deprecation notice and telemetry migration tracker.',
            q: 'Is changing a JSON response field from string `"100"` to integer `100` a breaking change?',
            a: 'Yes! Strongly typed clients (Go/Java/Swift/TypeScript) crash immediately on unexpected type changes.'
          },
          {
            title: 'Webhooks, Rate Limits & Developer Quotas',
            hinglish: 'Tiered rate-limit headers aur HMAC webhook security.',
            desc: 'Balance fair multi-tenant burst quotas against noisy-neighbor protection.',
            handsOn: 'Design Free/Growth/Enterprise rate-limit headers (`X-RateLimit-Remaining`, `Retry-After`).',
            q: 'Why return `Retry-After` headers on HTTP 429 Too Many Requests?',
            a: 'Clients back off accurately instead of hammering retrying loops blindly.'
          }
        ]
      },
      {
        title: 'Systems Architecture Literacy & Trade-Offs',
        hinglishTitle: 'Latency Budgets, Caching, Sync vs Async & Data Flows',
        weeks: 5,
        overview: 'Partner credibly with Staff Engineers on system constraints and trade-offs.',
        topics: [
          {
            title: 'Sync vs Async Workflows & User-Facing Latency Budgets',
            hinglish: 'Kab 202 Accepted job queue chahiye vs synchronous 200 OK.',
            desc: 'Design clean UX for long-running imports, reports, and AI generations.',
            handsOn: 'Write product + technical spec for an async CSV bulk-import status tracker.',
            q: 'Why avoid holding open synchronous HTTP connections for 60-second bulk operations?',
            a: 'Gateways/browsers time out around 30–60s, tying up server sockets; async `202 Accepted` + polling/webhooks scale cleanly.'
          },
          {
            title: 'Consistency vs Availability & Cache Staleness UX',
            hinglish: 'Eventual consistency edge cases product design mein handle karein.',
            desc: 'Prevent users from seeing stale balances or missing just-created items after redirects.',
            handsOn: 'Identify 3 user journeys requiring strong read-after-write consistency vs eventual caching.',
            q: 'Where is a 5-second stale cache acceptable vs completely unacceptable?',
            a: 'Acceptable for analytics counts/recommendations; unacceptable for updated billing permissions or password resets.'
          },
          {
            title: 'Observability Requirements Inside PRDs',
            hinglish: 'Har feature PRD mein telemetry, SLIs aur alert thresholds.',
            desc: 'Ship features instrumented from day 1 for both business KPIs and p99 reliability.',
            handsOn: 'Add a 5-metric Observability & Alerting section to a payment checkout PRD.',
            q: 'Why specify instrumentation events inside the PRD before engineering starts?',
            a: 'Post-launch retrofitting delays insights by sprints and risks launching blind to silent funnel failures.'
          }
        ]
      },
      {
        title: 'Platform Strategy, Build-vs-Buy & Tech Debt',
        hinglishTitle: 'Internal Platform Customers, TCO & Reliability Roadmaps',
        weeks: 5,
        overview: 'Prioritize invisible foundational platform work alongside visible customer features.',
        topics: [
          {
            title: 'Build vs Buy vs Open-Source Decision Matrix',
            hinglish: 'Total Cost of Ownership (TCO), vendor lock-in aur time-to-market.',
            desc: 'Score engineering maintenance burden honestly over a 3-year horizon.',
            handsOn: 'Complete a Build vs Buy evaluation comparing managed Auth0/Clerk vs custom OAuth2.',
            q: 'Why do engineering teams chronically underestimate the true cost of "Build in-house"?',
            a: 'Teams count initial MVP sprint weeks while ignoring years of security patches, edge cases, and on-call maintenance.'
          },
          {
            title: 'Justifying Tech Debt & Platform Migrations Business-First',
            hinglish: 'Executives ko refactoring nahi, business risk aur velocity impact dikhayein.',
            desc: 'Frame migrations around outage reduction, onboarding speed, or cloud margin savings.',
            handsOn: 'Pitch a database upgrade/sharding project in terms of Q4 revenue protection and latency SLA.',
            q: 'Why does saying "Code is messy, we need 6 weeks to refactor" fail with leadership?',
            a: 'Leadership funds measurable business outcomes (fewer Sev-1s, faster future feature delivery, lower AWS spend).'
          },
          {
            title: 'Internal Developer Platform (IDP) Metrics (DORA)',
            hinglish: 'Deployment frequency, lead time aur developer satisfaction (NPS).',
            desc: 'Measure internal engineering teams’ productivity like external SaaS customers.',
            handsOn: 'Design a quarterly DevEx survey + DORA metrics dashboard for an internal CI platform.',
            q: 'What are the 4 DORA metrics?',
            a: 'Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Mean Time to Recovery (MTTR).'
          }
        ]
      },
      {
        title: 'Security, Compliance & Enterprise Readiness',
        hinglishTitle: 'SSO/SAML, RBAC, SOC-2 & Data Residency Specs',
        weeks: 4,
        overview: 'Unlock six-figure enterprise deals by designing compliance capabilities cleanly.',
        topics: [
          {
            title: 'Enterprise Auth: SAML SSO, SCIM & Granular RBAC',
            hinglish: 'B2B enterprise buyers ke liye non-negotiable security controls.',
            desc: 'Spec audit logs, custom roles, and automated SCIM employee offboarding.',
            handsOn: 'Write user stories & acceptance criteria for an Audit Log export + RBAC Matrix.',
            q: 'Why do enterprise security teams require SCIM alongside SAML SSO?',
            a: 'SSO handles login, whereas SCIM automatically revokes SaaS seats/access the moment an employee leaves HR directory.'
          },
          {
            title: 'Data Residency (EU/IN/US) & Multi-Tenant Isolation',
            hinglish: 'GDPR/DPDP compliance aur customer-managed encryption specs.',
            desc: 'Design regional storage routing without duplicating entire product codebases.',
            handsOn: 'Map regional tenant routing rules separating EU GDPR PII from US analytics.',
            q: 'What breaks if PII leaks into global error-tracking logs across regions?',
            a: 'Global centralized logs violate strict regional data-residency boundaries like EU GDPR or India RBI localization.'
          },
          {
            title: 'Technical PM Architecture & Strategy Mock Defense',
            hinglish: 'System design + product trade-offs crisp whiteboard walkthrough.',
            desc: 'Navigate deep engineering trade-offs while anchoring back to user ROI.',
            handsOn: 'Present a 10-minute end-to-end technical PRD for a multi-tenant notification service.',
            q: 'How does a great TPM partner with Engineering Managers vs Staff Engineers?',
            a: 'TPM owns the "Why, What, Outcomes, and Prioritization"; Engineering owns "How, Staffing, and Implementation Estimates".'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 28,
    id: 'ui-ux-designer',
    category: 'Product, Design & Strategy',
    title: 'UI/UX Designer',
    hinglishTitle: 'User Research, Wireframing, Figma Design Systems & Product Designer',
    salaryUSD: '$95,000 - $165,000 / year',
    salaryINR: '₹8,00,000 - ₹32,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Conduct usability tests, user journey mapping, and information architecture synthesis',
      'Design intuitive high-craft Figma prototypes, micro-interactions, and responsive flows',
      'Architect scalable Figma Component Libraries & Design Tokens with accessible contrast (WCAG AA)',
      'Partner closely with frontend engineers ensuring zero-friction handoff across all states (empty/error/loading)'
    ],
    skills: ['Figma Variables & Auto Layout', 'Design Systems & Tokens', 'User Flows & Wireframing', 'Usability Testing', 'WCAG Accessibility', 'Typography & Visual Hierarchy', 'AI / Copilot UX Patterns'],
    projects: ['End-to-End SaaS Onboarding Redesign & Usability Case Study', 'Multi-Theme Figma Design System with Dark/Light Tokens'],
    sectors: ['SaaS & Developer Tools', 'Consumer Mobile Apps', 'FinTech & Banking', 'E-Commerce', 'Design Agencies'],
    interviews: [
      {
        q: 'Walk through a design project where usability testing forced you to throw away your initial UI assumption.',
        a: 'Describe the original hypothesis, exact task completion failure/confusion observed in 5 usability sessions, how you simplified the mental model (reducing cognitive load/steps), and measurable improvement in completion rate or time-on-task.',
        hinglish: 'Portfolio mein dikhayein ki initial design user testing mein kahan fail hua, aapne friction kaise simplify ki, aur final completion metric kitna improve hua.'
      },
      {
        q: 'What edge states do junior designers often forget before handing off a Figma screen to frontend developers?',
        a: 'Empty states (first-time user), Skeleton/Loading states, Error & Retry recovery states, long/truncated localized text overflow, keyboard focus rings, and responsive 320px mobile wrapping.',
        hinglish: 'Sirf perfect happy-path screen nahi—empty state, loading skeleton, error retry, lamba text overflow aur mobile 320px layout hamesha design karke dena chahiye.'
      }
    ],
    youtube: [
      {
        channel: 'Mizko',
        url: 'https://www.youtube.com/@Mizko',
        playlist: 'Figma Masterclass, Design Systems & UX Case Studies',
        query: 'mizko figma design systems ux portfolio playlist',
        lang: 'English',
        phase: 2,
        why: 'High-craft Figma Variables, Auto Layout, and real-world SaaS design system workflows.'
      },
      {
        channel: 'Saptarshi Prakash',
        url: 'https://www.youtube.com/@saptarshipr',
        playlist: 'UI/UX Design Thinking, Indian App Teardowns & Careers',
        query: 'saptarshi prakash ui ux design thinking hindi',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Swiggy/Zeta Design Director sharing practical UX intuition, craft, and Indian product stories.'
      },
      {
        channel: 'Ansh Mehra',
        url: 'https://www.youtube.com/@AnshMehra',
        playlist: 'Complete UI/UX Design, Figma & AI UX Workflows',
        query: 'ansh mehra ui ux figma complete course',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Structured modern UI/UX fundamentals, typography, spacing grids, and storytelling.'
      }
    ],
    phases: [
      {
        title: 'UX Research, Information Architecture & Flows',
        hinglishTitle: 'User Flows, Card Sorting, Heuristics & Low-Fi Wireframes',
        weeks: 4,
        overview: 'Structure clear navigation and task flows before choosing colors or shadows.',
        topics: [
          {
            title: 'Nielsen’s 10 Usability Heuristics & Cognitive Load',
            hinglish: 'Hick’s Law, Fitts’s Law aur clear system feedback.',
            desc: 'Audit interfaces systematically for recognition over recall and error prevention.',
            handsOn: 'Perform a 10-heuristic UX audit of a complex booking checkout identifying 5 fixes.',
            q: 'Why is "Recognition rather than Recall" critical in complex dashboards?',
            a: 'Visible contextual hints and clear labels spare users from memorizing cryptic codes or hidden shortcuts.'
          },
          {
            title: 'Information Architecture & Happy + Unhappy User Flows',
            hinglish: 'Entry points, edge branches, permission denials aur recovery paths.',
            desc: 'Map complete end-to-end decision trees before opening high-fidelity frames.',
            handsOn: 'Map a multi-role invite + onboarding user flow including expired invite & error recovery.',
            q: 'Why wireframe in grayscale low-fidelity first?',
            a: 'Grayscale keeps feedback focused on hierarchy, copy, and flow rather than premature debates on button colors.'
          },
          {
            title: 'Moderated Usability Testing (5-User Rule)',
            hinglish: 'Silent observation—user ko guide kiye bina unka struggle dekhein.',
            desc: 'Write unbiased task scenarios uncovering mental-model mismatches in 1 afternoon.',
            handsOn: 'Write a 4-task usability test protocol avoiding leading UI terminology.',
            q: 'Why test with 5 target users early rather than 50 at the end?',
            a: '5 users uncover ~85% of major usability blockers cheaply so you can iterate before engineering builds.'
          }
        ]
      },
      {
        title: 'Visual Craft: Typography, Spacing & Color',
        hinglishTitle: '8pt Grids, Typographic Scale, Contrast & Light/Dark Polarity',
        weeks: 5,
        overview: 'Create crisp, breathable interfaces grounded in discipline rather than guesswork.',
        topics: [
          {
            title: 'Typographic Hierarchy & 8pt Spatial Rhythm',
            hinglish: 'Display vs body weights, line-height aur intentional whitespace.',
            desc: 'Separate headings, metadata, and dense tabular figures using clean typographic scale.',
            handsOn: 'Design an analytics card using 3 clear text tiers without heavy decorative boxes.',
            q: 'Why avoid shrinking body copy below 14px or jamming cards with zero padding?',
            a: 'Tight low-contrast layouts create visual fatigue and hurt scannability on laptops and phones.'
          },
          {
            title: 'Semantic Color Tokens & WCAG AA/AAA Contrast',
            hinglish: '60-30-10 balance, surface elevation aur accessible dark mode.',
            desc: 'Use desaturated dark slate surfaces and check 4.5:1 text contrast everywhere.',
            handsOn: 'Build a semantic palette (Surface, Elevated, Border, Accent, Success, Error) passing WCAG AA.',
            q: 'Why avoid pure #000000 black backgrounds with #FFFFFF neon text in Dark Mode?',
            a: 'Extreme contrast causes halation/eye strain and flattens elevation; deep slate steps communicate depth cleanly.'
          },
          {
            title: 'Data Tables, Forms & Micro-Copy Craft',
            hinglish: 'Inline validation, clear CTA verbs ("Save Changes" vs "OK").',
            desc: 'Design scannable tabular layouts (`tabular-nums`) and forgiving form validation.',
            handsOn: 'Redesign a dense multi-field settings form minimizing errors via smart defaults.',
            q: 'Why avoid placeholder-only form inputs without persistent visible labels?',
            a: 'Placeholders vanish the moment the user types, breaking memory and screen-reader accessibility.'
          }
        ]
      },
      {
        title: 'Figma Mastery, Variables & Design Systems',
        hinglishTitle: 'Auto Layout, Component Variants, Tokens & Dev Handoff',
        weeks: 5,
        overview: 'Build maintainable Figma component libraries synced cleanly with code tokens.',
        topics: [
          {
            title: 'Figma Auto Layout & Responsive Breakpoint Rules',
            hinglish: 'Hug vs Fill container rules taaki designs break na hon.',
            desc: 'Construct fluid cards and nav bars that adapt gracefully to localization & mobile widths.',
            handsOn: 'Build a responsive card list component scaling from 360px mobile to 1280px desktop.',
            q: 'Why use Auto Layout everywhere instead of manually dragging absolute X/Y groups?',
            a: 'Manual positioning breaks on any copy length edit and mirrors CSS Flexbox cleanly for engineers.'
          },
          {
            title: 'Figma Variables (Light/Dark Modes) & Component Variants',
            hinglish: 'Primitive vs Semantic tokens aur clean variant properties.',
            desc: 'Switch entire mockups between Light/Dark/Compact modes with a single variable toggle.',
            handsOn: 'Build a Button + Input component family supporting Default/Hover/Focus/Disabled/Error states.',
            q: 'Why separate Primitive tokens (`indigo-600`) from Semantic tokens (`btn-primary-bg`)?',
            a: 'Semantic aliases allow re-theming brand or dark mode themes globally without editing hundreds of screens.'
          },
          {
            title: 'Complete Engineering Handoff (All States & Motion)',
            hinglish: 'Empty, Loading, Error, Overflow specs + Dev Mode annotations.',
            desc: 'Eliminate ambiguity around focus rings, truncation, and modal dismissal.',
            handsOn: 'Annotate a feature handoff file covering every empty, skeleton, error, and mobile view.',
            q: 'How do you specify responsive truncation vs wrapping cleanly for developers?',
            a: 'Document `max-lines: 2 + ellipsis` or horizontal scroll rules explicitly on long dynamic strings.'
          }
        ]
      },
      {
        title: 'AI UX Patterns & High-Impact Portfolio Storytelling',
        hinglishTitle: 'Streaming/Citation UX, Case Studies & Design Critique',
        weeks: 4,
        overview: 'Design trustworthy AI workflows and present compelling outcome-driven portfolios.',
        topics: [
          {
            title: 'Designing Trustworthy AI & Copilot Experiences',
            hinglish: 'Streaming tokens, inline citations, undo aur confidence cues.',
            desc: 'Avoid blank chatbots when structured controls, diffs, and grounded citations convert faster.',
            handsOn: 'Design an AI document editor UX offering side-by-side diff accept/reject controls.',
            q: 'Why give users granular "Accept / Regenerate / Undo" controls on AI actions?',
            a: 'AI outputs are probabilistic; low-friction undo preserves human agency and trust.'
          },
          {
            title: 'Writing Crisp Outcome-Driven UX Case Studies',
            hinglish: 'Slide decks mein sirf final UI nahi—decisions, trade-offs aur impact.',
            desc: 'Tell a tight 5-minute story: Problem -> Constraints -> Key Pivot -> Outcome Metrics.',
            handsOn: 'Outline a 6-section case study emphasizing why rejected explorations failed.',
            q: 'Why do senior hiring managers reject portfolios filled only with pretty Dribbble shots?',
            a: 'Pretty mockups show visual styling, not user empathy, constraint navigation, or product impact.'
          },
          {
            title: 'Whiteboard Challenge & Design Critique Fluency',
            hinglish: 'Live feedback lena aur constraints explore karna seekhein.',
            desc: 'Lead collaborative 30-minute whiteboard design critiques smoothly.',
            handsOn: 'Run a 20-minute whiteboard flow designing an accessible smart parking locator.',
            q: 'How should you respond in a Design Critique when someone dislikes a layout?',
            a: 'Ask clarifying questions anchored in user goals and constraints rather than defending ego.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 29,
    id: 'business-systems-analyst',
    category: 'Product, Design & Strategy',
    title: 'Business / Systems Analyst',
    hinglishTitle: 'Requirements Engineering, BPMN Process Modeling & SQL Systems Analyst',
    salaryUSD: '$85,000 - $140,000 / year',
    salaryINR: '₹7,00,000 - ₹24,00,000+ / year',
    demandLevel: 'High',
    responsibilities: [
      'Translate ambiguous stakeholder business rules into crystal-clear BRDs, FRDs, and User Stories',
      'Model complex operational workflows (BPMN 2.0), state diagrams, and data flow mappings',
      'Query relational SQL databases to validate edge cases, migration rules, and UAT acceptance',
      'Bridge Finance/Ops/Legal stakeholders with Engineering and QA during enterprise rollouts'
    ],
    skills: ['BRD / FRD & User Stories', 'BPMN 2.0 Process Mapping', 'SQL Querying & Data Mapping', 'API Payload Analysis (JSON/XML)', 'UAT Test Plans & Acceptance', 'ERP / CRM Domain Knowledge', 'Gap & Impact Analysis'],
    projects: ['Order-to-Cash BPMN Process Redesign & ERP Data Mapping Spec', 'Regulatory Compliance UAT Matrix & SQL Reconciliation Pack'],
    sectors: ['FinTech & Banking', 'Enterprise IT & ERP (SAP/Salesforce)', 'Healthcare Systems', 'Supply Chain & Logistics', 'Insurance & GovTech'],
    interviews: [
      {
        q: 'How do you handle conflicting requirements from Finance, Sales, and Operations stakeholders?',
        a: 'Facilitate a structured workshop anchoring decisions on measurable business priority/compliance constraints, surface exact cost/timeline trade-offs, document agreed rules cleanly with sign-off, and escalate unresolved policy conflicts to the business sponsor.',
        hinglish: 'Sabko ek saath baithakar compliance aur ROI priority ke base par trade-offs dikhate hain, aur decision ko formal sign-off mein lock karte hain.'
      },
      {
        q: 'What is the difference between Functional Requirements (FR) and Non-Functional Requirements (NFR)?',
        a: 'Functional requirements specify WHAT the system must do (e.g., calculate GST, export CSV, send invoice). Non-Functional requirements define HOW WELL it must behave (latency < 300ms, 99.9% uptime, GDPR encryption, audit retention).',
        hinglish: 'Functional matlab system KYA karega (e.g. invoice generate), Non-Functional matlab KITNA fast, secure aur reliable hoga (SLA, security, audit logs).'
      }
    ],
    youtube: [
      {
        channel: 'Bridging the Gap (Laura Brandenburg)',
        url: 'https://www.youtube.com/@BridgingtheGapBA',
        playlist: 'Business Analysis Requirements, Process Maps & Interviews',
        query: 'bridging the gap business analyst requirements process',
        lang: 'English',
        phase: 1,
        why: 'Practical structured elicitation, BRD/use-case clarity, and stakeholder management.'
      },
      {
        channel: 'Alex The Analyst',
        url: 'https://www.youtube.com/@AlexTheAnalyst',
        playlist: 'SQL, Excel & Data Validation Skills for Analysts',
        query: 'alex the analyst sql excel data validation playlist',
        lang: 'English',
        phase: 2,
        why: 'Essential hands-on SQL joins, Excel lookups, and data verification skills.'
      },
      {
        channel: 'Codebasics',
        url: 'https://www.youtube.com/@codebasics',
        playlist: 'Business Domain Analytics & SQL Case Studies',
        query: 'codebasics sql business domain analytics',
        lang: 'English',
        phase: 2,
        why: 'Bridges business domain metrics cleanly with technical SQL & BI validation.'
      }
    ],
    phases: [
      {
        title: 'Requirements Elicitation & Process Modeling',
        hinglishTitle: 'Stakeholder Interviews, As-Is/To-Be & BPMN 2.0 Diagrams',
        weeks: 4,
        overview: 'Uncover hidden business edge cases and map clean end-to-end operational flows.',
        topics: [
          {
            title: 'Structured Elicitation Workshops & Root-Cause Analysis',
            hinglish: 'Solution-jumping rokein—5 Whys se real operational gap nikalein.',
            desc: 'Translate "We want a new button" into underlying business rules and constraints.',
            handsOn: 'Run a 5-Whys analysis turning a vague Ops spreadsheet request into clear functional goals.',
            q: 'Why should an analyst dig behind a stakeholder’s suggested UI solution?',
            a: 'Stakeholders diagnose symptoms with point solutions; understanding the true business goal reveals simpler fixes.'
          },
          {
            title: 'BPMN 2.0 Swimlanes & State Transition Diagrams',
            hinglish: 'Swimlanes se cross-team handoffs, exceptions aur SLA delays dikhayein.',
            desc: 'Document happy paths alongside cancellation, refund, and timeout exception states.',
            handsOn: 'Draw an Order Lifecycle state machine (Draft -> Pending -> Paid -> Shipped -> Refunded).',
            q: 'Why are Swimlane diagrams effective for spotting enterprise delays?',
            a: 'They make cross-department handoff bottlenecks and duplicate manual re-entries visually obvious.'
          },
          {
            title: 'Gap Analysis (As-Is vs To-Be Systems)',
            hinglish: 'Current manual/legacy state vs target automated architecture gaps.',
            desc: 'Catalog missing fields, manual Excel workarounds, and regulatory compliance gaps.',
            handsOn: 'Create a 10-row As-Is vs To-Be gap assessment table for customer KYC onboarding.',
            q: 'What risks arise from skipping As-Is legacy discovery before writing new specs?',
            a: 'Hidden undocumented compliance rules and critical legacy workarounds get silently broken at launch.'
          }
        ]
      },
      {
        title: 'Systems Integration, APIs & SQL Data Mapping',
        hinglishTitle: 'Data Dictionaries, Source-to-Target Mapping & JSON/SQL',
        weeks: 5,
        overview: 'Speak fluently with backend engineers across schemas, payloads, and data migrations.',
        topics: [
          {
            title: 'Source-to-Target Data Mapping & Data Dictionaries',
            hinglish: 'CRM se ERP data sync ke liye field types, nulls aur enum mappings.',
            desc: 'Prevent silent truncation and timezone bugs during system integrations.',
            handsOn: 'Build a 12-field Source-to-Target mapping sheet including nullable, ISO-8601, and transform rules.',
            q: 'Why must every data mapping spec state timezone handling and rounding rules explicitly?',
            a: 'Mismatching UTC vs local dates or half-up vs banker rounding causes financial reconciliation breaks.'
          },
          {
            title: 'SQL Verification Queries & Edge-Case Auditing',
            hinglish: 'Dev ne sahi data migrate kiya ya nahi—SQL se khud verify karein.',
            desc: 'Write LEFT JOIN orphan checks, duplicate group-by checks, and total reconciliations.',
            handsOn: 'Write SQL queries detecting orphan child invoices and duplicate customer tax IDs.',
            q: 'How does an Analyst quickly spot orphan foreign-key records using SQL?',
            a: '`LEFT JOIN parent` filtering `WHERE parent.id IS NULL` immediately surfaces unlinked child records.'
          },
          {
            title: 'Reading REST API Specs (OpenAPI/Swagger & JSON)',
            hinglish: 'API contract limits, error codes aur webhook retry expectations.',
            desc: 'Verify whether vendor APIs actually provide every field business stakeholders expect.',
            handsOn: 'Inspect a sample REST JSON payload and identify 3 missing business attributes early.',
            q: 'Why inspect vendor API docs BEFORE promising business stakeholders real-time sync?',
            a: 'Many vendor APIs lack webhooks, cap rate limits low, or omit required tax/audit fields.'
          }
        ]
      },
      {
        title: 'CRISP Specs, User Stories & Non-Functional Rigor',
        hinglishTitle: 'Given-When-Then Acceptance Criteria, NFRs & Traceability',
        weeks: 4,
        overview: 'Write unambiguous Given-When-Then scenarios leaving zero room for guesswork.',
        topics: [
          {
            title: 'Gherkin (Given-When-Then) Acceptance Criteria',
            hinglish: 'Testable rules jo QA seedha test cases mein convert kar sake.',
            desc: 'Cover boundary values (0, negative, max length, expired tokens) explicitly.',
            handsOn: 'Write 5 Given-When-Then acceptance criteria covering partial refunds and promo codes.',
            q: 'What makes an Acceptance Criterion "Testable" vs vague?',
            a: 'Clear measurable inputs and exact expected output/state changes ("discount caps at ₹500") rather than "works fast and accurately".'
          },
          {
            title: 'Non-Functional Requirements (Security, Audit, Scale)',
            hinglish: 'Retention years, RBAC matrix, concurrency aur disaster RTO/RPO.',
            desc: 'Ensure compliance, logging, and peak-load expectations are documented upfront.',
            handsOn: 'Create a Roles & Permissions CRUD matrix across Admin, Manager, Analyst, and Auditor.',
            q: 'Why define peak concurrent load expectations in NFRs early?',
            a: 'Month-end payroll or tax deadlines create 20x spikes that architectural design must handle upfront.'
          },
          {
            title: 'Requirements Traceability Matrix (RTM) & Change Control',
            hinglish: 'Scope creep manage karne ke liye impact assessment discipline.',
            desc: 'Link every business objective -> spec -> test case cleanly through UAT.',
            handsOn: 'Trace a mid-project tax rule change across affected schemas, UI screens, and test cases.',
            q: 'How does a Traceability Matrix protect large enterprise launches?',
            a: 'It proves every contracted regulatory and business rule has matching tested implementation before go-live.'
          }
        ]
      },
      {
        title: 'UAT Leadership, Cutover & Stakeholder Sign-Off',
        hinglishTitle: 'UAT Test Scripts, Defect Triage & Production Go-Live',
        weeks: 4,
        overview: 'Drive clean User Acceptance Testing and smooth enterprise production cutovers.',
        topics: [
          {
            title: 'UAT Planning, Business Scenarios & Defect Triage',
            hinglish: 'Severity vs Priority classify karke release blockers clear karein.',
            desc: 'Guide non-technical business testers with realistic synthetic test packs and step checklists.',
            handsOn: 'Create a 10-case UAT signoff script with Severity P1–P4 release gate definitions.',
            q: 'Give an example of High Severity + Low Priority vs Low Severity + High Priority bugs.',
            a: 'Crash in a rare yearly admin tool = High Sev/Low Pri; misspelled brand logo on homepage = Low Sev/High Pri.'
          },
          {
            title: 'Data Migration Cutover & Parallel Run Validation',
            hinglish: 'Old vs New system parallel totals match karke cutover approve karein.',
            desc: 'Reconcile ledger sums, row counts, and permission parity before decommissioning legacy.',
            handsOn: 'Write a 6-point Legacy-to-New cutover verification & rollback checklist.',
            q: 'Why run new and legacy billing systems in parallel for one cycle when possible?',
            a: 'Comparing real outputs across both systems exposes subtle business-rule discrepancies safely before sole reliance.'
          },
          {
            title: 'Training Guides, Hypercare & Post-Launch KPI Review',
            hinglish: 'Adoption tracking aur post-launch friction backlog prioritization.',
            desc: 'Measure whether automated processes actually cut manual effort post-launch.',
            handsOn: 'Draft a 2-week post-go-live Hypercare triage tracker template.',
            q: 'Why does a Business Analyst’s job continue for 2–4 weeks after production go-live?',
            a: 'Real users hit unforeseen operational edge cases requiring rapid workarounds, training tweaks, and Phase-2 backlog tuning.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 30,
    id: 'technology-consultant',
    category: 'Product, Design & Strategy',
    title: 'Technology Consultant',
    hinglishTitle: 'Digital Transformation, Cloud & AI Strategy Technology Consultant',
    salaryUSD: '$115,000 - $195,000 / year',
    salaryINR: '₹14,00,000 - ₹40,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Advise enterprise CXOs on cloud modernization, AI adoption, ERP/CRM selection, and tech ROI',
      'Lead rapid 4-week technical due-diligence diagnostics uncovering bottlenecks and quick wins',
      'Structure clear Pyramid-Principle executive decks, RFPs, TCO business cases, and transformation roadmaps',
      'De-risk multi-vendor implementations balancing governance, change management, and engineering velocity'
    ],
    skills: ['Enterprise Architecture Literacy', 'Executive Storytelling (Minto)', 'Business Case & ROI Modeling', 'Vendor Selection & RFPs', 'Cloud & AI Transformation Strategy', 'Risk & Change Management', 'Workshop Facilitation'],
    projects: ['Enterprise GenAI Adoption Roadmap & ROI Business Case', 'Legacy Monolith Cloud Modernization Assessment Deck'],
    sectors: ['MBB Digital / Big-4 Tech Consulting', 'Boutique Cloud/AI Consultancies', 'Enterprise Software Advisory', 'Private Equity Tech Due Diligence'],
    interviews: [
      {
        q: 'How do you structure an executive recommendation using the Pyramid Principle when advising a skeptical CIO?',
        a: 'Lead immediately with the Governing Conclusion/Recommendation first ("We recommend migrating billing off legacy mainframe over 12 months saving $4.2M/yr"), followed by 3 mutually exclusive supporting pillars (Cost, Risk, Timeline), each backed by verifiable data below.',
        hinglish: 'Executive ke saamne pehle clear recommendation aur ROI headline rakhein, phir 3 structured pillars (Cost, Risk, Speed) aur niche supporting data dikhayein.'
      },
      {
        q: 'An enterprise client wants to "add GenAI everywhere" in 60 days without clear use cases. How do you guide them?',
        a: 'Run a 2-week value-vs-feasibility triage: score candidate workflows on data readiness, compliance risk, and measurable hours/cost saved; kill risky vanity chatbots and launch 1–2 scoped high-ROI pilots (like internal RAG support search) with clear KPIs.',
        hinglish: 'Sab jagah blind AI lagane ke bajay Data Readiness aur ROI matrix banayein, aur 1-2 high-impact safe pilots (jaise internal knowledge search) se measurable value prove karein.'
      }
    ],
    youtube: [
      {
        channel: 'Consulting Prep / Firm Learning',
        url: 'https://www.youtube.com/@FirmLearning',
        playlist: 'Pyramid Principle, Executive Slides & Consulting Structuring',
        query: 'firm learning pyramid principle consulting slides',
        lang: 'English',
        phase: 1,
        why: 'Teaches crisp MECE problem structuring, executive deck layout, and client communication.'
      },
      {
        channel: 'ByteByteGo',
        url: 'https://www.youtube.com/@ByteByteGo',
        playlist: 'Modern Cloud, Microservices & AI Architecture Overview',
        query: 'bytebytego enterprise cloud architecture overview',
        lang: 'English',
        phase: 2,
        why: 'Fast visual literacy across APIs, data lakes, event buses, and AI infrastructure.'
      },
      {
        channel: 'The Product Folks',
        url: 'https://www.youtube.com/@TheProductFolks',
        playlist: 'Tech Strategy, Case Interviews & Digital Growth',
        query: 'the product folks strategy case interview india',
        lang: 'Hindi / Hinglish',
        phase: 3,
        why: 'Practical business-case thinking grounded in real Indian & global tech markets.'
      }
    ],
    phases: [
      {
        title: 'MECE Problem Structuring & Discovery Audits',
        hinglishTitle: 'Issue Trees, Tech Due Diligence & Executive Interviews',
        weeks: 4,
        overview: 'Break ambiguous multi-million-dollar enterprise tech problems into clear workstreams.',
        topics: [
          {
            title: 'MECE Issue Trees & Hypothesis-Driven Discovery',
            hinglish: 'Mutually Exclusive, Collectively Exhaustive problem breakdown.',
            desc: 'Avoid boiling the ocean by forming sharp testable hypotheses in Week 1.',
            handsOn: 'Build an MECE issue tree diagnosing why a bank’s software release cycle takes 4 months.',
            q: 'What does MECE mean and why do consultancies swear by it?',
            a: 'Mutually Exclusive, Collectively Exhaustive guarantees zero overlap and zero missed root causes.'
          },
          {
            title: 'Rapid Technical Architecture & Team Assessment',
            hinglish: '2 weeks mein CI/CD, cloud waste, tech debt aur skills audit.',
            desc: 'Interview architects, inspect DORA metrics, and spot single points of failure quickly.',
            handsOn: 'Draft a 15-question Technical Due Diligence audit covering infra, security, and release velocity.',
            q: 'Why check deployment frequency and test coverage alongside talking to VPs?',
            a: 'Engineering telemetry reveals real operational friction that slide decks often gloss over.'
          },
          {
            title: 'Stakeholder Mapping & Difficult Workshop Alignment',
            hinglish: 'Sponsors, blockers aur cross-silo politics navigate karein.',
            desc: 'Build consensus cleanly across Legal, Finance, IT Ops, and Business lines.',
            handsOn: 'Create a Power-vs-Interest stakeholder alignment plan for a CRM migration.',
            q: 'How do you handle a key department lead quietly sabotaging a new platform rollout?',
            a: 'Meet 1-on-1 to surface their underlying incentive/fear (job impact, loss of control) and incorporate clear wins for them.'
          }
        ]
      },
      {
        title: 'Cloud, Data & Enterprise AI Advisory Fluency',
        hinglishTitle: 'Modernization Patterns, Data Lakes & Responsible AI Pilots',
        weeks: 5,
        overview: 'Evaluate modern tech stacks objectively without falling for vendor hype.',
        topics: [
          {
            title: 'Cloud Modernization 6Rs (Rehost to Refactor)',
            hinglish: 'Lift-and-Shift kab sasta padta hai aur kab cloud-native refactor zaroori hai.',
            desc: 'Avoid naive lift-and-shift traps that triple AWS bills without improving agility.',
            handsOn: 'Score 5 legacy apps on Business Value vs Technical Complexity into 6R buckets.',
            q: 'Why can blindly lifting-and-shifting legacy Oracle/VM workloads to cloud increase annual spend?',
            a: 'On-demand 24/7 cloud VMs cost more than amortized hardware unless refactored for autoscaling/managed services.'
          },
          {
            title: 'AI Opportunity Portfolio & Data Readiness Gates',
            hinglish: 'Quick wins vs transformative AI bets with clean RAG/governance.',
            desc: 'Rank enterprise AI initiatives by Feasibility, Compliance Risk, and Net Financial Impact.',
            handsOn: 'Score 6 enterprise AI use cases onto a 2x2 Value vs Feasibility consulting matrix.',
            q: 'Why do 70%+ of enterprise AI pilots stall before production?',
            a: 'Messy siloed data, missing evaluation benchmarks, security blockers, and unclear ROI owners.'
          },
          {
            title: 'Vendor Selection Scorecards & RFP Governance',
            hinglish: 'Weighted objective scorecards beyond glossy sales demos.',
            desc: 'Demand live sandbox PoCs using real client edge-case data before signing contracts.',
            handsOn: 'Build a weighted vendor evaluation scorecard for Cloud Data Warehouses.',
            q: 'Why insist on testing vendor PoCs using messy anonymized client data rather than vendor demo data?',
            a: 'Vendor demo datasets hide edge-case latency, dirty schema handling, and integration limits.'
          }
        ]
      },
      {
        title: 'Financial ROI Modeling & Transformation Roadmaps',
        hinglishTitle: 'NPV/Payback Period, FinOps & Phased Delivery Plans',
        weeks: 4,
        overview: 'Turn engineering proposals into CFO-approved multi-quarter transformation roadmaps.',
        topics: [
          {
            title: '3-Year TCO, CapEx/OpEx & Payback Period Modeling',
            hinglish: 'Cloud shift, licensing aur FTE savings ko CFO math mein translate karein.',
            desc: 'Model one-time migration costs, parallel run overlap, and steady-state savings cleanly.',
            handsOn: 'Build a 3-year cashflow ROI table showing migration cost vs payback month.',
            q: 'Why must migration business cases include "Bubble Costs" (running old + new simultaneously)?',
            a: 'During 6-month transitions, companies pay for both legacy licenses AND new cloud infra before legacy shuts down.'
          },
          {
            title: 'Sequencing Wave-1 Quick Wins vs Wave-2 Core Platforms',
            hinglish: 'Self-funding roadmaps—early savings se later phases fund karein.',
            desc: 'Deliver tangible value inside Quarter 1 to sustain executive sponsorship.',
            handsOn: 'Sequence a 12-month modernization roadmap into 3 deliverable waves with exit criteria.',
            q: 'Why avoid multi-year "Big Bang" cutovers with zero intermediate releases?',
            a: 'Market priorities shift and risk compounds silently; iterative waves deliver value early and de-risk delivery.'
          },
          {
            title: 'Organizational Change Management (ADKAR) & Enablement',
            hinglish: 'Sirf tool ship mat karein—logon ke workflows aur incentives adapt karein.',
            desc: 'Pair every software rollout with champions networks, training, and updated KPIs.',
            handsOn: 'Design an enablement & adoption scorecard tracking weekly active usage post-launch.',
            q: 'What causes brand-new expensive enterprise SaaS tools to sit abandoned after launch?',
            a: 'Lack of workflow integration, missing role training, and legacy incentives rewarding old habits.'
          }
        ]
      },
      {
        title: 'Executive Storytelling & Consulting Case Prep',
        hinglishTitle: 'Action Titles, Minto Pyramid Slides & Live Case Defense',
        weeks: 4,
        overview: 'Communicate complex technical trade-offs crisply to boards and C-suite.',
        topics: [
          {
            title: 'Minto Pyramid & "Action Title" Executive Slides',
            hinglish: 'Har slide ka title poora takeaway bole—descriptive headers nahi.',
            desc: 'Replace "Architecture Overview" titles with "Event-Driven Microservices Cut Checkout Latency 62%".',
            handsOn: 'Rewrite 5 weak descriptive slide titles into sharp data-backed action titles.',
            q: 'How can a busy CEO read your entire 15-slide recommendation in 90 seconds?',
            a: 'Reading strictly the bold Action Titles top-to-bottom tells the complete logical story.'
          },
          {
            title: 'Market Sizing & Tech Strategy Case Drills',
            hinglish: 'Clean assumptions, top-down/bottom-up math aur sanity checks.',
            desc: 'Size cloud/AI markets and diagnose enterprise profitability problems cleanly.',
            handsOn: 'Walk through a 15-minute bottom-up TAM calculation for Indian SMB AI accounting tools.',
            q: 'Why state assumptions explicitly before multiplying numbers in a sizing case?',
            a: 'Clear assumptions let interviewers follow logic cleanly and adjust levers collaboratively.'
          },
          {
            title: 'Scope Defense & Executive Q&A Poise',
            hinglish: 'Difficult "Why is this taking 6 months?" questions ko calmly handle karein.',
            desc: 'Anchor scope/timeline trade-offs objectively without defensiveness.',
            handsOn: 'Draft crisp 60-second executive answers to 3 tough budget/timeline pushbacks.',
            q: 'What should a consultant say when asked a factual question they don’t know in a boardroom?',
            a: 'Never bluff—state what is known, clarify the constraint, and commit an exact timestamp to verify and reply.'
          }
        ]
      }
    ]
  })
];
