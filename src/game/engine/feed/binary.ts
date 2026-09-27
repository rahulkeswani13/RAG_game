import type { FeedEmbeddingBundle } from './types'

export interface FeedEmbeddingMetadata {
  schemaVersion: 2
  encoding: 'float32-le'
  model: string
  revision: string
  dimension: number
  normalization: 'mean-l2'
  postIds: string[]
  viewerIds: string[]
  byteLength: number
}

function assertIds(ids: readonly string[], kind: string): void {
  if (ids.length === 0) throw new Error(`Feed ${kind} ids are empty`)
  if (ids.some((id) => id.length === 0)) throw new Error(`Feed ${kind} id is empty`)
  if (new Set(ids).size !== ids.length) throw new Error(`Feed ${kind} ids contain a duplicate`)
}

function expectedBytes(metadata: FeedEmbeddingMetadata): number {
  if (metadata.schemaVersion !== 2 || metadata.encoding !== 'float32-le') {
    throw new Error('Unsupported feed embedding binary format')
  }
  if (!Number.isInteger(metadata.dimension) || metadata.dimension <= 0) {
    throw new Error('Feed embedding dimension must be a positive integer')
  }
  assertIds(metadata.postIds, 'post')
  assertIds(metadata.viewerIds, 'viewer')
  return (metadata.postIds.length + metadata.viewerIds.length) * metadata.dimension * Float32Array.BYTES_PER_ELEMENT
}

/** Pack ordered vectors as little-endian Float32, with ids and shape in a separate small manifest. */
export function packFeedEmbeddings(
  bundle: FeedEmbeddingBundle,
  postIds: string[],
  viewerIds: string[],
): { metadata: FeedEmbeddingMetadata; bytes: Uint8Array } {
  const metadata: FeedEmbeddingMetadata = {
    schemaVersion: 2,
    encoding: 'float32-le',
    model: bundle.model,
    revision: bundle.revision,
    dimension: bundle.dimension,
    normalization: bundle.normalization,
    postIds: [...postIds],
    viewerIds: [...viewerIds],
    byteLength: (postIds.length + viewerIds.length) * bundle.dimension * Float32Array.BYTES_PER_ELEMENT,
  }
  const length = expectedBytes(metadata)
  if (Object.keys(bundle.postVectors).length !== postIds.length || Object.keys(bundle.viewerVectors).length !== viewerIds.length) {
    throw new Error('Feed embedding ids do not match the vector maps')
  }
  const bytes = new Uint8Array(length)
  const view = new DataView(bytes.buffer)
  let offset = 0
  for (const [kind, ids, vectors] of [
    ['post', postIds, bundle.postVectors],
    ['viewer', viewerIds, bundle.viewerVectors],
  ] as const) {
    for (const id of ids) {
      const vector = vectors[id]
      if (!vector || vector.length !== bundle.dimension) throw new Error(`Missing or wrong-sized feed ${kind} vector ${id}`)
      for (let index = 0; index < vector.length; index += 1) {
        const value = vector[index]
        if (!Number.isFinite(value)) throw new Error(`Feed ${kind} vector ${id} must contain finite values`)
        view.setFloat32(offset, value!, true)
        offset += Float32Array.BYTES_PER_ELEMENT
      }
    }
  }
  return { metadata, bytes }
}

/** Decode and validate one binary payload without parsing vector coordinates as JSON. */
export function unpackFeedEmbeddings(
  metadata: FeedEmbeddingMetadata,
  input: ArrayBuffer | Uint8Array,
): FeedEmbeddingBundle {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  const length = expectedBytes(metadata)
  if (metadata.byteLength !== length || bytes.byteLength !== length) {
    throw new Error(`Feed embedding binary length mismatch: expected ${length}, received ${bytes.byteLength}`)
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let offset = 0
  const readVectors = (ids: readonly string[]): Record<string, Float32Array> => {
    const vectors: Record<string, Float32Array> = {}
    for (const id of ids) {
      const vector = new Float32Array(metadata.dimension)
      for (let index = 0; index < metadata.dimension; index += 1) {
        const value = view.getFloat32(offset, true)
        if (!Number.isFinite(value)) throw new Error(`Feed embedding ${id} must contain finite values`)
        vector[index] = value
        offset += Float32Array.BYTES_PER_ELEMENT
      }
      vectors[id] = vector
    }
    return vectors
  }
  const postVectors = readVectors(metadata.postIds)
  const viewerVectors = readVectors(metadata.viewerIds)
  return {
    schemaVersion: 1,
    model: metadata.model,
    revision: metadata.revision,
    dimension: metadata.dimension,
    normalization: metadata.normalization,
    postVectors,
    viewerVectors,
  }
}
