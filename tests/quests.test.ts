import { describe, expect, it } from 'vitest'
import { generateQuests } from '../src/game/progression/quests'

describe('generateQuests', () => {
  it('returns exactly 3 quests', () => {
    expect(generateQuests('2026-08-21')).toHaveLength(3)
  })

  it('is deterministic for the same day', () => {
    expect(generateQuests('2026-08-21')).toEqual(generateQuests('2026-08-21'))
  })

  it('differs across most days', () => {
    const same = new Set(
      Array.from({ length: 30 }, (_, i) =>
        JSON.stringify(generateQuests(`2026-07-${String(i + 1).padStart(2, '0')}`)),
      ),
    )
    expect(same.size).toBeGreaterThan(15)
  })

  it('never repeats a quest within a day', () => {
    for (let i = 1; i < 29; i++) {
      const ids = generateQuests(`2026-06-${String(i).padStart(2, '0')}`).map((q) => q.id)
      expect(new Set(ids).size).toBe(3)
    }
  })
})

describe('evaluateQuests', () => {
  it('completes a quest when its counter meets the target', async () => {
    const { evaluateQuests } = await import('../src/game/progression/quests')
    const quests = generateQuests('2026-08-21')
    const answers = quests.find((q) => q.metric === 'answers')
    if (!answers) return
    const done = evaluateQuests(quests, {
      answers: answers.target,
      correct: 0,
      xp: 0,
      lessons: 0,
      maxDepth: 0,
    })
    expect(done.map((q) => q.id)).toContain(answers.id)
  })
})
