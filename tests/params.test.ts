import { describe, expect, it } from 'vitest'
import {
  simulateRetrieval,
  CHUNK_MIN,
  CHUNK_MAX,
  TOPK_MIN,
  TOPK_MAX,
  OVERLAP_MIN,
  OVERLAP_MAX,
  HYBRID_MIN,
  HYBRID_MAX,
  PARAM_LABS,
  paramLabFor,
  paramLabSlots,
  findPassingParams,
  checkSliderGoals,
  type RetrievalParams,
} from '../src/game/engine/params'
import { nextRecommendedPlay } from '../src/game/engine/today'

const base = { chunkSize: 400, topK: 5, rerank: false }

function freezeScan(
  goals: { metric: 'recallAtK' | 'faithfulness' | 'latencyMs' | 'costUsdPer1k'; min?: number; max?: number; label: string }[],
  freeze: Partial<Pick<RetrievalParams, 'overlap' | 'hybrid' | 'rerank'>>,
): RetrievalParams | null {
  return findPassingParams(goals, freeze)
}

describe('checkSliderGoals', () => {
  it('passes only when every constraint holds', () => {
    const metrics = simulateRetrieval({ chunkSize: 400, topK: 5, rerank: false })
    const pass = checkSliderGoals(
      [
        { metric: 'recallAtK', min: metrics.recallAtK, label: 'r' },
        { metric: 'costUsdPer1k', max: metrics.costUsdPer1k, label: 'c' },
      ],
      metrics,
    )
    expect(pass).toBe(true)
    const fail = checkSliderGoals([{ metric: 'recallAtK', min: metrics.recallAtK + 0.01, label: 'r' }], metrics)
    expect(fail).toBe(false)
    const failCost = checkSliderGoals([{ metric: 'costUsdPer1k', max: metrics.costUsdPer1k - 0.01, label: 'c' }], metrics)
    expect(failCost).toBe(false)
  })
})

