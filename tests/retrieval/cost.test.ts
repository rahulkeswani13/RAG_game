import { describe, expect, it } from 'vitest'
import { COST_MODEL, estimateCost } from '../../src/game/engine/retrieval/cost'

describe('estimateCost', () => {
  it('estimates latency and usd from prompt, completion, and retrieved tokens', () => {
    // 50 ms overhead + 1 ms * 100 prompt + 2 ms * 50 retrieved + 20 ms * 10 completion = 450
    // USD: 100/1000 * 0.002 + 50/1000 * 0.002 + 10/1000 * 0.006 = 0.00036
    const estimate = estimateCost({ promptTokens: 100, completionTokens: 10, retrievedTokens: 50 })
    expect(estimate.latencyMs).toBe(450)
    expect(estimate.costUsd).toBeCloseTo(0.00036, 12)
  })

  it('clamps negative and non-finite token counts to zero', () => {
    const estimate = estimateCost({
      promptTokens: -5,
      completionTokens: Number.NaN,
      retrievedTokens: -10,
    })
    expect(estimate.latencyMs).toBe(50)
    expect(estimate.costUsd).toBe(0)
  })

  it('includes transparent estimated work for reranked query-document pairs', () => {
    const base = estimateCost({ promptTokens: 100, completionTokens: 10, retrievedTokens: 50 })
    const reranked = estimateCost({ promptTokens: 100, completionTokens: 10, retrievedTokens: 50, rerankPairs: 5 })

    expect(reranked.latencyMs - base.latencyMs).toBe(COST_MODEL.msPerRerankPair * 5)
    expect(reranked.costUsd - base.costUsd).toBeCloseTo((5 / 1000) * COST_MODEL.usdPerThousandRerankPairs, 12)
  })
})
