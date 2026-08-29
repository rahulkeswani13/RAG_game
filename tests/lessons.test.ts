import { describe, expect, it } from 'vitest'
import { getLesson, hasLesson, lessons } from '../src/content/lessons'
import { lessonSchema } from '../src/content/schema'

describe('lessons data', () => {
  it('has at least 5 pilot lessons for W1-3 tracer', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(5)
  })
  it('each lesson validates against zod and respects no-wall-text caps', () => {
    for (const l of lessons) {
      const parsed = lessonSchema.safeParse(l)
      expect(parsed.success, `lesson ${l.worldId} d${l.depth} failed zod: ${JSON.stringify((parsed as { error?: unknown }).error)}`).toBe(true)
      for (const p of l.panels) {
        expect(p.body.length, `${l.worldId} d${p.title} body too long`).toBeLessThanOrEqual(400)
        expect(p.title.length).toBeLessThanOrEqual(80)
      }
      expect(l.panels.length).toBeGreaterThanOrEqual(2)
      expect(l.panels.length).toBeLessThanOrEqual(3)
    }
  })
  it('getLesson finds existing and missing', () => {
    expect(getLesson('rag-basics', 1)?.worldId).toBe('rag-basics')
    expect(getLesson('rag-basics', 99)).toBeUndefined()
    expect(hasLesson('chunking', 1)).toBe(true)
    expect(hasLesson('chunking', 5)).toBe(true)
    expect(hasLesson('embeddings', 1)).toBe(true)
    expect(hasLesson('embeddings', 5)).toBe(true)
    expect(hasLesson('vector-search', 1)).toBe(true)
    expect(hasLesson('vector-search', 5)).toBe(true)
    expect(hasLesson('hybrid-rrf', 1)).toBe(true)
    expect(hasLesson('hybrid-rrf', 5)).toBe(true)
    expect(hasLesson('reranking', 1)).toBe(true)
    expect(hasLesson('reranking', 5)).toBe(true)
    expect(hasLesson('query-rewrite', 1)).toBe(true)
    expect(hasLesson('query-rewrite', 5)).toBe(true)
    expect(hasLesson('eval-metrics', 1)).toBe(true)
    expect(hasLesson('eval-metrics', 5)).toBe(true)
    expect(hasLesson('faithfulness', 1)).toBe(true)
    expect(hasLesson('faithfulness', 5)).toBe(true)
    expect(hasLesson('context-eng', 1)).toBe(true)
    expect(hasLesson('context-eng', 5)).toBe(true)
    expect(hasLesson('agentic-rag', 1)).toBe(true)
    expect(hasLesson('agentic-rag', 5)).toBe(true)
    expect(hasLesson('production', 1)).toBe(true)
    expect(hasLesson('production', 5)).toBe(true)
    expect(hasLesson('nope', 1)).toBe(false)
  })
  it('rag-basics d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('rag-basics', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring/i)
    }
  })
  it('sandboxes are valid enum', () => {
    const valid = new Set(['chunkSlicer', 'embedScatter', 'hybridRrf', 'rerank', 'none', undefined])
    for (const l of lessons) expect(valid.has(l.sandbox as string)).toBe(true)
  })
  it('visuals are among allowed set and captions <=120', () => {
    const visuals = new Set([
      'pipeline',
      'chunks',
      'embed-scatter',
      'hybrid-venn',
      'rerank-bars',
      'metrics-radar',
      'look-first',
      'closed-open',
      'few-pages',
      'two-jobs',
      'two-scores',
      'trim-cite',
      'speed-cost',
      'cite-or-stop',
      'three-levers',
      'why-cut',
      'name-chunk',
      'clean-cut',
      'cold-read',
      'too-big-small',
      'idea-size',
      'overlap-border',
      'overlap-waste',
      'header-path',
      'table-intact',
      'start-default',
      'when-to-deviate',
      'meaning-nearby',
      'name-embedding',
      'same-embedder',
      'mixed-spaces',
      'angle-not-length',
      'name-cosine',
      'dims-cost',
      'dims-waste',
      'one-space',
      'your-evals',
      'look-nearby',
      'name-neighbors',
      'full-scan',
      'two-indexes',
      'skip-can-miss',
      'name-ann',
      'filter-first',
      'postfilter-starve',
      'hnsw-vs-ivf',
      'scale-choice',
      'two-lists',
      'name-hybrid',
      'rank-not-score',
      'name-rrf',
      'weight-knobs',
      'named-scores-hybrid',
      'fuse-fail',
      'dual-retrieve',
      'measure-mix',
      'lean-mix',
      'second-pass',
      'name-rerank',
      'pair-score',
      'name-cross',
      'pair-wait',
      'name-rerank-scores',
      'when-skip',
      'skip-budget',
      'cascade-funnel',
      'spend-few',
      'restated-ask',
      'name-rewrite',
      'fake-passage',
      'name-hyde',
      'several-asks',
      'name-multi-scores',
      'dangling-that',
      'followup-budget',
      'rewrite-vs-raw',
      'keep-ids',
      'two-jobs-score',
      'name-score-answers',
      'gold-card',
      'name-gold-set',
      'offline-run',
      'name-offline-scores',
      'live-signals',
      'online-budget',
      'gate-bar',
      'ship-or-stop',
      'stay-on-pages',
      'name-grounded',
      'cite-span',
      'name-cite-claim',
      'two-hallucinations',
      'name-faith-scores',
      'judge-rubric',
      'judge-budget',
      'cite-or-stop-guard',
      'guard-stack',
      'pack-few',
      'name-pack',
      'lost-middle',
      'name-u-shape',
      'token-budget',
      'name-budget-scores',
      'order-edges',
      'order-budget',
      'policy-card',
      'policy-drop',
      'look-then-check',
      'name-tool-loop',
      'next-look-first',
      'name-plan-act',
      'chain-of-looks',
      'name-multi-hop',
      'pass-cap-refuse',
      'stop-budget',
      'path-not-last-line',
      'name-agent-eval',
      'ship-gate',
      'name-ship-safely',
      'fresh-clock',
      'name-fresh-sla',
      'acl-at-retrieve',
      'name-acl-scores',
      'cost-cap',
      'cost-budget-meters',
      'ops-card',
      'ops-never-cut',
      'none',
      undefined,
    ])
    for (const l of lessons) for (const p of l.panels) {
      expect(visuals.has(p.visual as string)).toBe(true)
      if (p.caption) expect(p.caption.length).toBeLessThanOrEqual(120)
    }
  })

  it('rag-basics L1–2 never mount pipeline / chunks / rerank jargon visuals', () => {
    const beginner = new Set(['look-first', 'closed-open', 'few-pages', 'none'])
    for (const depth of [1, 2] as const) {
      const lesson = getLesson('rag-basics', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('chunking d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('chunking', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring|picture-day|story robot|sandwich/i)
    }
  })

  it('chunking L1–2 never mount pipeline / chunks / rerank jargon visuals', () => {
    const beginner = new Set(['why-cut', 'name-chunk', 'clean-cut', 'cold-read', 'none'])
    for (const depth of [1, 2] as const) {
      const lesson = getLesson('chunking', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/512t|idea-shaped|hybrid|rrf|bi-encoder|ragas|overlap|512|token/i)
    }
  })

  it('chunking L3 names the two scores before scenario meters', () => {
    const lesson = getLesson('chunking', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).not.toMatch(/overlap|512/i)
  })

  it('chunking L3–5 stay on teach-first visuals, no pipeline / rerank / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['too-big-small', 'idea-size']),
      4: new Set(['overlap-border', 'overlap-waste']),
      5: new Set(['header-path', 'start-default']),
    }
    const banned = /pipeline|chunks|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('chunking', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('embeddings d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('embeddings', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring|nomic|bm25|cross-encoder|hybrid|rerank/i)
    }
  })

  it('embeddings L1–2 never mount pipeline / scatter / rerank jargon visuals', () => {
    const beginner = new Set(['meaning-nearby', 'name-embedding', 'same-embedder', 'mixed-spaces', 'none'])
    for (const depth of [1, 2] as const) {
      const lesson = getLesson('embeddings', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/vector|cosine|dimension|hybrid|rrf|bi-encoder|ragas|512/i)
    }
  })

  it('embeddings L3 names vector, cosine, and the two scores', () => {
    const lesson = getLesson('embeddings', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/vector/i)
    expect(blob).toMatch(/cosine/i)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).not.toMatch(/dimension|MTEB|hybrid/i)
  })

  it('embeddings L3–5 stay on teach-first visuals, no pipeline / rerank / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['angle-not-length', 'name-cosine']),
      4: new Set(['dims-cost', 'dims-waste']),
      5: new Set(['one-space', 'your-evals']),
    }
    const banned = /pipeline|chunks|embed-scatter|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('embeddings', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('vector-search d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('vector-search', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring|nomic|bm25|cross-encoder|hybrid|rerank/i)
    }
  })

  it('vector-search L1–2 never mount pipeline / scatter / rerank jargon visuals', () => {
    const beginner = new Set(['look-nearby', 'name-neighbors', 'full-scan', 'two-indexes', 'none'])
    for (const depth of [1, 2] as const) {
      const lesson = getLesson('vector-search', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/\bann\b|hnsw|\bivf\b|recall@k|hybrid|rrf|bi-encoder|ragas|512/i)
    }
  })

  it('vector-search L3 names ANN and the two scores', () => {
    const lesson = getLesson('vector-search', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/\bANN\b/)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).not.toMatch(/hnsw|\bivf\b|hybrid/i)
  })

  it('vector-search L3–5 stay on teach-first visuals, no pipeline / rerank / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['skip-can-miss', 'name-ann']),
      4: new Set(['filter-first', 'postfilter-starve']),
      5: new Set(['hnsw-vs-ivf', 'scale-choice']),
    }
    const banned = /pipeline|chunks|embed-scatter|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('vector-search', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('hybrid-rrf d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('hybrid-rrf', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring|nomic|cross-encoder|colbert|hnsw|\bann\b|splade/i)
    }
  })

  it('hybrid-rrf L1–2 never mount pipeline / scatter / rerank jargon visuals', () => {
    const beginner = new Set(['two-lists', 'name-hybrid', 'rank-not-score', 'name-rrf', 'none'])
    for (const depth of [1, 2] as const) {
      const lesson = getLesson('hybrid-rrf', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
    const l1 = getLesson('hybrid-rrf', 1)!
    const l1blob = l1.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(l1blob).not.toMatch(/\brrf\b|bm25|recall@k|vector|cosine|dimension/i)
    expect(l1blob).toMatch(/hybrid/i)
    const l2 = getLesson('hybrid-rrf', 2)!
    const l2blob = l2.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(l2blob).toMatch(/rrf|reciprocal rank/i)
    expect(l2blob).not.toMatch(/bm25|weight|recall@k/i)
  })

  it('hybrid-rrf L3 names BM25, weights, and the two scores', () => {
    const lesson = getLesson('hybrid-rrf', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/BM25/)
    expect(blob).toMatch(/weight/i)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).not.toMatch(/hnsw|\bann\b|colbert|splade/i)
  })

  it('hybrid-rrf L3–5 stay on teach-first visuals, no pipeline / rerank / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['weight-knobs', 'named-scores-hybrid']),
      4: new Set(['fuse-fail', 'dual-retrieve']),
      5: new Set(['measure-mix', 'lean-mix']),
    }
    const banned = /pipeline|chunks|embed-scatter|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('hybrid-rrf', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('reranking d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('reranking', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring|hyde|ragas|colbert|listwise/i)
    }
  })

  it('reranking L1 never names cross-encoder or mounts pipeline visuals', () => {
    const lesson = getLesson('reranking', 1)
    expect(lesson).toBeDefined()
    const beginner = new Set(['second-pass', 'name-rerank'])
    for (const p of lesson!.panels) {
      expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
    }
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/cross-encoder|bi-encoder|Recall@k|cascade|512t|idea-shaped/i)
    expect(blob).toMatch(/rerank/i)
  })

  it('reranking L2 names bi-encoder and cross-encoder', () => {
    const lesson = getLesson('reranking', 2)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/bi-encoder/i)
    expect(blob).toMatch(/cross-encoder/i)
    expect(blob).not.toMatch(/cascade|Recall@k/i)
    for (const p of lesson!.panels) {
      expect(['pair-score', 'name-cross'].includes(p.visual as string), `${p.title}`).toBe(true)
    }
  })

  it('reranking L3 names the two scores before scenario meters', () => {
    const lesson = getLesson('reranking', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).not.toMatch(/cascade|typeahead/i)
  })

  it('reranking L3–5 stay on teach-first visuals, no pipeline / rerank-bars / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['pair-wait', 'name-rerank-scores']),
      4: new Set(['when-skip', 'skip-budget']),
      5: new Set(['cascade-funnel', 'spend-few']),
    }
    const banned = /pipeline|chunks|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('reranking', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('query-rewrite d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('query-rewrite', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|toy-room|lemonade|roaring|ragas|colbert|listwise/i)
    }
  })

  it('query-rewrite L1 never names HyDE or mounts pipeline visuals', () => {
    const lesson = getLesson('query-rewrite', 1)
    expect(lesson).toBeDefined()
    const beginner = new Set(['restated-ask', 'name-rewrite'])
    for (const p of lesson!.panels) {
      expect(beginner.has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
    }
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/hyde|multi-query|follow-up|Recall@k|512t|idea-shaped/i)
    expect(blob).toMatch(/rewrite/i)
  })

  it('query-rewrite L2 names HyDE', () => {
    const lesson = getLesson('query-rewrite', 2)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/hyde/i)
    expect(blob).not.toMatch(/multi-query|follow-up|Recall@k/i)
    for (const p of lesson!.panels) {
      expect(['fake-passage', 'name-hyde'].includes(p.visual as string), `${p.title}`).toBe(true)
    }
  })

  it('query-rewrite L3 names the two scores before scenario meters', () => {
    const lesson = getLesson('query-rewrite', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).not.toMatch(/follow-up|ragas/i)
  })

  it('query-rewrite L3–5 stay on teach-first visuals, no pipeline / rerank-bars / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['several-asks', 'name-multi-scores']),
      4: new Set(['dangling-that', 'followup-budget']),
      5: new Set(['rewrite-vs-raw', 'keep-ids']),
    }
    const banned = /pipeline|chunks|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('query-rewrite', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })

  it('eval-metrics d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('eval-metrics', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|ragas|colbert|llm-as-judge/i)
    }
  })

  it('eval-metrics L1 never names gold set or Recall@k', () => {
    const lesson = getLesson('eval-metrics', 1)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/gold set|offline|online|Recall@k|ragas/i)
    expect(blob).toMatch(/score/i)
    for (const p of lesson!.panels) {
      expect(['two-jobs-score', 'name-score-answers'].includes(p.visual as string)).toBe(true)
    }
  })

  it('eval-metrics L3 names the two scores', () => {
    const lesson = getLesson('eval-metrics', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
    expect(blob).toMatch(/offline/i)
  })

  it('faithfulness d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('faithfulness', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|hamster|bedtime|class robot/i)
    }
  })

  it('faithfulness L1 never names hallucination, judge, or Recall@k', () => {
    const lesson = getLesson('faithfulness', 1)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/hallucination|judge|ragas|Recall@k/i)
    expect(blob).toMatch(/grounded|pages/i)
    for (const p of lesson!.panels) {
      expect(['stay-on-pages', 'name-grounded'].includes(p.visual as string)).toBe(true)
    }
  })

  it('faithfulness L3 names hallucination and the two scores', () => {
    const lesson = getLesson('faithfulness', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/hallucination/i)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
  })

  it('faithfulness L4 names judge and RAGAS', () => {
    const lesson = getLesson('faithfulness', 4)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/judge/i)
    expect(blob).toMatch(/RAGAS/)
  })

  it('context-eng d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('context-eng', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|crayon|show-and-tell|drawing robot/i)
    }
  })

  it('context-eng L1 never names lost-in-the-middle or Recall@k', () => {
    const lesson = getLesson('context-eng', 1)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/lost in the middle|token|Recall@k/i)
    expect(blob).toMatch(/pack/i)
    for (const p of lesson!.panels) {
      expect(['pack-few', 'name-pack'].includes(p.visual as string)).toBe(true)
    }
  })

  it('context-eng L2 names lost in the middle', () => {
    const lesson = getLesson('context-eng', 2)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/lost in the middle/i)
  })

  it('context-eng L3 names the token budget and the two scores', () => {
    const lesson = getLesson('context-eng', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/token budget/i)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
  })

  it('agentic-rag d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('agentic-rag', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|parrot|penguin|stamp/i)
    }
  })

  it('agentic-rag L1 never names multi-hop or Recall@k', () => {
    const lesson = getLesson('agentic-rag', 1)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/plan then act|multi-hop|Recall@k/i)
    expect(blob).toMatch(/loop|check/i)
  })

  it('agentic-rag L3 names multi-hop and the two scores', () => {
    const lesson = getLesson('agentic-rag', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/multi-hop/i)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
  })

  it('production d1–d5 are exactly two adult teach panels with no sandbox', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('production', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox === 'none' || lesson!.sandbox == null).toBe(true)
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(/kite|dragon|parrot|penguin|stamp|lemonade/i)
    }
  })

  it('production L1 never names freshness SLA, ACL, or Recall@k', () => {
    const lesson = getLesson('production', 1)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).not.toMatch(/freshness sla|acl filter|Recall@k|cost budget|ops playbook/i)
    expect(blob).toMatch(/ship|replay|slice/i)
  })

  it('production L3 names ACL filters and the two scores', () => {
    const lesson = getLesson('production', 3)
    expect(lesson).toBeDefined()
    const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
    expect(blob).toMatch(/ACL filter/i)
    expect(blob).toMatch(/Recall@k/)
    expect(blob).toMatch(/Faithfulness/)
  })

  it('rag-basics L3–5 stay on teach-first visuals, no pipeline / rerank / radar', () => {
    const allowed: Record<3 | 4 | 5, Set<string>> = {
      3: new Set(['two-jobs', 'two-scores']),
      4: new Set(['trim-cite', 'speed-cost']),
      5: new Set(['cite-or-stop', 'three-levers']),
    }
    const banned = /pipeline|chunks|rerank-bars|metrics-radar|hybrid-venn/
    for (const depth of [3, 4, 5] as const) {
      const lesson = getLesson('rag-basics', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      for (const p of lesson!.panels) {
        expect(banned.test(p.visual ?? ''), `${p.title} visual=${p.visual}`).toBe(false)
        expect(allowed[depth].has(p.visual as string), `${p.title} visual=${p.visual}`).toBe(true)
      }
    }
  })
})
