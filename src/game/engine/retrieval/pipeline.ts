import { filterByAcl } from './acl'
import { rankBm25 } from './bm25'
import { rankDense } from './dense'
import { weightedRrf } from './fuse'
import { lookupRerankScores, rerankCandidates } from './rerank'
import type {
  DenseVectorInput,
  PipelineConfig,
  PipelineData,
  PipelineQuery,
  PipelineResult,
  RankedHit,
  RetrievalDocument,
} from './types'

const KEYWORD_BM25 = { k1: 1.2, b: 0.75 } as const

function isQueryMap(value: PipelineData['queries']): value is ReadonlyMap<string, PipelineQuery> {
  return value !== undefined && 'get' in value
}

function denseHits(docs: readonly RetrievalDocument[], vector: DenseVectorInput | undefined): RankedHit[] {
  if (!vector) return []
  const ready: { id: string; vector: DenseVectorInput }[] = []
  for (const doc of docs) {
    if (doc.vector) ready.push({ id: doc.id, vector: doc.vector })
  }
  return rankDense(ready, vector)
}

function rankVisible(
  config: PipelineConfig,
  query: PipelineQuery,
  docs: readonly RetrievalDocument[],
): RankedHit[] {
  if (config.retriever === 'keyword') return rankBm25(docs, query.text, KEYWORD_BM25)
  if (config.retriever === 'dense') return denseHits(docs, query.vector)
  return weightedRrf(rankBm25(docs, query.text, KEYWORD_BM25), denseHits(docs, query.vector), config.alpha, config.rrfK)
}

/**
 * ACL filters the corpus before ranking, so a restricted document never enters
 * the candidate list for a public role and does not affect keyword statistics.
 * Hybrid score is weighted RRF: (1 - alpha) on the keyword rank and alpha on the dense rank.
 * Rerank blends normalized precomputed cross-encoder and retrieval scores for query.id
 * and only reorders the topK slice.
 * A missing score leaves that slice as retrieved and sets reranked to false.
 */
export function runPipeline(config: PipelineConfig, queryOrId: PipelineQuery | string, data: PipelineData): PipelineResult {
  const query = typeof queryOrId === 'string'
    ? isQueryMap(data.queries)
      ? data.queries.get(queryOrId)
      : data.queries?.find((entry) => entry.id === queryOrId)
    : queryOrId
  if (!query) throw new Error(`Unknown query ${queryOrId}`)
  const visible = filterByAcl(data.documents, config.role)
  const ranked = rankVisible(config, query, visible)
  const topK = Number.isFinite(config.topK) ? Math.max(0, Math.floor(config.topK)) : 0
  const candidates = ranked.slice(0, topK)
  if (!config.rerank) return { hits: candidates, reranked: false }
  const reranked = rerankCandidates(candidates, lookupRerankScores(data.rerankScores, query.id))
  return { hits: reranked.hits, reranked: reranked.reranked }
}
