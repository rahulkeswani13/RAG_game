import { dequantise, quantize } from '../retrieval/dense'
import { recallAtK } from '../retrieval/metrics'
import { runPipelineDetailed } from '../retrieval/pipeline'
import type {
  AclRole,
  DenseVectorInput,
  DetailedRankedHit,
  PipelineData,
  PipelineQuery,
} from '../retrieval/types'

export type EmbeddingExperimentVariant =
  | 'aligned-384'
  | 'query-permuted-384'
  | 'projected-128'
  | 'projected-64'

export type EmbeddingVectorSide = 'document' | 'query'

export interface EmbeddingExperimentEvaluationInput {
  data: PipelineData
  query: PipelineQuery
  role: AclRole
  goldChunkIds: ReadonlySet<string>
  variant: EmbeddingExperimentVariant
  topK?: number
}

export interface EmbeddingExperimentEvaluation {
  variant: EmbeddingExperimentVariant
  queryId: string
  topK: number
  hits: readonly DetailedRankedHit[]
  goldHitCount: number
  recallAtK: number
  firstGoldRank: number | null
}

const QUERY_COORDINATE_SHIFT = 73
const PROJECTION_SEED = 'rag-quest-controlled-projection-v1'
const SOURCE_DIMENSION = 384
const DEFAULT_TOP_K = 5

const preparedDataCache = new WeakMap<PipelineData, Map<EmbeddingExperimentVariant, PipelineData>>()
const projectionCache = new Map<string, readonly Float32Array[]>()

function isQuantizedVector(vector: DenseVectorInput): vector is Extract<DenseVectorInput, { values: Int8Array }> {
  return typeof vector === 'object' && vector !== null && 'values' in vector && 'scale' in vector
}

function sourceValues(vector: DenseVectorInput): Float32Array {
  return isQuantizedVector(vector) ? dequantise(vector) : Float32Array.from(vector)
}

function normalize(values: ArrayLike<number>): Float32Array {
  let squaredNorm = 0
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index] ?? 0
    squaredNorm += value * value
  }
  const norm = Math.sqrt(squaredNorm)
  const normalized = new Float32Array(values.length)
  if (norm === 0) return normalized
  for (let index = 0; index < values.length; index += 1) {
    normalized[index] = (values[index] ?? 0) / norm
  }
  return normalized
}

