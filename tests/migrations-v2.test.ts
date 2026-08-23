import { describe, expect, it } from 'vitest'
import { coveragePct, isLessonSeen, migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'

describe('migrateProgress v2', () => {
  it('defaults new fields for fresh', () => {
    const out = migrateProgress(undefined, 0)
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.lessonsSeen).toEqual({})
    expect(out.misses).toEqual([])
    expect(out.bossesRubric).toEqual({})
  })
  it('preserves lessonsSeen and misses from raw', () => {
    const out = migrateProgress({ lessonsSeen: { 'rag-basics-core': [1, 2] }, misses: [{ itemId: 'x', tag: 't', due: '2026-08-21', created: '2026-08-20' }], bossesRubric: { 'rag-basics': 80 } }, 1)
    expect(out.lessonsSeen['rag-basics-core']).toEqual([1, 2])
    expect(out.misses.length).toBe(1)
    expect(out.bossesRubric['rag-basics']).toBe(80)
  })
  it('sanitises bad lessonsSeen and misses', () => {
    const out = migrateProgress({ lessonsSeen: { bad: 'nope' }, misses: [{ itemId: 123 }], bossesRubric: 'nope' }, 1)
    expect(out.lessonsSeen).toEqual({})
    expect(out.misses).toEqual([])
    expect(out.bossesRubric).toEqual({})
  })
  it('filters invalid depths (1..5)', () => {
    const out = migrateProgress({ lessonsSeen: { 'w-core': [1, 99, 0, 6] } }, 1)
    expect(out.lessonsSeen['w-core']).toEqual([1])
  })
})

describe('coveragePct and isLessonSeen', () => {
  it('coverage across 12*5', () => {
    const s = migrateProgress({ lessonsSeen: { 'a-core': [1, 2, 3], 'b-core': [1] } }, 0)
    expect(coveragePct(s)).toBe(Math.round((4 / 60) * 100))
  })
  it('isLessonSeen', () => {
    const s = migrateProgress({ lessonsSeen: { 'w-core': [2] } }, 0)
    expect(isLessonSeen(s, 'w-core', 2)).toBe(true)
    expect(isLessonSeen(s, 'w-core', 1)).toBe(false)
    expect(isLessonSeen(s, 'missing', 1)).toBe(false)
  })
  it('full coverage 100', () => {
    const all: Record<string, number[]> = {}
    for (let i = 0; i < 12; i++) all[`w${i}-core`] = [1, 2, 3, 4, 5]
    const s = migrateProgress({ lessonsSeen: all }, 0)
    expect(coveragePct(s)).toBe(100)
  })
})
