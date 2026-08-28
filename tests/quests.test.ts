import { describe, expect, it } from 'vitest'
import {
  emptyDayCounters,
  evaluateQuests,
  generateQuests,
  mergeDayCounters,
} from '../src/game/progression/quests'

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
  it('completes a quest when its counter meets the target', () => {
    const quests = generateQuests('2026-08-21')
    const answers = quests.find((q) => q.metric === 'answers')
    if (!answers) return
    const done = evaluateQuests(quests, {
      ...emptyDayCounters(),
      answers: answers.target,
    })
    expect(done.map((q) => q.id)).toContain(answers.id)
  })
})

describe('mergeDayCounters', () => {
  it('sums two {lessons:1} events to complete a target-2 quest', () => {
    const afterOne = mergeDayCounters(emptyDayCounters(), { ...emptyDayCounters(), lessons: 1 })
    const afterTwo = mergeDayCounters(afterOne, { ...emptyDayCounters(), lessons: 1 })
    expect(afterTwo.lessons).toBe(2)
    const q = { id: 'd:lessons-2', title: 'Finish 2 lessons', metric: 'lessons' as const, target: 2 }
    expect(evaluateQuests([q], afterOne)).toEqual([])
    expect(evaluateQuests([q], afterTwo).map((x) => x.id)).toContain(q.id)
  })

  it('takes MAX for maxDepth so 2+3 is 3, not 5', () => {
    const merged = mergeDayCounters(
      { ...emptyDayCounters(), maxDepth: 2 },
      { ...emptyDayCounters(), maxDepth: 3 },
    )
    expect(merged.maxDepth).toBe(3)
    const depth4 = { id: 'd:maxDepth-4', title: 'Clear a depth-4 node or higher', metric: 'maxDepth' as const, target: 4 }
    const depth3 = { id: 'd:maxDepth-3', title: 'Clear a depth-3 node or higher', metric: 'maxDepth' as const, target: 3 }
    expect(evaluateQuests([depth4], merged)).toEqual([])
    expect(evaluateQuests([depth3], merged).map((x) => x.id)).toContain(depth3.id)
  })

  it('keeps reviews independent of answers while summing each', () => {
    const merged = mergeDayCounters(
      { ...emptyDayCounters(), answers: 10, reviews: 1 },
      { ...emptyDayCounters(), answers: 5, reviews: 2 },
    )
    expect(merged.answers).toBe(15)
    expect(merged.reviews).toBe(3)
    const q = { id: 'd:reviews-3', title: 'Review 3 missed questions', metric: 'reviews' as const, target: 3 }
    expect(evaluateQuests([q], { ...merged, reviews: 2 })).toEqual([])
    expect(evaluateQuests([q], merged).map((x) => x.id)).toContain(q.id)
  })
})

describe('review quest metric', () => {
  it('pool contains a real reviews-metric quest', async () => {
    const { POOL } = await import('../src/game/progression/quests')
    expect(POOL.some((q) => q.metric === 'reviews')).toBe(true)
    // placeholder must be gone: no reviews-titled quest counted as plain answers
    const fake = POOL.find((q) => q.title.toLowerCase().includes('review'))
    expect(fake?.metric).toBe('reviews')
  })

  it('reviews counter gates completion independently of answers', async () => {
    const { evaluateQuests } = await import('../src/game/progression/quests')
    const q = { id: 'd:reviews-3', title: 'Review 3 missed questions', metric: 'reviews' as const, target: 3 }
    const base = { answers: 99, correct: 99, xp: 99, lessons: 9, maxDepth: 9 }
    expect(evaluateQuests([q], { ...base, reviews: 2 })).toEqual([])
    expect(evaluateQuests([q], { ...base, reviews: 3 }).map((x) => x.id)).toContain(q.id)
  })
})
