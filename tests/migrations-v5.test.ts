import { describe, expect, it } from 'vitest'
import {
  isLabShipped,
  migrateProgress,
  PROGRESS_VERSION,
} from '../src/game/progression/migrations'

describe('migrateProgress v5', () => {
  it('bumps PROGRESS_VERSION to 5 and defaults labShipped + raggyQuiet', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(5)
    const out = migrateProgress(
      {
        version: 4,
        xp: 12,
        quests: { dayKey: '2026-08-28', completed: [], counters: { answers: 1, correct: 1, xp: 10, lessons: 0, maxDepth: 0, reviews: 0 } },
      },
      4,
    )
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.labShipped).toEqual({})
    expect(out.raggyQuiet).toEqual({})
    expect(out.xp).toBe(12)
    expect(out.quests.counters.answers).toBe(1)
  })

  it('preserves labShipped depths and raggyQuiet counts', () => {
    const out = migrateProgress(
      {
        labShipped: { 'rag-basics-core': [1, 3], 'chunking-core': [2] },
        raggyQuiet: { paramlab: 2, chunkSlicer: 3 },
      },
      4,
    )
    expect(out.labShipped['rag-basics-core']).toEqual([1, 3])
    expect(out.labShipped['chunking-core']).toEqual([2])
    expect(out.raggyQuiet).toEqual({ paramlab: 2, chunkSlicer: 3 })
  })

  it('sanitises bad labShipped and raggyQuiet', () => {
    const out = migrateProgress(
      {
        labShipped: { bad: 'nope', 'w-core': [1, 99, 0, 2] },
        raggyQuiet: { paramlab: 'x', chunkSlicer: 4.2, embedScatter: -1 },
      },
      4,
    )
    expect(out.labShipped).toEqual({ 'w-core': [1, 2] })
    expect(out.raggyQuiet).toEqual({ chunkSlicer: 4 })
  })

  it('isLabShipped mirrors lessonsSeen shape', () => {
    const s = migrateProgress({ labShipped: { 'w-core': [2] } }, 0)
    expect(isLabShipped(s, 'w-core', 2)).toBe(true)
    expect(isLabShipped(s, 'w-core', 1)).toBe(false)
    expect(isLabShipped(s, 'missing', 1)).toBe(false)
  })
})
