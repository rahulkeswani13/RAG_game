import type { DenseVectorInput, QuantizedVector, RankedHit } from './types'

export interface DenseDoc {
  id: string
  vector: DenseVectorInput
}

/**
 * Signed int8 quantisation.
 * scale = max |v_i|, or 1 when every component is 0.
 * stored_i = round(clamp(v_i / scale * 127, -127, 127))
 * float_i = stored_i / 127 * scale
 * Pass a raw number array when the vector is already floating point.
 * An int8 vector must be wrapped as { values, scale }; a bare Int8Array is read as floats.
 */
export function quantize(values: ArrayLike<number>): QuantizedVector {
  let maxAbs = 0
  for (let index = 0; index < values.length; index += 1) {
    const magnitude = Math.abs(values[index] ?? 0)
    if (magnitude > maxAbs) maxAbs = magnitude
  }
  const scale = maxAbs === 0 ? 1 : maxAbs
  const stored = new Int8Array(values.length)
  for (let index = 0; index < values.length; index += 1) {
    const scaled = ((values[index] ?? 0) / scale) * 127
    const rounded = Math.round(scaled)
    stored[index] = Math.max(-127, Math.min(127, rounded))
  }
  return { values: stored, scale }
}

/** float = int8 / 127 * scale */
export function dequantise(vector: QuantizedVector): Float32Array {
  const restored = new Float32Array(vector.values.length)
  for (let index = 0; index < vector.values.length; index += 1) {
    restored[index] = ((vector.values[index] ?? 0) / 127) * vector.scale
  }
  return restored
}

export function dotProduct(left: ArrayLike<number>, right: ArrayLike<number>): number {
  const width = Math.min(left.length, right.length)
  let sum = 0
  for (let index = 0; index < width; index += 1) {
    sum += (left[index] ?? 0) * (right[index] ?? 0)
  }
  return sum
}

function isQuantizedVector(vector: DenseVectorInput): vector is QuantizedVector {
  return typeof vector === 'object' && vector !== null && 'scale' in vector && 'values' in vector
}

function asFloat(vector: DenseVectorInput): ArrayLike<number> {
  return isQuantizedVector(vector) ? dequantise(vector) : vector
}

function vectorWidth(vector: DenseVectorInput): number {
  return isQuantizedVector(vector) ? vector.values.length : vector.length
}

/** Dot-product ranking. Quantised vectors are dequantised first. Width mismatches are skipped. */
export function rankDense(docs: readonly DenseDoc[], query: DenseVectorInput): RankedHit[] {
  const queryFloat = asFloat(query)
  const queryWidth = vectorWidth(query)
  const hits: { id: string; score: number; index: number }[] = []
  for (let index = 0; index < docs.length; index += 1) {
    const doc = docs[index]
    if (!doc || vectorWidth(doc.vector) !== queryWidth) continue
    hits.push({ id: doc.id, score: dotProduct(queryFloat, asFloat(doc.vector)), index })
  }
  hits.sort((left, right) => right.score - left.score || left.index - right.index)
  return hits.map(({ id, score }) => ({ id, score }))
}
