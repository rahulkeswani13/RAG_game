import { describe, expect, it } from 'vitest'
import { isResponseCorrect, sampleBossQuiz, worldMaxClearedDepth, bossScorePct, bossWon, bossRecordedScore } from '../src/game/engine/boss-quiz'
import type { WorldFile } from '../src/content/schema'

function fakeWorld(overrides: Partial<{ items: unknown[] }> = {}): WorldFile {
  const mk = (o: Record<string, unknown>) => o as never
  return {
    world: { id: 'test-world', title: 'Test', blurb: 'b', order: 1 },
    items: [
      mk({ id: 'q-mcq-1', worldId: 'test-world', depth: 1, kind: 'quiz', format: 'mcq', prompt: 'mcq one?', choices: ['a', 'b', 'c'], answerIndex: 1, explanation: 'x', xpBase: 10 }),
      mk({ id: 'q-multi-1', worldId: 'test-world', depth: 1, kind: 'quiz', format: 'multi', prompt: 'multi one?', choices: ['a', 'b', 'c'], answerIndices: [0, 2], explanation: 'x', xpBase: 10 }),
      mk({ id: 'q-ordering-1', worldId: 'test-world', depth: 1, kind: 'quiz', format: 'ordering', prompt: 'ordering one?', steps: ['s1', 's2'], correctOrder: [0, 1], explanation: 'x', xpBase: 10 }),
      mk({ id: 'q-scenario', worldId: 'test-world', depth: 1, kind: 'scenario', prompt: 'scenario?', situation: 's', options: [], explanation: 'x', xpBase: 10 }),
    ],
    ...overrides,
  } as unknown as WorldFile
}

describe('sampleBossQuiz', () => {
  it('never returns ordering/matching/scenario items even if present', () => {
    const w = fakeWorld()
    for (let seed = 0; seed < 20; seed++) {
      const out = sampleBossQuiz(w, 5, seed)
      expect(out.every((i) => i.format === 'mcq' || i.format === 'multi')).toBe(true)
    }
  })

  it('returns at most 10 unique items', () => {
    const w = fakeWorld()
    const out = sampleBossQuiz(w, 5, 7)
    const ids = new Set(out.map((i) => i.id))
    expect(out.length).toBeLessThanOrEqual(10)
    expect(ids.size).toBe(out.length)
  })

  it('is deterministic for the same seed', () => {
    const w = fakeWorld()
    expect(sampleBossQuiz(w, 5, 42).map((i) => i.id)).toEqual(sampleBossQuiz(w, 5, 42).map((i) => i.id))
  })
})

describe('isResponseCorrect', () => {
  const mcq = { format: 'mcq' as const, answerIndex: 1 }
  const multi = { format: 'multi' as const, answerIndices: [0, 2] }

  it('mcq matches by index', () => {
    expect(isResponseCorrect(mcq, 1)).toBe(true)
    expect(isResponseCorrect(mcq, 0)).toBe(false)
  })

  it('multi requires exact set match regardless of order or dupes', () => {
    expect(isResponseCorrect(multi, [0, 2])).toBe(true)
    expect(isResponseCorrect(multi, [2, 0])).toBe(true)
    expect(isResponseCorrect(multi, [0, 2, 2])).toBe(true)
    expect(isResponseCorrect(multi, [0])).toBe(false)
    expect(isResponseCorrect(multi, [0, 1, 2])).toBe(false)
  })

  it('null/undefined response is always wrong', () => {
    expect(isResponseCorrect(mcq, null)).toBe(false)
    expect(isResponseCorrect(multi, null)).toBe(false)
  })
})

describe('boss pool is world-local', () => {
  it('uses this world’s cleared depths, not a global max', () => {
    expect(worldMaxClearedDepth(undefined)).toBe(0)
    expect(worldMaxClearedDepth([])).toBe(0)
    expect(worldMaxClearedDepth([1])).toBe(1)
    expect(worldMaxClearedDepth([1, 3, 2])).toBe(3)
    expect(worldMaxClearedDepth([9, 0])).toBe(0)
  })
})

describe('boss score is percent of questions asked', () => {
  it('7/10 is a hire; a 3-life wipe never stores 70+', () => {
    expect(bossScorePct(7, 10)).toBe(70)
    expect(bossWon(7, 10)).toBe(true)
    expect(bossWon(6, 10)).toBe(false)
    expect(bossRecordedScore(7, 10, true)).toBe(70)
    expect(bossRecordedScore(7, 10, false)).toBe(69)
    expect(bossScorePct(4, 8)).toBe(50)
    expect(bossScorePct(0, 0)).toBe(0)
  })
})
