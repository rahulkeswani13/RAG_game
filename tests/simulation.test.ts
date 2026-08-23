import { describe, expect, it } from 'vitest'
import { applyMetricsDelta, compositeScore } from '../src/game/engine/simulation'

const base = { recallAtK: 0.6, faithfulness: 0.7, latencyMs: 800, costUsdPer1k: 1 }

describe('applyMetricsDelta', () => {
  it('adds deltas to baseline', () => {
    const next = applyMetricsDelta(base, { recallAtK: 0.2, faithfulness: -0.1, latencyMs: 400, costUsdPer1k: 0.5 })
    expect(next).toEqual({ recallAtK: 0.8, faithfulness: 0.6, latencyMs: 1200, costUsdPer1k: 1.5 })
  })
  it('clamps ratios into 0..1', () => {
    expect(applyMetricsDelta(base, { recallAtK: 5, faithfulness: -5, latencyMs: 0, costUsdPer1k: 0 })).toEqual({
      recallAtK: 1,
      faithfulness: 0,
      latencyMs: base.latencyMs,
      costUsdPer1k: base.costUsdPer1k,
    })
  })
  it('never lets latency or cost go negative', () => {
    const next = applyMetricsDelta(base, { recallAtK: 0, faithfulness: 0, latencyMs: -9999, costUsdPer1k: -9999 })
    expect(next.latencyMs).toBe(0)
    expect(next.costUsdPer1k).toBe(0)
  })
})

describe('compositeScore', () => {
  it('rewards quality, penalises latency and cost', () => {
    const good = compositeScore({ recallAtK: 0.9, faithfulness: 0.9, latencyMs: 500, costUsdPer1k: 0.5 })
    const bad = compositeScore({ recallAtK: 0.9, faithfulness: 0.9, latencyMs: 5000, costUsdPer1k: 5 })
    expect(good).toBeGreaterThan(bad)
  })
  it('stays in 0..100', () => {
    expect(compositeScore({ recallAtK: 1, faithfulness: 1, latencyMs: 0, costUsdPer1k: 0 })).toBeLessThanOrEqual(100)
    expect(compositeScore({ recallAtK: 0, faithfulness: 0, latencyMs: 60000, costUsdPer1k: 50 })).toBeGreaterThanOrEqual(0)
  })
})