describe('simulateRetrieval', () => {
  it('recall rises monotonically with topK', () => {
    let prev = -1
    for (let k = TOPK_MIN; k <= TOPK_MAX; k += 2) {
      const m = simulateRetrieval({ ...base, topK: k })
      expect(m.recallAtK).toBeGreaterThanOrEqual(prev)
      prev = m.recallAtK
    }
    expect(prev).toBeGreaterThan(simulateRetrieval(base).recallAtK)
  })

  it('recall peaks at a mid-size chunk, drops for tiny and huge chunks', () => {
    const tiny = simulateRetrieval({ ...base, chunkSize: CHUNK_MIN }).recallAtK
    const sweet = simulateRetrieval({ ...base, chunkSize: 400 }).recallAtK
    const huge = simulateRetrieval({ ...base, chunkSize: CHUNK_MAX }).recallAtK
    expect(sweet).toBeGreaterThan(tiny)
    expect(sweet).toBeGreaterThan(huge)
  })

  it('rerank boosts faithfulness at the price of latency', () => {
    const off = simulateRetrieval(base)
    const on = simulateRetrieval({ ...base, rerank: true })
    expect(on.faithfulness).toBeGreaterThan(off.faithfulness)
    expect(on.latencyMs).toBeGreaterThan(off.latencyMs)
  })

  it('latency and cost rise with topK', () => {
    const low = simulateRetrieval({ ...base, topK: 3 })
    const high = simulateRetrieval({ ...base, topK: 20 })
    expect(high.latencyMs).toBeGreaterThan(low.latencyMs)
    expect(high.costUsdPer1k).toBeGreaterThan(low.costUsdPer1k)
  })

  it('all outputs stay in valid ranges', () => {
    for (const c of [CHUNK_MIN, 200, 800, CHUNK_MAX]) {
      for (const k of [TOPK_MIN, 7, TOPK_MAX]) {
        for (const r of [false, true]) {
          for (const overlap of [OVERLAP_MIN, 25, OVERLAP_MAX]) {
            for (const hybrid of [HYBRID_MIN, 0.5, HYBRID_MAX]) {
              const m = simulateRetrieval({ chunkSize: c, topK: k, rerank: r, overlap, hybrid })
              expect(m.recallAtK).toBeGreaterThanOrEqual(0)
              expect(m.recallAtK).toBeLessThanOrEqual(1)
              expect(m.faithfulness).toBeGreaterThanOrEqual(0)
              expect(m.faithfulness).toBeLessThanOrEqual(1)
              expect(m.latencyMs).toBeGreaterThanOrEqual(0)
              expect(m.costUsdPer1k).toBeGreaterThanOrEqual(0)
            }
          }
        }
      }
    }
  })

  it('tiny chunks fragment context -> faithfulness suffers too', () => {
    const fragmented = simulateRetrieval({ ...base, chunkSize: CHUNK_MIN })
    const sweet = simulateRetrieval({ ...base, chunkSize: 400 })
    expect(fragmented.faithfulness).toBeLessThan(sweet.faithfulness)
  })

  it('omitting overlap/hybrid equals zero and matches the pre-knob snapshot', () => {
    const omitted = simulateRetrieval(base)
    const zeros = simulateRetrieval({ ...base, overlap: 0, hybrid: 0 })
    expect(omitted).toEqual(zeros)
    expect(omitted.recallAtK).toBeCloseTo(0.5877142691005783, 10)
    expect(omitted.faithfulness).toBe(0.62)
    expect(omitted.latencyMs).toBe(470)
    expect(omitted.costUsdPer1k).toBe(0.92)
  })

  it('clamps overlap to 0–50 and hybrid to 0–1', () => {
    const high = simulateRetrieval({ ...base, overlap: 99, hybrid: 4 })
    const cap = simulateRetrieval({ ...base, overlap: OVERLAP_MAX, hybrid: HYBRID_MAX })
    expect(high).toEqual(cap)
    const low = simulateRetrieval({ ...base, overlap: -10, hybrid: -1 })
    const floor = simulateRetrieval({ ...base, overlap: OVERLAP_MIN, hybrid: HYBRID_MIN })
    expect(low).toEqual(floor)
  })

  it('recall, faithfulness, cost, and latency rise monotonically with overlap', () => {
    let prev = simulateRetrieval({ ...base, overlap: OVERLAP_MIN })
    for (let overlap = 10; overlap <= OVERLAP_MAX; overlap += 10) {
      const m = simulateRetrieval({ ...base, overlap })
      expect(m.recallAtK).toBeGreaterThanOrEqual(prev.recallAtK)
      expect(m.faithfulness).toBeGreaterThanOrEqual(prev.faithfulness)
      expect(m.costUsdPer1k).toBeGreaterThanOrEqual(prev.costUsdPer1k)
      expect(m.latencyMs).toBeGreaterThanOrEqual(prev.latencyMs)
      prev = m
    }
    const maxed = simulateRetrieval({ ...base, overlap: OVERLAP_MAX })
    expect(maxed.recallAtK).toBeGreaterThan(simulateRetrieval(base).recallAtK)
    expect(maxed.costUsdPer1k).toBeGreaterThan(simulateRetrieval(base).costUsdPer1k)
  })

  it('recall, cost, and latency rise monotonically with hybrid; faithfulness stays put', () => {
    const none = simulateRetrieval({ ...base, hybrid: HYBRID_MIN })
    let prev = none
    for (let tenths = 2; tenths <= 10; tenths += 2) {
      const m = simulateRetrieval({ ...base, hybrid: tenths / 10 })
      expect(m.recallAtK).toBeGreaterThanOrEqual(prev.recallAtK)
      expect(m.costUsdPer1k).toBeGreaterThanOrEqual(prev.costUsdPer1k)
      expect(m.latencyMs).toBeGreaterThanOrEqual(prev.latencyMs)
      expect(m.faithfulness).toBe(none.faithfulness)
      prev = m
    }
    expect(prev.recallAtK).toBeGreaterThan(none.recallAtK)
  })

  it('chunk sweet spot still holds at fixed overlap and hybrid', () => {
    const fixed = { topK: 5, rerank: false, overlap: 20, hybrid: 0.4 }
    const tiny = simulateRetrieval({ ...fixed, chunkSize: CHUNK_MIN }).recallAtK
    const sweet = simulateRetrieval({ ...fixed, chunkSize: 400 }).recallAtK
    const huge = simulateRetrieval({ ...fixed, chunkSize: CHUNK_MAX }).recallAtK
    expect(sweet).toBeGreaterThan(tiny)
    expect(sweet).toBeGreaterThan(huge)
  })
})

