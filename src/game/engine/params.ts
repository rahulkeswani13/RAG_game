import type { Metrics } from '../../content/schema'

/**
 * Deterministic retrieval parameter model powering the slider lab.
 * Encodes the tradeoffs the content teaches:
 *  - recall ↑ with topK (more chunks retrieved = more chances to hit gold)
 *  - recall peaks at a mid-size chunk (sweet spot ~350-450 chars);
 *    too small fragments context, too big dilutes it (needle in haystack)
 *  - rerank lifts faithfulness but costs latency
 *  - latency & cost scale with topK and rerank
 * All outputs clamped to valid ranges. Pure.
 */

export const CHUNK_MIN = 100
export const CHUNK_MAX = 1200
export const TOPK_MIN = 1
export const TOPK_MAX = 20

const SWEET_CHUNK = 400
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Bell-ish penalty for being away from the sweet-spot chunk size (0..1). */
function chunkPenalty(chunkSize: number): number {
  const ratio = chunkSize / SWEET_CHUNK
  // log-space distance so 200 and 800 hurt symmetrically
  return Math.min(1, Math.abs(Math.log2(ratio)) / 2)
}

export function simulateRetrieval(p: { chunkSize: number; topK: number; rerank: boolean }): Metrics {
  const cp = chunkPenalty(p.chunkSize)
  // base recall from coverage: more chunks retrieved helps with diminishing returns
  let recallAtK = 0.45 + 0.35 * (1 - Math.exp(-(p.topK - TOPK_MIN) / 8))
  recallAtK *= 1 - 0.55 * cp
  if (p.chunkSize <= CHUNK_MIN) recallAtK -= 0.08 // hard fragmentation floor
  recallAtK = clamp01(recallAtK)

  // faithfulness tracks grounding: mid chunks + rerank are best
  let faithfulness = 0.62 - 0.3 * cp
  if (p.rerank) faithfulness += 0.14
  faithfulness = clamp01(faithfulness)

  // latency: embedding+search grows ~linearly in k, rerank adds a cross-encoder pass
  const latencyMs = Math.round(220 + 38 * p.topK + (p.rerank ? 640 : 0) + 0.15 * p.chunkSize)

  // cost per 1k queries: tokens scale with chunk size × k; rerank adds its own pass
  const costUsdPer1k = Math.round((0.12 + 0.004 * p.topK * p.chunkSize / 10 + (p.rerank ? 0.9 : 0)) * 100) / 100

  return { recallAtK, faithfulness, latencyMs, costUsdPer1k }
}

export type GoalMetric = keyof Metrics

export interface SliderGoal {
  metric: GoalMetric
  /** metric must be >= min (e.g. recall at least this high) */
  min?: number
  /** metric must be <= max (e.g. cost under budget) */
  max?: number
  /** human-readable constraint, e.g. "Recall@k of at least 70%" */
  label: string
}

/** A slider configuration passes when every stated constraint holds. */
export function checkSliderGoals(goals: SliderGoal[], m: Metrics): boolean {
  return goals.every((g) => {
    const v = m[g.metric]
    if (g.min != null && v < g.min - 1e-9) return false
    if (g.max != null && v > g.max + 1e-9) return false
    return true
  })
}

export type LabDepth = 'depth1' | 'depth2'

/** Worlds 1–3 at d1–d2. Goals are reachable inside the slider ranges. */
export const PARAM_LABS: Record<string, Partial<Record<LabDepth, SliderGoal[]>>> = {
  'rag-basics': {
    depth1: [{ metric: 'recallAtK', min: 0.65, label: 'Recall@k of at least 65%' }],
    depth2: [
      { metric: 'recallAtK', min: 0.7, label: 'Recall@k of at least 70%' },
      { metric: 'costUsdPer1k', max: 4, label: 'Keep cost under $4 per 1k queries' },
    ],
  },
  chunking: {
    depth1: [
      { metric: 'recallAtK', min: 0.72, label: 'Recall@k of at least 72%' },
      { metric: 'faithfulness', min: 0.6, label: 'Faithfulness of at least 60%' },
    ],
    depth2: [
      { metric: 'recallAtK', min: 0.72, label: 'Recall@k of at least 72% — find the sweet spot' },
      { metric: 'latencyMs', max: 900, label: 'Latency under 0.9s' },
    ],
  },
  embeddings: {
    depth1: [{ metric: 'recallAtK', min: 0.75, label: 'Recall@k of at least 75%' }],
    depth2: [
      { metric: 'recallAtK', min: 0.7, label: 'Recall@k of at least 70%' },
      { metric: 'faithfulness', min: 0.72, label: 'Faithfulness of at least 72% — turn on the reranker' },
    ],
  },
}

export function paramLabFor(worldId: string | undefined, depth: number): SliderGoal[] | null {
  if (!worldId || (depth !== 1 && depth !== 2)) return null
  const key = `depth${depth}` as LabDepth
  return PARAM_LABS[worldId]?.[key] ?? null
}

/** First slider triple that satisfies every goal. Used by tests and e2e. */
export function findPassingParams(goals: SliderGoal[]): { chunkSize: number; topK: number; rerank: boolean } | null {
  for (const rerank of [false, true]) {
    for (let topK = TOPK_MIN; topK <= TOPK_MAX; topK++) {
      for (let chunkSize = CHUNK_MIN; chunkSize <= CHUNK_MAX; chunkSize += 50) {
        if (checkSliderGoals(goals, simulateRetrieval({ chunkSize, topK, rerank }))) {
          return { chunkSize, topK, rerank }
        }
      }
    }
  }
  return null
}
