import { describe, expect, it } from 'vitest'
import { lookupRerankScores, rerankCandidates } from '../../src/game/engine/retrieval/rerank'

const input = [
  { id: 'runbook-err', score: 1.4 },
  { id: 'faq-error', score: 0.2 },
]

describe('rerankCandidates', () => {
  it('leaves the list unchanged when a candidate has no score', () => {
    const missing = rerankCandidates(input, { 'runbook-err': 0.1 })
    expect(missing.reranked).toBe(false)
    expect(missing.hits).toEqual(input)
    expect(missing.hits).not.toBe(input)

    const absent = rerankCandidates(input, undefined)
    expect(absent.reranked).toBe(false)
    expect(absent.hits).toEqual(input)
  })

  it('blends the retrieval and precomputed scores when every candidate has one', () => {
    const scores = new Map<string, number>([
      ['runbook-err', 0.1],
      ['faq-error', 0.9],
    ])
    const result = rerankCandidates(input, scores)
    expect(result.reranked).toBe(true)
    expect(result.hits).toEqual([
      { id: 'runbook-err', score: 1 },
      { id: 'faq-error', score: 1 },
    ])
    expect(input[0]?.score).toBe(1.4)
  })

  it('keeps useful retrieval evidence when cross-encoder scores disagree', () => {
    const result = rerankCandidates([
      { id: 'retrieval-first', score: 1 },
      { id: 'balanced', score: 0.5 },
      { id: 'cross-first', score: 0 },
    ], {
      'retrieval-first': 0,
      balanced: 0.8,
      'cross-first': 1,
    })
    expect(result.reranked).toBe(true)
    expect(result.hits.map((hit) => hit.id)).toEqual(['balanced', 'retrieval-first', 'cross-first'])
  })

  it('treats a stored zero as a real score', () => {
    const equalRetrieval = input.map((hit) => ({ ...hit, score: 1 }))
    const result = rerankCandidates(equalRetrieval, { 'runbook-err': 0, 'faq-error': 0.4 })
    expect(result.reranked).toBe(true)
    expect(result.hits[0]?.id).toBe('faq-error')
  })
})

describe('lookupRerankScores', () => {
  it('reads queryId to docId scores from a record or a map', () => {
    const record = { 'q-err': { 'runbook-err': 0.2, 'faq-error': 0.8 } }
    expect(lookupRerankScores(record, 'q-err')).toEqual({ 'runbook-err': 0.2, 'faq-error': 0.8 })
    expect(lookupRerankScores(record, 'missing')).toBeUndefined()

    const table = new Map<string, ReadonlyMap<string, number>>([
      ['q-err', new Map([['faq-error', 0.8]])],
    ])
    expect(lookupRerankScores(table, 'q-err')).toEqual(new Map([['faq-error', 0.8]]))
  })
})