describe('PARAM_LABS catalog', () => {
  const expected = [
    ['rag-basics', 1],
    ['rag-basics', 2],
    ['rag-basics', 3],
    ['chunking', 1],
    ['chunking', 2],
    ['chunking', 3],
    ['embeddings', 1],
    ['embeddings', 2],
    ['embeddings', 3],
    ['hybrid-rrf', 1],
    ['reranking', 1],
    ['eval-metrics', 1],
  ] as const

  it('covers W1–3 d1–d3 plus one lab each for hybrid-rrf, reranking, and eval', () => {
    const slots = paramLabSlots().map((s) => `${s.worldId}:${s.depth}`).sort()
    expect(slots).toEqual([...expected].map(([w, d]) => `${w}:${d}`).sort())
    expect(Object.keys(PARAM_LABS).sort()).toEqual(
      ['chunking', 'embeddings', 'eval-metrics', 'hybrid-rrf', 'rag-basics', 'reranking'],
    )
    for (const [world, depth] of expected) {
      const goals = paramLabFor(world, depth)
      expect(goals, `${world} d${depth}`).toBeTruthy()
      expect(goals!.length).toBeGreaterThan(0)
      const hit = findPassingParams(goals!)
      expect(hit, `${world} d${depth} has a passing config`).not.toBeNull()
      expect(findPassingParams(goals!)).toEqual(hit)
    }
    expect(paramLabFor('rag-basics', 4)).toBeNull()
    expect(paramLabFor('vector-search', 1)).toBeNull()
  })

  it('keeps W1–3 d1–d2 first-hits at overlap 0 / hybrid 0', () => {
    expect(findPassingParams(paramLabFor('rag-basics', 1)!)).toEqual({
      chunkSize: 400, topK: 8, rerank: false, overlap: 0, hybrid: 0,
    })
    expect(findPassingParams(paramLabFor('rag-basics', 2)!)).toEqual({
      chunkSize: 400, topK: 12, rerank: false, overlap: 0, hybrid: 0,
    })
    expect(findPassingParams(paramLabFor('chunking', 1)!)).toEqual({
      chunkSize: 400, topK: 13, rerank: false, overlap: 0, hybrid: 0,
    })
    expect(findPassingParams(paramLabFor('chunking', 2)!)).toEqual({
      chunkSize: 400, topK: 13, rerank: false, overlap: 0, hybrid: 0,
    })
    expect(findPassingParams(paramLabFor('embeddings', 1)!)).toEqual({
      chunkSize: 400, topK: 17, rerank: false, overlap: 0, hybrid: 0,
    })
    expect(findPassingParams(paramLabFor('embeddings', 2)!)).toEqual({
      chunkSize: 400, topK: 12, rerank: true, overlap: 0, hybrid: 0,
    })
  })

  it('W1–3 d3 cannot pass with overlap and hybrid frozen at 0', () => {
    for (const world of ['rag-basics', 'chunking', 'embeddings']) {
      const goals = paramLabFor(world, 3)!
      expect(freezeScan(goals, { overlap: 0, hybrid: 0 }), `${world} d3 at 0/0`).toBeNull()
      expect(findPassingParams(goals), `${world} d3 reachable`).not.toBeNull()
    }
  })

  it('hybrid-rrf requires hybrid mix-in', () => {
    const goals = paramLabFor('hybrid-rrf', 1)!
    expect(freezeScan(goals, { hybrid: 0 })).toBeNull()
    expect(findPassingParams(goals)?.hybrid).toBeGreaterThan(0)
  })

  it('reranking requires the reranker', () => {
    const goals = paramLabFor('reranking', 1)!
    expect(freezeScan(goals, { rerank: false })).toBeNull()
    expect(findPassingParams(goals)?.rerank).toBe(true)
  })
})

describe('no world-level d1 gate', () => {
  it('hybrid-rrf ParamLab does not open the W1–3 map gate', () => {
    const worlds = [
      { id: 'rag-basics', order: 1 },
      { id: 'chunking', order: 2 },
      { id: 'embeddings', order: 3 },
      { id: 'hybrid-rrf', order: 5 },
    ]
    const nodes = {
      'rag-basics-core': { depthsCleared: [1, 2, 3, 4, 5] },
      'chunking-core': { depthsCleared: [1, 2, 3, 4, 5] },
      // embeddings never cleared → gate closed even though hybrid-rrf has a d1 lab
    }
    expect(paramLabFor('hybrid-rrf', 1)).toBeTruthy()
    expect(nextRecommendedPlay(nodes, worlds)).toEqual({
      worldId: 'embeddings',
      depth: 1,
      kind: 'next',
    })
  })
})
