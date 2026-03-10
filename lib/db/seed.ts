import type Database from 'better-sqlite3';

interface SeedTopic {
  title: string;
  description: string;
  role: string;
  category: string;
  difficulty: string;
  tags: string[];
}

const SEED_TOPICS: SeedTopic[] = [
  // ============ PM: Product Sense ============
  {
    title: 'Product Design Framework (CIRCLES)',
    description: 'Structured approach to product design questions: Comprehend situation, Identify customer, Report needs, Cut through prioritization, List solutions, Evaluate trade-offs, Summarize.',
    role: 'PM', category: 'product_sense', difficulty: 'medium',
    tags: ['framework', 'design', 'CIRCLES'],
  },
  {
    title: 'Improve a Product (Google Maps)',
    description: 'Classic "improve a product" question. Covers user segmentation, pain point identification, feature ideation, and prioritization.',
    role: 'PM', category: 'product_sense', difficulty: 'medium',
    tags: ['improve', 'product', 'google'],
  },
  {
    title: 'Favorite Product & Why',
    description: 'Articulate what makes a product great using structure: user, problem, solution, why it works.',
    role: 'PM', category: 'product_sense', difficulty: 'easy',
    tags: ['storytelling', 'vision'],
  },
  {
    title: 'Design a Product for a New Market',
    description: 'Design a product for an underserved population (elderly, rural, emerging market). Tests user empathy, market sizing, and constraint-aware design.',
    role: 'PM', category: 'product_sense', difficulty: 'hard',
    tags: ['design', 'market', 'empathy'],
  },
  // ============ PM: Metrics ============
  {
    title: 'Define Success Metrics for a Feature',
    description: 'How to pick and prioritize metrics: goal alignment, leading vs lagging indicators, guardrail metrics, and avoiding Goodhart\'s Law.',
    role: 'PM', category: 'metrics', difficulty: 'medium',
    tags: ['metrics', 'KPI', 'success'],
  },
  {
    title: 'Diagnose a Metric Drop',
    description: 'Systematic approach to root-causing a DAU or revenue drop: external factors, internal changes, data pipeline issues, user segment breakdown.',
    role: 'PM', category: 'metrics', difficulty: 'hard',
    tags: ['diagnosis', 'DAU', 'drop'],
  },
  {
    title: 'A/B Testing Fundamentals',
    description: 'Statistical significance, p-values, sample size calculation, novelty effect, experiment design pitfalls, and how to interpret results.',
    role: 'PM', category: 'metrics', difficulty: 'medium',
    tags: ['ab-test', 'statistics', 'experimentation'],
  },
  {
    title: 'North Star Metric Framework',
    description: 'How to identify a product\'s North Star Metric, the relationship to business outcomes, and common mistakes.',
    role: 'PM', category: 'metrics', difficulty: 'easy',
    tags: ['north-star', 'framework', 'alignment'],
  },
  // ============ PM: Execution ============
  {
    title: 'Prioritization Frameworks (RICE, ICE, MoSCoW)',
    description: 'Compare and apply RICE (Reach × Impact × Confidence / Effort), ICE, and MoSCoW frameworks for backlog prioritization.',
    role: 'PM', category: 'execution', difficulty: 'medium',
    tags: ['RICE', 'prioritization', 'roadmap'],
  },
  {
    title: 'Build vs Buy vs Partner Decision',
    description: 'Framework for make/buy/partner decisions: strategic fit, speed, cost, capability gaps, and vendor risk.',
    role: 'PM', category: 'execution', difficulty: 'medium',
    tags: ['strategy', 'build-vs-buy', 'decision'],
  },
  {
    title: 'Managing Conflicting Stakeholder Priorities',
    description: 'How to handle conflicting demands from engineering, design, sales, and leadership. Escalation paths, alignment techniques.',
    role: 'PM', category: 'execution', difficulty: 'hard',
    tags: ['stakeholders', 'conflict', 'influence'],
  },
  // ============ PM: Behavioral ============
  {
    title: 'Tell Me About a Product You Launched',
    description: 'STAR-format answer covering: the problem, your role, cross-functional coordination, launch decision, outcome, and learnings.',
    role: 'PM', category: 'behavioral', difficulty: 'medium',
    tags: ['STAR', 'launch', 'impact'],
  },
  {
    title: 'Handling a Failed Product / Decision',
    description: 'How to discuss failures with accountability, learnings, and growth. Avoid blame-shifting and show self-awareness.',
    role: 'PM', category: 'behavioral', difficulty: 'medium',
    tags: ['failure', 'growth', 'ownership'],
  },
  // ============ PM: Strategy ============
  {
    title: 'Market Entry Strategy',
    description: 'Framework for entering a new market: TAM/SAM/SOM, competitive landscape, positioning, entry barriers, and go-to-market.',
    role: 'PM', category: 'strategy', difficulty: 'hard',
    tags: ['market-entry', 'TAM', 'GTM'],
  },

  // ============ TPM: Program Management ============
  {
    title: 'OKR Framework for Technical Programs',
    description: 'Structuring OKRs for engineering programs: outcome vs output, cascading OKRs, key result design, and common pitfalls.',
    role: 'TPM', category: 'program_management', difficulty: 'medium',
    tags: ['OKR', 'goals', 'alignment'],
  },
  {
    title: 'Risk Management in Large Programs',
    description: 'Risk identification, likelihood × impact matrix, mitigation strategies, contingency planning, and RAID logs.',
    role: 'TPM', category: 'program_management', difficulty: 'hard',
    tags: ['risk', 'RAID', 'mitigation'],
  },
  {
    title: 'Program Status Reporting',
    description: 'RAG (Red/Amber/Green) status, executive summaries, milestone tracking, and how to communicate bad news early.',
    role: 'TPM', category: 'program_management', difficulty: 'easy',
    tags: ['reporting', 'status', 'communication'],
  },
  {
    title: 'Critical Path Analysis',
    description: 'Identify critical path in a project, dependencies, slack time, and how to compress schedule or unblock blockers.',
    role: 'TPM', category: 'program_management', difficulty: 'medium',
    tags: ['critical-path', 'dependencies', 'scheduling'],
  },
  // ============ TPM: Cross-Team ============
  {
    title: 'Driving Alignment Across Teams',
    description: 'Techniques for aligning multiple teams without direct authority: shared charter, RACI, working agreements, escalation protocols.',
    role: 'TPM', category: 'cross_team', difficulty: 'hard',
    tags: ['alignment', 'RACI', 'influence'],
  },
  {
    title: 'Managing External Dependencies',
    description: 'How to handle dependencies on partner teams, third-party vendors, or other BUs: tracking, escalation, mitigation plans.',
    role: 'TPM', category: 'cross_team', difficulty: 'medium',
    tags: ['dependencies', 'vendor', 'coordination'],
  },
  // ============ TPM: Technical Depth ============
  {
    title: 'Technical Trade-off Discussion',
    description: 'Articulating technical trade-offs (monolith vs microservices, SQL vs NoSQL, sync vs async) at the right level for stakeholders.',
    role: 'TPM', category: 'technical_depth', difficulty: 'hard',
    tags: ['trade-offs', 'architecture', 'communication'],
  },
  {
    title: 'API Design & Versioning',
    description: 'REST vs GraphQL, API versioning strategies, backward compatibility, SLA considerations — useful for TPMs owning platform programs.',
    role: 'TPM', category: 'technical_depth', difficulty: 'medium',
    tags: ['API', 'versioning', 'REST'],
  },
  // ============ TPM: Behavioral ============
  {
    title: 'Escalation and Conflict Resolution',
    description: 'When and how to escalate: data-driven framing, options presented, decision-maker identification, preserving relationships.',
    role: 'TPM', category: 'behavioral', difficulty: 'hard',
    tags: ['escalation', 'conflict', 'leadership'],
  },

  // ============ SWE: DSA ============
  {
    title: 'Arrays & Hashing Patterns',
    description: 'Two-sum, prefix sums, sliding window, frequency maps. Core patterns for O(n) array problems.',
    role: 'SWE', category: 'dsa', difficulty: 'easy',
    tags: ['arrays', 'hash-map', 'sliding-window'],
  },
  {
    title: 'Binary Search & Variants',
    description: 'Classic binary search, rotated arrays, search in sorted matrix, bisect_left/right patterns. When to use and how to derive the invariant.',
    role: 'SWE', category: 'dsa', difficulty: 'medium',
    tags: ['binary-search', 'sorted', 'invariant'],
  },
  {
    title: 'Trees: DFS & BFS Traversals',
    description: 'Pre/in/post-order DFS, level-order BFS, path problems, LCA, diameter of binary tree.',
    role: 'SWE', category: 'dsa', difficulty: 'medium',
    tags: ['trees', 'DFS', 'BFS', 'recursion'],
  },
  {
    title: 'Dynamic Programming Patterns',
    description: 'Top-down vs bottom-up, memoization, 1D/2D DP, interval DP, knapsack pattern. Key: identify state + recurrence.',
    role: 'SWE', category: 'dsa', difficulty: 'hard',
    tags: ['DP', 'memoization', 'optimization'],
  },
  {
    title: 'Graph Algorithms (BFS, DFS, Dijkstra)',
    description: 'Adjacency list representation, cycle detection, topological sort, shortest path (Dijkstra, Bellman-Ford), union-find.',
    role: 'SWE', category: 'dsa', difficulty: 'hard',
    tags: ['graphs', 'BFS', 'Dijkstra', 'topological-sort'],
  },
  // ============ SWE: System Design ============
  {
    title: 'Design a URL Shortener',
    description: 'Classic system design: encoding strategy, DB schema, read-heavy scaling (caching + CDN), analytics, fault tolerance.',
    role: 'SWE', category: 'system_design', difficulty: 'medium',
    tags: ['system-design', 'cache', 'database'],
  },
  {
    title: 'Design a Rate Limiter',
    description: 'Token bucket vs sliding window vs fixed window algorithms. Distributed rate limiting with Redis. Edge cases.',
    role: 'SWE', category: 'system_design', difficulty: 'medium',
    tags: ['rate-limiter', 'Redis', 'distributed'],
  },
  {
    title: 'Design a News Feed (Twitter/LinkedIn)',
    description: 'Fan-out on write vs read, celebrity problem, ranking signals, pagination, real-time updates, storage at scale.',
    role: 'SWE', category: 'system_design', difficulty: 'hard',
    tags: ['feed', 'fan-out', 'ranking', 'scale'],
  },
  {
    title: 'Design a Distributed Cache',
    description: 'Cache eviction policies (LRU/LFU), consistent hashing, replication, cache invalidation strategies.',
    role: 'SWE', category: 'system_design', difficulty: 'hard',
    tags: ['cache', 'consistent-hashing', 'distributed'],
  },
  // ============ SWE: Behavioral ============
  {
    title: 'Describe a Technical Decision You Made Under Pressure',
    description: 'STAR format: the constraint, your analysis, the decision, trade-offs, and outcome. Show sound engineering judgment.',
    role: 'SWE', category: 'behavioral', difficulty: 'medium',
    tags: ['STAR', 'decision', 'pressure'],
  },
  {
    title: 'Tell Me About a Time You Disagreed with Your Manager',
    description: 'Show you can advocate for your view with data, respect hierarchy, and execute even when overruled.',
    role: 'SWE', category: 'behavioral', difficulty: 'medium',
    tags: ['conflict', 'advocacy', 'ownership'],
  },
  // ============ SWE: Fundamentals ============
  {
    title: 'Database Indexing & Query Optimization',
    description: 'B-tree vs hash indexes, composite indexes, query explain plans, N+1 problem, covering indexes.',
    role: 'SWE', category: 'fundamentals', difficulty: 'medium',
    tags: ['database', 'indexing', 'SQL', 'performance'],
  },
  {
    title: 'Concurrency Primitives',
    description: 'Threads vs processes, mutex/semaphore, deadlock detection, race conditions, async/await vs threads.',
    role: 'SWE', category: 'fundamentals', difficulty: 'hard',
    tags: ['concurrency', 'threads', 'mutex', 'async'],
  },
];

export function runSeedIfNeeded(db: Database.Database): void {
  const count = (db.prepare('SELECT COUNT(*) as count FROM topics WHERE is_custom = 0').get() as { count: number }).count;
  if (count > 0) return; // Already seeded

  const insert = db.prepare(`
    INSERT INTO topics (title, description, role, category, difficulty, tags, is_custom)
    VALUES (@title, @description, @role, @category, @difficulty, @tags, 0)
  `);

  const insertSRCard = db.prepare(`
    INSERT INTO sr_cards (topic_id, ease_factor, interval, repetitions, next_review_at)
    VALUES (?, 2.5, 1, 0, datetime('now'))
  `);

  const insertMany = db.transaction(() => {
    for (const topic of SEED_TOPICS) {
      const result = insert.run({
        ...topic,
        tags: JSON.stringify(topic.tags),
      });
      insertSRCard.run(result.lastInsertRowid);
    }
  });

  insertMany();
}
