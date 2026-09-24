export { canSee, filterByAcl } from './acl'
export { bm25Score, DEFAULT_BM25, rankBm25, tokenize } from './bm25'
export type { Bm25Options } from './bm25'
export { estimateCost, COST_MODEL } from './cost'
export { dequantise, dotProduct, quantize, rankDense } from './dense'
export type { DenseDoc } from './dense'
export { FIXTURE_DOCUMENTS } from './fixture'
export { DEFAULT_RRF_K, linearAlpha, rrf, weightedRrf } from './fuse'
export { faithfulness, mrr, ndcgAtK, precisionAtK, recallAtK } from './metrics'
export { runPipeline } from './pipeline'
export { lookupRerankScores, rerankCandidates } from './rerank'
export type { RerankResult } from './rerank'
export type {
  AclRole,
  Claim,
  ClaimLabel,
  CostEstimate,
  CostInput,
  DenseVectorInput,
  DocScores,
  PipelineConfig,
  PipelineData,
  PipelineQuery,
  PipelineResult,
  QuantizedVector,
  RankedHit,
  RerankTable,
  RetrievalDocument,
  RetrieverId,
  TextDoc,
} from './types'
