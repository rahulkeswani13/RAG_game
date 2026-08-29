import type { Metrics } from '../../content/schema'

/**
 * Deterministic retrieval parameter model powering the slider lab.
 * Encodes the tradeoffs the content teaches:
 *  - recall ↑ with topK (more chunks retrieved = more chances to hit gold)
 *  - recall peaks at a mid-size chunk (sweet spot ~350-450 chars);
 *    too small fragments context, too big dilutes it (needle in haystack)
 *  - rerank lifts faithfulness but costs latency
 *  - overlap 0–50% recovers boundary tokens (recall + faithfulness ↑; cost/latency ↑)
 *  - hybrid 0–1 mixes BM25/lexical on top of dense (recall ↑; cost/latency ↑)
 *  - latency & cost scale with topK and rerank
 * All outputs clamped to valid ranges. Pure.
 */

export const CHUNK_MIN = 100
export const CHUNK_MAX = 1200
export const TOPK_MIN = 1
export const TOPK_MAX = 20
export const OVERLAP_MIN = 0
export const OVERLAP_MAX = 50
export const HYBRID_MIN = 0
export const HYBRID_MAX = 1

const SWEET_CHUNK = 400
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** Bell-ish penalty for being away from the sweet-spot chunk size (0..1). */
function chunkPenalty(chunkSize: number): number {
  const ratio = chunkSize / SWEET_CHUNK
  // log-space distance so 200 and 800 hurt symmetrically
  return Math.min(1, Math.abs(Math.log2(ratio)) / 2)
}

export interface RetrievalParams {
  chunkSize: number
  topK: number
  rerank: boolean
  overlap: number
  hybrid: number
}

export type RetrievalInput = {
  chunkSize: number
  topK: number
  rerank: boolean
  overlap?: number
  hybrid?: number
}

export function normalizeParams(p: RetrievalInput): RetrievalParams {
  return {
    chunkSize: p.chunkSize,
    topK: p.topK,
    rerank: p.rerank,
    overlap: clamp(p.overlap ?? 0, OVERLAP_MIN, OVERLAP_MAX),
    hybrid: clamp(p.hybrid ?? 0, HYBRID_MIN, HYBRID_MAX),
  }
}

