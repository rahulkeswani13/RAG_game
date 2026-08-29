import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'

describe('migrateProgress v7', () => {
  it('bumps PROGRESS_VERSION to 7 and defaults incidentBest to {}', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(7)
    const out = migrateProgress(
      {
        version: 6,
        xp: 40,
        interviewBest: 72,
      },
      6,
    )
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.incidentBest).toEqual({})
    expect(out.interviewBest).toBe(72)
    expect(out.xp).toBe(40)
  })

  it('preserves valid grades and drops junk', () => {
    const out = migrateProgress(
      {
        incidentBest: { 'stale-index': 'A', 'acl-leak': 'C', bad: 'Z', nope: 1 },
      },
      6,
    )
    expect(out.incidentBest).toEqual({ 'stale-index': 'A', 'acl-leak': 'C' })
  })
})
