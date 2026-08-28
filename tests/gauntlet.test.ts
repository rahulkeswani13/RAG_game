import { describe, expect, it } from 'vitest'
import { generateGauntlet } from '../src/game/engine/gauntlet'
import { findItem } from '../src/content'

describe('generateGauntlet', () => {
  it('is deterministic for the same week', () => {
    expect(generateGauntlet('2026-W34')).toEqual(generateGauntlet('2026-W34'))
  })

  it('returns 10 unique quiz items at depths 2-5 that all resolve', () => {
    const spec = generateGauntlet('2026-W34')
    expect(spec.weekKey).toBe('2026-W34')
    expect(spec.itemIds).toHaveLength(10)
    expect(new Set(spec.itemIds).size).toBe(10)
    for (const id of spec.itemIds) {
      const item = findItem(id)
      expect(item, `id ${id} must resolve`).toBeDefined()
      expect(item!.kind).toBe('quiz')
      expect(item!.depth).toBeGreaterThanOrEqual(2)
      expect(item!.depth).toBeLessThanOrEqual(5)
    }
  })

  it('spans at least 6 distinct worlds', () => {
    const spec = generateGauntlet('2026-W34')
    const worldsSet = new Set(spec.itemIds.map((id) => id.split('.')[0]))
    expect(worldsSet.size).toBeGreaterThanOrEqual(6)
  })

  it('differs across most weeks', () => {
    const keys = Array.from({ length: 20 }, (_, i) => `test-${i}`)
    const sigs = new Set(keys.map((k) => generateGauntlet(k).itemIds.join(',')))
    expect(sigs.size).toBeGreaterThanOrEqual(18)
  })
})