export function simulateRetrieval(p: RetrievalInput): Metrics {
  const { chunkSize, topK, rerank, overlap, hybrid } = normalizeParams(p)
  const cp = chunkPenalty(chunkSize)
  const overlap01 = overlap / OVERLAP_MAX

  // base recall from coverage: more chunks retrieved helps with diminishing returns
  let recallAtK = 0.45 + 0.35 * (1 - Math.exp(-(topK - TOPK_MIN) / 8))
  recallAtK *= 1 - 0.55 * cp
  if (chunkSize <= CHUNK_MIN) recallAtK -= 0.08 // hard fragmentation floor
  recallAtK += 0.10 * overlap01 // boundary tokens recovered
  recallAtK += 0.12 * hybrid // lexical mix-in recovers exact terms
  recallAtK = clamp01(recallAtK)

  // faithfulness tracks grounding: mid chunks + rerank are best; overlap keeps sentences intact
  let faithfulness = 0.62 - 0.3 * cp
  if (rerank) faithfulness += 0.14
  faithfulness += 0.10 * overlap01
  faithfulness = clamp01(faithfulness)

  // latency: embedding+search grows ~linearly in k, rerank adds a cross-encoder pass
  const latencyMs = Math.round(
    220 + 38 * topK + (rerank ? 640 : 0) + 0.15 * chunkSize + 90 * overlap01 + 40 * hybrid,
  )

  // cost per 1k queries: tokens scale with chunk size × k; rerank adds its own pass
  const costUsdPer1k =
    Math.round((0.12 + 0.004 * topK * chunkSize / 10 + (rerank ? 0.9 : 0) + 0.8 * overlap01 + 0.15 * hybrid) * 100) / 100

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

export type LabDepth = 'depth1' | 'depth2' | 'depth3'

/** Worlds 1–3 at d1–d3, plus one later-world lab each. Goals are reachable inside the slider ranges. */
export const PARAM_LABS: Record<string, Partial<Record<LabDepth, SliderGoal[]>>> = {
  'rag-basics': {
    depth1: [{ metric: 'recallAtK', min: 0.65, label: 'Recall@k of at least 65%' }],
    depth2: [
      { metric: 'recallAtK', min: 0.7, label: 'Recall@k of at least 70%' },
      { metric: 'costUsdPer1k', max: 4, label: 'Keep cost under $4 per 1k queries' },
    ],
    depth3: [
      { metric: 'recallAtK', min: 0.8, label: 'Recall@k of at least 80% — overlap or hybrid' },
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
    depth3: [
      { metric: 'recallAtK', min: 0.72, label: 'Recall@k of at least 72%' },
      { metric: 'faithfulness', min: 0.64, label: 'Faithfulness of at least 64% — overlap the cuts' },
      { metric: 'latencyMs', max: 1000, label: 'Latency under 1.0s — skip the reranker' },
    ],
  },
  embeddings: {
    depth1: [{ metric: 'recallAtK', min: 0.75, label: 'Recall@k of at least 75%' }],
    depth2: [
      { metric: 'recallAtK', min: 0.7, label: 'Recall@k of at least 70%' },
      { metric: 'faithfulness', min: 0.72, label: 'Faithfulness of at least 72% — turn on the reranker' },
    ],
    depth3: [
      { metric: 'recallAtK', min: 0.82, label: 'Recall@k of at least 82% — mix lexical in' },
      { metric: 'faithfulness', min: 0.76, label: 'Faithfulness of at least 76% — rerank on' },
    ],
  },
  'hybrid-rrf': {
    depth1: [
      { metric: 'recallAtK', min: 0.88, label: 'Recall@k of at least 88% — hybrid has to be on' },
      { metric: 'costUsdPer1k', max: 6, label: 'Keep cost under $6 per 1k queries' },
    ],
  },
  reranking: {
    depth1: [
      { metric: 'faithfulness', min: 0.75, label: 'Faithfulness of at least 75% — turn on the reranker' },
      { metric: 'latencyMs', max: 1600, label: 'Latency under 1.6s' },
    ],
  },
  'eval-metrics': {
    depth1: [
      { metric: 'recallAtK', min: 0.74, label: 'Recall@k of at least 74%' },
      { metric: 'faithfulness', min: 0.6, label: 'Faithfulness of at least 60%' },
      { metric: 'costUsdPer1k', max: 2.5, label: 'Keep cost under $2.50 per 1k queries' },
    ],
  },
}

export function paramLabFor(worldId: string | undefined, depth: number): SliderGoal[] | null {
  if (!worldId || !Number.isInteger(depth) || depth < 1 || depth > 5) return null
  const key = `depth${depth}` as LabDepth
  return PARAM_LABS[worldId]?.[key] ?? null
}

export function paramLabSlots(): { worldId: string; depth: number; goals: SliderGoal[] }[] {
  const out: { worldId: string; depth: number; goals: SliderGoal[] }[] = []
  for (const [worldId, byDepth] of Object.entries(PARAM_LABS)) {
    for (const [key, goals] of Object.entries(byDepth)) {
      if (!goals) continue
      out.push({ worldId, depth: Number(key.replace('depth', '')), goals })
    }
  }
  return out
}

export type ParamFreeze = Partial<Pick<RetrievalParams, 'overlap' | 'hybrid' | 'rerank'>>

function overlapsToTry(freeze: ParamFreeze): number[] {
  if (freeze.overlap != null) return [clamp(freeze.overlap, OVERLAP_MIN, OVERLAP_MAX)]
  const out: number[] = []
  for (let o = OVERLAP_MIN; o <= OVERLAP_MAX; o += 5) out.push(o)
  return out
}

function hybridsToTry(freeze: ParamFreeze): number[] {
  if (freeze.hybrid != null) return [clamp(freeze.hybrid, HYBRID_MIN, HYBRID_MAX)]
  const out: number[] = []
  for (let t = 0; t <= 10; t++) out.push(t / 10)
  return out
}

function reranksToTry(freeze: ParamFreeze): boolean[] {
  if (freeze.rerank != null) return [freeze.rerank]
  return [false, true]
}

/** First slider config that satisfies every goal. Used by tests and e2e. Zeros first. */
export function findPassingParams(
  goals: SliderGoal[],
  freeze: ParamFreeze = {},
): RetrievalParams | null {
  for (const overlap of overlapsToTry(freeze)) {
    for (const hybrid of hybridsToTry(freeze)) {
      for (const rerank of reranksToTry(freeze)) {
        for (let topK = TOPK_MIN; topK <= TOPK_MAX; topK++) {
          for (let chunkSize = CHUNK_MIN; chunkSize <= CHUNK_MAX; chunkSize += 50) {
            const params = { chunkSize, topK, rerank, overlap, hybrid }
            if (checkSliderGoals(goals, simulateRetrieval(params))) {
              return params
            }
          }
        }
      }
    }
  }
  return null
}
