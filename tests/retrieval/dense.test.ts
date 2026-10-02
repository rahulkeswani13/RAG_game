import { describe, expect, it } from 'vitest'
import { dequantise, dotProduct, quantize, rankDense } from '../../src/game/engine/retrieval/dense'

describe('dequantise', () => {
  it('stores signed int8 and restores float = int8 / 127 * scale', () => {
    const stored = quantize([3, -4, 0])
    expect(stored.scale).toBe(4)
    expect(Array.from(stored.values)).toEqual([95, -127, 0])
    const restored = dequantise(stored)
    expect(restored[1]).toBeCloseTo(-4, 8)
    expect(restored[0]).toBeCloseTo((95 / 127) * 4, 8)
    expect(restored[2]).toBe(0)
  })

  it('uses scale 1 for a zero vector', () => {
    const stored = quantize([0, 0, 0])
    expect(stored.scale).toBe(1)
    expect(Array.from(dequantise(stored))).toEqual([0, 0, 0])
  })

  it('dots the dequantised vector', () => {
    const stored = quantize([0.5, 0, 0])
    const query = dequantise(stored)
    expect(dotProduct(query, [1, 0, 0])).toBeCloseTo(query[0] ?? 0, 8)
  })
})

describe('rankDense', () => {
  it('ranks document vectors by dot product with the query', () => {
    const ranked = rankDense(
      [
        { id: 'aligned', vector: [1, 0] },
        { id: 'orthogonal', vector: [0, 1] },
        { id: 'opposite', vector: [-1, 0] },
      ],
      [1, 0],
    )
    expect(ranked.map((hit) => hit.id)).toEqual(['aligned', 'orthogonal', 'opposite'])
    expect(ranked.map((hit) => hit.score)).toEqual([1, 0, -1])
  })

  it('dequantises before the dot product', () => {
    const query = quantize([1, 0, 0])
    const ranked = rankDense(
      [
        { id: 'near', vector: quantize([1, 0, 0]) },
        { id: 'far', vector: quantize([0, 1, 0]) },
      ],
      query,
    )
    expect(ranked.map((hit) => hit.id)).toEqual(['near', 'far'])
    expect(ranked[0]?.score).toBeCloseTo(1, 5)
    expect(ranked[1]?.score).toBeCloseTo(0, 5)
  })

  it('skips a document whose width does not match the query', () => {
    const ranked = rankDense(
      [
        { id: 'bad', vector: [1, 0, 0] },
        { id: 'ok', vector: [0, 1] },
      ],
      [0, 1],
    )
    expect(ranked.map((hit) => hit.id)).toEqual(['ok'])
  })
})
