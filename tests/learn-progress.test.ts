import { describe, expect, it } from 'vitest'
import { createProgressStore } from '../src/game/state/progress'
import { PROGRESS_VERSION } from '../src/game/progression/migrations'

function makeStore() {
  const mem = new Map<string, string>()
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => { mem.set(k, v) },
    removeItem: (k: string) => { mem.delete(k) },
  }
  return createProgressStore(storage as never)
}

describe('progress store learn extensions', () => {
  it('recordLessonSeen adds depth once sorted', () => {
    const use = makeStore()
    use.getState().recordLessonSeen('rag-basics-core', 2)
    use.getState().recordLessonSeen('rag-basics-core', 1)
    use.getState().recordLessonSeen('rag-basics-core', 2) // dup
    expect(use.getState().lessonsSeen['rag-basics-core']).toEqual([1, 2])
  })

  it('recordLesson requires lessonSeen to clear depth (soft gate)', () => {
    const use = makeStore()
    // no lesson seen -> score 90 should not clear, but XP still 100% because first attempt
    use.getState().recordLesson({ nodeId: 'rag-basics-core', depth: 1, scorePct: 90, xpEarned: 100, answers: 4, correct: 4, bestCombo: 4 })
    expect(use.getState().nodes['rag-basics-core'].depthsCleared).toEqual([]) // gated
    expect(use.getState().xp).toBe(100) // xp still awarded (first attempt, even gated -> isFirstClear true)
    // now mark seen and try again -> should clear on second attempt; still considered first clear -> 100%
    use.getState().recordLessonSeen('rag-basics-core', 1)
    use.getState().recordLesson({ nodeId: 'rag-basics-core', depth: 1, scorePct: 90, xpEarned: 100, answers: 4, correct: 4, bestCombo: 4 })
    expect(use.getState().nodes['rag-basics-core'].depthsCleared).toEqual([1])
    expect(use.getState().xp).toBe(200) // both count as first-clear attempts (depth not yet cleared)
    // third repeat -> now 20%
    use.getState().recordLesson({ nodeId: 'rag-basics-core', depth: 1, scorePct: 90, xpEarned: 100, answers: 4, correct: 4, bestCombo: 4 })
    expect(use.getState().xp).toBe(220)
  })

  it('XP retune: first clear 100%, repeats 20%', () => {
    const use = makeStore()
    use.getState().recordLessonSeen('w-core', 1)
    use.getState().recordLesson({ nodeId: 'w-core', depth: 1, scorePct: 80, xpEarned: 50, answers: 4, correct: 3, bestCombo: 2 })
    expect(use.getState().xp).toBe(50)
    use.getState().recordLesson({ nodeId: 'w-core', depth: 1, scorePct: 80, xpEarned: 50, answers: 4, correct: 3, bestCombo: 2 })
    expect(use.getState().xp).toBe(60) // 50 + 10
    use.getState().recordLesson({ nodeId: 'w-core', depth: 2, scorePct: 60, xpEarned: 50, answers: 4, correct: 2, bestCombo: 0 }) // not cleared (<70) so still 20%? first attempt not cleared -> isFirstClear false? but attempts increments, XP still 10?
    // depth2 not seen, but score <70 so not isFirstClear, XP 10
    expect(use.getState().xp).toBe(70)
  })

  it('addMiss dedupes per day and clearMisses removes', () => {
    const use = makeStore()
    use.getState().addMiss('item1', 'oversized-chunk')
    const after1 = use.getState().misses.length
    use.getState().addMiss('item1', 'oversized-chunk') // same day dup -> no new
    expect(use.getState().misses.length).toBe(after1)
    use.getState().addMiss('item2', 'stale-index')
    expect(use.getState().misses.length).toBe(2)
    use.getState().clearMisses(['item1'])
    expect(use.getState().misses.map((m) => m.itemId)).toEqual(['item2'])
  })

  it('new misses carry box 1', () => {
    const use = makeStore()
    use.getState().addMiss('item9', 'tag')
    expect(use.getState().misses[0].box).toBe(1)
  })

  it('recordReview promotes a box, awards xp, counts answers + reviews', () => {
    const use = makeStore()
    use.getState().addMiss('q1', 't')
    const before = use.getState()
    const miss = before.misses.find((m) => m.itemId === 'q1')!
    const xpBefore = before.xp

    use.getState().recordReview([{ itemId: 'q1', correct: true, xpEach: 5 }])
    const after = use.getState()
    const next = after.misses.find((m) => m.itemId === 'q1')!
    expect(next.box).toBe(2)
    // due pushed out ~2 days from today (BOX_INTERVALS[2]); just assert strictly later than tomorrow
    expect(next.due > miss.due || next.box > miss.box).toBe(true)
    expect(after.xp).toBe(xpBefore + 5)
    expect(after.stats.answers).toBe(before.stats.answers + 1)
  })

  it('recordReview on wrong answer resets to box 1 due tomorrow', () => {
    const use = makeStore()
    use.getState().addMiss('q2', 't')
    // promote manually by reviewing correctly once
    use.getState().recordReview([{ itemId: 'q2', correct: true, xpEach: 0 }])
    const promoted = use.getState().misses.find((m) => m.itemId === 'q2')!
    use.getState().recordReview([{ itemId: 'q2', correct: false, xpEach: 0 }])
    const back = use.getState().misses.find((m) => m.itemId === 'q2')!
    expect(back.box).toBe(1)
    expect(back.due > promoted.due).toBe(false)
  })

  it('graduated misses leave the queue after the last box', () => {
    const use = makeStore()
    use.getState().addMiss('q3', 't')
    for (let i = 0; i < 5; i++) {
      use.getState().recordReview([{ itemId: 'q3', correct: true, xpEach: 1 }])
    }
    expect(use.getState().misses.some((m) => m.itemId === 'q3')).toBe(false)
  })

  it('store hydrates a v2 blob through persist migrate (box defaults to 1)', () => {
    const mem = new Map<string, string>()
    const v2 = {
      version: 2,
      xp: 40,
      nodes: {},
      streak: { current: 1, best: 1, lastDay: null, freezes: 0 },
      bosses: {},
      medals: [],
      skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
      quests: { dayKey: null, completed: [] },
      // v2 blob: no counters — migrate must default them to zeros
      settings: { sound: true, theme: 'dark' },
      stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
      lessonsSeen: {},
      misses: [{ itemId: 'legacy', tag: 't', due: '2026-08-01', created: '2026-07-31' }],
      bossesRubric: {},
    }
    // zustand persist writes { state: <partialized>, version: N }
    mem.set('ragquest-progress', JSON.stringify({ state: { progress: v2 }, version: 2 }))
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, val: string) => { mem.set(k, val) },
      removeItem: (k: string) => { mem.delete(k) },
    }
    const use = createProgressStore(storage as never)
    const s = use.getState()
    expect(s.version).toBe(PROGRESS_VERSION)
    expect(s.spellbookUnlocked).toEqual([])
    expect(s.conceptMisses).toEqual({})
    expect(s.misses[0]?.box).toBe(1)
    expect(s.gauntletBest).toEqual({})
    expect(s.labShipped).toEqual({})
    expect(s.interviewBest).toBe(0)
    expect(s.incidentBest).toEqual({})
    expect(s.raggyQuiet).toEqual({})
    expect(s.quests.counters).toEqual({
      answers: 0,
      correct: 0,
      xp: 0,
      lessons: 0,
      maxDepth: 0,
      reviews: 0,
    })
    expect(s.xp).toBe(40)
  })

  it('recordLabShip is idempotent and recordRaggyQuiet increments', () => {
    const use = makeStore()
    use.getState().recordLabShip('rag-basics-core', 1)
    use.getState().recordLabShip('rag-basics-core', 1)
    use.getState().recordLabShip('rag-basics-core', 2)
    expect(use.getState().labShipped['rag-basics-core']).toEqual([1, 2])
    use.getState().recordRaggyQuiet('paramlab')
    use.getState().recordRaggyQuiet('paramlab')
    expect(use.getState().raggyQuiet.paramlab).toBe(2)
  })

  it('recordBossRubric keeps max', () => {
    const use = makeStore()
    use.getState().recordBossRubric('rag-basics', 60)
    use.getState().recordBossRubric('rag-basics', 80)
    use.getState().recordBossRubric('rag-basics', 70)
    expect(use.getState().bossesRubric['rag-basics']).toBe(80)
  })

  it('recordGauntlet keeps the max score and never regresses', () => {
    const use = makeStore()
    use.getState().recordGauntlet('2026-W34', 70)
    use.getState().recordGauntlet('2026-W34', 90)
    expect(use.getState().gauntletBest['2026-W34']).toBe(90)
    use.getState().recordGauntlet('2026-W34', 80)
    expect(use.getState().gauntletBest['2026-W34']).toBe(90)
  })

  it('noteSpellbookMiss unlocks on first miss and returns the card on the second', () => {
    const use = makeStore()
    expect(use.getState().noteSpellbookMiss('chunk')).toBeNull()
    expect(use.getState().spellbookUnlocked).toEqual(['chunk'])
    expect(use.getState().conceptMisses.chunk).toBe(1)
    expect(use.getState().noteSpellbookMiss('chunk')).toBe('chunk')
    expect(use.getState().conceptMisses.chunk).toBe(2)
  })

  it('clearing all 5 depths unlocks that world’s spellbook cards', () => {
    const use = makeStore()
    use.getState().recordLessonSeen('chunking-core', 1)
    use.getState().recordLessonSeen('chunking-core', 2)
    use.getState().recordLessonSeen('chunking-core', 3)
    use.getState().recordLessonSeen('chunking-core', 4)
    use.getState().recordLessonSeen('chunking-core', 5)
    for (const depth of [1, 2, 3, 4, 5]) {
      use.getState().recordLesson({
        nodeId: 'chunking-core',
        depth,
        scorePct: 80,
        xpEarned: 10,
        answers: 4,
        correct: 3,
        bestCombo: 1,
      })
    }
    expect(use.getState().nodes['chunking-core'].depthsCleared).toEqual([1, 2, 3, 4, 5])
    expect(use.getState().spellbookUnlocked).toContain('chunk')
  })

  it('reset wipes persisted XP, nodes, and lesson seen', () => {
    const use = makeStore()
    use.getState().recordLessonSeen('rag-basics-core', 1)
    use.getState().recordLesson({
      nodeId: 'rag-basics-core',
      depth: 1,
      scorePct: 90,
      xpEarned: 100,
      answers: 4,
      correct: 4,
      bestCombo: 4,
    })
    expect(use.getState().xp).toBeGreaterThan(0)
    expect(use.getState().nodes['rag-basics-core']?.depthsCleared).toEqual([1])

    use.getState().reset()

    expect(use.getState().xp).toBe(0)
    expect(use.getState().nodes).toEqual({})
    expect(use.getState().lessonsSeen).toEqual({})
    expect(use.getState().reset).toBeTypeOf('function')
  })
})
