import { describe, expect, it } from 'vitest'
import { createGlobeData, type EmbeddedGlobeItem } from '../scripts/lib/globe-data'

const embeddedItems: EmbeddedGlobeItem[] = [
  { id: 'a-1', worldId: 'alpha', kind: 'panel', label: 'Alpha one', embedding: [1, 0, 0, 0] },
  { id: 'a-2', worldId: 'alpha', kind: 'glossary', label: 'Alpha two', embedding: [0.9, 0.1, 0, 0] },
  { id: 'b-1', worldId: 'beta', kind: 'panel', label: 'Beta one', embedding: [0, 1, 0, 0] },
  { id: 'b-2', worldId: 'beta', kind: 'glossary', label: 'Beta two', embedding: [0.1, 0.9, 0, 0] },
]

describe('createGlobeData', () => {
  it('projects every item onto the unit sphere and returns unit world centroids', () => {
    const result = createGlobeData(embeddedItems, ['alpha', 'beta'], 'test-model', '2026-09-25T00:00:00.000Z')
    const repeated = createGlobeData(embeddedItems, ['alpha', 'beta'], 'test-model', '2026-09-25T00:00:00.000Z')

    expect(result.model).toBe('test-model')
    expect(result.generatedAt).toBe('2026-09-25T00:00:00.000Z')
    expect(result.points.map(({ id }) => id)).toEqual(embeddedItems.map(({ id }) => id))
    expect(result.points.every(({ xyz }) => expectCloseToUnit(xyz))).toBe(true)
    expect(result.worldCentroids).toHaveLength(2)
    expect(result.worldCentroids.map(({ worldId }) => worldId)).toEqual(['alpha', 'beta'])
    expect(result.worldCentroids.every(({ xyz }) => expectCloseToUnit(xyz))).toBe(true)
    expect(distance(result.worldCentroids[0]!.xyz, result.worldCentroids[1]!.xyz)).toBeGreaterThan(0.5)
    expect(repeated.points).toEqual(result.points)
    expect(repeated.worldCentroids).toEqual(result.worldCentroids)
  })

  it('rejects worlds without any source points', () => {
    expect(() => createGlobeData(embeddedItems, ['alpha', 'beta', 'missing'], 'test-model')).toThrow(
      'World "missing" has no globe points',
    )
  })

  it('rejects duplicate ids and more than 400 points', () => {
    expect(() => createGlobeData([...embeddedItems, embeddedItems[0]!], ['alpha', 'beta'], 'test-model')).toThrow(
      'Globe point ids must be unique',
    )
    const tooMany = Array.from({ length: 401 }, (_, index) => ({
      ...embeddedItems[index % embeddedItems.length]!,
      id: `point-${index}`,
    }))
    expect(() => createGlobeData(tooMany, ['alpha', 'beta'], 'test-model')).toThrow('Globe supports at most 400 points')
  })
})

function expectCloseToUnit(vector: readonly number[]): boolean {
  return Math.abs(Math.hypot(...vector) - 1) < 1e-8
}

function distance(left: readonly number[], right: readonly number[]): number {
  return Math.hypot(...left.map((value, index) => value - right[index]!))
}
