import { describe, expect, it } from 'vitest'
import { PROGRESS_VERSION, migrateProgress } from '../src/game/progression/migrations'
import { createProgressStore } from '../src/game/state/progress'
import { evaluateQuests, generateQuests } from '../src/game/progression/quests'
import { dayKey } from '../src/game/progression/streaks'
import { levelForXp } from '../src/game/progression/xp'

function makeStore() {
  const mem = new Map<string, string>()
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => { mem.set(k, v) },
    removeItem: (k: string) => { mem.delete(k) },
  }
  return createProgressStore(storage as never)
}

describe('migrateProgress', () => {
  it('returns fresh defaults for missing data', () => {
    const out = migrateProgress(undefined, 0)
    expect(out.version).toBe(PROGRESS_VERSION)
    expect(out.xp).toBe(0)
    expect(out.nodes).toEqual({})
    expect(out.streak).toEqual({ current: 0, best: 0, lastDay: null, freezes: 0 })
    expect(out.quests.counters).toEqual({
      answers: 0,
      correct: 0,
      xp: 0,
      lessons: 0,
      maxDepth: 0,
      reviews: 0,
    })
  })
  it('preserves known fields from an older version and fills the rest', () => {
    const out = migrateProgress(
      { xp: 250, nodes: { 'w1-core': { depthsCleared: [1], bestScore: {}, attempts: 2 } } },
      0,
    )
    expect(out.xp).toBe(250)
    expect(out.nodes['w1-core'].depthsCleared).toEqual([1])
    expect(out.streak.current).toBe(0)
    expect(out.settings.sound).toBe(true)
    expect(out.version).toBe(PROGRESS_VERSION)
  })
  it('sanitises wrong-typed fields instead of trusting storage', () => {
    const out = migrateProgress({ xp: 'lots', nodes: 'nope', streak: 7 }, 99)
    expect(out.xp).toBe(0)
    expect(out.nodes).toEqual({})
    expect(out.streak.current).toBe(0)
  })
})

describe('quest counters on the progress store', () => {
  const lesson = {
    nodeId: 'rag-basics-core',
    depth: 1,
    scorePct: 80,
    xpEarned: 10,
    answers: 4,
    correct: 3,
    bestCombo: 1,
  }

  it('two recordLesson events complete a lessons:2 quest even without a clear', () => {
    const use = makeStore()
    // lessons:1 is sent per recordLesson even when the seen-gate blocks a clear
    use.getState().recordLesson(lesson)
    use.getState().recordLesson(lesson)
    const s = use.getState()
    expect(s.nodes['rag-basics-core'].depthsCleared).toEqual([])
    expect(s.quests.counters.lessons).toBe(2)
    const q = { id: 'd:lessons-2', title: 'Finish 2 lessons', metric: 'lessons' as const, target: 2 }
    expect(evaluateQuests([q], s.quests.counters).map((x) => x.id)).toContain(q.id)
    const todayQuests = generateQuests(s.quests.dayKey ?? dayKey(new Date()))
    for (const tq of todayQuests) {
      if (tq.metric === 'lessons' && tq.target <= 2) {
        expect(s.quests.completed).toContain(tq.id)
      }
    }
  })

  it('a new dayKey resets completed and counters', () => {
    const use = makeStore()
    use.getState().recordLesson(lesson)
    expect(use.getState().quests.counters.lessons).toBe(1)
    use.setState({
      quests: {
        ...use.getState().quests,
        dayKey: '2000-01-01',
        completed: ['stale-quest'],
      },
    })
    use.getState().recordLesson(lesson)
    const s = use.getState()
    expect(s.quests.dayKey).toBe(dayKey(new Date()))
    expect(s.quests.counters.lessons).toBe(1)
    expect(s.quests.counters.answers).toBe(4)
    expect(s.quests.completed).not.toContain('stale-quest')
  })
})

describe('recordScreen', () => {
  it('writes interviewBest and awards full XP the first time', () => {
    const use = makeStore()
    use.getState().recordScreen({ scorePct: 80, xpEarned: 100, answers: 15, correct: 12 })
    const s = use.getState()
    expect(s.interviewBest).toBe(80)
    expect(s.xp).toBe(100)
    expect(s.stats.answers).toBe(15)
  })

  it('keeps the max best and 20% XP on later Screens', () => {
    const use = makeStore()
    use.getState().recordScreen({ scorePct: 80, xpEarned: 100, answers: 15, correct: 12 })
    use.getState().recordScreen({ scorePct: 60, xpEarned: 50, answers: 15, correct: 9 })
    const s = use.getState()
    expect(s.interviewBest).toBe(80)
    expect(s.xp).toBe(100 + Math.round(50 * 0.2))
  })

  it('raises interviewBest when a later Screen is better', () => {
    const use = makeStore()
    use.getState().recordScreen({ scorePct: 40, xpEarned: 10, answers: 15, correct: 6 })
    use.getState().recordScreen({ scorePct: 90, xpEarned: 40, answers: 15, correct: 14 })
    expect(use.getState().interviewBest).toBe(90)
  })
})

describe('recordIncident', () => {
  it('writes the grade and awards full XP the first time', () => {
    const use = makeStore()
    use.getState().recordIncident({ id: 'stale-index', grade: 'A', xpEarned: 24, answers: 4, correct: 4 })
    const s = use.getState()
    expect(s.incidentBest['stale-index']).toBe('A')
    expect(s.xp).toBe(24)
    expect(s.stats.answers).toBe(4)
  })

  it('keeps the better grade and 20% XP on replay', () => {
    const use = makeStore()
    use.getState().recordIncident({ id: 'stale-index', grade: 'A', xpEarned: 24, answers: 4, correct: 4 })
    use.getState().recordIncident({ id: 'stale-index', grade: 'C', xpEarned: 8, answers: 3, correct: 0 })
    const s = use.getState()
    expect(s.incidentBest['stale-index']).toBe('A')
    expect(s.xp).toBe(24 + Math.round(8 * 0.2))
  })

  it('raises a later better grade on the same id', () => {
    const use = makeStore()
    use.getState().recordIncident({ id: 'acl-leak', grade: 'C', xpEarned: 8, answers: 2, correct: 0 })
    use.getState().recordIncident({ id: 'acl-leak', grade: 'A', xpEarned: 24, answers: 4, correct: 4 })
    expect(use.getState().incidentBest['acl-leak']).toBe('A')
  })
})

describe('levelForXp', () => {
  it('starts at level 1', () => {
    expect(levelForXp(0)).toBe(1)
  })
  it('levels every 500 xp', () => {
    expect(levelForXp(499)).toBe(1)
    expect(levelForXp(500)).toBe(2)
    expect(levelForXp(1500)).toBe(4)
  })
})
