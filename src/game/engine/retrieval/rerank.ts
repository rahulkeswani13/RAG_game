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

function readScore(scores: DocScores, id: string): number | undefined {
  if (isDocScoreMap(scores)) {
    const value = scores.get(id)
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined
  }
  if (!Object.prototype.hasOwnProperty.call(scores, id)) return undefined
  const value = scores[id]
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

/**
 * Sort candidates by a precomputed docId → score table.
 * If any candidate has no finite score, the input order and scores are kept and reranked is false.
 */
export function rerankCandidates(candidates: readonly RankedHit[], scores: DocScores | undefined): RerankResult {
  const hits = candidates.map((hit) => ({ id: hit.id, score: hit.score }))
  if (scores === undefined || hits.length === 0) return { hits, reranked: false }
  const rescored: RankedHit[] = []
  for (const hit of hits) {
    const score = readScore(scores, hit.id)
    if (score === undefined) return { hits, reranked: false }
    rescored.push({ id: hit.id, score })
  }
  rescored.sort((left, right) => right.score - left.score)
  return { hits: rescored, reranked: true }
}
