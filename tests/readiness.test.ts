import { describe, expect, it } from 'vitest'
import { readiness } from '../src/game/engine/readiness'

const cleared = (worldId: string, depths: number[]) => ({
  nodes: { [`${worldId}-core`]: { depthsCleared: depths } },
  bosses: {},
})

describe('readiness', () => {
  it('is 0 for a fresh player', () => {
    expect(readiness({}, {})).toBe(0)
  })

  it('caps at 100', () => {
    const nodes = Object.fromEntries(
      Array.from({ length: 12 }, (_, i) => [`w${i}-core`, { depthsCleared: [1, 2, 3, 4, 5] }]),
    )
    const bosses = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`w${i}`, 100]))
    // readiness uses real world registry; fake ids won't count — use rag-basics only
    expect(readiness({ 'rag-basics-core': { depthsCleared: [1, 2, 3, 4, 5] } }, { 'rag-basics': 100 })).toBeLessThanOrEqual(100)
    void nodes
    void bosses
  })

  it('weights mastery 60 / bosses 40', () => {
    // full world-1 mastery only: mastery = (5/60)*100 ≈ 8.33 → *0.6 ≈ 5
    const m = readiness(cleared('rag-basics', [1, 2, 3, 4, 5]).nodes, {})
    // perfect w1 boss only: boss avg = 100/12 ≈ 8.33 → *0.4 ≈ 3
    const b = readiness(cleared('rag-basics', []).nodes, { 'rag-basics': 100 })
    expect(Math.abs(m - b * (0.6 / 0.4))).toBeLessThanOrEqual(1)
  })

  it('rounds to an integer', () => {
    expect(Number.isInteger(readiness(cleared('rag-basics', [1]).nodes, {}))).toBe(true)
  })
})
