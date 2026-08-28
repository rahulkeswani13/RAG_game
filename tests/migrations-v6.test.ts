import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'

describe('migrateProgress v6', () => {
  it('defaults interviewBest to 0 and keeps later schema fields', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(6)
    const out = migrateProgress(
      {
        version: 5,
        xp: 20,
        labShipped: { 'rag-basics-core': [1] },
        raggyQuiet: { paramlab: 1 },
      },
      5,
    )
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.interviewBest).toBe(0)
    expect(out.labShipped['rag-basics-core']).toEqual([1])
    expect(out.raggyQuiet.paramlab).toBe(1)
    expect(out.xp).toBe(20)
  })

  it('preserves a prior Screen best', () => {
    const out = migrateProgress({ interviewBest: 72 }, 5)
    expect(out.interviewBest).toBe(72)
  })

  it('sanitises bad interviewBest', () => {
    expect(migrateProgress({ interviewBest: 'hot' }, 5).interviewBest).toBe(0)
    expect(migrateProgress({ interviewBest: 140 }, 5).interviewBest).toBe(100)
    expect(migrateProgress({ interviewBest: -4 }, 5).interviewBest).toBe(0)
  })
})
