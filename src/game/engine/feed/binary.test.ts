import { describe, expect, it } from 'vitest'
import { packFeedEmbeddings, unpackFeedEmbeddings } from './binary'
import type { FeedEmbeddingBundle } from './types'

const fixture: FeedEmbeddingBundle = {
  schemaVersion: 1,
  model: 'test-model',
  revision: 'pinned-revision',
  dimension: 2,
  normalization: 'mean-l2',
  postVectors: { p1: [0.5, -0.25], p2: [1, 0] },
  viewerVectors: { v1: [0, 1] },
}

describe('feed Float32 binary format', () => {
  it('round-trips ordered post and viewer vectors through a compact binary payload', () => {
    const { metadata, bytes } = packFeedEmbeddings(fixture, ['p2', 'p1'], ['v1'])
    expect(metadata).toMatchObject({
      schemaVersion: 2,
      encoding: 'float32-le',
      dimension: 2,
      postIds: ['p2', 'p1'],
      viewerIds: ['v1'],
      byteLength: 24,
    })
    expect(bytes.byteLength).toBe(24)

    const restored = unpackFeedEmbeddings(metadata, bytes)
    expect(Array.from(restored.postVectors.p1!)).toEqual([0.5, -0.25])
    expect(Array.from(restored.postVectors.p2!)).toEqual([1, 0])
    expect(Array.from(restored.viewerVectors.v1!)).toEqual([0, 1])
  })

  it('rejects truncated, duplicate-id, and nonfinite payloads', () => {
    const { metadata, bytes } = packFeedEmbeddings(fixture, ['p1', 'p2'], ['v1'])
    expect(() => unpackFeedEmbeddings(metadata, bytes.slice(0, -4))).toThrow(/length/i)
    expect(() => unpackFeedEmbeddings({ ...metadata, postIds: ['p1', 'p1'] }, bytes)).toThrow(/duplicate/i)
    const corrupt = bytes.slice()
    new DataView(corrupt.buffer).setFloat32(0, Number.NaN, true)
    expect(() => unpackFeedEmbeddings(metadata, corrupt)).toThrow(/finite/i)
  })
})
