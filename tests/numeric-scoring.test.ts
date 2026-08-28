import { describe, expect, it } from 'vitest'
import { grade, isCorrect, passed } from '../src/game/engine/scoring'
import type { NumericItem } from '../src/content/schema'

describe('numeric format grading', () => {
  const item: NumericItem = {
    id: 'eval-metrics.d3.q9',
    worldId: 'eval-metrics',
    depth: 3,
    kind: 'quiz',
    format: 'numeric',
    prompt: 'A RAG check returns k=10 results; exactly 6 are relevant. Precision@10 as a percent?',
    unit: '%',
    answer: 60,
    tolerance: 0,
    placeholder: 'e.g. 55',
    xpBase: 24,
    explanation: 'Precision@k = relevant / returned = 6/10 = 60%.',
  }

  it('accepts the exact answer', () => {
    expect(isCorrect(item, 60)).toBe(true)
  })

  it('respects tolerance windows', () => {
    const ranged = { ...item, answer: 60, tolerance: 5 }
    expect(isCorrect(ranged, 57)).toBe(true)
    expect(isCorrect(ranged, 65)).toBe(true)
    expect(isCorrect(ranged, 66)).toBe(false)
    expect(isCorrect(ranged, 54.9)).toBe(false)
  })

  it('rejects non-numeric responses', () => {
    expect(isCorrect(item, 'sixty')).toBe(false)
    expect(isCorrect(item, null)).toBe(false)
    expect(isCorrect(item, [60])).toBe(false)
  })

  it('rejects NaN and infinities', () => {
    expect(isCorrect(item, Number.NaN)).toBe(false)
    expect(isCorrect(item, Infinity)).toBe(false)
  })

  it('grades numeric as binary 0 or 1', () => {
    expect(grade(item, 60)).toBe(1)
    expect(grade(item, 59)).toBe(0)
    expect(passed(item, 60)).toBe(true)
    expect(passed(item, 59)).toBe(false)
  })
})
