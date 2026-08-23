import { describe, expect, it } from 'vitest'
import { closestMedal } from '../src/game/engine/motivation'
import type { ProgressShape } from '../src/game/progression/migrations'

function prog(over: Record<string, unknown> = {}): ProgressShape {
  return {
    version: 2,
    xp: 0,
    nodes: {},
    streak: { current: 0, best: 0, freezes: 0, lastDay: null },
    bosses: {},
    medals: [],
    skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
    quests: [],
    settings: { sound: false, theme: 'dark' },
    stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
    lessonsSeen: [],
    misses: {},
    bossesRubric: {},
    ...over,
  } as unknown as ProgressShape
}

describe('closestMedal', () => {
  it('points a fresh player at First Contact with zero progress', () => {
    const r = closestMedal(prog())
    expect(r).not.toBeNull()
    expect(r!.id).toBe('first-lesson')
    expect(r!.frac).toBe(0)
    expect(r!.need).toBe(1)
    expect(r!.have).toBe(0)
  })

  it('ranks the nearest tiered medal by progress fraction', () => {
    const p = prog({ stats: { bestCombo: 4, lessons: 9, perfectLessons: 0, answers: 40 }, xp: 300 })
    const r = closestMedal(p)!
    // 9/10 lessons = 0.9 beats combo 4/5 = 0.8, answers 40/100 = 0.4, xp 300/1000=0.3
    expect(r.id).toBe('lessons-10')
    expect(r.frac).toBeCloseTo(0.9)
  })

  it('skips owned medals', () => {
    const p = prog({ stats: { bestCombo: 0, lessons: 9, perfectLessons: 0, answers: 0 } })
    ;(p.medals as string[]).push('lessons-10')
    const r = closestMedal(p)!
    expect(r.id).not.toBe('lessons-10')
  })

  it('returns null when everything is earned', () => {
    const all = [
      'first-lesson', 'lessons-10', 'lessons-50', 'perfect-lesson', 'perfect-5',
      'combo-5', 'combo-10', 'combo-20', 'streak-3', 'streak-7', 'streak-30',
      'answers-100', 'answers-500', 'xp-1000', 'xp-5000', 'depth-first',
      'depth-sweep-any', 'boss-first', 'boss-perfect', 'boss-all',
      'explorer-6', 'explorer-12',
    ]
    const p = prog({ stats: { bestCombo: 99, lessons: 99, perfectLessons: 99, answers: 9999 }, xp: 99999 })
    ;(p.medals as string[]).push(...all)
    expect(closestMedal(p)).toBeNull()
  })

  it('is deterministic', () => {
    const p = prog({ stats: { bestCombo: 2, lessons: 3, perfectLessons: 0, answers: 25 } })
    expect(closestMedal(p)).toEqual(closestMedal(p))
  })
})
