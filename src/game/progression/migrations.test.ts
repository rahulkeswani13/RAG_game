import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from './migrations'

describe('progress v10 migration', () => {
  it('adds an empty real-lab record without converting legacy lab ships', () => {
    const migrated = migrateProgress(
      {
        version: 9,
        xp: 140,
        nodes: {
          'rag-basics-core': {
            depthsCleared: [1, 3],
            bestScore: { 1: 100, 3: 67 },
            attempts: 4,
          },
        },
        settings: { sound: false, theme: 'dark' },
        labShipped: { 'rag-basics-core': [1, 2, 3] },
      },
      9,
    )

    expect(PROGRESS_VERSION).toBe(11)
    expect(migrated.version).toBe(11)
    expect(migrated.settings.theme).toBe('dark')
    expect(migrated.nodes['rag-basics-core']?.depthsCleared).toEqual([1, 3])
    expect(migrated.labShipped['rag-basics-core']).toEqual([1, 2, 3])
    expect(migrated.labsSolved).toEqual({})
    expect(migrated.labIntroSeen).toBe(false)
    expect(migrated.xFeedShipped).toEqual([])
  })

  it('keeps valid real-lab records and drops malformed entries', () => {
    const migrated = migrateProgress(
      {
        labsSolved: {
          'rag-basics.d1': {
            bestConfig: { topK: 5, citeRequired: true },
            metrics: { recallAtK: 0.8, latencyMs: 900 },
            solvedAt: '2026-09-26T12:00:00.000Z',
          },
          malformed: { bestConfig: [], metrics: null, solvedAt: 42 },
        },
        labIntroSeen: true,
      },
      9,
    )

    expect(migrated.labsSolved).toEqual({
      'rag-basics.d1': {
        bestConfig: { topK: 5, citeRequired: true },
        metrics: { recallAtK: 0.8, latencyMs: 900 },
        solvedAt: '2026-09-26T12:00:00.000Z',
      },
    })
    expect(migrated.labIntroSeen).toBe(true)
  })
})
