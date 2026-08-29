import { describe, expect, it } from 'vitest'
import { grade, isCorrect, passed, type Response } from '../src/game/engine/scoring'
import type { BucketsItem, ClozeItem, StagesItem } from '../src/content/schema'

const buckets: BucketsItem = {
  id: 'x.b1.q1', worldId: 'x', depth: 1, kind: 'quiz', format: 'buckets',
  prompt: 'Sort the symptoms.', explanation: 'e.',
  buckets: [{ label: 'Retrieval broke' }, { label: 'Generation broke' }],
  chips: [
    { label: 'Gold chunk never surfaces in top-k', to: 0 },
    { label: 'Answer contradicts the cited passage', to: 1 },
    { label: 'Index missing recent docs', to: 0 },
    { label: 'Fluent claim absent from context', to: 1 },
    { label: 'Perfect context, wrong conclusion', to: 1 },
  ],
  xpBase: 20,
}

const cloze: ClozeItem = {
  id: 'x.b2.q1', worldId: 'x', depth: 2, kind: 'quiz', format: 'cloze',
  prompt: 'Complete the rule of thumb.', explanation: 'e.',
  template: 'Gold fact missing from context? ___ broke. Fluent claim absent from context? ___ broke.',
  options: ['retrieval', 'generation', 'chunking'],
  answers: [0, 1],
  xpBase: 18,
}

const stages: StagesItem = {
  id: 'x.b3.q1', worldId: 'x', depth: 1, kind: 'quiz', format: 'stages',
  prompt: 'Put the RAG pipeline stages in order.', explanation: 'e.',
  xpBase: 20,
}

describe('buckets grading', () => {
  it('passes when every chip is sorted correctly', () => {
    expect(isCorrect(buckets, { 0: 0, 1: 1, 2: 0, 3: 1, 4: 1 })).toBe(true)
  })
  it('fails on any misplaced chip', () => {
    expect(isCorrect(buckets, { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1 })).toBe(false)
  })
  it('fails when chips are unsorted (missing entries)', () => {
    expect(isCorrect(buckets, {})).toBe(false)
    expect(isCorrect(buckets, undefined)).toBe(false)
  })
})

describe('cloze grading', () => {
  it('passes when every blank has the right bank word', () => {
    expect(isCorrect(cloze, [0, 1])).toBe(true)
  })
  it('fails on any wrong blank or missing blanks', () => {
    expect(isCorrect(cloze, [1, 1])).toBe(false)
    expect(isCorrect(cloze, [0])).toBe(false)
    expect(isCorrect(cloze, null)).toBe(false)
  })
})

describe('fractional grade for buckets and cloze', () => {
  it('scores buckets as chips in the right bucket', () => {
    expect(grade(buckets, { 0: 0, 1: 1, 2: 0, 3: 1, 4: 1 })).toBe(1)
    expect(grade(buckets, { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1 })).toBe(0.8)
    expect(passed(buckets, { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1 })).toBe(true)
    expect(grade(buckets, { 0: 0, 1: 0, 2: 0, 3: 0, 4: 1 })).toBe(0.6)
    expect(passed(buckets, { 0: 0, 1: 0, 2: 0, 3: 0, 4: 1 })).toBe(false)
  })
  it('scores cloze as the fraction of blanks', () => {
    expect(grade(cloze, [0, 1])).toBe(1)
    expect(grade(cloze, [0, 0])).toBe(0.5)
    expect(passed(cloze, [0, 0])).toBe(false)
  })
})

describe('stages grading', () => {
  it('accepts the canonical pipeline order', () => {
    const canonical: Response = ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval']
    expect(isCorrect(stages, canonical)).toBe(true)
  })
  it('rejects any other order and non-arrays', () => {
    expect(isCorrect(stages, ['retrieve', 'ingest', 'embed', 'rerank', 'generate', 'eval'])).toBe(false)
    expect(isCorrect(stages, 'ingest')).toBe(false)
  })
  it('grades optional custom steps instead of the canonical six', () => {
    const queryTime: StagesItem = {
      ...stages,
      id: 'x.b3.q2',
      steps: ['embed', 'retrieve', 'rerank', 'generate', 'eval'],
    }
    expect(isCorrect(queryTime, ['embed', 'retrieve', 'rerank', 'generate', 'eval'])).toBe(true)
    expect(isCorrect(queryTime, ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval'])).toBe(false)
  })
})
