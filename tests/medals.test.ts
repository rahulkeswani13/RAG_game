import { describe, expect, it } from 'vitest'
import { worlds } from '../src/content'
import { evaluateMedals, MEDALS } from '../src/game/progression/medals'
import type { ProgressShape } from '../src/game/progression/migrations'
import { emptyDayCounters } from '../src/game/progression/quests'

function fakeProgress(over: Partial<ProgressShape>): ProgressShape {
  return {
    version: 5,
    xp: 0,
    nodes: {},
    streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
    bosses: {},
    medals: [],
    skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
    quests: { dayKey: null, completed: [], counters: emptyDayCounters() },
    settings: { sound: true, theme: 'dark' },
    stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
    lessonsSeen: {},
    misses: [],
    bossesRubric: {},
    gauntletBest: {},
    labShipped: {},
    raggyQuiet: {},
    interviewBest: 0,
    incidentBest: {},
    ...over,
  }
}

describe('medals catalog', () => {
  it('has unique ids and at least 20 medals', () => {
    expect(MEDALS.length).toBeGreaterThanOrEqual(20)
    expect(new Set(MEDALS.map((m) => m.id)).size).toBe(MEDALS.length)
  })
})

describe('evaluateMedals', () => {
  it('awards first lesson', () => {
    const p = fakeProgress({ stats: { bestCombo: 0, lessons: 1, perfectLessons: 0, answers: 5 } })
    const earned = evaluateMedals(p)
    expect(earned).toContain('first-lesson')
  })

  it('does not re-award already owned medals', () => {
    const p = fakeProgress({
      stats: { bestCombo: 12, lessons: 3, perfectLessons: 1, answers: 40 },
      medals: ['first-lesson', 'combo-10'],
      streak: { current: 8, best: 8, lastDay: '2026-08-21', freezes: 0 },
    })
    expect(evaluateMedals(p)).not.toContain('first-lesson')
  })

  it('awards combo, streak, perfect and boss medals', () => {
    const p = fakeProgress({
      stats: { bestCombo: 10, lessons: 2, perfectLessons: 1, answers: 30 },
      streak: { current: 7, best: 7, lastDay: 'x', freezes: 0 },
      bosses: { 'rag-basics': 100 },
      nodes: { 'rag-basics-core': { depthsCleared: [1, 2], bestScore: {}, attempts: 4 } },
    })
    const earned = evaluateMedals(p)
    expect(earned).toContain('combo-10')
    expect(earned).toContain('streak-7')
    expect(earned).toContain('perfect-lesson')
    expect(earned).toContain('boss-perfect')
  })

  it('awards boss-all when every world boss scores at least 70', () => {
    expect(worlds).toHaveLength(12)
    const bosses = Object.fromEntries(worlds.map((w) => [w.world.id, 70]))
    expect(evaluateMedals(fakeProgress({ bosses }))).toContain('boss-all')
  })

  it('does not award boss-all when only 11 worlds are at 70', () => {
    const bosses = Object.fromEntries(worlds.slice(0, 11).map((w) => [w.world.id, 70]))
    expect(evaluateMedals(fakeProgress({ bosses }))).not.toContain('boss-all')
  })
})
