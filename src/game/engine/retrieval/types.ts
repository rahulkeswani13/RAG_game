/** Shared types for the in-browser retrieval engine. */

export interface RankedHit {
  id: string
  score: number
}

export interface TextDoc {
  id: string
  text: string
}

export type AclRole = 'public' | 'internal' | 'restricted'

export type RetrieverId = 'keyword' | 'dense' | 'hybrid'

/**
 * Signed int8 vector.
 * float = values[i] / 127 * scale, where scale is the max absolute value
 * of the original vector, or 1 when that vector is all zeros.
 */
export interface QuantizedVector {
  values: Int8Array
  scale: number
}

/** A float vector, or a signed int8 vector with its scale. */
export type DenseVectorInput = QuantizedVector | ArrayLike<number>

export interface RetrievalDocument {
  id: string
  text: string
  acl: AclRole
  vector?: DenseVectorInput
}

export interface PipelineConfig {
  retriever: RetrieverId
  topK: number
  /** Number of retrieval candidates sent to the cross-encoder. Defaults to topK. */
  rerankDepth?: number
  rrfK: number
  alpha: number
  rerank: boolean
  role: AclRole
}

export interface PipelineQuery {
  id: string
  text: string
  vector?: DenseVectorInput
}

/** Per-document rerank scores for one query. */
export type DocScores = ReadonlyMap<string, number> | Readonly<Record<string, number>>

/** queryId → docId → score. */
export type RerankTable = ReadonlyMap<string, DocScores> | Readonly<Record<string, DocScores>>

export interface PipelineData {
  documents: readonly RetrievalDocument[]
  queries?: readonly PipelineQuery[] | ReadonlyMap<string, PipelineQuery>
  rerankScores?: RerankTable
}

export interface PipelineResult {
  hits: RankedHit[]
  reranked: boolean
  rerankStatus: 'disabled' | 'applied' | 'unavailable'
}

export type PipelineScoreName = 'keyword' | 'meaning' | 'merged' | 'rerank'

export interface DetailedRankedHit extends RankedHit {
  /** One-based position before the optional second scoring pass. */
  retrievalRank?: number
  keywordScore?: number
  meaningScore?: number
  mergedScore?: number
  rerankScore?: number
}

export interface PipelineDetailedResult {
  hits: DetailedRankedHit[]
  reranked: boolean
  rerankStatus: 'disabled' | 'applied' | 'unavailable'
  availableScores: PipelineScoreName[]
}

export type ClaimLabel = 'supported' | 'unsupported' | 'contradicted'

export interface Claim {
  label: ClaimLabel
}

export interface CostInput {
  promptTokens: number
  completionTokens: number
  retrievedTokens: number
  /** Estimated query-document scoring pairs for a reranking pass. */
  rerankPairs?: number
}

export interface CostEstimate {
  latencyMs: number
  costUsd: number
}
