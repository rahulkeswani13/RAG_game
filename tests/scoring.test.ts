import { describe, expect, it } from 'vitest'
import type { QuizItem } from '../src/content/schema'
import {
  advanceCombo,
  applyCombo,
  comboMultiplier,
  comboXp,
  grade,
  isCorrect,
  passed,
  type ComboState,
} from '../src/game/engine/scoring'
import type { QueryLabItem } from '../src/content/schema'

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

const matching4: QuizItem = {
  ...mcq,
  id: 'w.d1.q4b',
  format: 'matching',
  pairs: [
    { left: 'recall', right: 'coverage' },
    { left: 'faithfulness', right: 'grounding' },
    { left: 'latency', right: 'speed' },
    { left: 'cost', right: 'spend' },
  ],
} as QuizItem

const querylab: QueryLabItem = {
  kind: 'quiz',
  format: 'querylab',
  id: 'w.d2.q20',
  worldId: 'w',
  depth: 2,
  prompt: 'Rewrite the query so retrieval finds the refund SLA.',
  explanation: 'Name the artifact and the attribute.',
  xpBase: 25,
  goldTerms: ['refund', 'sla', 'timeline'],
  minCoverage: 2,
  antiTerms: ['??'],
}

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

describe('applyCombo', () => {
  it('awards ×1 on the 1st and 2nd hits, ×2 on the 3rd, ×3 on the 6th', () => {
    let c: ComboState = { streak: 0 }
    const first = applyCombo(c, true, 10)
    expect(first.combo.streak).toBe(1)
    expect(first.xp).toBe(10)
    c = first.combo
    const second = applyCombo(c, true, 10)
    expect(second.combo.streak).toBe(2)
    expect(second.xp).toBe(10)
    c = second.combo
    const third = applyCombo(c, true, 10)
    expect(third.combo.streak).toBe(3)
    expect(third.xp).toBe(20)
    c = third.combo
    c = applyCombo(c, true, 10).combo // 4
    c = applyCombo(c, true, 10).combo // 5
    const sixth = applyCombo(c, true, 10)
    expect(sixth.combo.streak).toBe(6)
    expect(sixth.xp).toBe(30)
  })

  it('resets combo and awards 0 XP on a wrong answer', () => {
    const hit = applyCombo({ streak: 5 }, false, 10)
    expect(hit.combo.streak).toBe(0)
    expect(hit.xp).toBe(0)
  })
})

describe('grade', () => {
  it('scores binary formats as 1 or 0', () => {
    expect(grade(mcq, 1)).toBe(1)
    expect(grade(mcq, 0)).toBe(0)
    expect(grade(multi, [2, 0])).toBe(1)
    expect(grade(multi, [0])).toBe(0)
  })

  it('scores matching as the fraction of identity pairs', () => {
    expect(grade(matching4, { 0: 0, 1: 1, 2: 2, 3: 0 })).toBe(0.75)
    expect(grade(matching4, { 0: 0, 1: 1, 2: 2, 3: 3 })).toBe(1)
    expect(grade(matching, { 0: 0 })).toBe(0.5)
  })

  it('scores ordering as the fraction of indices in the right place', () => {
    expect(grade(ordering, [1, 3, 0, 2])).toBe(1)
    expect(grade(ordering, [1, 3, 0, 0])).toBe(0.75)
    expect(grade(ordering, [1, 0, 3, 0])).toBe(0.25)
  })

  it('scores querylab as covered/goldTerms, or 0 on anti-terms / too short', () => {
    expect(grade(querylab, 'refund sla timeline')).toBe(1)
    expect(grade(querylab, 'refund SLA policy')).toBeCloseTo(2 / 3)
    expect(grade(querylab, 'how do refunds work')).toBeCloseTo(1 / 3)
    expect(grade(querylab, 'refund sla timeline ??')).toBe(0)
    expect(grade(querylab, 'ab')).toBe(0)
  })
})

describe('passed', () => {
  it('rejects matching 3/4 and accepts 4/4', () => {
    expect(passed(matching4, { 0: 0, 1: 1, 2: 2, 3: 0 })).toBe(false)
    expect(grade(matching4, { 0: 0, 1: 1, 2: 2, 3: 0 })).toBe(0.75)
    expect(passed(matching4, { 0: 0, 1: 1, 2: 2, 3: 3 })).toBe(true)
  })

  it('rejects ordering 3/4 and accepts a perfect order', () => {
    expect(passed(ordering, [1, 3, 0, 0])).toBe(false)
    expect(grade(ordering, [1, 3, 0, 0])).toBe(0.75)
    expect(passed(ordering, [1, 3, 0, 2])).toBe(true)
  })

  it('treats querylab minCoverage as a pass even when grade is below 0.8', () => {
    const response = 'refund SLA policy'
    expect(isCorrect(querylab, response)).toBe(true)
    expect(grade(querylab, response)).toBeLessThan(0.8)
    expect(passed(querylab, response)).toBe(true)
    expect(passed(querylab, 'how do refunds work')).toBe(false)
  })

  it('uses the 0.8 bar for binary formats (same as isCorrect)', () => {
    expect(passed(mcq, 1)).toBe(true)
    expect(passed(mcq, 0)).toBe(false)
    expect(passed(multi, [0, 2])).toBe(true)
    expect(passed(multi, [0])).toBe(false)
  })

  it('does not scale applyCombo XP by grade — full xpBase or zero', () => {
    const hit = applyCombo({ streak: 0 }, passed(matching4, { 0: 0, 1: 1, 2: 2, 3: 3 }), 10)
    expect(hit.xp).toBe(10)
    const miss = applyCombo({ streak: 3 }, passed(matching4, { 0: 0, 1: 1, 2: 2, 3: 0 }), 10)
    expect(miss.combo.streak).toBe(0)
    expect(miss.xp).toBe(0)
  })
})
