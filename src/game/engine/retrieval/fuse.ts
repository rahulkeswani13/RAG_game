import type { RankedHit } from './types'

/** Standard reciprocal-rank constant. Ranks start at 1, so a first place scores 1/61. */
export const DEFAULT_RRF_K = 60

interface WeightedList {
  list: readonly RankedHit[]
  weight: number
}

function fuseWeighted(groups: readonly WeightedList[], rrfK: number): RankedHit[] {
  const k = Number.isFinite(rrfK) ? rrfK : DEFAULT_RRF_K
  const order: string[] = []
  const seen = new Set<string>()
  const rankMaps: Map<string, number>[] = []
  for (const group of groups) {
    const ranks = new Map<string, number>()
    let rank = 0
    for (const hit of group.list) {
      if (ranks.has(hit.id)) continue
      rank += 1
      ranks.set(hit.id, rank)
      if (!seen.has(hit.id)) {
        seen.add(hit.id)
        order.push(hit.id)
      }
    }
    rankMaps.push(ranks)
  }
  const hits = order.map((id) => {
    let score = 0
    for (let index = 0; index < groups.length; index += 1) {
      const group = groups[index]
      const ranks = rankMaps[index]
      if (!group || !ranks || group.weight === 0) continue
      const rank = ranks.get(id)
      if (rank === undefined) continue
      score += group.weight / (k + rank)
    }
    return { id, score }
  })
  hits.sort((left, right) => right.score - left.score)
  return hits
}

/**
 * Reciprocal rank fusion. score(d) = Σ 1 / (k + rank_i(d)).
 * Ranks start at 1. A document missing from a list adds 0 for that list.
 * The first time an id appears in a list is its rank; a repeat does not take a later slot.
 */
export function rrf(lists: readonly (readonly RankedHit[])[], rrfK: number = DEFAULT_RRF_K): RankedHit[] {
  return fuseWeighted(
    lists.map((list) => ({ list, weight: 1 })),
    rrfK,
  )
}

/**
 * Weighted RRF used by hybrid retrieval.
 * score(d) = (1 - alpha) / (rrfK + keywordRank) + alpha / (rrfK + denseRank).
 * A missing rank contributes 0. alpha 0 follows keyword order. alpha 1 follows dense order.
 */
export function weightedRrf(
  keyword: readonly RankedHit[],
  dense: readonly RankedHit[],
  alpha: number,
  rrfK: number = DEFAULT_RRF_K,
): RankedHit[] {
  return fuseWeighted(
    [
      { list: keyword, weight: 1 - alpha },
      { list: dense, weight: alpha },
    ],
    rrfK,
  )
}

function firstScores(list: readonly RankedHit[]): Map<string, number> {
  const scores = new Map<string, number>()
  for (const hit of list) {
    if (!scores.has(hit.id)) scores.set(hit.id, hit.score)
  }
  return scores
}

/** Min-max each list onto [0, 1]. A list with one distinct score maps every member to 1. */
function minMax(scores: ReadonlyMap<string, number>): Map<string, number> {
  let min = Infinity
  let max = -Infinity
  for (const score of scores.values()) {
    if (score < min) min = score
    if (score > max) max = score
  }
  const span = max - min
  const normalised = new Map<string, number>()
  for (const [id, score] of scores) {
    normalised.set(id, scores.size === 0 || span === 0 ? 1 : (score - min) / span)
  }
  return normalised
}

/**
 * Linear mix: alpha * dense + (1 - alpha) * keyword.
 * Each list is min-max normalised on its own so the two scores share a [0, 1] range.
 * A document missing from a list contributes 0 for that list.
 * alpha 1 keeps dense order. alpha 0 keeps keyword order.
 */
export function linearAlpha(
  dense: readonly RankedHit[],
  keyword: readonly RankedHit[],
  alpha: number,
): RankedHit[] {
  const denseNorm = minMax(firstScores(dense))
  const keywordNorm = minMax(firstScores(keyword))
  const order: string[] = []
  const seen = new Set<string>()
  for (const list of [dense, keyword]) {
    for (const hit of list) {
      if (seen.has(hit.id)) continue
      seen.add(hit.id)
      order.push(hit.id)
    }
  }
  const hits = order.map((id) => ({
    id,
    score: alpha * (denseNorm.get(id) ?? 0) + (1 - alpha) * (keywordNorm.get(id) ?? 0),
  }))
  hits.sort((left, right) => right.score - left.score)
  return hits
}