function hashSeed(value: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function seededRandom(seed: string): () => number {
  let state = hashSeed(seed)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function projectionMatrix(inputDimension: number, outputDimension: number): readonly Float32Array[] {
  const key = `${PROJECTION_SEED}:${inputDimension}:${outputDimension}`
  const cached = projectionCache.get(key)
  if (cached) return cached
  const random = seededRandom(key)
  const scale = 1 / Math.sqrt(outputDimension)
  const matrix = Array.from({ length: outputDimension }, () => {
    const row = new Float32Array(inputDimension)
    for (let index = 0; index < inputDimension; index += 1) {
      row[index] = random() < 0.5 ? -scale : scale
    }
    return row
  })
  projectionCache.set(key, matrix)
  return matrix
}

function randomProject(values: Float32Array, outputDimension: number): Float32Array {
  const matrix = projectionMatrix(values.length, outputDimension)
  const projected = new Float32Array(outputDimension)
  for (let row = 0; row < outputDimension; row += 1) {
    const weights = matrix[row]
    if (!weights) throw new Error(`Projection row ${row} is missing.`)
    let sum = 0
    for (let column = 0; column < values.length; column += 1) {
      sum += (weights[column] ?? 0) * (values[column] ?? 0)
    }
    projected[row] = sum
  }
  return normalize(projected)
}

function outputDimension(variant: EmbeddingExperimentVariant): number | null {
  if (variant === 'projected-128') return 128
  if (variant === 'projected-64') return 64
  return null
}

/** Decode shipped int8 vectors, restore their unit length, then apply a controlled transform. */
export function transformEmbeddingVector(
  vector: DenseVectorInput,
  variant: EmbeddingExperimentVariant,
  side: EmbeddingVectorSide,
): DenseVectorInput {
  if (variant === 'aligned-384') return vector
  if (variant === 'query-permuted-384' && side === 'document') return vector
  const source = normalize(sourceValues(vector))
  if (source.length === 0) throw new Error('Embedding vectors must have at least one coordinate.')
  if (variant === 'query-permuted-384' && side === 'query') {
    const shifted = new Float32Array(source.length)
    const shift = QUERY_COORDINATE_SHIFT % source.length
    for (let index = 0; index < source.length; index += 1) {
      shifted[index] = source[(index + shift) % source.length] ?? 0
    }
    return quantize(shifted)
  }
  const dimension = outputDimension(variant)
  return quantize(dimension === null ? source : randomProject(source, dimension))
}

function transformedQueries(
  queries: PipelineData['queries'],
  variant: EmbeddingExperimentVariant,
): PipelineData['queries'] {
  if (queries === undefined) return undefined
  const transform = (query: PipelineQuery): PipelineQuery => ({
    ...query,
    ...(query.vector === undefined ? {} : { vector: transformEmbeddingVector(query.vector, variant, 'query') }),
  })
  if (typeof (queries as ReadonlyMap<string, PipelineQuery>).get === 'function') {
    return new Map([...(queries as ReadonlyMap<string, PipelineQuery>).entries()].map(([id, query]) => [id, transform(query)]))
  }
  return (queries as readonly PipelineQuery[]).map(transform)
}

/** Build the transformed corpus once; repeated lab changes reuse browser-side vectors. */
export function prepareEmbeddingExperimentData(
  data: PipelineData,
  variant: EmbeddingExperimentVariant,
): PipelineData {
  let byVariant = preparedDataCache.get(data)
  if (!byVariant) {
    byVariant = new Map()
    preparedDataCache.set(data, byVariant)
  }
  const cached = byVariant.get(variant)
  if (cached) return cached
  if (variant === 'aligned-384') {
    byVariant.set(variant, data)
    return data
  }

  const prepared: PipelineData = {
    ...data,
    documents: data.documents.map((document) => ({
      ...document,
      ...(document.vector === undefined ? {} : { vector: transformEmbeddingVector(document.vector, variant, 'document') }),
    })),
    queries: transformedQueries(data.queries, variant),
  }
  byVariant.set(variant, prepared)
  return prepared
}

/** Evaluate a fixed query and its corpus gold labels using the real dense retrieval pipeline. */
export function evaluateEmbeddingExperiment(
  input: EmbeddingExperimentEvaluationInput,
): EmbeddingExperimentEvaluation {
  const prepared = prepareEmbeddingExperimentData(input.data, input.variant)
  const queries = prepared.queries
  const mappedQuery = typeof (queries as ReadonlyMap<string, PipelineQuery> | undefined)?.get === 'function'
    ? (queries as ReadonlyMap<string, PipelineQuery>).get(input.query.id)
    : (queries as readonly PipelineQuery[] | undefined)?.find(({ id }) => id === input.query.id)
  const query = mappedQuery ?? {
    ...input.query,
    ...(input.query.vector === undefined ? {} : {
      vector: transformEmbeddingVector(input.query.vector, input.variant, 'query'),
    }),
  }
  const topK = input.topK === undefined || !Number.isFinite(input.topK)
    ? DEFAULT_TOP_K
    : Math.max(0, Math.floor(input.topK))
  const result = runPipelineDetailed({
    retriever: 'dense',
    topK,
    rrfK: 60,
    alpha: 1,
    rerank: false,
    role: input.role,
  }, query, prepared)
  const ids = result.hits.map(({ id }) => id)
  const goldHitCount = ids.filter((id) => input.goldChunkIds.has(id)).length
  const firstGoldIndex = ids.findIndex((id) => input.goldChunkIds.has(id))
  return {
    variant: input.variant,
    queryId: input.query.id,
    topK,
    hits: result.hits,
    goldHitCount,
    recallAtK: recallAtK(ids, input.goldChunkIds, topK),
    firstGoldRank: firstGoldIndex === -1 ? null : firstGoldIndex + 1,
  }
}

export const EMBEDDING_EXPERIMENT_SOURCE_DIMENSION = SOURCE_DIMENSION
