import { buildCareerTrack } from './careerCurriculumBuilder';
import { TechCareerTrack } from '../types';

export const CAREERS_BLOCK_4: TechCareerTrack[] = [
  buildCareerTrack({
    rank: 31,
    id: 'technical-program-manager',
    category: 'Product, Design & Strategy',
    title: 'Technical Program / Project Manager',
    hinglishTitle: 'Cross-Team Execution, Architecture Dependency & Delivery TPM',
    salaryUSD: '$135,000 - $215,000 / year',
    salaryINR: '₹20,00,000 - ₹50,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Coordinate multi-quarter cross-functional programs spanning Platform, Mobile, Security, and Infra teams',
      'Identify critical-path architectural dependencies, single points of failure, and RAID risks early',
      'Lead large-scale cloud migrations, security remediations, and zero-downtime platform cutovers',
      'Run blameless program status cadences giving VPs transparent red/amber/green predictability'
    ],
    skills: ['Critical Path & Dependency Mapping', 'System Architecture Literacy', 'Risk & Mitigation (RAID Logs)', 'Agile / Program Governance', 'Executive Reporting & Escalation', 'Launch & Cutover Readiness', 'Capacity & Resource Planning'],
    projects: ['12-Team Cloud Region Migration Program Plan & Cutover Runbook', 'Enterprise SOC-2 / Zero-Downtime API v2 Deprecation Program'],
    sectors: ['Big Tech (FAANG/Cloud)', 'FinTech Infrastructure', 'Autonomous Vehicles & Hardware', 'Enterprise SaaS', 'AI Platform Orgs'],
    interviews: [
      {
        q: 'A critical upstream API team slips their delivery by 4 weeks, threatening your multi-team launch. Walk through your exact next 48 hours.',
        a: '1) Meet both teams immediately to validate if partial/mocked contract stubs decouple downstream integration, 2) Check critical path buffers & scope-cut options (feature-flag phase 2), 3) Document updated options + trade-offs, and 4) Escalate clearly with a recommended decision to leadership instead of hiding silent slippage.',
        hinglish: 'Panic ki jagah check karein kya API contract stub/mock se downstream testing continue ho sakti hai, scope split options banayein aur leadership ko clear trade-off options ke saath early escalate karein.'
      },
      {
        q: 'How do you keep a status report honest ("Amber" or "Red") in a culture that pressures teams to report "Green"?',
        a: 'Tie RAG status strictly to objective milestone exit criteria (e.g., load-test pass rate, open Sev-1 blockers) rather than gut feelings, and pair every Amber/Red flag immediately with concrete owners, mitigation actions, and exact unblock asks.',
        hinglish: 'Gut feeling ki jagah objective exit criteria par RAG status rakhein aur har Red/Amber ke saath exact mitigation plan + unblock ask likhein.'
      }
    ],
    youtube: [
      {
        channel: 'Exponent',
        url: 'https://www.youtube.com/@tryexponent',
        playlist: 'FAANG Technical Program Manager (TPM) Interview Prep',
        query: 'exponent technical program manager interview prep',
        lang: 'English',
        phase: 2,
        why: 'Shows exact expectations for FAANG TPM system design, program execution, and retrospective rounds.'
      },
      {
        channel: 'Mario Gerard / Program Leadership',
        url: 'https://www.youtube.com/@MarioGerard',
        playlist: 'Technical Program Management Execution & Architecture',
        query: 'mario gerard technical program manager playlist',
        lang: 'English',
        phase: 1,
        why: 'Deep practical lessons on cross-org dependency graphs, RAID logs, and technical credibility.'
      },
      {
        channel: 'ByteByteGo',
        url: 'https://www.youtube.com/@ByteByteGo',
        playlist: 'Distributed Systems Concepts for TPM Architecture Rounds',
        query: 'bytebytego distributed systems architecture',
        lang: 'English',
        phase: 3,
        why: 'Equips TPMs to spot architectural coupling, scaling bottlenecks, and migration risks immediately.'
      }
    ],
    phases: [
      {
        title: 'Program Decomposition & Dependency Graphs',
        hinglishTitle: 'Work Breakdown Structures, Critical Path & Cross-Team Contracts',
        weeks: 4,
        overview: 'Turn giant ambiguous org goals into clear, decoupled cross-team milestones.',
        topics: [
          {
            title: 'Critical Path Method (CPM) & Dependency Mapping',
            hinglish: 'Kaunsa delay poori launch date push karega—critical chain identify karein.',
            desc: 'Map upstream API locks, security reviews, and app-store review gates onto one visual timeline.',
            handsOn: 'Map a 10-workstream cross-team launch graph flagging the zero-slack Critical Path.',
            q: 'What is Float / Slack on a program task, and why focus daily check-ins strictly on zero-float tasks?',
            a: 'Float is how long a task can slip without delaying launch; zero-float tasks directly dictate final ship date.'
          },
          {
            title: 'Interface Contracts & Mock-First Parallel Execution',
            hinglish: 'API schema Week 1 mein freeze karke teams ko parallel unblock karein.',
            desc: 'Break sequential waterfalls by locking OpenAPI/Protobuf schemas early.',
            handsOn: 'Write a cross-team API contract freeze milestone checklist preventing integration thrash.',
            q: 'How do interface contract mocks cut multi-team delivery duration in half?',
            a: 'Frontend, Mobile, and QA develop against deterministic stubs simultaneously instead of waiting idle for backend completion.'
          },
          {
            title: 'RACI Matrix & Escalation Paths',
            hinglish: 'Har decision ke liye ek single Decider/Accountable owner lock karein.',
            desc: 'Eliminate "everyone thought someone else owned it" launch gaps cleanly.',
            handsOn: 'Build an 8-row Launch Readiness RACI separating Accountable vs Consulted cleanly.',
            q: 'Why must every RACI row have strictly ONE Accountable (A) owner?',
            a: 'Shared accountability dilutes ownership so stalled blockers go unresolved.'
          }
        ]
      },
      {
        title: 'Risk Management (RAID), Scope & Predictability',
        hinglishTitle: 'RAID Logs, Premortems & Honest RAG Reporting',
        weeks: 5,
        overview: 'Spot launch killers weeks in advance using structured premortems and risk triggers.',
        topics: [
          {
            title: 'Running Launch Premortems & Living RAID Logs',
            hinglish: 'Launch se pehle sochein: "3 months baad ye migration fail kaise hui?"',
            desc: 'Track Risks, Assumptions, Issues, and Dependencies with clear probability, impact, and triggers.',
            handsOn: 'Build a 10-item RAID log with concrete mitigation triggers for a billing migration.',
            q: 'Difference between a Risk and an Issue in program governance?',
            a: 'A Risk is a potential future problem that can still be mitigated; an Issue has already materialized and needs active recovery.'
          },
          {
            title: 'Engineering Capacity, Velocity & Buffer Math',
            hinglish: 'On-call, holidays aur unknown bugs ke liye realistic 20% buffer rakhein.',
            desc: 'Model team throughput realistically accounting for support load and code review bandwidth.',
            handsOn: 'Calculate realistic sprint delivery capacity across 3 teams factoring PTO + on-call rotation.',
            q: 'Why do 100%-allocated engineering schedules always miss target dates?',
            a: 'Unplanned prod incidents, PR reviews, and integration surprises consume 15–25% of real engineering weeks.'
          },
          {
            title: 'Crisp Executive Weekly Status & Decision Memos',
            hinglish: '1-page TL;DR memos: Status, Top Blockers, Decisions Needed.',
            desc: 'Keep VPs informed in 60 seconds without dragging engineers into status meetings.',
            handsOn: 'Write a concise 200-word weekly program update highlighting an Amber dependency + fix.',
            q: 'When should a TPM escalate a blocker to leadership?',
            a: 'Only after aligning engineering leads on facts and bringing concrete trade-off options requiring executive authorization.'
          }
        ]
      },
      {
        title: 'Technical Credibility & Cutover Engineering',
        hinglishTitle: 'Data Migrations, GameDays, Feature Flags & Rollbacks',
        weeks: 5,
        overview: 'Lead complex technical rollouts and disaster drills alongside Staff Engineers.',
        topics: [
          {
            title: 'Zero-Downtime Cutover & Rollback Runbooks',
            hinglish: 'Minute-by-minute migration script + Go/No-Go checkpoint gates.',
            desc: 'Verify dry-run timings, DB snapshot checkpoints, and explicit rollback abort deadlines.',
            handsOn: 'Draft a minute-by-minute production cutover runbook with explicit rollback triggers.',
            q: 'Why define a strict "Point of No Return" / Abort Deadline inside every cutover runbook?',
            a: 'Without a clear abort timestamp, tired teams keep pushing forward past maintenance windows into catastrophic outages.'
          },
          {
            title: 'GameDays, Load Testing & Launch Readiness Reviews',
            hinglish: 'Scale tests, pager drills aur alert verification pre-launch.',
            desc: 'Run structured Operational Readiness Reviews (ORR) validating observability and runbooks.',
            handsOn: 'Build a 12-item Operational Readiness Review checklist required before GA launch.',
            q: 'What does an Operational Readiness Review (ORR) catch before major traffic launches?',
            a: 'Missing dashboards, unconfigured alerts, single points of failure, and untested failover scripts.'
          },
          {
            title: 'Deprecation & Platform Adoption Programs',
            hinglish: '50 internal squads ko v1 se v2 platform par cleanly migrate karwayein.',
            desc: 'Combine automated codemods, migration office hours, and burndown leaderboards.',
            handsOn: 'Design an automated migration tracker + burndown plan across 25 service owners.',
            q: 'Why do platform deprecation programs stall when teams only send Slack announcements?',
            a: 'Product squads prioritize roadmap goals; self-serve codemods, clear deadlines, and VP sponsorship drive completion.'
          }
        ]
      },
      {
        title: 'TPM System Design, Retrospectives & Leadership',
        hinglishTitle: 'Org Scaling, Blameless Retros & TPM Mock Rounds',
        weeks: 4,
        overview: 'Elevate organizational velocity and excel in senior TPM interviews.',
        topics: [
          {
            title: 'Conway’s Law & Cross-Org Communication Loops',
            hinglish: 'Team boundaries system architecture mirror karte hain—clean interfaces banayein.',
            desc: 'Spot organizational friction causing duplicated services or slow PR handoffs.',
            handsOn: 'Diagnose a cross-team bottleneck where 4 squads touch one shared monolith repo.',
            q: 'How does Conway’s Law influence multi-team program risk?',
            a: 'Organizations design systems mirroring their own communication structure; unclear team ownership produces tangled brittle modules.'
          },
          {
            title: 'Blameless Program Retrospectives',
            hinglish: 'Post-launch systemic process upgrades without finger-pointing.',
            desc: 'Extract concrete tool/process upgrades after major launches so mistakes never repeat.',
            handsOn: 'Structure a 45-minute cross-team post-launch retro capturing 3 concrete systemic changes.',
            q: 'How do you keep retrospectives from becoming venting sessions with zero follow-through?',
            a: 'Limit action items to top 2–3 highest-leverage changes, assign single owners, and review completion next sprint.'
          },
          {
            title: 'TPM Program Execution & Architecture Mock Interviews',
            hinglish: 'Program sense, trade-off clarity aur technical depth demonstration.',
            desc: 'Balance technical system constraints smoothly with risk, scope, and timeline levers.',
            handsOn: 'Present a 15-minute end-to-end program execution plan for global multi-region rollout.',
            q: 'How does a TPM interview differ from a pure Software Engineer system design round?',
            a: 'TPM rounds probe operational risks, migration sequencing, observability, and cross-team dependencies alongside architecture.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 32,
    id: 'qa-test-automation-engineer',
    category: 'Software & Web',
    title: 'QA / Test Automation Engineer',
    hinglishTitle: 'SDET — Playwright E2E, API Contract, Load & CI Quality Engineer',
    salaryUSD: '$95,000 - $160,000 / year',
    salaryINR: '₹8,00,000 - ₹30,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect fast, non-flaky E2E & API automation frameworks using Playwright, Cypress, and Pytest',
      'Design test strategies balancing Unit, Integration, Contract, E2E, and k6 Performance layers',
      'Eliminate CI test flakiness via deterministic test data isolation, network mocking, and traces',
      'Lead exploratory risk testing, accessibility checks (axe-core), and release quality gates'
    ],
    skills: ['Playwright / Cypress', 'TypeScript / Python / Java', 'API Testing (Postman/Supertest/Pytest)', 'k6 / Locust Load Testing', 'GitHub Actions Sharded CI', 'Contract Testing (Pact)', 'Accessibility & Security QA'],
    projects: ['Parallel Sharded Playwright E2E + Visual Regression Suite', 'Automated API Contract & k6 Load Gate Pipeline'],
    sectors: ['FinTech & Banking', 'E-Commerce Checkout', 'Enterprise SaaS', 'Healthcare Compliance', 'Developer Tools'],
    interviews: [
      {
        q: 'How do you eliminate flaky UI E2E tests that pass locally yet fail randomly in CI?',
        a: 'Replace arbitrary `sleep()` waits with Playwright auto-retrying web-first assertions, isolate every test with fresh API-seeded user accounts, avoid shared mutable DB state during parallel workers, stabilize animations/clock mocks, and capture trace/video artifacts on first retry.',
        hinglish: 'Fixed `sleep(5000)` hata kar auto-waiting locators use karein, har test ke liye fresh isolated test data banayein, aur parallel workers mein shared user state na rakhein.'
      },
      {
        q: 'Explain the Testing Pyramid vs Testing Trophy and why putting 500 tests in UI E2E breaks CI velocity.',
        a: 'UI E2E tests are slow and fragile across network/browser layers. Keep 70%+ coverage in fast deterministic unit & API integration/contract tests, reserving lean E2E suites strictly for critical revenue/auth user journeys.',
        hinglish: 'Slow browser E2E mein har edge case test karne se CI ghanton slow ho jata hai; business logic Unit/API integration mein test karein aur E2E sirf critical journeys par chalayein.'
      }
    ],
    youtube: [
      {
        channel: 'The Testing Academy (Pramod Dutta)',
        url: 'https://www.youtube.com/@TheTestingAcademy',
        playlist: 'API Automation, Playwright & SDET Interview Mastery',
        query: 'the testing academy playwright api automation playlist',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Clear Hinglish step-by-step SDET roadmaps, REST API testing, and Playwright frameworks.'
      },
      {
        channel: 'Commit Quality',
        url: 'https://www.youtube.com/@CommitQuality',
        playlist: 'Playwright TypeScript Complete Course & CI/CD',
        query: 'commit quality playwright typescript tutorial playlist',
        lang: 'English',
        phase: 2,
        why: 'Deep practical Playwright patterns, Page Object Model, fixtures, and trace debugging.'
      },
      {
        channel: 'Naveen AutomationLabs',
        url: 'https://www.youtube.com/@naveenautomationlabs',
        playlist: 'SDET Automation Architecture, Selenium/Playwright & Java/JS',
        query: 'naveen automationlabs sdet framework playlist',
        lang: 'English',
        phase: 1,
        why: 'Comprehensive QA automation design patterns and real interview scenario breakdowns.'
      }
    ],
    phases: [
      {
        title: 'Test Strategy, Equivalence & API Automation',
        hinglishTitle: 'Boundary Value Analysis, Risk-Based QA & API Test Suites',
        weeks: 4,
        overview: 'Catch critical logic and contract bugs fast at the API layer before UI rendering.',
        topics: [
          {
            title: 'Boundary Value Analysis & State-Transition Testing',
            hinglish: 'Min, Max, Off-by-one aur invalid type edge cases design karein.',
            desc: 'Replace bloated repetitive test cases with high-yield boundary & pairwise test matrices.',
            handsOn: 'Design a compact 8-case boundary + invalid matrix for coupon discount rules.',
            q: 'Why does Boundary Value Analysis catch disproportionately high production bugs?',
            a: 'Developers most often introduce `<` vs `<=` off-by-one bugs right at range edges.'
          },
          {
            title: 'Automated REST/GraphQL API Suites (Pytest / Supertest)',
            hinglish: 'Auth 401/403, schema assertions aur idempotency automated checks.',
            desc: 'Verify status codes, JSON schemas, negative auth permissions (IDOR), and DB side effects.',
            handsOn: 'Write a Pytest/Vitest API suite verifying CRUD lifecycle + unauthorized access rejection.',
            q: 'Why test both positive `200/201` AND negative `400/403` security paths in API automation?',
            a: 'Broken authorization (`403`) or missing validation (`400`) silently exposes severe production security flaws.'
          },
          {
            title: 'Deterministic Test Data Factories & Cleanup',
            hinglish: 'UI click-through setup ki jagah API seeding se 10x faster tests.',
            desc: 'Seed preconditions directly via fast backend APIs/fixtures instead of clicking through signup UI.',
            handsOn: 'Build a Playwright API fixture generating isolated per-worker users and auth storageState.',
            q: 'Why reuse authenticated `storageState` cookies instead of logging in through the UI on every test?',
            a: 'Skipping repetitive UI login forms slashes E2E suite runtime drastically and cuts flakiness.'
          }
        ]
      },
      {
        title: 'Playwright / Modern E2E Architecture',
        hinglishTitle: 'Accessible Locators, Page Objects, Fixtures & Trace Viewer',
        weeks: 5,
        overview: 'Write ultra-clean, parallel-safe browser tests that survive UI refactors.',
        topics: [
          {
            title: 'Role-Based Resilient Locators & Web-First Assertions',
            hinglish: 'Fragile XPath ki jagah `getByRole`, `getByLabel` aur `toBeVisible()`.',
            desc: 'Eliminate brittle CSS/XPath selectors that break on every Tailwind/styling tweak.',
            handsOn: 'Refactor 5 fragile XPath selectors into resilient `getByRole` / `getByTestId` assertions.',
            q: 'Why prefer Playwright `expect(locator).toBeVisible()` over `await locator.isVisible()`?',
            a: '`expect(...).toBeVisible()` auto-retries cleanly until timeout, whereas `isVisible()` checks once immediately and races.'
          },
          {
            title: 'Clean Page Object Model (POM) + Custom Test Fixtures',
            hinglish: 'Maintainable UI abstractions bina over-engineering ke.',
            desc: 'Encapsulate selectors cleanly while keeping test assertions readable inside spec files.',
            handsOn: 'Structure a CheckoutPage POM + Playwright `test.extend` fixture for e-commerce flow.',
            q: 'Why keep assertions inside `.spec.ts` files rather than buried silently inside Page Object methods?',
            a: 'Explicit assertions in test bodies keep expected behavior transparent and pinpoint failure lines instantly.'
          },
          {
            title: 'Network Interception, Edge Error Simulation & Trace Debugging',
            hinglish: '500 API errors aur slow 3G network states ko deterministic simulate karein.',
            desc: 'Test spinner, retry, and graceful fallback UX reliably using route interception.',
            handsOn: 'Mock an HTTP 503 failure via `page.route()` and assert graceful retry banner UX.',
            q: 'How does network route interception let QA test rare payment-gateway timeouts safely?',
            a: 'Interception deterministically injects 504/timeout delays without depending on flaky third-party sandboxes.'
          }
        ]
      },
      {
        title: 'Performance, Accessibility & Contract Testing',
        hinglishTitle: 'k6 Load Testing, Axe WCAG Scans & Pact Consumer Contracts',
        weeks: 5,
        overview: 'Expand QA quality beyond functional clicks into scale, accessibility, and contracts.',
        topics: [
          {
            title: 'Load & Stress Testing with k6',
            hinglish: 'p95 latency thresholds, ramp-up stages aur memory leak soak checks.',
            desc: 'Run automated load thresholds in staging CI catching N+1 slowdowns pre-release.',
            handsOn: 'Write a k6 test ramping to 100 VUs asserting `http_req_duration p(95) < 350ms`.',
            q: 'Why measure thresholds on `p(95)` / `p(99)` in k6 instead of average response time?',
            a: 'Average hides catastrophic tail queuing timeouts experienced by concurrent users under spike load.'
          },
          {
            title: 'Automated Accessibility (axe-core) & Visual Regression',
            hinglish: 'WCAG contrast, missing aria-labels aur unintended CSS layout shifts.',
            desc: 'Catch broken contrast or clipped mobile modals automatically on every PR.',
            handsOn: 'Integrate an automated axe-core accessibility check failing on critical/serious violations.',
            q: 'What percentage of WCAG accessibility defects can automated scanners catch vs manual keyboard checks?',
            a: 'Automated tools catch ~30–40% (contrast, labels); manual Tab/Screen-Reader checks verify logical focus order.'
          },
          {
            title: 'API Contract Testing & AI/LLM Output QA',
            hinglish: 'Schema compatibility aur non-deterministic AI output evals.',
            desc: 'Test schema contracts across microservices and golden factuality checks on AI features.',
            handsOn: 'Design a contract + schema test suite validating an LLM JSON extraction endpoint.',
            q: 'How do you QA an AI chatbot feature when exact phrasing changes every run?',
            a: 'Assert strict JSON schema validity, latency budgets, tool-call precision, and LLM-Judge groundedness scores on golden datasets.'
          }
        ]
      },
      {
        title: 'CI Sharding, Quality Metrics & Release Gates',
        hinglishTitle: 'Parallel CI Workers, Flake Tracking & Risk-Based Sign-Off',
        weeks: 3,
        overview: 'Deliver fast 5-minute CI feedback loops and crystal-clear release confidence.',
        topics: [
          {
            title: 'Sharded Parallel CI Execution & Trace Artifacts',
            hinglish: '40-minute E2E suites ko 4 parallel CI shards se 10 mins mein laayein.',
            desc: 'Upload Playwright HTML trace zips on failure so devs debug in 30 seconds.',
            handsOn: 'Write a GitHub Actions matrix workflow splitting Playwright across 4 parallel shards.',
            q: 'Why quarantine flaky tests immediately instead of tolerating "re-run until green"?',
            a: 'Normalizing flaky re-runs erodes team trust so developers start ignoring real regression failures.'
          },
          {
            title: 'Meaningful QA Metrics (Escaped Defects & Flake Rate)',
            hinglish: 'Useless test-case counts chhodkar defect escape rate aur MTTR track karein.',
            desc: 'Focus QA effort where production incidents actually cluster.',
            handsOn: 'Build a monthly Quality Health scorecard tracking Flake Rate, Escape Rate, and CI Duration.',
            q: 'Why is counting total written test cases a terrible QA KPI?',
            a: '1,000 redundant brittle tests slow CI while still missing critical integration edge cases.'
          },
          {
            title: 'Shift-Left Testing & Bug Triage Craft',
            hinglish: 'PRD review stage par hi edge cases pakadna aur crisp bug reports likhna.',
            desc: 'Spot ambiguities during spec kickoff before code is even written.',
            handsOn: 'Write a model bug report including env, minimal repro steps, console/network har, and impact.',
            q: 'What does "Shift-Left Testing" mean in practice?',
            a: 'Involving QA early during PRD/design reviews and PR unit/contract stages rather than gatekeeping at the very end.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 33,
    id: 'game-developer',
    category: 'Software & Web',
    title: 'Game Developer',
    hinglishTitle: 'Unity / Unreal / C++ Game Loop, Physics, Shaders & Multiplayer Engineer',
    salaryUSD: '$95,000 - $175,000 / year',
    salaryINR: '₹7,00,000 - ₹32,00,000+ / year',
    demandLevel: 'High',
    responsibilities: [
      'Architect frame-budgeted gameplay systems, state machines, and input responsiveness in C#/C++',
      'Implement deterministic fixed-timestep physics, collision detection, and spatial partitioning',
      'Write custom HLSL/GLSL shaders, optimize draw calls, LODs, and frame-time CPU/GPU budgets (<16.6ms)',
      'Build authoritative client-predicted multiplayer netcode with lag compensation and anti-cheat'
    ],
    skills: ['C# (Unity) / C++ (Unreal/Godot)', '3D Vector & Quaternion Math', 'Game Loop & Fixed Timestep', 'Physics & Collision Spatial Grids', 'HLSL / GLSL Shaders & Draw Calls', 'ECS / Object Pooling Memory', 'Multiplayer Netcode & Prediction'],
    projects: ['60fps 2D/3D Action Combat Prototype with Object Pooling & Shader VFX', 'Authoritative Client-Predicted Multiplayer Arena Demo'],
    sectors: ['AAA & Indie Game Studios', 'Mobile Gaming (Casual/Midcore)', 'XR / Spatial Computing', 'Interactive Simulation & Training', 'Real-Time 3D Engines'],
    interviews: [
      {
        q: 'Why must game physics run inside a Fixed Timestep (`FixedUpdate`) decoupled from variable render `deltaTime`?',
        a: 'Variable frame rates cause numerical integration instability (tunnelling through walls, jump heights changing at 144fps vs 30fps). Running physics on fixed `dt` steps (e.g., 1/60s) with accumulator loops ensures deterministic physics and smooth visual interpolation.',
        hinglish: 'Variable FPS par physics alag behave karegi (high FPS par jump height change ya wall tunneling); Fixed Timestep physics ko deterministic rakhta hai.'
      },
      {
        q: 'Why do garbage-collected languages like C# in Unity cause random micro-stutters, and how do you eliminate them?',
        a: 'Allocating temporary lists, strings, or bullets per frame triggers Stop-the-World GC pauses breaking the 16.6ms 60fps frame budget. Use Object Pooling, structs/value types, `Span<T>`, and pre-allocated buffers in hot loops.',
        hinglish: 'Har frame par `Instantiate/Destroy` ya temporary objects banane se Garbage Collector stutter karta hai; Object Pooling aur pre-allocated arrays se zero GC allocation rakhein.'
      }
    ],
    youtube: [
      {
        channel: 'Brackeys',
        url: 'https://www.youtube.com/@Brackeys',
        playlist: 'Unity, Godot & Game Architecture Essentials',
        query: 'brackeys unity godot game dev playlist',
        lang: 'English',
        phase: 1,
        why: 'Iconic, crystal-clear introduction to game loops, physics, lighting, and clean C#/GDScript systems.'
      },
      {
        channel: 'Freya Holmér',
        url: 'https://www.youtube.com/@Acegikmo',
        playlist: 'Math for Game Devs & Shader Fundamentals',
        query: 'freya holmer math for game devs shaders playlist',
        lang: 'English',
        phase: 2,
        why: 'Visual intuition mastery over dot/cross products, Bezier curves, Quaternions, and shaders.'
      },
      {
        channel: 'Code Monkey',
        url: 'https://www.youtube.com/@CodeMonkeyUnity',
        playlist: 'Clean Unity C# Architecture, DOTS & Multiplayer Netcode',
        query: 'code monkey unity clean architecture netcode',
        lang: 'English',
        phase: 3,
        why: 'Production patterns for event decoupling, grid systems, Netcode for GameObjects, and profiling.'
      }
    ],
    phases: [
      {
        title: 'Game Math, Loops & Clean Gameplay Architecture',
        hinglishTitle: 'Dot/Cross Products, Fixed Timestep & State Machines',
        weeks: 5,
        overview: 'Master core vector geometry and deterministic frame loops cleanly.',
        topics: [
          {
            title: 'Dot Product, Cross Product & Quaternion Aiming',
            hinglish: 'Enemy FOV angle check (dot) aur 3D surface normals (cross).',
            desc: 'Use dot products for vision cones/backstab checks and slerp for smooth turret rotation.',
            handsOn: 'Implement a 90-degree enemy Field-of-View cone + line-of-sight raycast detector.',
            q: 'How does the Dot Product tell instantly if an enemy is facing toward or away from the player?',
            a: 'Normalized dot product > 0 means angle < 90 deg (in front); < 0 means behind; == 0 means perpendicular.'
          },
          {
            title: 'Accumulator Fixed-Timestep Game Loop',
            hinglish: 'Render interpolation aur deterministic physics updates.',
            desc: 'Accumulate frame deltaTime and step physics in fixed increments cleanly.',
            handsOn: 'Write a frame-rate-independent fixed-timestep physics accumulator loop.',
            q: 'Why clamp maximum `deltaTime` after an OS window freeze/tab-switch?',
            a: 'Unclamped huge deltaTime (e.g. 5 seconds) creates a spiral of death stepping 300 physics frames at once.'
          },
          {
            title: 'Hierarchical State Machines & Decoupled Events',
            hinglish: 'Player movement/combat states ko spaghetti booleans se bachayein.',
            desc: 'Model Idle, Run, Jump, Dash, Attack, Stun cleanly via explicit state transitions.',
            handsOn: 'Refactor `isJumping && !isDashing && canAttack` spaghetti into a clean State pattern.',
            q: 'Why prefer Observer/Event channels over direct singleton coupling between UI and Player?',
            a: 'Health/Score UI reacts cleanly without Player gameplay scripts breaking in isolated test scenes.'
          }
        ]
      },
      {
        title: 'Physics, Spatial Grids & Game AI Navigation',
        hinglishTitle: 'AABB/SAT Collisions, Quadtrees, A* & Behavior Trees',
        weeks: 5,
        overview: 'Handle hundreds of active entities and smart responsive enemy AI smoothly.',
        topics: [
          {
            title: 'Broad-Phase Spatial Partitioning (Grid / Quadtree / BVH)',
            hinglish: 'O(N^2) collision checks ko O(N) spatial hash grid mein badlein.',
            desc: 'Test narrow-phase collisions strictly between entities sharing nearby spatial cells.',
            handsOn: 'Implement a 2D uniform spatial hash grid accelerating projectile-enemy checks.',
            q: 'Why does naive pairwise checking of 1,000 bullets against 500 enemies kill framerate?',
            a: '500,000 distance checks every frame wastes CPU cycles; spatial grids check only local cell neighbors.'
          },
          {
            title: 'NavMesh Pathfinding & Local Steering (Boids)',
            hinglish: 'Crowd separation aur smooth obstacle avoidance.',
            desc: 'Combine global A*/NavMesh routes with separation forces so enemy hordes don’t stack.',
            handsOn: 'Combine waypoint steering with separation vectors preventing overlapping enemy agents.',
            q: 'What is NavMesh vs uniform Tile Grid pathfinding in 3D levels?',
            a: 'NavMeshes represent walkable convex polygons far more compactly than millions of tiny 3D voxels.'
          },
          {
            title: 'Finite Behavior Trees & Utility AI',
            hinglish: 'Modular patrol -> investigate -> flank -> retreat enemy AI.',
            desc: 'Compose reusable Selector/Sequence nodes cleanly instead of monolithic AI scripts.',
            handsOn: 'Design a 6-node enemy Behavior Tree covering low-HP cover retreat and flanking.',
            q: 'Why do Behavior Trees scale better than large FSMs for complex NPC combat?',
            a: 'FSM transition edges explode quadratically as states grow; Behavior Trees compose hierarchically.'
          }
        ]
      },
      {
        title: 'Shaders, Rendering Pipeline & Memory Optimization',
        hinglishTitle: 'Draw Call Batching, Object Pooling & HLSL/GLSL Shaders',
        weeks: 5,
        overview: 'Hit rock-solid 60/120fps through draw-call discipline, pooling, and GPU shaders.',
        topics: [
          {
            title: 'Object Pooling & Zero-GC Frame Budgets',
            hinglish: 'Bullets, particles aur audio sources pre-allocate karke recycle karein.',
            desc: 'Eliminate GC allocation spikes and track frame time budget cleanly (<16.6ms for 60fps).',
            handsOn: 'Implement a generic zero-allocation ObjectPool<T> managing projectile lifetimes.',
            q: 'What is the maximum combined CPU + GPU time allowed per frame to hold locked 60fps?',
            a: '1000ms / 60 = 16.67 milliseconds total.'
          },
          {
            title: 'Draw Calls, Texture Atlasing, Batching & LODs',
            hinglish: 'GPU instancing aur mipmaps se draw calls aur fill-rate bachayein.',
            desc: 'Reduce CPU->GPU state switches using shared materials, GPU instancing, and mesh LODs.',
            handsOn: 'Diagnose a slow scene splitting 2,000 draw calls down via instancing + texture atlasing.',
            q: 'How does GPU Instancing render 10,000 trees or grass blades in a single draw call?',
            a: 'It submits one shared mesh/material alongside a buffer of per-instance transform/color matrices.'
          },
          {
            title: 'Vertex & Fragment Shaders (UV Scroll, Dissolve, Rim Light)',
            hinglish: 'GPU parallel pixel pipelines aur SDF effects likhein.',
            desc: 'Offload glowing outlines, water ripples, and dissolve transitions to ultra-fast fragment shaders.',
            handsOn: 'Write a GLSL/HLSL fragment shader creating a Fresnel rim-light + step dissolve effect.',
            q: 'Difference between Vertex Shaders and Fragment/Pixel Shaders?',
            a: 'Vertex shaders transform 3D mesh vertices into screen coordinates; Fragment shaders compute final color per rasterized pixel.'
          }
        ]
      },
      {
        title: 'Authoritative Multiplayer Netcode & Shipping',
        hinglishTitle: 'Client Prediction, Server Reconciliation & Profiling',
        weeks: 4,
        overview: 'Build cheat-resistant responsive multiplayer and profile real devices before release.',
        topics: [
          {
            title: 'Client-Side Prediction & Server Reconciliation',
            hinglish: '100ms ping par bhi instant local movement bina rubber-banding ke.',
            desc: 'Apply local inputs immediately while re-simulating unacknowledged inputs on server snapshots.',
            handsOn: 'Trace an input sequence buffer reconciling local position against delayed server state.',
            q: 'Why can’t competitive multiplayer games wait 120ms for server confirmation before moving the player locally?',
            a: 'Input-to-screen lag above ~80ms feels sluggish; Client Prediction applies local motion immediately.'
          },
          {
            title: 'Entity Interpolation & Hitscan Lag Compensation',
            hinglish: 'Other players ko 100ms past buffer mein smoothly interpolate karein.',
            desc: 'Rewind server hitboxes briefly to match what the shooter saw minus RTT/2 latency.',
            handsOn: 'Design a ring buffer storing 1-second server player hitbox history for lag-compensated shots.',
            q: 'Why never trust client-reported damage or position blindly on multiplayer servers?',
            a: 'Modified game clients can trivially teleport or send instant-kill packets; servers must stay authoritative.'
          },
          {
            title: 'CPU/GPU Frame Profiling & Input Juice',
            hinglish: 'Coyote time, input buffering, hitstop aur profiler flamegraphs.',
            desc: 'Polish tactile game feel while auditing thermals and framerate on target hardware.',
            handsOn: 'Implement 100ms Jump Input Buffering + Coyote Time making platformer controls crisp.',
            q: 'What is "Coyote Time" in platformer controls?',
            a: 'A brief (~100ms) grace window letting players still jump cleanly right after walking off a ledge.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 34,
    id: 'computer-vision-engineer',
    category: 'AI & Data',
    title: 'Computer Vision Engineer',
    hinglishTitle: 'Detection, Segmentation, VLMs, 3D Vision & TensorRT Edge CV Engineer',
    salaryUSD: '$130,000 - $210,000 / year',
    salaryINR: '₹16,00,000 - ₹45,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Train and fine-tune detection, segmentation, and OCR models (YOLO, DETR, SAM 2, ViT)',
      'Build Multimodal Vision-Language (VLM) document parsing and spatial grounding pipelines',
      'Optimize camera pipelines with OpenCV, Albumentations, and hardware-accelerated TensorRT INT8/FP16',
      'Solve multi-object tracking (ByteTrack), camera calibration, and hard-negative data mining'
    ],
    skills: ['PyTorch & Torchvision', 'OpenCV & Image Geometry', 'YOLO / RT-DETR / SAM 2', 'Vision Transformers & VLMs', 'mAP / IoU / Tracking Metrics', 'TensorRT & ONNX Edge Export', 'Active Learning & Annotation QA'],
    projects: ['TensorRT Real-Time Defect Detection & ByteTrack Line Counter', 'Multimodal Document Layout + Table VLM Extractor'],
    sectors: ['Autonomous Driving & ADAS', 'Factory Robotics & Quality Inspection', 'Medical Imaging (Radiology)', 'Retail Checkout & Security', 'AR/VR Spatial Tracking'],
    interviews: [
      {
        q: 'Explain Intersection over Union (IoU), Non-Maximum Suppression (NMS), and mAP@50:95.',
        a: 'IoU measures overlap area divided by union area between predicted and ground-truth boxes. NMS removes duplicate overlapping boxes for the same object by keeping the highest-confidence box and suppressing neighbors above an IoU threshold. mAP@50:95 averages precision across IoU thresholds 0.50 to 0.95 step 0.05.',
        hinglish: 'IoU matlab box overlap ratio; NMS ek hi object par aaye extra duplicate boxes hatata hai; mAP@50:95 strict bounding box tightness ko measure karta hai.'
      },
      {
        q: 'Why does random image cropping or horizontal flipping break certain Computer Vision datasets silently?',
        a: 'Flipping traffic signs turns "Turn Left" into "Turn Right", flipping OCR/meter digits ruins text, and aggressive cropping can slice the target defect/tumor completely out of the frame while leaving the positive label intact!',
        hinglish: 'Horizontal flip left/right arrows aur text ko ulta kar deta hai, aur blind crop target object ko frame se bahar kaat sakta hai jabki label positive hi rehta hai.'
      }
    ],
    youtube: [
      {
        channel: 'Roboflow',
        url: 'https://www.youtube.com/@Roboflow',
        playlist: 'Computer Vision, YOLO, SAM 2, VLMs & Tracking Masterclass',
        query: 'roboflow computer vision yolo sam2 bytetrack playlist',
        lang: 'English',
        phase: 2,
        why: 'Cutting-edge practical tutorials on YOLO, SAM 2, Supervision tracking, and VLM fine-tuning.'
      },
      {
        channel: 'Nicholas Renotte',
        url: 'https://www.youtube.com/@NicholasRenotte',
        playlist: 'OpenCV, PyTorch & Real-Time Computer Vision Projects',
        query: 'nicholas renotte opencv pytorch computer vision',
        lang: 'English',
        phase: 1,
        why: 'Engaging end-to-end builds combining OpenCV feeds, pose estimation, and custom datasets.'
      },
      {
        channel: 'CampusX',
        url: 'https://www.youtube.com/@campusx-official',
        playlist: 'Deep Learning, CNNs, ResNet & Transfer Learning (Hindi)',
        query: 'campusx cnn deep learning hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Clear mathematical Hinglish intuition on convolutions, pooling, ResNets, and batchnorm.'
      }
    ],
    phases: [
      {
        title: 'Image Processing, Geometry & CNN Backbones',
        hinglishTitle: 'OpenCV, Convolutions, ResNets & Data Augmentation',
        weeks: 5,
        overview: 'Master image tensors, projective geometry, and clean augmentation pipelines.',
        topics: [
          {
            title: 'Color Spaces, Filters, Homography & Camera Geometry',
            hinglish: 'RGB/HSV lighting invariance, warpPerspective aur camera calibration.',
            desc: 'Handle harsh factory glare, lens distortion, and top-down perspective warping cleanly.',
            handsOn: 'Implement perspective bird’s-eye transform (`getPerspectiveTransform`) on planar markers.',
            q: 'Why convert BGR images to HSV or LAB when thresholding colored objects under varying brightness?',
            a: 'HSV/LAB decouple Hue/Chroma from Value/Lightness intensity, surviving shadows and highlights far better than RGB.'
          },
          {
            title: 'CNN Feature Maps, Residual Blocks & Transfer Learning',
            hinglish: 'Receptive fields, stride/padding math aur pretrained ImageNet backbones.',
            desc: 'Compute output spatial dimensions accurately and avoid BatchNorm drift on small batches.',
            handsOn: 'Freeze early backbone stages and fine-tune a ResNet/ConvNeXt defect classifier cleanly.',
            q: 'Why replace `model.train()` BatchNorm updates carefully when fine-tuning with batch size 2–4?',
            a: 'Tiny batch statistics vary wildly; freezing BN layers or using GroupNorm/LayerNorm stabilizes training.'
          },
          {
            title: 'Bounding-Box-Safe Augmentations (Albumentations)',
            hinglish: 'Bboxes aur masks ke saath synchronized geometric transforms.',
            desc: 'Apply Mosaic, MixUp, blur, and HSV jitter while clipping/dropping out-of-frame boxes.',
            handsOn: 'Write an Albumentations pipeline preserving YOLO bounding boxes across flips/crops.',
            q: 'Why check minimum bounding box visibility (`min_visibility`) after random crops?',
            a: 'Prevents keeping phantom class labels for objects clipped down to 1–2 invisible pixels.'
          }
        ]
      },
      {
        title: 'Object Detection, Segmentation & Tracking',
        hinglishTitle: 'YOLO, RT-DETR, SAM 2 Segmentation & ByteTrack MOT',
        weeks: 6,
        overview: 'Detect, segment, and track moving objects cleanly across real-time video streams.',
        topics: [
          {
            title: 'One-Stage Detectors (YOLO) vs Transformer Detectors (DETR)',
            hinglish: 'Anchor-free heads, FPN multi-scale features aur Hungarian matching.',
            desc: 'Detect tiny distant objects cleanly using Feature Pyramid multi-resolution heads and SAHI.',
            handsOn: 'Implement NMS bounding box suppression in pure NumPy from scratch.',
            q: 'How does SAHI (Slicing Aided Hyper Inference) dramatically improve tiny-object detection in 4K drone imagery?',
            a: 'It slices 4K frames into overlapping patches before inference, preventing tiny 12px targets from vanishing on 640px downscaling.'
          },
          {
            title: 'Semantic/Instance Segmentation & SAM 2 Prompting',
            hinglish: 'Pixel-level masks, Dice/Focal Loss aur zero-shot foundation segmentation.',
            desc: 'Handle extreme background-vs-foreground pixel imbalance using Dice + Focal loss.',
            handsOn: 'Implement IoU + Dice loss for binary segmentation masks in PyTorch.',
            q: 'Why does plain Cross-Entropy fail on medical scans where lesions occupy <1% of pixels?',
            a: 'Predicting all-background hits 99% pixel accuracy; Dice loss directly optimizes foreground mask overlap.'
          },
          {
            title: 'Multi-Object Tracking (ByteTrack) & Zone Analytics',
            hinglish: 'Kalman motion prediction + ID-switch prevention across occlusions.',
            desc: 'Preserve consistent track IDs across brief occlusions using two-stage low/high confidence matching.',
            handsOn: 'Write a polygon-line crossing counter tracking unique tracked IDs cleanly without double counting.',
            q: 'How does ByteTrack recover occluded pedestrians where SORT drops track IDs?',
            a: 'ByteTrack retains low-confidence occluded boxes in a second matching pass against predicted Kalman tracks.'
          }
        ]
      },
      {
        title: 'Vision Transformers, CLIP & Multimodal VLMs',
        hinglishTitle: 'ViT Patch Embeddings, CLIP Zero-Shot & Document VLMs',
        weeks: 5,
        overview: 'Combine spatial visual backbones with modern multimodal reasoning models.',
        topics: [
          {
            title: 'Vision Transformers (ViT) & Patchification',
            hinglish: '16x16 image patches -> linear projection + 2D positional embeddings.',
            desc: 'Understand inductive bias differences between CNNs and global self-attention ViTs.',
            handsOn: 'Implement a ViT `PatchEmbedding` conv/einops projection verifying `(B, N_patches, D)` shapes.',
            q: 'Why do vanilla ViTs need much larger pretraining data than CNNs unless regularized/distilled?',
            a: 'CNNs bake in translation equivariance and locality priors; ViTs must learn spatial structure from data.'
          },
          {
            title: 'Contrastive Vision-Language Models (CLIP / SigLIP)',
            hinglish: 'Image aur text embeddings ko same cosine similarity space mein align karna.',
            desc: 'Build zero-shot image retrieval, content moderation, and open-vocab classification.',
            handsOn: 'Build an InfoNCE symmetric contrastive loss forward pass in PyTorch.',
            q: 'Why does SigLIP use pairwise sigmoid loss instead of CLIP’s batch-wide softmax?',
            a: 'Sigmoid removes global all-reduce batch normalization across GPUs, scaling contrastive training cleanly.'
          },
          {
            title: 'Document OCR & VLM Visual Grounding Pipelines',
            hinglish: 'Messy scanned tables aur receipts ko structured JSON mein parse karein.',
            desc: 'Combine layout bounding grounding with VLM extraction and coordinate verification.',
            handsOn: 'Design an automated invoice audit workflow validating VLM JSON totals + bounding overlays.',
            q: 'Why prefer high-resolution dynamic-tiling VLMs for dense PDF pages over fixed 224x224 encoders?',
            a: 'Downscaling A4 document text to 224px blurs 10pt fonts into unreadable pixels.'
          }
        ]
      },
      {
        title: 'Edge Optimization (TensorRT), 3D Vision & Data Flywheels',
        hinglishTitle: 'ONNX/TensorRT INT8 Calibration, Stereo Depth & Hard-Negative Mining',
        weeks: 4,
        overview: 'Deploy real-time models to Jetson/edge GPUs and scale accuracy via active learning.',
        topics: [
          {
            title: 'ONNX Export, TensorRT FP16/INT8 & Video Pipeline Bottlenecks',
            hinglish: 'CPU decode + preprocessing bottleneck hatakar GPU FPS 4x badhayein.',
            desc: 'Profile end-to-end RTSP decode -> preprocess -> TensorRT -> postprocess pipelines.',
            handsOn: 'Benchmark frame budget splitting decode, resize/normalize, GPU inference, and NMS.',
            q: 'Why can optimizing a PyTorch model 5x on GPU barely speed up overall FPS in naive OpenCV apps?',
            a: 'Single-threaded CPU H.264 video decoding, numpy resizing, and host-to-GPU copies often bottleneck before inference.'
          },
          {
            title: 'Active Learning & Hard-Negative Data Flywheels',
            hinglish: '100k random frames label karne ki jagah uncertainty/disagreement frames mine karein.',
            desc: 'Capture low-confidence edge cases from production cameras for targeted relabeling.',
            handsOn: 'Write an active-learning sampler prioritizing low-margin / high-entropy predictions.',
            q: 'What is "Label Drift" in multi-annotator bounding box teams and how do you audit it?',
            a: 'Different annotators draw tight vs loose boxes or miss small occluded cars; audit via gold-standard consensus checks.'
          },
          {
            title: 'Depth Estimation & 3D Point Cloud Basics',
            hinglish: 'Monocular depth, Stereo disparity aur LiDAR BEV fusion.',
            desc: 'Map 2D detections safely into 3D metric world coordinates via camera intrinsics.',
            handsOn: 'Project a 2D pixel `(u, v)` + depth `Z` into 3D camera `(X, Y, Z)` using pinhole matrix `K`.',
            q: 'Why can’t a single uncalibrated monocular camera recover exact metric scale alone without priors?',
            a: 'A 2x larger object 2x further away casts the exact same 2D pixel projection.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 35,
    id: 'nlp-language-ai-engineer',
    category: 'AI & Data',
    title: 'NLP / Language AI Engineer',
    hinglishTitle: 'Tokenization, Embeddings, Multilingual NLP, Rerankers & LLM Engineer',
    salaryUSD: '$130,000 - $210,000 / year',
    salaryINR: '₹18,00,000 - ₹48,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect semantic search, neural reranking, NER, and multilingual classification pipelines',
      'Fine-tune encoder (DeBERTa/BGE) and decoder (Llama/Qwen) transformers for high-precision domain tasks',
      'Build hybrid lexical+neural retrieval engines handling Hinglish, code-mixing, and domain jargon',
      'Evaluate semantic fidelity using BLEU/ROUGE/BERTScore, MRR@k, NDCG@k, and LLM judges'
    ],
    skills: ['PyTorch & HuggingFace Transformers', 'BPE / SentencePiece Tokenization', 'Bi-Encoders vs Cross-Encoders', 'Information Retrieval (BM25 + Dense)', 'LoRA & Preference Tuning (DPO)', 'Multilingual / Hinglish NLP', 'NDCG / MRR / Eval Harnesses'],
    projects: ['Hinglish Support Classifier & Bi-Encoder Reranker Pipeline', 'Hybrid Legal Clause Retrieval & Citation Verifier'],
    sectors: ['Search & Recommendation', 'Enterprise Knowledge AI', 'Customer Support Automation', 'Legal & Compliance Tech', 'Voice & Conversational AI'],
    interviews: [
      {
        q: 'Compare Bi-Encoders vs Cross-Encoders in neural search pipelines, and explain why both are used together.',
        a: 'Bi-Encoders embed query and documents independently into fixed vectors so millions of docs can be pre-indexed in ANN stores (fast O(log N), slightly lower token interaction accuracy). Cross-Encoders concatenate `[CLS] query [SEP] doc` through full cross-attention for superior accuracy, too slow for millions—so Bi-Encoder retrieves top-100 fast, and Cross-Encoder reranks top-10.',
        hinglish: 'Bi-Encoder fast search ke liye docs ko pehle se vector bana kar rakhta hai (top-100 nikalta hai); Cross-Encoder query+doc ko ek saath padh kar top-10 ko accurately rerank karta hai.'
      },
      {
        q: 'What is "Tokenization Fertility" and why do multilingual/Indic prompts cost more tokens and latency?',
        a: 'Fertility is average subword tokens per word. English averages ~1.3 tokens/word in BPE vocabularies, whereas Hindi/Tamil/code-mixed scripts split into 3–6 byte/character tokens per word, consuming context budgets and decoding latency much faster.',
        hinglish: 'English words ~1.3 tokens lete hain jabki Hindi/regional scripts 3-5x zyada tokens mein toot-te hain—isse context limit jaldi bharti hai aur cost/latency badhti hai.'
      }
    ],
    youtube: [
      {
        channel: 'Andrej Karpathy',
        url: 'https://www.youtube.com/@AndrejKarpathy',
        playlist: 'Let’s Build the GPT Tokenizer & Transformer from Scratch',
        query: 'andrej karpathy gpt tokenizer transformer',
        lang: 'English',
        phase: 1,
        why: 'Unmatched first-principles implementation of Byte Pair Encoding (BPE) and Transformer decoders.'
      },
      {
        channel: 'Umar Jamil',
        url: 'https://www.youtube.com/@umarjamilai',
        playlist: 'Attention, RoPE, LoRA, Direct Preference Optimization (DPO)',
        query: 'umar jamil transformer rope lora dpo pytorch',
        lang: 'English',
        phase: 2,
        why: 'Line-by-line mathematical + PyTorch walkthroughs of modern LLM architecture papers.'
      },
      {
        channel: 'CampusX',
        url: 'https://www.youtube.com/@campusx-official',
        playlist: 'NLP, Word2Vec, Transformers & Attention in Hindi',
        query: 'campusx nlp transformers attention hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Crystal-clear Hinglish breakdown from TF-IDF and Word2Vec up to Self-Attention.'
      }
    ],
    phases: [
      {
        title: 'Tokenization, Embeddings & Classical/Encoder NLP',
        hinglishTitle: 'BPE Subwords, TF-IDF/BM25, Word Vectors & Encoder Models',
        weeks: 5,
        overview: 'Master how raw messy multilingual text turns into crisp numerical representations.',
        topics: [
          {
            title: 'BPE, WordPiece & Multilingual Tokenization Quirks',
            hinglish: 'Trailing spaces, digits, regex pre-tokenizers aur fertility math.',
            desc: 'Debug subtle LLM arithmetic/spelling errors rooted in BPE subword merges.',
            handsOn: 'Implement a miniature Byte-Pair Encoding (BPE) merge trainer in pure Python.',
            q: 'Why can’t character-blind LLMs easily count letters in "strawberry" without tool use?',
            a: 'Subword BPE compresses common words into single opaque integer IDs rather than seeing individual characters.'
          },
          {
            title: 'Sparse Lexical Retrieval (TF-IDF & BM25 Math)',
            hinglish: 'Term frequency saturation (k1) aur document length normalization (b).',
            desc: 'Build blazing-fast exact keyword search complementing neural embeddings.',
            handsOn: 'Implement BM25 scoring over 10 sample technical docs in pure Python.',
            q: 'How does BM25 fix raw TF-IDF’s bias toward infinitely repeating keywords?',
            a: 'BM25 applies non-linear saturation (`k1`) so repeating a keyword 50 times yields diminishing returns.'
          },
          {
            title: 'Encoder Transformers (BERT/DeBERTa) for NER & Classification',
            hinglish: 'Bidirectional attention aur 10ms CPU/ONNX classification vs expensive LLMs.',
            desc: 'Use compact encoder classifiers when deterministic 10ms latency beats calling 70B LLMs.',
            handsOn: 'Benchmark DeBERTa/DistilBERT sentiment+intent tagging speed vs zero-shot LLM prompts.',
            q: 'When does a fine-tuned 180M-param DeBERTa classifier beat GPT-class LLMs in production?',
            a: 'High-volume structured routing/NER/moderation needing <15ms latency at 100x lower cost.'
          }
        ]
      },
      {
        title: 'Neural Embeddings, Reranking & IR Metrics',
        hinglishTitle: 'Bi-Encoders, Matryoshka Embeddings, Cross-Encoders & NDCG',
        weeks: 5,
        overview: 'Optimize retrieval quality mathematically with MRR, Recall@K, and NDCG.',
        topics: [
          {
            title: 'Contrastive Embedding Training & Matryoshka Representation (MRL)',
            hinglish: 'In-batch negatives, hard negatives aur truncatable embedding dimensions.',
            desc: 'Cut vector storage 4x using Matryoshka truncated dimensions (e.g., 1536 -> 256) cleanly.',
            handsOn: 'Compare top-K retrieval overlap between 768-dim and truncated 256-dim embeddings.',
            q: 'What are "Hard Negatives" in Bi-Encoder contrastive training?',
            a: 'Passages sharing overlapping surface keywords with the query that do NOT actually answer it.'
          },
          {
            title: 'Information Retrieval Metrics: Recall@K, MRR & NDCG@K',
            hinglish: 'Graded relevance ranking measure karein aur retrieval tuning verify karein.',
            desc: 'Distinguish retrieval failure (chunk not fetched) from generation failure cleanly.',
            handsOn: 'Implement Recall@5, MRR, and NDCG@5 in Python over sample query ground-truths.',
            q: 'Why does NDCG@10 capture ranking quality better than Recall@10?',
            a: 'Recall treats rank #1 and rank #10 identically, whereas NDCG discounts lower ranks logarithmically.'
          },
          {
            title: 'Two-Stage Retrieval: Hybrid RRF + Cross-Encoder Reranking',
            hinglish: 'Dense + BM25 fuse karke Cross-Encoder se top precision boost karein.',
            desc: 'Optimize candidate pool size K balancing p95 rerank latency vs answer recall.',
            handsOn: 'Implement Reciprocal Rank Fusion (RRF) combining sparse and dense rankings.',
            q: 'Why does Reciprocal Rank Fusion `1 / (k + rank)` work without calibrating raw score scales?',
            a: 'BM25 scores (0–30+) and cosine similarities (0–1) aren’t directly comparable; rank-based RRF normalizes both.'
          }
        ]
      },
      {
        title: 'Modern Decoder LLMs, Positional Encodings & Tuning',
        hinglishTitle: 'RoPE, FlashAttention, LoRA & DPO Preference Alignment',
        weeks: 5,
        overview: 'Understand modern decoder mechanics and adapt open weights efficiently.',
        topics: [
          {
            title: 'Rotary Position Embeddings (RoPE) & Context Extension',
            hinglish: 'Relative token distance rotations aur YaRN long-context scaling.',
            desc: 'Understand why RoPE generalizes relative token spacing cleanly across attention heads.',
            handsOn: 'Visualize 2D vector rotation pairs used inside RoPE frequencies.',
            q: 'What advantage does RoPE have over absolute learned positional embeddings?',
            a: 'Dot products between rotated Q and K naturally depend only on relative token distance `(m - n)`.'
          },
          {
            title: 'SFT & Domain Adaptation for Low-Resource / Hinglish Text',
            hinglish: 'Code-mixed Hinglish aur noisy ASR transcripts par fine-tuning.',
            desc: 'Handle Romanized Hindi ("kya haal hai"), typos, and domain acronyms cleanly.',
            handsOn: 'Curate a clean 20-sample Hinglish->Intent SFT JSONL dataset validating strict formatting.',
            q: 'Why do English-only stemmers/stopwords hurt Hinglish code-mixed NLP pipelines?',
            a: 'Aggressive English stemming corrupts Romanized Hindi words (`karna`, `khata`, `nahi`) unpredictably.'
          },
          {
            title: 'Preference Alignment (DPO/ORPO) & Reward Hacking',
            hinglish: 'Length bias aur sycophancy rokte hue helpfulness align karna.',
            desc: 'Construct clean `(prompt, chosen, rejected)` preference triples avoiding verbosity traps.',
            handsOn: 'Audit a preference dataset flagging chosen responses biased solely toward longer word count.',
            q: 'What is "Verbosity Bias" in preference tuning and LLM judges?',
            a: 'Models and judges systematically prefer bloated padded answers over concise accurate ones unless penalized.'
          }
        ]
      },
      {
        title: 'Evaluation, Groundedness & Linguistic Production Scale',
        hinglishTitle: 'NLI Hallucination Checks, Structured Extraction & Caching',
        weeks: 4,
        overview: 'Verify linguistic faithfulness programmatically and ship low-cost NLP systems.',
        topics: [
          {
            title: 'NLI Entailment & Claim-Level Fact Verification',
            hinglish: 'Atomic claim extraction se exact unsupported sentence pakdein.',
            desc: 'Split generated summaries into atomic claims and verify entailment against source passages.',
            handsOn: 'Build an atomic claim attribution checker prompt flagging unsupported sentences.',
            q: 'Why does Claim-Level Faithfulness catch subtle hallucinations missed by holistic ratings?',
            a: 'A summary can read 90% accurate overall while slipping one fabricated statistic or date into sentence 3.'
          },
          {
            title: 'Constrained Decoding (Grammar / Regex / JSON Schema)',
            hinglish: 'Token logit masking se 100% valid JSON syntax guarantee karein.',
            desc: 'Use Outlines / response_schema token masks eliminating malformed JSON retries.',
            handsOn: 'Design a strict enum + nested object JSON schema for clinical/legal extraction.',
            q: 'How does Finite-State-Machine Constrained Decoding guarantee valid JSON?',
            a: 'At each token step, invalid characters violating the JSON grammar get `-inf` logit masks before sampling.'
          },
          {
            title: 'Production Multilingual Summarization & Voice/ASR Cleanup',
            hinglish: 'Noisy Whisper transcripts ko clean structured action items mein badalna.',
            desc: 'Normalize punctuation, speaker diarization, and code-switched nouns post-ASR.',
            handsOn: 'Design an ASR-cleanup + bilingual summary pipeline preserving technical entity spellings.',
            q: 'Why add a custom domain glossary/prompt bias step after speech-to-text transcription?',
            a: 'Acoustic ASR often mangles proprietary company names, medical drugs, or Indian acronyms.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 36,
    id: 'quantum-computing-engineer',
    category: 'Hardware, Quant & Deep Tech',
    title: 'Quantum Computing Engineer',
    hinglishTitle: 'Qubits, Quantum Gates, Qiskit Circuits, VQE & Error Mitigation Engineer',
    salaryUSD: '$130,000 - $215,000 / year',
    salaryINR: '₹15,00,000 - ₹40,00,000+ / year',
    demandLevel: 'High',
    responsibilities: [
      'Design and transpile quantum circuits (Qiskit, Cirq, PennyLane) for NISQ & fault-tolerant hardware',
      'Implement variational algorithms (VQE, QAOA), Grover search, and QFT/Shor primitives',
      'Apply error mitigation (ZNE, readout mitigation) and quantum error correction codes (Surface codes)',
      'Evaluate hybrid classical-quantum speedups honestly against tuned classical HPC baselines'
    ],
    skills: ['Linear Algebra & Complex Hilbert Spaces', 'Qiskit / Cirq / PennyLane', 'Quantum Gates & Entanglement', 'VQE / QAOA Variational Circuits', 'Quantum Error Mitigation & QEC', 'Post-Quantum Cryptography Basics', 'Python & SciPy Simulation'],
    projects: ['VQE Molecular Ground-State Simulator in Qiskit', 'QAOA Max-Cut Graph Combinatorial Solver with Noise Mitigation'],
    sectors: ['Quantum Hardware Companies (IBM/Google/IonQ)', 'National Research Labs & Aerospace', 'Pharma Molecular Simulation', 'Financial Portfolio Optimization', 'Post-Quantum Cybersecurity'],
    interviews: [
      {
        q: 'Why does the No-Cloning Theorem prevent copying an arbitrary unknown qubit state `|psi>`?',
        a: 'Quantum evolution is strictly linear and unitary. Any hypothetical unitary cloning operator `U` copying both `|0>` and `|1>` cannot linearly produce `(a|0> + b|1>) tensor (a|0> + b|1>)` due to missing cross-terms `ab|01> + ab|10>`, forcing orthogonality or identical states.',
        hinglish: 'Quantum mechanics unitary aur linear hoti hai—isliye kisi unknown superposition qubit ka exact duplicate clone nahi banaya ja sakta (jisse Quantum Error Correction classical repetition se alag hota hai).'
      },
      {
        q: 'What is "Barren Plateau" in Variational Quantum Algorithms (VQE/QML) and why does it stall training?',
        a: 'In deep random parameterized circuits, gradient variance vanishes exponentially with qubit count, leaving a flat cost landscape where classical optimizers cannot find descent directions. Mitigated via shallow problem-inspired ansatzes, local cost functions, and smart initialization.',
        hinglish: 'Qubits badhne par random deep quantum circuits mein gradients exponentially zero ke kareeb flat ho jaate hain (Barren Plateau), jisse optimizer train nahi ho paata.'
      }
    ],
    youtube: [
      {
        channel: 'Qiskit (IBM Quantum)',
        url: 'https://www.youtube.com/@qiskit',
        playlist: 'Coding with Qiskit & Quantum Algorithms Mastery',
        query: 'qiskit coding with qiskit quantum algorithms playlist',
        lang: 'English',
        phase: 2,
        why: 'Official hands-on Qiskit circuits, transpiler optimization, VQE, and noise mitigation labs.'
      },
      {
        channel: 'Michael Nielsen / Quantum Country Guides',
        url: 'https://www.youtube.com/@MichaelNielsen',
        playlist: 'Quantum Computing for the Very Curious',
        query: 'quantum computing gates bloch sphere entanglement explained',
        lang: 'English',
        phase: 1,
        why: 'Deep visual intuition on superposition, Bloch sphere rotations, and interference.'
      },
      {
        channel: 'MIT OpenCourseWare / Looking Glass Universe',
        url: 'https://www.youtube.com/@LookingGlassUniverse',
        playlist: 'Quantum Mechanics & Quantum Information Intuition',
        query: 'looking glass universe quantum computing intuition',
        lang: 'English',
        phase: 1,
        why: 'Crystal-clear conceptual explanations of entanglement, Bell states, and interference.'
      }
    ],
    phases: [
      {
        title: 'Complex Linear Algebra, Qubits & Single-Multi Gates',
        hinglishTitle: 'Dirac Bra-Ket Notation, Bloch Sphere & Bell Entanglement',
        weeks: 5,
        overview: 'Build effortless mastery over complex statevectors, unitary gates, and measurement.',
        topics: [
          {
            title: 'Bra-Ket Notation, Superposition & Born Measurement',
            hinglish: 'Complex probability amplitudes aur measurement collapse.',
            desc: 'Verify state normalization (`|alpha|^2 + |beta|^2 = 1`) and basis projections cleanly.',
            handsOn: 'Simulate single-qubit H, X, Z, Rx gates multiplying 2x2 complex matrices in NumPy.',
            q: 'How do Quantum Interference algorithms outperform brute-force classical search?',
            a: 'Complex amplitudes can cancel wrong paths destructively while amplifying correct answer amplitudes constructively.'
          },
          {
            title: 'Multi-Qubit Tensor Products, CNOT & Bell States',
            hinglish: '2^n Hilbert space growth aur quantum entanglement verification.',
            desc: 'Construct maximally entangled Bell & GHZ states and distinguish separable vs entangled states.',
            handsOn: 'Create a 2-qubit Bell circuit (`H` on q0, `CNOT(q0, q1)`) verifying correlated 00/11 shots.',
            q: 'Why can’t a classical laptop directly simulate statevectors for 60 qubits?',
            a: '2^60 complex amplitudes require exabytes of RAM, growing exponentially per added qubit.'
          },
          {
            title: 'Phase Kickback & Deutsch-Jozsa Intuition',
            hinglish: 'Control-target phase transfer trick jo har quantum algorithm mein kaam aati hai.',
            desc: 'Understand how target eigenphases kick back onto control qubits cleanly.',
            handsOn: 'Implement Phase Kickback with CNOT into a `|->` target eigenstate in Qiskit/NumPy.',
            q: 'What happens during Phase Kickback when applying controlled-U on an eigenstate of U?',
            a: 'The target state stays unchanged while its phase eigenvalue attaches as a relative phase onto the control qubit.'
          }
        ]
      },
      {
        title: 'Core Quantum Algorithms & Transpilation',
        hinglishTitle: 'Grover Search, QFT, Phase Estimation & Hardware Coupling Maps',
        weeks: 6,
        overview: 'Implement textbook quantum algorithms and map logical circuits onto physical qubits.',
        topics: [
          {
            title: 'Grover’s Amplitude Amplification (`O(sqrt(N))`)',
            hinglish: 'Oracle phase flip + Diffusion inversion about the mean.',
            desc: 'Explain quadratic speedup bounds and why over-iterating past `pi/4 * sqrt(N)` hurts recall.',
            handsOn: 'Build a 3-qubit Grover oracle marking target `|101>` and plot probability vs iterations.',
            q: 'Why can running too many Grover iterations REDUCE target measurement probability?',
            a: 'Each iteration rotates the state vector past the target axis back toward the orthogonal subspace.'
          },
          {
            title: 'Quantum Fourier Transform (QFT) & Phase Estimation (QPE)',
            hinglish: 'Period finding aur Shor factoring backbone samjhein.',
            desc: 'Transform computational basis states cleanly into Fourier phase frequencies.',
            handsOn: 'Construct a 3-qubit QFT circuit verifying inverse QFT round-trip recovery.',
            q: 'What exponential bottleneck in classical factoring does Shor’s algorithm break?',
            a: 'Quantum Period Finding via QFT factors RSA integers in polynomial time, motivating Post-Quantum Crypto.'
          },
          {
            title: 'Hardware Transpilation, SWAP Routing & Gate Depth',
            hinglish: 'Limited qubit connectivity par SWAP overhead aur decoherence minimize karein.',
            desc: 'Compile arbitrary gates into native hardware basis gates (e.g. ECR/CZ + SX/Rz).',
            handsOn: 'Measure two-qubit CNOT depth explosion before and after SabreLayout transpilation.',
            q: 'Why do quantum compilers obsess over minimizing 2-qubit CNOT/CZ gate count?',
            a: 'Two-qubit gates carry 5–10x higher error rates and longer durations than single-qubit gates.'
          }
        ]
      },
      {
        title: 'Variational Hybrid Algorithms (VQE / QAOA)',
        hinglishTitle: 'NISQ Hybrid Loops, Hamiltonians & Combinatorial Optimization',
        weeks: 5,
        overview: 'Pair shallow parameterized quantum ansatzes with classical optimizers.',
        topics: [
          {
            title: 'Pauli Hamiltonians & Expectation Estimation',
            hinglish: 'Cost functions ko Pauli Z/X/Y tensor operators mein decompose karein.',
            desc: 'Measure molecular energies and Max-Cut objectives via commuting Pauli term grouping.',
            handsOn: 'Express a 4-node Max-Cut graph objective as a Pauli-ZZ Ising Hamiltonian.',
            q: 'Why group commuting Pauli strings when measuring VQE expectation values?',
            a: 'Commuting observables can be measured simultaneously in one shared measurement basis, cutting shot cost.'
          },
          {
            title: 'VQE & QAOA Hybrid Classical-Quantum Loops',
            hinglish: 'SPSA/COBYLA noisy optimizers aur ansatz expressibility trade-offs.',
            desc: 'Avoid Barren Plateaus with shallow hardware-efficient or UCCSD problem ansatzes.',
            handsOn: 'Run a noisy vs noiseless 4-qubit QAOA Max-Cut optimization loop.',
            q: 'Why prefer gradient-free SPSA over naive finite differences on noisy NISQ QPUs?',
            a: 'SPSA estimates gradients using just 2 perturbed evaluations regardless of parameter count, tolerating shot noise.'
          },
          {
            title: 'Honest Classical Benchmarking & Dequantization Checks',
            hinglish: 'Hype se bachein—Tensor Networks / Gurobi ke saamne real speedup verify karein.',
            desc: 'Compare quantum candidate runtime honestly against state-of-the-art classical solvers.',
            handsOn: 'Benchmark QAOA runtime vs classical brute/greedy solver on 8-node Max-Cut.',
            q: 'Why is testing a quantum heuristic against a weak classical Python loop misleading?',
            a: 'Production classical solvers (Gurobi, Tensor Networks) already solve moderate instances in milliseconds.'
          }
        ]
      },
      {
        title: 'Noise, Error Mitigation & Error Correction',
        hinglishTitle: 'T1/T2 Decoherence, ZNE, Readout Mitigation & Surface Codes',
        weeks: 4,
        overview: 'Extract clean signal from noisy qubits and prepare for fault-tolerant architectures.',
        topics: [
          {
            title: 'T1 Relaxation, T2 Dephasing & Readout Confusion Matrices',
            hinglish: 'Bit-flip, phase-flip aur SPAM readout measurement calibration.',
            desc: 'Calibrate and invert measurement confusion matrices restoring noisy bitstring distributions.',
            handsOn: 'Implement a 2-qubit readout confusion matrix inversion cleaner in NumPy.',
            q: 'Difference between T1 energy relaxation and T2 phase dephasing?',
            a: 'T1 measures `|1> -> |0>` energy decay; T2 measures loss of relative phase coherence in superpositions.'
          },
          {
            title: 'Zero-Noise Extrapolation (ZNE) & Probabilistic Error Cancellation',
            hinglish: 'Intentional gate-folding noise scaling se zero-noise limit extrapolate karein.',
            desc: 'Amplify circuit noise systematically by 1x, 3x, 5x and extrapolate back cleanly.',
            handsOn: 'Implement linear/Richardson ZNE extrapolation on noisy simulated expectation values.',
            q: 'Why does Error Mitigation not scale indefinitely to deep 1,000-layer circuits?',
            a: 'Mitigation sampling overhead grows exponentially with circuit depth/error; deep circuits require full QEC.'
          },
          {
            title: 'Quantum Error Correction (Bit-Flip, Shor & Surface Codes)',
            hinglish: 'Ancilla syndrome measurements bina logical state collapse kiye.',
            desc: 'Detect X/Z errors via stabilizer parity checks rather than copying qubits.',
            handsOn: 'Trace a 3-qubit bit-flip code syndrome table identifying which physical qubit flipped.',
            q: 'How can Quantum Error Correction measure errors without collapsing the encoded quantum data?',
            a: 'Syndrome qubits measure multi-qubit parity checks (e.g., Z1Z2) revealing error locations without learning data values.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 37,
    id: 'cloud-data-architect',
    category: 'Cloud, DevOps & Security',
    title: 'Cloud Data Architect',
    hinglishTitle: 'Lakehouse (Iceberg/Delta), Mesh, Governance & Enterprise Data Architect',
    salaryUSD: '$150,000 - $235,000 / year',
    salaryINR: '₹26,00,000 - ₹60,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Architect multi-petabyte Lakehouse platforms on AWS/GCP/Azure using Iceberg/Delta, Snowflake & BigQuery',
      'Design Bronze/Silver/Gold Medallion layers, streaming-batch Lambda/Kappa unification, and data contracts',
      'Enforce enterprise Data Governance: Unity/Glue catalogs, column PII masking, lineage & GDPR erasure',
      'Optimize Snowflake/BigQuery/Spark compute spend via clustering, partitioning, and FinOps governance'
    ],
    skills: ['Lakehouse (Iceberg / Delta Lake)', 'Snowflake / BigQuery / Databricks', 'Medallion & Dimensional Modeling', 'Kafka / CDC Event Architecture', 'Data Governance & Lineage', 'Column-Level Security & GDPR', 'Cloud Data FinOps'],
    projects: ['Multi-Cloud Apache Iceberg Lakehouse Blueprint & Cost Model', 'CDC Real-Time + Batch Unified Data Platform Architecture'],
    sectors: ['Enterprise Retail & CPG', 'Global Banking & Insurance', 'HealthTech Data Platforms', 'SaaS Analytics Clouds', 'Telecom'],
    interviews: [
      {
        q: 'Why has Apache Iceberg / Delta Lake replaced raw Parquet data lakes in modern Lakehouse architectures?',
        a: 'Raw Parquet folders lack ACID transactions (readers see partial corrupt files during writes), fail schema evolution cleanly, and choke metadata listings on millions of S3 files. Iceberg/Delta add snapshot isolation, atomic metadata manifests, time travel, and hidden partitioning.',
        hinglish: 'Plain Parquet S3 folders mein concurrent writes corrupt ho sakte the aur schema evolve nahi hota tha; Iceberg/Delta ACID transactions, time-travel aur fast metadata pruning dete hain.'
      },
      {
        q: 'How do you honor a GDPR "Right to be Forgotten" user deletion across an immutable append-only Lakehouse?',
        a: 'Separate direct PII into a keyed encrypted vault / lookup table (crypto-shredding per user key) or execute Iceberg Merge-on-Read delete vectors followed by scheduled compaction + vacuuming expired snapshots beyond retention SLA.',
        hinglish: 'PII ko crypto-shredding key se isolate karte hain ya Iceberg delete + snapshot compaction pipeline chalakar user data permanently purge karte hain.'
      }
    ],
    youtube: [
      {
        channel: 'Seattle Data Guy',
        url: 'https://www.youtube.com/@SeattleDataGuy',
        playlist: 'Data Architecture, Lakehouse & System Design Trade-Offs',
        query: 'seattle data guy data architecture lakehouse snowflake',
        lang: 'English',
        phase: 2,
        why: 'Pragmatic enterprise insights avoiding hype while designing maintainable data platforms.'
      },
      {
        channel: 'Data Engineering Podcast / Tabular (Iceberg)',
        url: 'https://www.youtube.com/@ApacheIceberg',
        playlist: 'Apache Iceberg Architecture, Compaction & Catalogs',
        query: 'apache iceberg architecture partitions compaction',
        lang: 'English',
        phase: 1,
        why: 'Deep look inside Iceberg manifest lists, hidden partitioning, and multi-engine interoperability.'
      },
      {
        channel: 'Ease With Data (Manish Kumar)',
        url: 'https://www.youtube.com/@EaseWithData',
        playlist: 'PySpark, Delta Lake & Cloud Data Engineering (Hindi)',
        query: 'ease with data spark delta lake hindi playlist',
        lang: 'Hindi / Hinglish',
        phase: 1,
        why: 'Clear Hinglish explanations of Spark internals, Medallion layers, and Delta Lake optimizations.'
      }
    ],
    phases: [
      {
        title: 'Modern Lakehouse & Open Table Formats',
        hinglishTitle: 'Apache Iceberg, Delta Lake, Parquet Internals & Storage Layout',
        weeks: 5,
        overview: 'Decouple object storage cleanly from multiple query engines without vendor lock-in.',
        topics: [
          {
            title: 'Parquet Row Groups, Z-Ordering & Small-File Compaction',
            hinglish: 'Million tiny 2KB files vs compacted 256MB Parquet row groups.',
            desc: 'Eliminate S3 LIST overhead and maximize min/max predicate pushdown skipping.',
            handsOn: 'Design an Iceberg file compaction + orphan snapshot expiration schedule.',
            q: 'Why do streaming writers creating 100k tiny 50KB Parquet files kill analytical query speeds?',
            a: 'Query planners waste seconds opening thousands of S3 GET metadata footers instead of scanning contiguous row groups.'
          },
          {
            title: 'Apache Iceberg Snapshots, Hidden Partitioning & Time Travel',
            hinglish: 'Partition evolution bina full table rewrite ke.',
            desc: 'Allow analysts to query `WHERE event_ts >= ...` without remembering artificial string date columns.',
            handsOn: 'Compare Iceberg Copy-on-Write vs Merge-on-Read trade-offs for CDC upserts.',
            q: 'When should you pick Merge-on-Read (MoR) over Copy-on-Write (CoW) in Iceberg/Delta?',
            a: 'Frequent streaming upserts/deletes benefit from fast MoR delta logs; read-heavy batch tables prefer CoW.'
          },
          {
            title: 'Unified Catalogs (Unity / Polaris / Glue) & Multi-Engine Access',
            hinglish: 'Ek hi Iceberg table ko Spark, Trino, Snowflake aur DuckDB se query karein.',
            desc: 'Eliminate redundant ETL copies across analytics, ML training, and BI teams.',
            handsOn: 'Diagram an open Iceberg lakehouse shared seamlessly by Spark ETL, DuckDB, and Snowflake.',
            q: 'What core problem do open REST Catalogs solve across multi-engine clouds?',
            a: 'They provide single-source atomic commit locking and unified RBAC across diverse compute engines.'
          }
        ]
      },
      {
        title: 'Streaming + Batch Unified Ingestion & Data Contracts',
        hinglishTitle: 'Debezium CDC, Medallion Layers & Schema Contracts',
        weeks: 5,
        overview: 'Stop upstream schema breaks from silently poisoning downstream executive dashboards.',
        topics: [
          {
            title: 'CDC Replication (Debezium) & Medallion Architecture',
            hinglish: 'Bronze raw -> Silver conformed/deduped -> Gold dimensional marts.',
            desc: 'Capture transactional deletes/updates cleanly without hammering OLTP primaries.',
            handsOn: 'Design Bronze/Silver/Gold retention, deduplication, and SCD Type-2 rules for orders.',
            q: 'Why keep Bronze immutable raw payloads alongside cleaned Silver tables?',
            a: 'When transformation logic bugs are discovered months later, clean Silver/Gold can be deterministically replayed.'
          },
          {
            title: 'Data Contracts & Schema Registry Enforcement',
            hinglish: 'Upstream microservices breaking column drops se analytics ko bachayein.',
            desc: 'Enforce Protobuf/Avro/JSON compatibility gates inside CI before producer deploys.',
            handsOn: 'Write a YAML Data Contract specifying SLA freshness, PII tags, and breaking-change owners.',
            q: 'How do Data Contracts stop 3 AM broken-pipeline pages caused by app backend teams?',
            a: 'Explicit SLAs and CI schema compatibility checks block unannounced column renames/drops at producer PR time.'
          },
          {
            title: 'AI Vector Pipelines & Unstructured Lakehouse Integration',
            hinglish: 'PDF/Audio unstructured object stores ko RAG vector indexes se sync karein.',
            desc: 'Track document checksum hashes and ACL metadata incrementally into vector DBs.',
            handsOn: 'Diagram an incremental S3 -> chunker -> embedding -> Qdrant CDC sync pipeline.',
            q: 'Why track document ACL permissions inside your Lakehouse -> Vector RAG pipeline?',
            a: 'If HR/Finance PDFs update permissions in source systems, stale vector chunks must reflect revocations fast.'
          }
        ]
      },
      {
        title: 'Enterprise Governance, Security & Compliance',
        hinglishTitle: 'Dynamic PII Masking, Column Lineage & GDPR Crypto-Shredding',
        weeks: 4,
        overview: 'Enable safe self-serve analytics while satisfying strict banking & privacy audits.',
        topics: [
          {
            title: 'Tag-Based Dynamic Data Masking & Row Access Policies',
            hinglish: 'Analysts ko hashed emails, compliance team ko full access.',
            desc: 'Bind masking policies centrally to PII governance tags rather than duplicating views.',
            handsOn: 'Write Snowflake/BigQuery-style dynamic masking + row access policy rules by role.',
            q: 'Why prefer centralized tag-based masking over creating separate `orders_masked` and `orders_raw` copies?',
            a: 'Duplicate physical tables drift out of sync, double storage bills, and risk accidental raw access.'
          },
          {
            title: 'End-to-End Column Lineage & Impact Analysis',
            hinglish: 'Ek source column change karne par kaunse 14 BI dashboards tootenge?',
            desc: 'Automate OpenLineage metadata harvesting across dbt, Spark, and BI tools.',
            handsOn: 'Trace column-level lineage from raw Kafka topic through dbt mart to CFO KPI.',
            q: 'How does automated column lineage slash enterprise migration risk?',
            a: 'Architects instantly know every downstream model and report impacted before deprecating a source field.'
          },
          {
            title: 'GDPR Deletion, Data Residency & Audit Readiness',
            hinglish: 'Regional EU/IN/US lakehouse isolation aur verifiable user erasure.',
            desc: 'Combine regional buckets with per-subject encryption keys for fast compliant erasure.',
            handsOn: 'Compare Crypto-Shredding vs Iceberg Merge-on-Read physical purge timelines.',
            q: 'Why keep EU PII inside EU regional cloud buckets while sharing anonymized aggregates globally?',
            a: 'Strict data-residency statutes permit anonymized global metrics while forbidding raw PII cross-border transfers.'
          }
        ]
      },
      {
        title: 'Cloud Data FinOps & Multi-Region Architecture',
        hinglishTitle: 'Warehouse Sizing, Clustering Keys, Chargebacks & DR',
        weeks: 4,
        overview: 'Cut $1M+ cloud warehouse waste via smart clustering and workload isolation.',
        topics: [
          {
            title: 'Micro-Partition Pruning, Clustering & Materialized Views',
            hinglish: 'Full 10TB scans ko 10GB pruned reads mein badalna.',
            desc: 'Choose clustering keys strictly for top-filtered high-cardinality predicates.',
            handsOn: 'Diagnose a $40k/mo Snowflake query scanning 100% partitions and propose clustering fixes.',
            q: 'Why can adding automatic clustering on a high-churn low-read column WASTE money?',
            a: 'Background re-clustering consumes continuous serverless compute credits exceeding query savings.'
          },
          {
            title: 'Workload Isolation, Resource Monitors & Cost Attribution',
            hinglish: 'Ad-hoc analyst queries ko SLA dashboard queues se isolate karein.',
            desc: 'Configure multi-warehouse resource quotas and runaway query timeout kills.',
            handsOn: 'Design a 4-tier warehouse allocation (ETL, BI, Ad-hoc, ML) with auto-suspend & credit caps.',
            q: 'Why assign a short 60-second `auto_suspend` on BI warehouses vs keeping them running 24/7?',
            a: 'Instant cloud compute spin-up bills per second; sleeping idle warehouses saves 60–80% off-peak credits.'
          },
          {
            title: 'Data Mesh vs Centralized Hub-and-Spoke Trade-Offs',
            hinglish: 'Kab domain-owned Data Mesh chalti hai aur kab centralized platform better hai.',
            desc: 'Prevent "Data Swamp Mesh" chaos by mandating central federated standards and catalogs.',
            handsOn: 'Outline organizational prerequisites before adopting domain-owned Data Products.',
            q: 'What happens when a 20-person data team prematurely tries full decentralized Data Mesh?',
            a: 'Product teams lack data engineering skills, yielding incompatible silos without platform tooling.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 38,
    id: 'analytics-engineer',
    category: 'AI & Data',
    title: 'Analytics Engineer',
    hinglishTitle: 'dbt, Modular SQL Modeling, Metric Layers & Data Quality Engineer',
    salaryUSD: '$115,000 - $175,000 / year',
    salaryINR: '₹14,00,000 - ₹36,00,000+ / year',
    demandLevel: 'Very High',
    responsibilities: [
      'Transform raw warehouse dumps into clean, tested, documented Star-Schema models using dbt & SQL',
      'Apply software engineering rigor (Git PRs, CI slim builds, unit tests, modularity) to analytics',
      'Own semantic metric layers ensuring Finance, Sales, and Product see one consistent Revenue/Retention truth',
      'Optimize slow SQL marts via incremental models, window functions, and warehouse partitioning'
    ],
    skills: ['Advanced SQL & Window Functions', 'dbt Core / Cloud (Jinja/Macros)', 'Dimensional Modeling (Kimball)', 'Incremental & SCD Type-2 Models', 'Automated Data Quality Tests', 'Semantic Metric Layers', 'Git & Slim CI/CD'],
    projects: ['Modular dbt Core E-Commerce Star Schema with Automated CI Tests', 'SCD Type-2 Subscription MRR & Churn Semantic Mart'],
    sectors: ['High-Growth SaaS', 'E-Commerce & D2C', 'FinTech', 'Marketplaces', 'Media & Subscription Apps'],
    interviews: [
      {
        q: 'How do you build an idempotent Incremental dbt model that handles late-arriving events safely?',
        a: 'Configure `unique_key` + `merge` strategy and filter `WHERE updated_at >= (SELECT MAX(updated_at) - INTERVAL "3 days" FROM {{ this }})` lookback windows so late-arriving updates overwrite prior partitions deterministically without creating duplicates.',
        hinglish: 'Incremental model mein `unique_key` ke saath 3-day lookback window lagate hain taaki late-arriving records merge hokar duplicate rows na banayein.'
      },
      {
        q: 'Why do Star Schema Fact & Dimension tables beat giant flat One-Big-Table (OBT) everywhere in multi-grain analytics?',
        a: 'Mixing order-level and line-item-level metrics in one flat table creates fan-out traps where executives accidentally double-count order shipping/discounts when summing rows. Star schemas isolate clean grain per Fact table.',
        hinglish: 'Order aur line-item ko ek flat table mein milane se `SUM(order_total)` double-count ho jata hai (fan-out trap); Star schema har Fact table ka clear grain lock rakhta hai.'
      }
    ],
    youtube: [
      {
        channel: 'dbt Labs',
        url: 'https://www.youtube.com/@dbt-labs',
        playlist: 'dbt Fundamentals, Best Practices & Coalesce Talks',
        query: 'dbt labs fundamentals analytics engineering coalesce',
        lang: 'English',
        phase: 2,
        why: 'Official guidance on staging/intermediate/mart layers, testing, and semantic layers.'
      },
      {
        channel: 'Kahan Data Solutions',
        url: 'https://www.youtube.com/@KahanDataSolutions',
        playlist: 'Complete dbt Core, Snowflake & Analytics Engineering',
        query: 'kahan data solutions dbt snowflake playlist',
        lang: 'English',
        phase: 1,
        why: 'Step-by-step hands-on dbt project structuring, incremental configs, snapshots, and CI.'
      },
      {
        channel: 'Ankit Bansal',
        url: 'https://www.youtube.com/@ankitbansal6',
        playlist: 'Complex SQL Window Functions & Real Product Analytics',
        query: 'ankit bansal complex sql interview playlist',
        lang: 'English',
        phase: 1,
        why: 'Unmatched real-world Indian tech SQL problem solving for cohorts, gaps/islands, and retention.'
      }
    ],
    phases: [
      {
        title: 'Advanced Analytical SQL & Dimensional Modeling',
        hinglishTitle: 'Kimball Star Schemas, Grain Discipline & Complex Window SQL',
        weeks: 4,
        overview: 'Eliminate fan-out double counting and master multi-step SQL CTEs.',
        topics: [
          {
            title: 'Kimball Star Schema & Table Grain Discipline',
            hinglish: 'Har table ka ek exact sentence grain define karein ("1 row per order line").',
            desc: 'Separate Atomic Facts from Conformed Dimensions avoiding fan-out aggregation bugs.',
            handsOn: 'Diagnose a fan-out join doubling revenue and fix via pre-aggregated CTEs/Star grain.',
            q: 'What is a SQL Fan-Out / Chasm Trap when joining two 1-to-Many tables directly?',
            a: 'Joining orders -> payments AND orders -> line_items multiplies rows Cartesian-style, inflating sums.'
          },
          {
            title: 'Window Mastery: QUALIFY, LAG/LEAD & Gaps-and-Islands',
            hinglish: 'Sessionization, user streaks aur deduplication in clean SQL.',
            desc: 'Replace ugly correlated subqueries with crisp single-pass window frames.',
            handsOn: 'Write a SQL query computing longest consecutive active-day streaks per user.',
            q: 'How do you deduplicate latest webhook row per `order_id` cleanly in modern warehouse SQL?',
            a: '`QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1`.'
          },
          {
            title: 'SaaS Subscription MRR / Churn Ledger Modeling',
            hinglish: 'New, Expansion, Contraction aur Churn MRR daily date-spine tables.',
            desc: 'Spine subscription active intervals onto daily calendars cleanly for accurate ARR reporting.',
            handsOn: 'Join active subscription `[start_date, end_date)` ranges against a Date Spine table.',
            q: 'Why generate an explicit Date Spine table instead of grouping strictly by invoice dates?',
            a: 'Empty days or mid-month active MRR disappear if you only group by transaction dates.'
          }
        ]
      },
      {
        title: 'dbt Modularity, Macros & Snapshots',
        hinglishTitle: 'Staging -> Intermediate -> Marts, Jinja DRY & SCD Type-2',
        weeks: 5,
        overview: 'Structure scalable dbt projects that 20 analysts can collaborate on cleanly.',
        topics: [
          {
            title: 'dbt Layer Architecture (`stg_`, `int_`, `fct_`, `dim_`)',
            hinglish: '1-to-1 source staging, business joins intermediate, clean BI marts.',
            desc: 'Keep source renames/casting strictly in staging and reusable logic cleanly layered.',
            handsOn: 'Refactor a 400-line monolithic BI SQL query into clean `stg_`, `int_`, and `fct_` dbt models.',
            q: 'Why keep `stg_` models strictly 1-to-1 with raw source tables without heavy multi-table joins?',
            a: 'Clean single-responsibility staging ensures type casting and renaming happen once in a predictable spot.'
          },
          {
            title: 'dbt Snapshots (SCD Type-2) & Historical State Tracking',
            hinglish: 'Pichle saal user ka plan kya tha—`dbt_valid_from / to` tracking.',
            desc: 'Preserve historical attribute changes cleanly for accurate point-in-time cohorts.',
            handsOn: 'Configure a `dbt snapshot` tracking pricing-tier and account-owner history.',
            q: 'Difference between SCD Type 1 (overwrite) and SCD Type 2 (historical row versioning)?',
            a: 'Type 1 overwrites past values losing history; Type 2 closes old valid timestamps and inserts a new row.'
          },
          {
            title: 'Incremental Models, Merge Keys & Jinja Macros',
            hinglish: 'Late-arriving lookback windows aur reusable Jinja SQL pivots.',
            desc: 'Shrink multi-hour full-refresh warehouse runs down to 2-minute incremental merges.',
            handsOn: 'Write a `is_incremental()` block with a 3-day safe lookback window and `unique_key`.',
            q: 'Why include a small lookback window on incremental timestamps?',
            a: 'Delayed mobile/webhook events arriving 24h late get captured cleanly instead of permanently skipped.'
          }
        ]
      },
      {
        title: 'Automated Data Testing, CI/CD & Documentation',
        hinglishTitle: 'Schema/Unit Tests, Slim CI (`state:modified+`) & Freshness SLAs',
        weeks: 4,
        overview: 'Catch silent nulls, broken joins, and revenue mismatches before merging PRs.',
        topics: [
          {
            title: 'Built-in, Custom Singular & dbt Unit Tests',
            hinglish: 'unique, not_null, accepted_values aur financial reconciliation assertions.',
            desc: 'Verify edge-case SQL case/when logic via isolated dbt unit tests on mock inputs.',
            handsOn: 'Write a singular test failing whenever `fct_orders.net_total != gross - discount + tax`.',
            q: 'What should trigger `severity: error` vs `severity: warn` in dbt tests?',
            a: 'Primary key duplicates/nulls (`error` blocks publish); unexpected rare category warnings alert Slack without halting executive marts.'
          },
          {
            title: 'Slim CI (`dbt build --select state:modified+`)',
            hinglish: 'PR merge karne se pehle sirf changed models aur downstream tests chalayein.',
            desc: 'Cut PR CI wait times and warehouse bills cleanly using production `manifest.json` comparison.',
            handsOn: 'Write a GitHub Actions Slim CI script building modified models into an isolated PR schema.',
            q: 'How does Slim CI prevent broken metric definitions from reaching production BI?',
            a: 'It runs downstream marts + tests inside a temporary PR schema comparing against production manifest before merge.'
          },
          {
            title: 'Source Freshness SLAs & Elementary Observability',
            hinglish: 'Upstream Fivetran/Airbyte sync rukne par dashboards par stale alert dikhayein.',
            desc: 'Monitor row-count anomalies and source freshness timestamps continuously.',
            handsOn: 'Configure `loaded_at_field` warn/error SLA thresholds on 3 critical source tables.',
            q: 'Why check `source freshness` separately from model tests?',
            a: 'All tests pass green on yesterday’s frozen table when ingestion silently died; freshness catches stale pipelines.'
          }
        ]
      },
      {
        title: 'Semantic Metric Layers & Stakeholder Trust',
        hinglishTitle: 'Consistent Metric Definitions, BI Performance & Self-Serve Governance',
        weeks: 4,
        overview: 'End "two teams brought two different revenue numbers to the board meeting" forever.',
        topics: [
          {
            title: 'Centralized Semantic Metric Layer (MetricFlow / LookML)',
            hinglish: 'Churn, CAC aur Net Retention ek single governed definition mein.',
            desc: 'Prevent Looker, Tableau, and Python notebooks from implementing conflicting formulas.',
            handsOn: 'Define a clean semantic Metric spec for `weekly_active_teams` and `net_dollar_retention`.',
            q: 'Why do dashboards diverge when BI tools calculate complex metrics locally in workbook formulas?',
            a: 'Each analyst edits filter exclusions differently; centralizing definitions in dbt/MetricFlow enforces one truth.'
          },
          {
            title: 'Pre-Aggregated BI Marts & Warehouse Spend Tuning',
            hinglish: 'BI dashboards ko sub-2-second snappy rakhna bina full-table joins ke.',
            desc: 'Materialize wide clustered summary marts backing heavily viewed executive scorecards.',
            handsOn: 'Benchmark BI dashboard query latency before and after clustered daily summary rollups.',
            q: 'When should a dbt model be materialized as a `view`, `table`, or `incremental`?',
            a: 'Views for lightweight staging; tables for heavily queried marts; incremental for multi-billion-row append logs.'
          },
          {
            title: 'Data Catalogs, Docs & Self-Serve Enablement',
            hinglish: 'Har column ki clear business definition aur owner tag.',
            desc: 'Publish searchable dbt docs with business-friendly descriptions and example queries.',
            handsOn: 'Write crisp schema.yml column descriptions clarifying edge cases (e.g. refunds/timezone).',
            q: 'Why document timezone (UTC vs IST) and tax inclusion explicitly on revenue column descriptions?',
            a: 'Ambiguous gross-vs-net or UTC cutoffs cause subtle multi-percent executive reporting disputes.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 39,
    id: 'ai-product-manager',
    category: 'Product, Design & Strategy',
    title: 'AI Product Manager',
    hinglishTitle: 'Probabilistic UX, Eval Harnesses, AI Economics & Agentic PM',
    salaryUSD: '$145,000 - $235,000 / year',
    salaryINR: '₹24,00,000 - ₹58,00,000+ / year',
    demandLevel: 'Exploding',
    responsibilities: [
      'Identify workflows where probabilistic AI/agents deliver 10x value over deterministic UI/rules',
      'Own Golden Evaluation Datasets, refusal/hallucination tolerances, and quality-cost-latency trade-offs',
      'Design high-trust AI UX (citations, streaming feedback, human-in-the-loop undo, graceful failure)',
      'Manage AI unit economics (token margins, prompt caching, SLM distillation) and safety/compliance gates'
    ],
    skills: ['AI Evals & Golden Datasets', 'RAG vs Fine-Tuning Trade-Offs', 'Probabilistic AI UX Craft', 'Token Unit Economics & Pricing', 'Prompt Injection & Safety Specs', 'Data Flywheels & Feedback Loops', 'Agent Autonomy Levels'],
    projects: ['AI Copilot PRD with Golden Eval Rubric & Token Unit Economics', 'Data Flywheel & Human-in-the-Loop Escalation Design'],
    sectors: ['AI-Native SaaS', 'Developer Copilots', 'Customer Support AI', 'Legal / Health / FinTech AI', 'Enterprise Productivity'],
    interviews: [
      {
        q: 'Your AI feature passes vibe-checks in demos yet fails enterprise renewals due to unpredictable answers. How do you fix the product lifecycle?',
        a: 'Replace subjective "vibe checks" with a Golden Evaluation Dataset of 100+ real/edge queries co-authored with domain experts, define explicit failure thresholds (faithfulness >= 95%, zero destructive tool mistakes), track user implicit corrections as regression cases, and show source citations + confidence cues in UI.',
        hinglish: 'Vibe-checks chhodkar 100+ real edge-case queries ka Golden Eval Set banayein, strict faithfulness gate rakhein, aur UI mein inline source citations + instant undo lagayein.'
      },
      {
        q: 'When should an AI PM push back and recommend deterministic code or simple search instead of an LLM?',
        a: 'Whenever exact deterministic calculation, strict auditability, sub-20ms latency, or zero-error tolerance is required (like tax calculations, inventory deductions, permission checks) or when a simple filter/BM25 query solves 95% of the need at 1% cost.',
        hinglish: 'Jahan exact deterministic math, zero error, ya <20ms speed chahiye (jaise billing/permissions), wahan LLM lagana galat hai—wahan normal code ya BM25 faster aur sasta rehta hai.'
      }
    ],
    youtube: [
      {
        channel: 'Aman Khan / Lenny’s Podcast (AI Evals)',
        url: 'https://www.youtube.com/@LennysPodcast',
        playlist: 'AI Product Management, Evals & Building AI Products',
        query: 'lennys podcast ai product manager evals hamel aman',
        lang: 'English',
        phase: 2,
        why: 'Industry-leading deep dives into why AI Evals are the #1 superpower of great AI PMs.'
      },
      {
        channel: 'Aishwarya Srinivasan / AI PM Talks',
        url: 'https://www.youtube.com/@AishwaryaSrinivasan',
        playlist: 'Generative AI Product Strategy, RAG & Real Architectures',
        query: 'aishwarya srinivasan ai product management rag',
        lang: 'English',
        phase: 1,
        why: 'Bridges technical RAG/Fine-Tuning/Agent realism cleanly with product strategy.'
      },
      {
        channel: 'Exponent',
        url: 'https://www.youtube.com/@tryexponent',
        playlist: 'AI Product Manager Mock Interviews & Case Studies',
        query: 'exponent ai product manager mock interview',
        lang: 'English',
        phase: 3,
        why: 'Practical AI PM product design, pricing, and guardrail case walkthroughs.'
      }
    ],
    phases: [
      {
        title: 'AI Feasibility & When (Not) to Use LLMs',
        hinglishTitle: 'Probabilistic vs Deterministic Product Framing & Technical Literacy',
        weeks: 4,
        overview: 'Avoid "AI-wrapper hype" by choosing the right technical approach for every user pain.',
        topics: [
          {
            title: 'AI Problem Fit: Error Cost Asymmetry Matrix',
            hinglish: 'Wrong AI answer ka user cost kitna hai—drafting vs auto-execution.',
            desc: 'Score user workflows by Error Tolerance and Verification Speed before picking autonomy level.',
            handsOn: 'Classify 6 enterprise features across Copilot (human confirms) vs Autonomous Agent.',
            q: 'Why do AI code editors and email drafters thrive even at 85% accuracy while autonomous tax filers fail at 98%?',
            a: 'Drafting has asymmetric low verification cost (users glance & edit in 3s), whereas silent wrong tax filings carry massive penalties.'
          },
          {
            title: 'Prompting vs Hybrid RAG vs Fine-Tuning Decisions',
            hinglish: 'Fresh company docs ke liye RAG, style/format consistency ke liye fine-tuning.',
            desc: 'Stop engineering teams from wastefully fine-tuning for dynamic knowledge facts.',
            handsOn: 'Build an AI PM decision flowchart choosing Prompting vs RAG vs Fine-Tuning.',
            q: 'Why does fine-tuning an LLM fail as a substitute for RAG on changing daily inventory/policy docs?',
            a: 'Fine-tuning cannot easily unlearn stale facts or enforce per-user document ACL permissions cleanly.'
          },
          {
            title: 'Context Windows, Latency Budgets (TTFT) & Streaming UX',
            hinglish: 'Wait spinners ki jagah progressive token streaming aur tool status cues.',
            desc: 'Design perceived responsiveness cleanly across multi-step tool calls.',
            handsOn: 'Design progressive status UX for a 12-second Deep Research agent workflow.',
            q: 'Why display intermediate agent steps ("Searching 14 contracts...") instead of a blank spinner?',
            a: 'Transparent progress reassures users the system is working constructively and builds verification trust.'
          }
        ]
      },
      {
        title: 'AI Evals as Product Specs & Data Flywheels',
        hinglishTitle: 'Golden Eval Datasets, Failure Taxonomies & Implicit Feedback',
        weeks: 5,
        overview: 'Make Golden Evals the heart of every AI PRD and continuous improvement loop.',
        topics: [
          {
            title: 'Co-Authoring Golden Evaluation Rubrics in PRDs',
            hinglish: 'Error modes categorize karke measurable pass thresholds set karein.',
            desc: 'Turn vague "sounds good" prompts into concrete Groundedness, Completeness, and Refusal gates.',
            handsOn: 'Write an AI PRD Eval Section defining 5 failure modes + pass criteria on 50 golden tasks.',
            q: 'Why must PMs personally read 50+ real user logs and error traces every week?',
            a: 'Aggregate averages hide glaring failure modes; manual error analysis reveals crisp prompt/UX fixes.'
          },
          {
            title: 'Designing High-Signal Data Flywheels',
            hinglish: 'Accept/Edit/Copy/Retry user behaviors ko competitive moat banayein.',
            desc: 'Capture subtle user edits (`diff` between AI draft and sent email) automatically.',
            handsOn: 'Instrument implicit positive/negative telemetry signals beyond low-volume thumbs-up buttons.',
            q: 'Why rely on implicit user signals (accept rate, manual edits, immediate re-prompts) over thumbs-down icons?',
            a: 'Fewer than 2% of users click thumbs-down, while 100% leave implicit acceptance or edit behavior.'
          },
          {
            title: 'Graceful Abstention & Citation Verification UX',
            hinglish: '"I don’t know" bolna hallucination se 10x better user trust banata hai.',
            desc: 'Design clickable inline source spans letting users verify AI claims in 1 click.',
            handsOn: 'Spec an inline citation + "Insufficient evidence in docs" abstention UI card.',
            q: 'How do clickable source citations directly lower customer churn on B2B AI products?',
            a: 'Professionals refuse blind answers; 1-click verification turns AI from risky gamble into trusted assistant.'
          }
        ]
      },
      {
        title: 'AI Unit Economics, Pricing & Margins',
        hinglishTitle: 'Token Margins, Model Routing, Caching & Outcome Pricing',
        weeks: 4,
        overview: 'Keep SaaS gross margins healthy (70%+) despite variable per-token inference costs.',
        topics: [
          {
            title: 'Token Cost Modeling, Prompt Caching & Model Cascades',
            hinglish: 'Power users se margin crash bachane ke liye routing + prefix caching.',
            desc: 'Calculate per-user COGS across worst-case 99th-percentile heavy agent users.',
            handsOn: 'Model monthly gross margin for a ₹999/mo AI plan across light vs heavy agent users.',
            q: 'Why can "unlimited AI" flat-rate pricing bankrupt a SaaS startup quickly?',
            a: 'Unlike zero-marginal-cost CRUD databases, heavy autonomous agent loops burn real per-token compute COGS.'
          },
          {
            title: 'Outcome / Credit / Seat Pricing Mechanics',
            hinglish: 'Resolved ticket ya completed workflow par usage/hybrid pricing align karein.',
            desc: 'Structure predictable pricing customers understand without token anxiety.',
            handsOn: 'Design a hybrid Base Seat + Included AI Credits packaging structure.',
            q: 'Why do enterprise buyers dislike unpredictable "per-raw-token" SaaS pricing?',
            a: 'Buyers want predictable annual budgets tied to business outcomes ("1,000 resolved tickets"), not token math.'
          },
          {
            title: 'Defensibility Beyond Model Wrapper Features',
            hinglish: 'Workflow depth, proprietary context graph aur eval data moats.',
            desc: 'Avoid fragile thin-wrapper features wiped out by next foundational model release.',
            handsOn: 'Evaluate defensibility moats for an AI vertical SaaS workflow (data, UX, distribution).',
            q: 'What makes a vertical AI product MORE valuable—not obsolete—when base models get 2x smarter?',
            a: 'Deep system-of-record integrations, proprietary eval rubrics, and human-in-the-loop workflow ownership.'
          }
        ]
      },
      {
        title: 'AI Safety, Privacy & Agent Governance',
        hinglishTitle: 'Zero-Data-Retention APIs, Red-Teaming Gates & Legal Alignment',
        weeks: 4,
        overview: 'Navigate Legal, InfoSec, and enterprise procurement smoothly.',
        topics: [
          {
            title: 'Enterprise AI Trust: ZDR, PII Masking & Tenant Boundaries',
            hinglish: '"Kya hamara data public model train karega?"—procurement readiness.',
            desc: 'Ensure Zero-Data-Retention contracts, strict tenant RAG isolation, and audit logs.',
            handsOn: 'Draft a 1-page AI Trust & Data Privacy FAQ for enterprise CISO security reviews.',
            q: 'What is the #1 security blocker stopping enterprises from buying B2B AI SaaS?',
            a: 'Fear of customer data leaking into vendor training sets or across shared vector RAG tenants.'
          },
          {
            title: 'Agent Permission Scopes & Undo-First Autonomy',
            hinglish: 'Draft -> Preview -> Approve -> Execute safety ladder.',
            desc: 'Gate irreversible external writes (emails sent, refunds issued, PRs merged) cleanly.',
            handsOn: 'Define 4 autonomy tiers across an AI CRM assistant from read-only summary to bulk outreach.',
            q: 'How do you ship helpful autonomous agents safely without risking PR disasters?',
            a: 'Constrain irreversible write actions behind preview cards, budget caps, and reversible drafts.'
          },
          {
            title: 'AI PM Launch Reviews & Case Prep',
            hinglish: 'Launch readiness: Evals pass + Cost bounds + Guardrails verified.',
            desc: 'Present balanced technical, UX, safety, and margin cases cleanly.',
            handsOn: 'Present an end-to-end 10-minute AI PM pitch covering UX, Eval rubric, COGS, and Safety.',
            q: 'What makes an AI PM answer shine in executive product interviews?',
            a: 'Connecting concrete model behavior realities (evals, latency, hallucination mitigation) straight to user trust and unit economics.'
          }
        ]
      }
    ]
  }),
  buildCareerTrack({
    rank: 40,
    id: 'technical-writer-devrel',
    category: 'Product, Design & Strategy',
    title: 'Technical Writer / Developer Advocate',
    hinglishTitle: 'Docs-as-Code, API Reference, Developer Experience (DX) & DevRel',
    salaryUSD: '$100,000 - $175,000 / year',
    salaryINR: '₹10,00,000 - ₹36,00,000+ / year',
    demandLevel: 'High',
    responsibilities: [
      'Architect crystal-clear developer documentation, 5-minute Quickstarts, and OpenAPI references',
      'Treat Docs-as-Code (Markdown/MDX, Git PRs, CI link-checkers, runnable sample code tests)',
      'Build compelling open-source starter templates, live demos, conference talks, and video walkthroughs',
      'Champion Developer Experience (DX) by feeding real community friction straight back to Product & Eng'
    ],
    skills: ['Docs-as-Code (MDX/Docusaurus)', 'Diataxis Docs Framework', 'OpenAPI / Swagger Specs', 'Runnable Code Samples (JS/Python)', 'Technical Storytelling & Video', 'Developer Experience (DX) Audits', 'Community & Feedback Loops'],
    projects: ['Diataxis-Structured OpenAPI Docs Portal with Tested Quickstarts', '5-Minute End-to-End SDK Starter Repo + Video Walkthrough'],
    sectors: ['Cloud & DevTools (Stripe/Vercel/Cloudflare)', 'AI SDK & Model Platforms', 'Open-Source Infrastructure', 'FinTech Payment APIs', 'Web3 Protocols'],
    interviews: [
      {
        q: 'Explain the Diátaxis documentation framework and why mixing all four quadrants in one page confuses developers.',
        a: 'Diátaxis separates docs into 4 distinct user needs: 1) Tutorials (learning-oriented step-by-step lessons), 2) How-To Guides (goal-oriented recipes), 3) Reference (information-oriented exact API parameters), and 4) Explanation (understanding-oriented architecture concepts). Mixing deep theory inside a Quickstart stalls devs trying to run Hello World.',
        hinglish: 'Diátaxis 4 alag zarooratein separate rakhta hai: Tutorials (seekhna), How-To (kaam poora karna), Reference (exact API lookup), Explanation (concepts samajhna)—sab mix karne se dev confuse hota hai.'
      },
      {
        q: 'How do you prove ROI of Technical Writing & DevRel work to a skeptical CFO?',
        a: 'Tie docs and advocacy to measurable funnel impact: lower Time-to-First-API-Call (TTFHW), higher Docs-to-Activation conversion, reduced repetitive Support ticket deflection savings, and qualified developer pipeline/SDK adoption.',
        hinglish: 'Sirf views ya likes nahi—Time-to-First-API-Call speed, Support ticket reduction savings, aur Docs-to-Paid activation conversion dikhayein.'
      }
    ],
    youtube: [
      {
        channel: 'Write the Docs',
        url: 'https://www.youtube.com/@WritetheDocs',
        playlist: 'Docs-as-Code, Diátaxis & API Documentation Best Practices',
        query: 'write the docs diataxis api documentation',
        lang: 'English',
        phase: 1,
        why: 'Industry premier talks on documentation architecture, UX writing, and developer empathy.'
      },
      {
        channel: 'Lee Robinson (Vercel)',
        url: 'https://www.youtube.com/@leerob',
        playlist: 'Developer Experience, Clear Technical Demos & Community',
        query: 'lee robinson developer advocacy demos dx',
        lang: 'English',
        phase: 2,
        why: 'Benchmark standard for crisp 5-minute product demos, docs clarity, and DX craft.'
      },
      {
        channel: 'Chai aur Code (Hitesh Choudhary)',
        url: 'https://www.youtube.com/@chaiaurcode',
        playlist: 'Developer Teaching Style & Clear Concept Storytelling (Hindi)',
        query: 'chai aur code developer teaching walkthrough',
        lang: 'Hindi / Hinglish',
        phase: 2,
        why: 'Masterclass in breaking complex developer tools into friendly, beginner-accessible teaching.'
      }
    ],
    phases: [
      {
        title: 'Technical Writing Craft & Diátaxis Architecture',
        hinglishTitle: 'Clear Prose, Diátaxis Quadrants & Information Hierarchy',
        weeks: 4,
        overview: 'Eliminate jargon walls and structure docs developers actually love reading.',
        topics: [
          {
            title: 'The Diátaxis Framework (Tutorial, How-To, Reference, Explanation)',
            hinglish: 'Har page ka ek clear intent lock karein—theory aur quickstarts mix na hon.',
            desc: 'Audit messy wikis and reorganize content into intuitive developer-journey paths.',
            handsOn: 'Restructure a cluttered 10-page SDK README into crisp Diátaxis navigation sections.',
            q: 'Where do edge-case optional parameters belong: inside the 5-minute Quickstart or API Reference?',
            a: 'Keep Quickstarts lean with smart defaults; link exhaustive optional flags to API Reference.'
          },
          {
            title: 'Active Voice, Precision & Scannable Structure',
            hinglish: 'Wordy paragraphs ko crisp steps, code blocks aur expected output mein badlein.',
            desc: 'Follow Stripe/Google Developer Style Guide rules removing filler words ("simply", "just", "obviously").',
            handsOn: 'Edit a dense 400-word passive API guide down to 180 crisp actionable words.',
            q: 'Why must technical docs ban condescending words like "simply", "just", or "obviously"?',
            a: 'When a setup step fails for a stuck developer, calling it "simple" creates immediate frustration.'
          },
          {
            title: 'Designing Frictionless 5-Minute Quickstarts',
            hinglish: 'Prerequisites, copy-paste commands aur exact success output verify karein.',
            desc: 'Test every Quickstart from a clean fresh environment ensuring zero hidden assumptions.',
            handsOn: 'Audit a sample API Quickstart in a clean environment noting every friction point.',
            q: 'Why show expected terminal/JSON output right after code snippets?',
            a: 'Developers gain instant confidence knowing whether their local step succeeded.'
          }
        ]
      },
      {
        title: 'Docs-as-Code, OpenAPI & Runnable Samples',
        hinglishTitle: 'Git Docs Pipelines, OpenAPI/Swagger Specs & CI Snippets',
        weeks: 5,
        overview: 'Build docs with real engineering tooling so code samples never silently rot.',
        topics: [
          {
            title: 'Docs-as-Code Workflows (MDX, Docusaurus/Mintlify, Vale)',
            hinglish: 'Git PR reviews, broken-link checks aur automated style linting.',
            desc: 'Review docs changes inside the exact feature PR alongside engineering code.',
            handsOn: 'Configure a markdown style + broken-link linter rule checklist for CI.',
            q: 'Why keep documentation in the same Git workflow (or PR gate) as product code?',
            a: 'Docs ship in lockstep with new flags/endpoints instead of lagging months behind releases.'
          },
          {
            title: 'OpenAPI 3.1 / AsyncAPI & Interactive API Playgrounds',
            hinglish: 'Machine-readable schemas se live curl/Python/TS examples generate karein.',
            desc: 'Write crystal-clear parameter descriptions, realistic JSON payloads, and error recovery notes.',
            handsOn: 'Author a complete OpenAPI 3.1 YAML endpoint spec with 200/400/429 example payloads.',
            q: 'Why document exact error codes (401/422/429) alongside happy-path 200 responses?',
            a: 'Developers spend 70% of integration time handling errors and rate limits, not happy paths.'
          },
          {
            title: 'Automated Runnable Code Sample Testing',
            hinglish: 'Docs ke code snippets ko CI mein actual execute karke rot rokein.',
            desc: 'Extract and execute TypeScript/Python doc snippets in CI so SDK updates fail stale docs loudly.',
            handsOn: 'Design an automated CI test harness validating 3 quickstart snippets against mock API.',
            q: 'What ruins developer trust in documentation faster than almost anything else?',
            a: 'Broken copy-paste Quickstart snippets calling deprecated methods or outdated SDK arguments.'
          }
        ]
      },
      {
        title: 'Developer Experience (DX) Audits & Starter Apps',
        hinglishTitle: 'Friction Logs, Sample Repos & AI-Friendly Docs (llms.txt)',
        weeks: 4,
        overview: 'Spot hidden onboarding traps via Friction Logging and build inspiring starter apps.',
        topics: [
          {
            title: 'Conducting Deep Developer Friction Logs',
            hinglish: 'First-time user bankar har confusing error aur extra click note karein.',
            desc: 'Write candid timestamped Friction Logs turning onboarding bugs into prioritized engineering tickets.',
            handsOn: 'Write a structured 10-point Friction Log after onboarding onto an unfamiliar dev tool.',
            q: 'What makes a Friction Log effective for engineering teams?',
            a: 'Specific screenshots, exact confusing error strings, time wasted, and concrete suggested fixes—never vague complaints.'
          },
          {
            title: 'Minimal Production-Grade Starter Templates',
            hinglish: 'Toy `foo/bar` examples ki jagah real deployable starter apps banayein.',
            desc: 'Showcase clean error handling, env config, and realistic domain use cases cleanly.',
            handsOn: 'Structure a clean GitHub starter repo with 1-command local setup and clear architecture diagram.',
            q: 'Why avoid `foo`, `bar`, `baz` variable names in developer tutorials?',
            a: 'Realistic domain names (`invoiceId`, `retryPolicy`) teach conceptual intent alongside syntax.'
          },
          {
            title: 'AI-Native Documentation (`llms.txt` & Clean Semantic Markdown)',
            hinglish: 'Human developers aur coding AI assistants dono ke liye structured docs.',
            desc: 'Publish clean `/llms.txt` indexes and self-contained context sections for AI coding tools.',
            handsOn: 'Generate a clean `/llms.txt` directory summarizing SDK entrypoints and core guides.',
            q: 'Why provide clean structured Markdown endpoints (`/llms.txt`) for modern developer products?',
            a: 'Developers increasingly integrate APIs via AI coding agents; clean Markdown stops hallucinated outdated SDK flags.'
          }
        ]
      },
      {
        title: 'DevRel Advocacy, Talks, Video & Impact',
        hinglishTitle: 'Crisp Tech Talks, Video Tutorials, Community & Funnel ROI',
        weeks: 4,
        overview: 'Educate at scale through engaging videos, talks, and bidirectional product advocacy.',
        topics: [
          {
            title: 'Structuring High-Retention Tech Demos & Videos',
            hinglish: 'Pehle 20 seconds mein working outcome dikhao—lamba intro mat do.',
            desc: 'Hook developers immediately with the working end result before walking through clean steps.',
            handsOn: 'Outline a tight 4-minute technical video script: Hook -> Architecture -> Live Code -> Next Step.',
            q: 'Why show the finished working app within the first 20 seconds of a dev tutorial?',
            a: 'Developers verify immediately whether the tutorial solves their exact problem before investing 10 minutes.'
          },
          {
            title: 'Conference CFPs, Live-Demo Safety & Workshops',
            hinglish: 'Wi-Fi fail hone par backup video/local mock ke saath bulletproof demos.',
            desc: 'Craft accepted conference abstracts and run smooth hands-on coding workshops.',
            handsOn: 'Draft a crisp conference CFP abstract structured around Problem -> Insight -> Takeaway.',
            q: 'How do seasoned Developer Advocates prevent live-stage Wi-Fi/API disasters?',
            a: 'Keep local mock fallbacks and pre-recorded terminal backups ready behind a single hotkey.'
          },
          {
            title: 'Measuring DevRel & Docs Funnel Impact',
            hinglish: 'Support deflection, TTFHW aur community feedback synthesis.',
            desc: 'Translate GitHub Issues, Discord questions, and doc search zero-results into product wins.',
            handsOn: 'Build a monthly DX scorecard linking top doc search queries with support ticket drop.',
            q: 'Why analyze internal documentation "zero-result" search logs every month?',
            a: 'Failed doc searches reveal exact concepts and terms developers expect that your docs currently miss.'
          }
        ]
      }
    ]
  })
];
