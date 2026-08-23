import { describe, expect, it } from 'vitest'
import { createProgressStore } from '../src/game/state/progress'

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

  it('recordBossRubric keeps max', () => {
    const use = makeStore()
    use.getState().recordBossRubric('rag-basics', 60)
    use.getState().recordBossRubric('rag-basics', 80)
    use.getState().recordBossRubric('rag-basics', 70)
    expect(use.getState().bossesRubric['rag-basics']).toBe(80)
  })
})
