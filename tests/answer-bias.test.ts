import { describe, expect, it } from 'vitest'
import { worlds } from '../src/content'
import { scenarioBestIndex, type ContentItem } from '../src/content/schema'
import { choiceOrder } from '../src/game/engine/shuffle'

const FIXED_DAY = '2026-09-24'

/** True when pressing only the first displayed option is a fully correct answer. */
function firstDisplayedIsCorrect(item: ContentItem, day: string): boolean | null {
  if (item.kind === 'quiz' && item.format === 'mcq') {
    const first = choiceOrder(item.id, item.choices.length, day)[0]
    return first === item.answerIndex
  }
  if (item.kind === 'quiz' && item.format === 'multi') {
    const first = choiceOrder(item.id, item.choices.length, day)[0]
    return item.answerIndices.length === 1 && first === item.answerIndices[0]
  }
  if (item.kind === 'scenario') {
    const first = choiceOrder(item.id, item.options.length, day)[0]
    return first === scenarioBestIndex(item)
  }
  return null
}

function alwaysFirstRate(day: string): { correct: number; total: number } {
  let correct = 0
  let total = 0
  for (const world of worlds) {
    for (const item of world.items) {
      const hit = firstDisplayedIsCorrect(item, day)
      if (hit === null) continue
      total += 1
      if (hit) correct += 1
    }
  }
  return { correct, total }
}

describe('always-first bot', () => {
  it('scores 42% or less on mcq, multi, and scenario items after the daily shuffle', () => {
    const { correct, total } = alwaysFirstRate(FIXED_DAY)
    expect(total).toBeGreaterThan(50)
    expect(correct / total).toBeLessThanOrEqual(0.42)
  })
})
