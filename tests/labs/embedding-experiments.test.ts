import { describe, expect, it } from 'vitest'
import { dequantise } from '../../src/game/engine/retrieval/dense'
import {
  evaluateEmbeddingExperiment,
  prepareEmbeddingExperimentData,
} from '../../src/game/engine/labs/embedding-experiments'
import type { DenseVectorInput, PipelineData, PipelineQuery } from '../../src/game/engine/retrieval/types'

const docs = [
  { id: 'chunk-a', text: 'A', acl: 'public' as const, vector: new Float32Array([1, 0]) },
  { id: 'chunk-b', text: 'B', acl: 'public' as const, vector: new Float32Array([0, 1]) },
]
const query: PipelineQuery = { id: 'q-test', text: 'test', vector: new Float32Array([0.99, 0.01]) }
const data: PipelineData = { documents: docs, queries: [query] }

function vectorValues(vector: DenseVectorInput | undefined): number[] {
  if (vector === undefined) return []
  return Array.from('values' in vector && 'scale' in vector ? dequantise(vector) : vector)
}

describe('embedding-space experiments', () => {
  it('keeps the index vectors fixed while a coordinate permutation changes only the query basis', () => {
    const aligned = prepareEmbeddingExperimentData(data, 'aligned-384')
    const mismatched = prepareEmbeddingExperimentData(data, 'query-permuted-384')
    const alignedDocs = aligned.documents.map(({ vector }) => vectorValues(vector))
    const mismatchedDocs = mismatched.documents.map(({ vector }) => vectorValues(vector))

    expect(mismatchedDocs).toEqual(alignedDocs)
    expect(aligned.documents[0]?.vector).toBe(docs[0]?.vector)
    expect(mismatched.documents[0]?.vector).toBe(docs[0]?.vector)
    const alignedQueries = aligned.queries as readonly PipelineQuery[]
    const mismatchedQueries = mismatched.queries as readonly PipelineQuery[]
    expect(vectorValues(alignedQueries[0]?.vector)[0]).toBeCloseTo(0.99, 3)
    expect(vectorValues(alignedQueries[0]?.vector)[1]).toBeCloseTo(0.01, 3)
    expect(vectorValues(mismatchedQueries[0]?.vector)[0]).toBeCloseTo(0.0079, 3)
    expect(vectorValues(mismatchedQueries[0]?.vector)[1]).toBeCloseTo(1, 3)
  })

  it('runs both coordinate conditions through dense retrieval against the same gold label', () => {
    const input = {
      data,
      query,
      role: 'public' as const,
      goldChunkIds: new Set(['chunk-a']),
      topK: 1,
    }
    const aligned = evaluateEmbeddingExperiment({ ...input, variant: 'aligned-384' })
    const mismatched = evaluateEmbeddingExperiment({ ...input, variant: 'query-permuted-384' })

    expect(aligned.hits[0]?.id).toBe('chunk-a')
    expect(aligned.recallAtK).toBe(1)
    expect(mismatched.hits[0]?.id).toBe('chunk-b')
    expect(mismatched.recallAtK).toBe(0)
  })

  it.each(['projected-128', 'projected-64'] as const)('produces repeatable unit vectors for %s', (variant) => {
    const first = prepareEmbeddingExperimentData(data, variant)
    const second = prepareEmbeddingExperimentData({ ...data }, variant)
    const vector = first.documents[0]?.vector
    const repeat = second.documents[0]?.vector

    expect(vector && 'values' in vector ? vector.values.length : vector?.length).toBe(variant === 'projected-128' ? 128 : 64)
    expect(vectorValues(vector)).toEqual(vectorValues(repeat))
    const norm = Math.hypot(...vectorValues(vector))
    expect(norm).toBeCloseTo(1, 6)
  })

  it('keeps transformed vectors in the corpus int8 representation', () => {
    const prepared = prepareEmbeddingExperimentData(data, 'projected-128')
    const vector = prepared.documents[0]?.vector

    expect(vector && 'values' in vector).toBe(true)
    if (!vector || !('values' in vector)) return
    expect(vector.values).toBeInstanceOf(Int8Array)
    expect(vector.values.length).toBe(128)
    expect(vector.scale).toBeGreaterThan(0)
  })

  it('reuses cached projected document vectors for repeated browser evaluations', () => {
    const first = prepareEmbeddingExperimentData(data, 'projected-128')
    const second = prepareEmbeddingExperimentData(data, 'projected-128')

    expect(first).toBe(second)
  })
})
