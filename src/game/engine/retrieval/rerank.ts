import type { DocScores, RankedHit, RerankTable } from './types'

export interface RerankResult {
  hits: RankedHit[]
  reranked: boolean
}

function isDocScoreMap(scores: DocScores): scores is ReadonlyMap<string, number> {
  return scores instanceof Map
}

function isRerankMap(table: RerankTable): table is ReadonlyMap<string, DocScores> {
  return table instanceof Map
}

export function lookupRerankScores(table: RerankTable | undefined, queryId: string): DocScores | undefined {
  if (table === undefined) return undefined
  if (isRerankMap(table)) return table.get(queryId)
  if (!Object.prototype.hasOwnProperty.call(table, queryId)) return undefined
  return table[queryId]
}

export function lookupRerankScore(scores: DocScores | undefined, id: string): number | undefined {
  if (scores === undefined) return undefined
  if (isDocScoreMap(scores)) {
    const value = scores.get(id)
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined
  }
  if (!Object.prototype.hasOwnProperty.call(scores, id)) return undefined
  const value = scores[id]
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

/** Blend normalized retrieval and cross-encoder scores so either signal can correct the other. */
export function rerankCandidates(candidates: readonly RankedHit[], scores: DocScores | undefined): RerankResult {
  const hits = candidates.map((hit) => ({ id: hit.id, score: hit.score }))
  if (scores === undefined || hits.length === 0) return { hits, reranked: false }
  const crossScores: number[] = []
  for (const hit of hits) {
    const score = lookupRerankScore(scores, hit.id)
    if (score === undefined) return { hits, reranked: false }
    crossScores.push(score)
  }
  const retrievalScores = hits.map((hit) => hit.score)
  const retrievalMin = Math.min(...retrievalScores)
  const retrievalRange = Math.max(...retrievalScores) - retrievalMin
  const crossMin = Math.min(...crossScores)
  const crossRange = Math.max(...crossScores) - crossMin
  const rescored = hits.map((hit, index) => ({
    id: hit.id,
    score: (retrievalRange > 0 ? (hit.score - retrievalMin) / retrievalRange : 0.5) +
      (crossRange > 0 ? (crossScores[index]! - crossMin) / crossRange : 0.5),
  }))
  rescored.sort((left, right) => right.score - left.score)
  return { hits: rescored, reranked: true }
}
