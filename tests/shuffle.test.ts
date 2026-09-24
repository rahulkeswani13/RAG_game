import { describe, expect, it } from 'vitest'
import { choiceOrder, seededOrder, toOriginalIndex } from '../src/game/engine/shuffle'

function expectPermutation(order: number[], n: number): void {
  expect(order).toHaveLength(n)
  expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i))
}

describe('seededOrder', () => {
  it('is a permutation of 0..n-1 for small n', () => {
    for (const n of [0, 1, 2, 3, 4, 8]) {
      expectPermutation(seededOrder(n, 'item-0'), n)
    }
  })

  it('returns [] or [0] when n is below 2, and [] for invalid n', () => {
    expect(seededOrder(0, 'x')).toEqual([])
    expect(seededOrder(1, 'x')).toEqual([0])
    expect(seededOrder(-1, 'x')).toEqual([])
    expect(seededOrder(1.5, 'x')).toEqual([])
    expect(seededOrder(Number.NaN, 'x')).toEqual([])
  })

  it('is stable for the same seed and usually differs across seeds', () => {
    expect(seededOrder(8, 'alpha')).toEqual(seededOrder(8, 'alpha'))
    const seeds = ['alpha', 'beta', 'gamma', 'delta']
    const distinct = new Set(seeds.map((seed) => seededOrder(8, seed).join(',')))
    expect(distinct.size).toBeGreaterThan(1)
  })

  it('places original 0 at display 0 on about one third of n=3 seeds', () => {
    let atFront = 0
    const trials = 1000
    for (let i = 0; i < trials; i++) {
      const order = seededOrder(3, `item-${i}`)
      expectPermutation(order, 3)
      if (order[0] === 0) atFront += 1
    }
    const fraction = atFront / trials
    expect(fraction).toBeGreaterThanOrEqual(0.25)
    expect(fraction).toBeLessThanOrEqual(0.42)
  })
})

describe('choiceOrder', () => {
  it('uses the item id and day as the seed', () => {
    expect(choiceOrder('q1', 4, '2026-09-24')).toEqual(seededOrder(4, 'q1:2026-09-24'))
    expect(choiceOrder('q1', 4, '2026-09-25')).not.toEqual(choiceOrder('q1', 4, '2026-09-24'))
  })
})

describe('toOriginalIndex', () => {
  it('round-trips display position to the original index', () => {
    const order = seededOrder(8, 'round-trip')
    for (let display = 0; display < order.length; display++) {
      const original = order[display]
      expect(toOriginalIndex(order, display)).toBe(original)
      expect(toOriginalIndex(order, display)).toBe(order[display])
    }
  })
})
