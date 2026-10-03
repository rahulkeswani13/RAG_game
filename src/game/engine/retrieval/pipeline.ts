import { filterByAcl } from './acl'
import { rankBm25 } from './bm25'
import { rankDense } from './dense'
import { weightedRrf } from './fuse'
import { lookupRerankScore, lookupRerankScores, rerankCandidates } from './rerank'
import type {
  DenseVectorInput,
  DetailedRankedHit,
  PipelineConfig,
  PipelineData,
  PipelineDetailedResult,
  PipelineQuery,
  PipelineResult,
  PipelineScoreName,
  RankedHit,
  RetrievalDocument,
} from './types'

const KEYWORD_BM25 = { k1: 1.2, b: 0.75 } as const

function isQueryMap(value: PipelineData['queries']): value is ReadonlyMap<string, PipelineQuery> {
  return value !== undefined && 'get' in value
}

function resolveQuery(queryOrId: PipelineQuery | string, data: PipelineData): PipelineQuery | undefined {
  if (typeof queryOrId !== 'string') return queryOrId
  return isQueryMap(data.queries)
    ? data.queries.get(queryOrId)
    : data.queries?.find((entry) => entry.id === queryOrId)
}

function denseHits(docs: readonly RetrievalDocument[], vector: DenseVectorInput | undefined): RankedHit[] {
  if (!vector) return []
  const ready: { id: string; vector: DenseVectorInput }[] = []
  for (const doc of docs) {
    if (doc.vector) ready.push({ id: doc.id, vector: doc.vector })
  }
  return rankDense(ready, vector)
}

interface RankedComponents {
  hits: RankedHit[]
  keyword: ReadonlyMap<string, number>
  meaning: ReadonlyMap<string, number>
  merged: ReadonlyMap<string, number>
  availableScores: PipelineScoreName[]
}

function scoreMap(hits: readonly RankedHit[]): ReadonlyMap<string, number> {
  return new Map(hits.map(({ id, score }) => [id, score]))
}

function rankVisible(config: PipelineConfig, query: PipelineQuery, docs: readonly RetrievalDocument[]): RankedComponents {
  if (config.retriever === 'keyword') {
    const keyword = rankBm25(docs, query.text, KEYWORD_BM25)
    return { hits: keyword, keyword: scoreMap(keyword), meaning: new Map(), merged: new Map(), availableScores: ['keyword'] }
  }
  if (config.retriever === 'dense') {
    const meaning = denseHits(docs, query.vector)
    return { hits: meaning, keyword: new Map(), meaning: scoreMap(meaning), merged: new Map(), availableScores: ['meaning'] }
  }
  const keyword = rankBm25(docs, query.text, KEYWORD_BM25)
  const meaning = denseHits(docs, query.vector)
  const merged = weightedRrf(keyword, meaning, config.alpha, config.rrfK)
  return {
    hits: merged,
    keyword: scoreMap(keyword),
    meaning: scoreMap(meaning),
    merged: scoreMap(merged),
    availableScores: ['keyword', 'meaning', 'merged'],
  }
}

function safeCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
}

function withComponents(hit: RankedHit, components: RankedComponents): DetailedRankedHit {
  const keywordScore = components.keyword.get(hit.id)
  const meaningScore = components.meaning.get(hit.id)
  const mergedScore = components.merged.get(hit.id)
  return {
    ...hit,
    ...(keywordScore === undefined ? {} : { keywordScore }),
    ...(meaningScore === undefined ? {} : { meaningScore }),
    ...(mergedScore === undefined ? {} : { mergedScore }),
  }
}

/**
 * Runs retrieval with the configured ACL, top-k and optional precomputed reranker.
 * `rerankDepth` selects how many leading retrieval candidates receive the rerank
 * operation; it defaults to topK. Missing scores leave retrieval order intact
 * and are surfaced through `rerankStatus`.
 */
export function runPipelineDetailed(
  config: PipelineConfig,
  queryOrId: PipelineQuery | string,
  data: PipelineData,
): PipelineDetailedResult {
  const query = resolveQuery(queryOrId, data)
  if (!query) throw new Error(`Unknown query ${queryOrId}`)
  const visible = filterByAcl(data.documents, config.role)
  const components = rankVisible(config, query, visible)
  const topK = safeCount(config.topK)
  const retrievalHits = components.hits.map((hit, index) => ({ ...withComponents(hit, components), retrievalRank: index + 1 }))

  if (!config.rerank) {
    return {
      hits: retrievalHits.slice(0, topK),
      reranked: false,
      rerankStatus: 'disabled',
      availableScores: components.availableScores,
    }
  }

  const rerankDepth = safeCount(config.rerankDepth ?? topK)
  const candidates = retrievalHits.slice(0, rerankDepth)
  const rerankScores = lookupRerankScores(data.rerankScores, query.id)
  const ranked = rerankCandidates(candidates, rerankScores)
  if (!ranked.reranked) {
    return {
      hits: retrievalHits.slice(0, topK),
      reranked: false,
      rerankStatus: 'unavailable',
      availableScores: components.availableScores,
    }
  }

  const candidateById = new Map(candidates.map((hit) => [hit.id, hit]))
  const rerankedHits = ranked.hits.map((hit) => {
    const original = candidateById.get(hit.id)
    const rawScore = lookupRerankScore(rerankScores, hit.id)
    if (!original || rawScore === undefined) throw new Error(`Rerank result is missing metadata for ${hit.id}`)
    return { ...original, score: hit.score, rerankScore: rawScore }
  })
  const remaining = retrievalHits.slice(candidates.length)
  const availableScores: PipelineScoreName[] = [...components.availableScores, 'rerank']
  return {
    hits: [...rerankedHits, ...remaining].slice(0, topK),
    reranked: true,
    rerankStatus: 'applied',
    availableScores,
  }
}

/** Returns the backwards-compatible compact result used by non-lab callers. */
export function runPipeline(config: PipelineConfig, queryOrId: PipelineQuery | string, data: PipelineData): PipelineResult {
  const result = runPipelineDetailed(config, queryOrId, data)
  return {
    hits: result.hits.map(({ id, score }) => ({ id, score })),
    reranked: result.reranked,
    rerankStatus: result.rerankStatus,
  }
}
