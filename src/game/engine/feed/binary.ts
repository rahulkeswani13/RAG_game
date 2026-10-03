import type { FeedEmbeddingBundle } from './types'

interface FeedEmbeddingMetadataBase {
  model: string
  revision: string
  dimension: number
  normalization: 'mean-l2'
  postIds: string[]
  viewerIds: string[]
  byteLength: number
}

export interface LegacyFeedEmbeddingMetadata extends FeedEmbeddingMetadataBase {
  schemaVersion: 2
  encoding: 'float32-le'
  binaryFile?: 'embeddings.f32.bin'
}

export interface CompactFeedEmbeddingMetadata extends FeedEmbeddingMetadataBase {
  schemaVersion: 3
  encoding: 'float16-le'
  binaryFile: 'embeddings.f16.bin'
}

export type FeedEmbeddingMetadata = LegacyFeedEmbeddingMetadata | CompactFeedEmbeddingMetadata

function assertIds(ids: readonly string[], kind: string): void {
  if (ids.length === 0) throw new Error(`Feed ${kind} ids are empty`)
  if (ids.some((id) => id.length === 0)) throw new Error(`Feed ${kind} id is empty`)
  if (new Set(ids).size !== ids.length) throw new Error(`Feed ${kind} ids contain a duplicate`)
}

function bytesPerCoordinate(metadata: FeedEmbeddingMetadata): number {
  if (metadata.schemaVersion === 2 && metadata.encoding === 'float32-le') return Float32Array.BYTES_PER_ELEMENT
  if (metadata.schemaVersion === 3 && metadata.encoding === 'float16-le') return 2
  throw new Error('Unsupported feed embedding binary format')
}

function expectedBytes(metadata: FeedEmbeddingMetadata): number {
  if (!Number.isInteger(metadata.dimension) || metadata.dimension <= 0) {
    throw new Error('Feed embedding dimension must be a positive integer')
  }
  assertIds(metadata.postIds, 'post')
  assertIds(metadata.viewerIds, 'viewer')
  return (metadata.postIds.length + metadata.viewerIds.length) * metadata.dimension * bytesPerCoordinate(metadata)
}

function roundShiftToNearestEven(value: number, shift: number): number {
  const divisor = 2 ** shift
  const quotient = Math.floor(value / divisor)
  const remainder = value - quotient * divisor
  const halfway = divisor / 2
  return remainder > halfway || (remainder === halfway && quotient % 2 === 1)
    ? quotient + 1
    : quotient
}

/** Convert a finite Float32 value to IEEE 754 binary16, rounding ties to even. */
function float32ToFloat16Bits(value: number, scratch: DataView): number {
  if (!Number.isFinite(value)) throw new Error('Feed vector values must be finite before float16 encoding')
  scratch.setFloat32(0, value, true)
  const bits = scratch.getUint32(0, true)
  const sign = (bits >>> 16) & 0x8000
  const exponent = (bits >>> 23) & 0xff
  let mantissa = bits & 0x7fffff
  if (exponent === 0xff) throw new Error('Feed vector value is outside the finite float16 range')

  let halfExponent = exponent - 127 + 15
  if (halfExponent < -10) return sign
  if (halfExponent <= 0) {
    mantissa |= 0x800000
    const rounded = roundShiftToNearestEven(mantissa, 14 - halfExponent)
    return sign | rounded
  }
  if (halfExponent >= 31) throw new Error('Feed vector value is outside the finite float16 range')

  mantissa = roundShiftToNearestEven(mantissa, 13)
  if (mantissa === 0x400) {
    mantissa = 0
    halfExponent += 1
    if (halfExponent >= 31) throw new Error('Feed vector value is outside the finite float16 range')
  }
  return sign | (halfExponent << 10) | mantissa
}

function float16BitsToNumber(bits: number): number {
  const sign = bits & 0x8000 ? -1 : 1
  const exponent = (bits >>> 10) & 0x1f
  const mantissa = bits & 0x03ff
  if (exponent === 0x1f) return mantissa === 0 ? sign * Number.POSITIVE_INFINITY : Number.NaN
  if (exponent === 0) return mantissa === 0 ? (sign < 0 ? -0 : 0) : sign * mantissa * (2 ** -24)
  return sign * (1 + mantissa / 0x400) * (2 ** (exponent - 15))
}

/** Pack ordered vectors as little-endian Float16 with ids and shape in a small JSON manifest. */
export function packFeedEmbeddings(
  bundle: FeedEmbeddingBundle,
  postIds: string[],
  viewerIds: string[],
): { metadata: CompactFeedEmbeddingMetadata; bytes: Uint8Array } {
  const metadata: CompactFeedEmbeddingMetadata = {
    schemaVersion: 3,
    encoding: 'float16-le',
    binaryFile: 'embeddings.f16.bin',
    model: bundle.model,
    revision: bundle.revision,
    dimension: bundle.dimension,
    normalization: bundle.normalization,
    postIds: [...postIds],
    viewerIds: [...viewerIds],
    byteLength: (postIds.length + viewerIds.length) * bundle.dimension * 2,
  }
  const length = expectedBytes(metadata)
  if (Object.keys(bundle.postVectors).length !== postIds.length || Object.keys(bundle.viewerVectors).length !== viewerIds.length) {
    throw new Error('Feed embedding ids do not match the vector maps')
  }
  const bytes = new Uint8Array(length)
  const view = new DataView(bytes.buffer)
  const scratch = new DataView(new ArrayBuffer(Float32Array.BYTES_PER_ELEMENT))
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
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          throw new Error(`Feed ${kind} vector ${id} must contain finite values`)
        }
        view.setUint16(offset, float32ToFloat16Bits(value, scratch), true)
        offset += 2
      }
    }
  }
  return { metadata, bytes }
}

/** Decode and validate either the legacy Float32 payload or the compact Float16 payload. */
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
  const bytesPerValue = bytesPerCoordinate(metadata)
  let offset = 0
  const readVectors = (ids: readonly string[]): Record<string, Float32Array> => {
    const vectors: Record<string, Float32Array> = {}
    for (const id of ids) {
      const vector = new Float32Array(metadata.dimension)
      for (let index = 0; index < metadata.dimension; index += 1) {
        const value = metadata.encoding === 'float32-le'
          ? view.getFloat32(offset, true)
          : float16BitsToNumber(view.getUint16(offset, true))
        if (!Number.isFinite(value)) throw new Error(`Feed embedding ${id} must contain finite values`)
        vector[index] = value
        offset += bytesPerValue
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
