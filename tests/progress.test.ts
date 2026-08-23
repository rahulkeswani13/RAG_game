import { describe, expect, it } from 'vitest'
import { PROGRESS_VERSION, migrateProgress } from '../src/game/progression/migrations'
import { levelForXp } from '../src/game/progression/xp'

describe('migrateProgress', () => {
  it('returns fresh defaults for missing data', () => {
    const out = migrateProgress(undefined, 0)
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.xp).toBe(0)
    expect(out.nodes).toEqual({})
    expect(out.streak).toEqual({ current: 0, best: 0, lastDay: null, freezes: 0 })
  })
  it('preserves known fields from an older version and fills the rest', () => {
    const out = migrateProgress(
      { xp: 250, nodes: { 'w1-core': { depthsCleared: [1], bestScore: {}, attempts: 2 } } },
      0,
    )
    expect(out.xp).toBe(250)
    expect(out.nodes['w1-core'].depthsCleared).toEqual([1])
    expect(out.streak.current).toBe(0)
    expect(out.settings.sound).toBe(true)
    expect(out.version).toBe(PROGRESS_VERSION)
  })
  it('sanitises wrong-typed fields instead of trusting storage', () => {
    const out = migrateProgress({ xp: 'lots', nodes: 'nope', streak: 7 }, 99)
    expect(out.xp).toBe(0)
    expect(out.nodes).toEqual({})
    expect(out.streak.current).toBe(0)
  })
})

describe('levelForXp', () => {
  it('starts at level 1', () => {
    expect(levelForXp(0)).toBe(1)
  })
  it('levels every 500 xp', () => {
    expect(levelForXp(499)).toBe(1)
    expect(levelForXp(500)).toBe(2)
    expect(levelForXp(1500)).toBe(4)
  })
})
