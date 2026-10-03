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

describe('feed embedding binary formats', () => {
  it('packs ordered vectors as compact little-endian Float16 and decodes them to Float32', () => {
    const { metadata, bytes } = packFeedEmbeddings(fixture, ['p2', 'p1'], ['v1'])
    expect(metadata).toMatchObject({
      schemaVersion: 3,
      encoding: 'float16-le',
      binaryFile: 'embeddings.f16.bin',
      dimension: 2,
      postIds: ['p2', 'p1'],
      viewerIds: ['v1'],
      byteLength: 12,
    })
    expect(bytes.byteLength).toBe(12)
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    expect(Array.from({ length: 6 }, (_, index) => view.getUint16(index * 2, true))).toEqual([
      0x3c00, 0x0000, 0x3800, 0xb400, 0x0000, 0x3c00,
    ])

    const restored = unpackFeedEmbeddings(metadata, bytes)
    expect(Array.from(restored.postVectors.p1!)).toEqual([0.5, -0.25])
    expect(Array.from(restored.postVectors.p2!)).toEqual([1, 0])
    expect(Array.from(restored.viewerVectors.v1!)).toEqual([0, 1])
  })

  it('rounds Float32 coordinates to nearest-even while preserving signed zero and subnormals', () => {
    const roundingFixture: FeedEmbeddingBundle = {
      ...fixture,
      dimension: 6,
      postVectors: {
        round: [1, 1 + 2 ** -11, 1 + 3 * 2 ** -11, 2 ** -24, 2 ** -25, -0],
      },
      viewerVectors: { viewer: [0, 0, 0, 0, 0, 0] },
    }
    const { bytes } = packFeedEmbeddings(roundingFixture, ['round'], ['viewer'])
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

    expect(Array.from({ length: 6 }, (_, index) => view.getUint16(index * 2, true))).toEqual([
      0x3c00, 0x3c00, 0x3c02, 0x0001, 0x0000, 0x8000,
    ])
    const restored = unpackFeedEmbeddings(packFeedEmbeddings(roundingFixture, ['round'], ['viewer']).metadata, bytes)
    expect(Object.is(restored.postVectors.round?.[5], -0)).toBe(true)
  })

  it('continues to decode the existing version 2 Float32 format', () => {
    const metadata = {
      schemaVersion: 2 as const,
      encoding: 'float32-le' as const,
      model: 'test-model',
      revision: 'pinned-revision',
      dimension: 2,
      normalization: 'mean-l2' as const,
      postIds: ['p1'],
      viewerIds: ['v1'],
      byteLength: 16,
    }
    const bytes = new Uint8Array(metadata.byteLength)
    const view = new DataView(bytes.buffer)
    ;[0.5, -0.25, 0, 1].forEach((value, index) => view.setFloat32(index * 4, value, true))

    const restored = unpackFeedEmbeddings(metadata, bytes)
    expect(Array.from(restored.postVectors.p1!)).toEqual([0.5, -0.25])
    expect(Array.from(restored.viewerVectors.v1!)).toEqual([0, 1])
  })

  it('rejects truncated, duplicate-id, nonfinite, and unrepresentable payloads', () => {
    const { metadata, bytes } = packFeedEmbeddings(fixture, ['p1', 'p2'], ['v1'])
    expect(() => unpackFeedEmbeddings(metadata, bytes.slice(0, -2))).toThrow(/length/i)
    expect(() => unpackFeedEmbeddings({ ...metadata, postIds: ['p1', 'p1'] }, bytes)).toThrow(/duplicate/i)
    const corrupt = bytes.slice()
    new DataView(corrupt.buffer).setUint16(0, 0x7e00, true)
    expect(() => unpackFeedEmbeddings(metadata, corrupt)).toThrow(/finite/i)
    const oversized = { ...fixture, postVectors: { p1: [70_000, 0] } }
    expect(() => packFeedEmbeddings(oversized, ['p1'], ['v1'])).toThrow(/finite half|float16/i)
  })
})
