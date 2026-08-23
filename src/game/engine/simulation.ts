import type { Metrics } from '../../content/schema'

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export function applyMetricsDelta(base: Metrics, delta: Metrics): Metrics {
  return {
    recallAtK: clamp01(base.recallAtK + delta.recallAtK),
    faithfulness: clamp01(base.faithfulness + delta.faithfulness),
    latencyMs: Math.max(0, base.latencyMs + delta.latencyMs),
    costUsdPer1k: Math.max(0, base.costUsdPer1k + delta.costUsdPer1k),
  }
}

export function compositeScore(m: Metrics): number {
  const quality = (m.recallAtK + m.faithfulness) / 2
  const latencyPenalty = Math.min(1, m.latencyMs / 10000)
  const costPenalty = Math.min(1, m.costUsdPer1k / 50)
  const raw = (quality - latencyPenalty / 2 - costPenalty / 2) * 100
  return Math.round(Math.min(100, Math.max(0, raw)))
}
