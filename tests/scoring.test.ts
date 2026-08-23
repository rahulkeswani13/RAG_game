import { describe, expect, it } from 'vitest'
import type { QuizItem } from '../src/content/schema'
import {
  advanceCombo,
  comboMultiplier,
  comboXp,
  isCorrect,
  type ComboState,
} from '../src/game/engine/scoring'

const mcq: QuizItem = {
  kind: 'quiz',
  format: 'mcq',
  id: 'w.d1.q1',
  worldId: 'w',
  depth: 1,
  prompt: 'Pick the right one for retrieval.',
  explanation: 'Retrieval fetches context before generating.',
  xpBase: 10,
  choices: ['A', 'B', 'C'],
  answerIndex: 1,
}

const multi: QuizItem = {
  ...mcq,
  id: 'w.d1.q2',
  format: 'multi',
  choices: ['A', 'B', 'C', 'D'],
  answerIndices: [0, 2],
} as QuizItem

const ordering: QuizItem = {
  ...mcq,
  id: 'w.d1.q3',
  format: 'ordering',
  steps: ['retrieve', 'chunk', 'generate', 'embed'],
  correctOrder: [1, 3, 0, 2],
} as QuizItem

const matching: QuizItem = {
  ...mcq,
  id: 'w.d1.q4',
  format: 'matching',
  pairs: [
    { left: 'l0', right: 'r1' },
    { left: 'l1', right: 'r0' },
  ],
} as QuizItem

describe('isCorrect', () => {
  it('scores mcq by index', () => {
    expect(isCorrect(mcq, 1)).toBe(true)
    expect(isCorrect(mcq, 0)).toBe(false)
  })
  it('scores multi as set equality regardless of order', () => {
    expect(isCorrect(multi, [2, 0])).toBe(true)
    expect(isCorrect(multi, [0])).toBe(false)
    expect(isCorrect(multi, [0, 2, 3])).toBe(false)
  })
  it('scores ordering as sequence equality', () => {
    expect(isCorrect(ordering, [1, 3, 0, 2])).toBe(true)
    expect(isCorrect(ordering, [3, 1, 0, 2])).toBe(false)
  })
  it('scores matching as full mapping equality', () => {
    expect(isCorrect(matching, { 0: 0, 1: 1 })).toBe(true)
    expect(isCorrect(matching, { 0: 1, 1: 0 })).toBe(false)
    expect(isCorrect(matching, { 0: 0 })).toBe(false)
  })
})

describe('combo state machine', () => {
  it('starts neutral', () => {
    const start: ComboState = { streak: 0 }
    expect(comboMultiplier(start)).toBe(1)
  })
  it('multiplier tiers at 3 and 6 consecutive correct', () => {
    let c: ComboState = { streak: 0 }
    c = advanceCombo(c, true) // 1
    c = advanceCombo(c, true) // 2
    expect(comboMultiplier(c)).toBe(1)
    c = advanceCombo(c, true) // 3
    expect(comboMultiplier(c)).toBe(2)
    for (let i = 0; i < 3; i++) c = advanceCombo(c, true) // 6
    expect(comboMultiplier(c)).toBe(3)
  })
  it('resets on wrong answer but keeps best history out of band', () => {
    let c: ComboState = { streak: 5 }
    c = advanceCombo(c, false)
    expect(c.streak).toBe(0)
    expect(comboMultiplier(c)).toBe(1)
  })
  it('scales xp with multiplier and rounds', () => {
    expect(comboXp(10, 1)).toBe(10)
    expect(comboXp(15, 2)).toBe(30)
    expect(comboXp(25, 3)).toBe(75)
    expect(comboXp(17, 3)).toBe(51)
  })
})
