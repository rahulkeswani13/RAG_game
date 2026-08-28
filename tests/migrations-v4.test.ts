import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'
import { emptyDayCounters } from '../src/game/progression/quests'

describe('migrateProgress v4', () => {
  it('v3 blob without counters migrates to current version with zeroed counters', () => {
    const out = migrateProgress(
      {
        version: 3,
        xp: 40,
        quests: { dayKey: '2026-08-21', completed: ['2026-08-21:lessons-2'] },
        gauntletBest: { '2026-W34': 80 },
        misses: [{ itemId: 'x', tag: 't', due: '2026-08-21', created: '2026-08-20', box: 2 }],
      },
      3,
    )
    expect(PROGRESS_VERSION).toBe(5)
    expect(out.version).toBe(5)
    expect(out.xp).toBe(40)
    expect(out.quests.dayKey).toBe('2026-08-21')
    expect(out.quests.completed).toEqual(['2026-08-21:lessons-2'])
    expect(out.quests.counters).toEqual(emptyDayCounters())
    expect(out.gauntletBest['2026-W34']).toBe(80)
    expect(out.misses[0].box).toBe(2)
    expect(out.labShipped).toEqual({})
    expect(out.raggyQuiet).toEqual({})
  })

  it('preserves v4 counters when present', () => {
    const out = migrateProgress(
      {
        quests: {
          dayKey: '2026-08-28',
          completed: [],
          counters: { answers: 4, correct: 3, xp: 50, lessons: 1, maxDepth: 2, reviews: 1 },
        },
      },
      4,
    )
    expect(out.version).toBe(5)
    expect(out.quests.counters).toEqual({
      answers: 4,
      correct: 3,
      xp: 50,
      lessons: 1,
      maxDepth: 2,
      reviews: 1,
    })
  })

  it('defaults missing counter fields to zeros', () => {
    const out = migrateProgress(
      { quests: { dayKey: null, completed: [], counters: { answers: 2 } } },
      3,
    )
    expect(out.quests.counters).toEqual({
      answers: 2,
      correct: 0,
      xp: 0,
      lessons: 0,
      maxDepth: 0,
      reviews: 0,
    })
  })
})
