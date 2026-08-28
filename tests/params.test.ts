import { describe, expect, it } from 'vitest'
import { simulateRetrieval, CHUNK_MIN, CHUNK_MAX, TOPK_MIN, TOPK_MAX, PARAM_LABS, paramLabFor, findPassingParams } from '../src/game/engine/params'

const base = { chunkSize: 400, topK: 5, rerank: false }

describe('checkSliderGoals', () => {
  it('passes only when every constraint holds', async () => {
    const { checkSliderGoals } = await import('../src/game/engine/params')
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
          const m = simulateRetrieval({ chunkSize: c, topK: k, rerank: r })
          expect(m.recallAtK).toBeGreaterThanOrEqual(0)
          expect(m.recallAtK).toBeLessThanOrEqual(1)
          expect(m.faithfulness).toBeGreaterThanOrEqual(0)
          expect(m.faithfulness).toBeLessThanOrEqual(1)
          expect(m.latencyMs).toBeGreaterThanOrEqual(0)
          expect(m.costUsdPer1k).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it('tiny chunks fragment context -> faithfulness suffers too', () => {
    const fragmented = simulateRetrieval({ ...base, chunkSize: CHUNK_MIN })
    const sweet = simulateRetrieval({ ...base, chunkSize: 400 })
    expect(fragmented.faithfulness).toBeLessThan(sweet.faithfulness)
  })
})

describe('PARAM_LABS catalog', () => {
  it('covers worlds 1–3 at d1 and d2 and every slot is solvable', () => {
    expect(Object.keys(PARAM_LABS)).toEqual(['rag-basics', 'chunking', 'embeddings'])
    for (const world of Object.keys(PARAM_LABS)) {
      for (const depth of [1, 2] as const) {
        const goals = paramLabFor(world, depth)
        expect(goals, `${world} d${depth}`).toBeTruthy()
        expect(goals!.length).toBeGreaterThan(0)
        const hit = findPassingParams(goals!)
        expect(hit, `${world} d${depth} has a passing triple`).not.toBeNull()
        expect(findPassingParams(goals!)).toEqual(hit) // deterministic first hit
      }
    }
    expect(paramLabFor('rag-basics', 3)).toBeNull()
  })
})
