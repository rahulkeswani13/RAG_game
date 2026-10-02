import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'

describe('migrateProgress through v11', () => {
  it('bumps the schema and defaults a new profile to system theme', () => {
    expect(PROGRESS_VERSION).toBe(11)
    expect(migrateProgress(undefined, 0).settings.theme).toBe('system')
    expect(migrateProgress(undefined, 0).labsSolved).toEqual({})
  })

  it.each(['light', 'dark'] as const)('preserves an existing %s preference', (theme) => {
    const out = migrateProgress(
      {
        version: 8,
        xp: 42,
        settings: { sound: false, theme },
        misses: [{ itemId: 'q-1', tag: 'retrieval', due: '2026-09-26', created: '2026-09-25', box: 2 }],
      },
      8,
    )

    expect(out.version).toBe(11)
    expect(out.settings).toEqual({ sound: false, theme })
    expect(out.xp).toBe(42)
    expect(out.misses).toEqual([
      { itemId: 'q-1', tag: 'retrieval', due: '2026-09-26', created: '2026-09-25', box: 2 },
    ])
  })

  it('uses system for missing or invalid theme values', () => {
    expect(migrateProgress({ settings: { sound: true } }, 8).settings.theme).toBe('system')
    expect(migrateProgress({ settings: { sound: true, theme: 'sepia' } }, 8).settings.theme).toBe('system')
  })
})
