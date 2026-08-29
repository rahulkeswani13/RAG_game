import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'

describe('migrateProgress v8', () => {
  it('bumps PROGRESS_VERSION to 8 and defaults spellbook fields', () => {
    expect(PROGRESS_VERSION).toBe(8)
    const out = migrateProgress(
      {
        version: 7,
        xp: 12,
        interviewBest: 70,
        incidentBest: { 'stale-index': 'A' },
      },
      7,
    )
    expect(out.version).toBe(8)
    expect(out.spellbookUnlocked).toEqual([])
    expect(out.conceptMisses).toEqual({})
    expect(out.interviewBest).toBe(70)
    expect(out.incidentBest).toEqual({ 'stale-index': 'A' })
    expect(out.xp).toBe(12)
  })

  it('preserves unlocked cards and miss counts', () => {
    const out = migrateProgress(
      {
        spellbookUnlocked: ['chunk', 'chunk', '', 1],
        conceptMisses: { chunk: 2, rag: 'nope' },
      },
      7,
    )
    expect(out.spellbookUnlocked).toEqual(['chunk'])
    expect(out.conceptMisses).toEqual({ chunk: 2 })
  })
})
