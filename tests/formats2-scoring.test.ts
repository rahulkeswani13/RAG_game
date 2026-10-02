import { describe, expect, it } from 'vitest'
import { grade, isCorrect, passed } from '../src/game/engine/scoring'
import type { HuntItem, JudgeItem, QueryLabItem, ScatterItem } from '../src/content/schema'

const hunt: HuntItem = {
  id: 'w.d3.q20', worldId: 'w', depth: 3, kind: 'quiz', format: 'hunt',
  prompt: 'One claim below is NOT supported by the retrieved context. Click it.',
  context: ['The 2026 Pro plan costs $40/month.', 'The Pro plan includes priority support.'],
  claims: ['Pro costs $40/month', 'Pro includes priority support', 'Pro includes a free custom domain'],
  badIndex: 2,
  xpBase: 26,
  explanation: 'Nothing in the context mentions domains.',
}

const judge: JudgeItem = {
  id: 'w.d3.q21', worldId: 'w', depth: 3, kind: 'quiz', format: 'judge',
  prompt: 'Which answer is better grounded in the context?',
  context: 'Refunds process in 5 business days.',
  answerA: 'Refunds take 5 business days.',
  answerB: 'Refunds take 24 hours.',
  better: 'A',
  why: 'B contradicts the stated timeline.',
  xpBase: 22,
  explanation: 'Grounding beats fluency.',
}

const query: QueryLabItem = {
  id: 'w.d2.q20', worldId: 'w', depth: 2, kind: 'quiz', format: 'querylab',
  prompt: 'Rewrite "refund slow ??" so retrieval finds the refund SLA policy.',
  goldTerms: ['refund', 'sla', 'timeline'],
  minCoverage: 2,
  antiTerms: ['??'],
  xpBase: 25,
  explanation: 'Name the artifact (SLA) and the attribute (timeline).',
}

const scatter: ScatterItem = {
  id: 'w.d2.q21', worldId: 'w', depth: 2, kind: 'quiz', format: 'scatter',
  prompt: 'Pin each doc where it belongs on the concept map.',
  chips: [
    { label: 'Refund policy', gx: 1, gy: 1 },
    { label: 'API auth guide', gx: 6, gy: 2 },
    { label: 'SLA timeline', gx: 1, gy: 3 },
  ],
  tolerance: 1,
  xpBase: 24,
  explanation: 'Similar docs cluster.',
}

describe('hunt grading', () => {
  it('passes only for the unsupported claim index', () => {
    expect(isCorrect(hunt, 2)).toBe(true)
    expect(isCorrect(hunt, 0)).toBe(false)
    expect(isCorrect(hunt, '2')).toBe(false)
    expect(isCorrect(hunt, null)).toBe(false)
  })
})

describe('judge grading', () => {
  it('passes for the better answer side', () => {
    expect(isCorrect(judge, 'A')).toBe(true)
    expect(isCorrect(judge, 'B')).toBe(false)
    expect(isCorrect(judge, 'a')).toBe(false)
  })
})

describe('querylab grading', () => {
  it('passes when enough gold terms appear', () => {
    expect(isCorrect(query, 'what is the refund sla timeline for teams')).toBe(true) // 3/3
    expect(isCorrect(query, 'refund SLA policy')).toBe(true) // 2/3 meets minCoverage
  })
  it('fails on too few covered terms, case-insensitively otherwise', () => {
    expect(isCorrect(query, 'how do refunds work')).toBe(false) // 1/3
    expect(isCorrect(query, '')).toBe(false)
    expect(isCorrect(query, null)).toBe(false)
  })
  it('fails when an anti-term appears even with coverage', () => {
    expect(isCorrect(query, 'refund sla timeline ??')).toBe(false)
  })
  it('passes on minCoverage even when grade is below 0.8', () => {
    expect(grade(query, 'refund SLA policy')).toBeCloseTo(2 / 3)
    expect(passed(query, 'refund SLA policy')).toBe(true)
  })
  it('grades hunt and judge as binary 0 or 1', () => {
    expect(grade(hunt, 2)).toBe(1)
    expect(grade(hunt, 0)).toBe(0)
    expect(grade(judge, 'A')).toBe(1)
    expect(grade(judge, 'B')).toBe(0)
    expect(passed(hunt, 2)).toBe(true)
    expect(passed(judge, 'B')).toBe(false)
  })
})

describe('scatter grading', () => {
  const placed = (over: Array<[number, number, number, number]>) =>
    Object.fromEntries(over.map(([chip, gx, gy]) => [chip, { gx, gy }]))

  it('passes when the relative concept groups are right anywhere on the empty grid', () => {
    expect(isCorrect(scatter, placed([[0, 1, 1], [1, 6, 2], [2, 1, 3]]))).toBe(true)
    expect(isCorrect(scatter, placed([[0, 2, 2], [1, 7, 3], [2, 2, 4]]))).toBe(true)
    expect(isCorrect(scatter, placed([[0, 6, 4], [1, 0, 0], [2, 6, 2]]))).toBe(true)
  })
  it('fails when related chips are split, unrelated chips are grouped, or a chip is missing', () => {
    expect(isCorrect(scatter, placed([[0, 5, 5], [1, 6, 2], [2, 1, 3]]))).toBe(false)
    expect(isCorrect(scatter, placed([[0, 1, 1], [1, 2, 1], [2, 1, 3]]))).toBe(false)
    expect(isCorrect(scatter, {})).toBe(false)
    expect(isCorrect(scatter, undefined)).toBe(false)
  })
  it('scores scatter as the fraction of correct pair relationships', () => {
    expect(grade(scatter, placed([[0, 1, 1], [1, 6, 2], [2, 1, 3]]))).toBe(1)
    expect(grade(scatter, placed([[0, 5, 5], [1, 6, 2], [2, 1, 3]]))).toBeCloseTo(2 / 3)
    expect(passed(scatter, placed([[0, 5, 5], [1, 6, 2], [2, 1, 3]]))).toBe(false)
  })
})
