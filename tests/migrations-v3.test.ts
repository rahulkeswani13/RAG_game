import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'

describe('migrateProgress v3', () => {
  it('v2 blob (no box, no gauntletBest) migrates with defaults', () => {
    const out = migrateProgress(
      { misses: [{ itemId: 'x', tag: 't', due: '2026-08-21', created: '2026-08-20' }] },
      2,
    )
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.version).toBe(3)
    expect(out.misses[0].box).toBe(1)
    expect(out.gauntletBest).toEqual({})
  })

  it('garbage box and gauntletBest are sanitized', () => {
    const out = migrateProgress(
      {
        misses: [{ itemId: 'x', tag: 't', due: 'd', created: 'c', box: 'nine' }],
        gauntletBest: { '2026-W34': 'high' },
      },
      2,
    )
    expect(out.misses[0].box).toBe(1)
    expect(out.gauntletBest).toEqual({})
  })

  it('valid gauntletBest survives', () => {
    const out = migrateProgress({ gauntletBest: { '2026-W34': 80, '2026-W35': 100 } }, 3)
    expect(out.gauntletBest['2026-W34']).toBe(80)
    expect(out.gauntletBest['2026-W35']).toBe(100)
  })

  it('box clamps into 1..99 integers', () => {
    const out = migrateProgress(
      { misses: [
        { itemId: 'a', tag: 't', due: 'd', created: 'c', box: 0 },
        { itemId: 'b', tag: 't', due: 'd', created: 'c', box: 3.7 },
        { itemId: 'c', tag: 't', due: 'd', created: 'c', box: -5 },
        { itemId: 'd', tag: 't', due: 'd', created: 'c', box: 99 },
      ] },
      2,
    )
    expect(out.misses.map((m) => m.box)).toEqual([1, 4, 1, 99])
  })
})
