import { describe, expect, it } from 'vitest'
import { faithfulness, mrr, ndcgAtK, precisionAtK, recallAtK } from '../../src/game/engine/retrieval/metrics'

const ranked = ['a', 'b', 'c', 'd']
const gold = new Set(['a', 'c'])

describe('retrieval metrics', () => {
  it('matches hand-computed recall, precision, MRR, and nDCG', () => {
    // Top 3 is a, b, c. Two of two gold docs are inside, so recall@3 = 1.
    // Two of three slots are gold, so precision@3 = 2/3.
    // The first gold doc is at rank 1, so MRR = 1.
    expect(recallAtK(ranked, gold, 3)).toBeCloseTo(1, 8)
    expect(precisionAtK(ranked, gold, 3)).toBeCloseTo(2 / 3, 8)
    expect(recallAtK(ranked, gold, 1)).toBeCloseTo(0.5, 8)
    expect(precisionAtK(ranked, gold, 1)).toBe(1)
    expect(mrr(ranked, gold)).toBe(1)

    // Binary nDCG@4. Gains 1, 0, 1, 0.
    // DCG = 1/log2(2) + 1/log2(4) = 1.5
    // IDCG = 1/log2(2) + 1/log2(3) ≈ 1.6309297535714575
    // nDCG ≈ 0.9197207891481876
    expect(ndcgAtK(ranked, gold, 4)).toBeCloseTo(0.9197207891481876, 8)

    const late = ['x', 'y', 'a']
    const one = new Set(['a'])
    expect(mrr(late, one)).toBeCloseTo(1 / 3, 8)
    expect(recallAtK(late, one, 2)).toBe(0)
    expect(precisionAtK(late, one, 3)).toBeCloseTo(1 / 3, 8)
    // DCG@3 = 1/log2(4) = 0.5. One gold doc, so IDCG@3 = 1. nDCG = 0.5.
    expect(ndcgAtK(late, one, 3)).toBeCloseTo(0.5, 8)
  })

  it('divides precision by k and counts a repeated id once', () => {
    expect(precisionAtK(['a'], new Set(['a', 'b']), 4)).toBeCloseTo(0.25, 8)
    expect(recallAtK(['a'], new Set(['a', 'b']), 4)).toBeCloseTo(0.5, 8)
    expect(precisionAtK(['a', 'a', 'b'], new Set(['a']), 3)).toBeCloseTo(1 / 3, 8)
    expect(mrr(['a', 'a'], new Set(['a']))).toBe(1)
  })

  it('returns 0 when there is no gold or no cutoff', () => {
    expect(recallAtK(ranked, new Set(), 3)).toBe(0)
    expect(precisionAtK(ranked, new Set(), 3)).toBe(0)
    expect(mrr(ranked, new Set())).toBe(0)
    expect(ndcgAtK(ranked, new Set(), 3)).toBe(0)
    expect(recallAtK(ranked, gold, 0)).toBe(0)
    expect(mrr(['x'], gold)).toBe(0)
  })
})

describe('faithfulness', () => {
  it('counts only supported claims and returns 0 for an empty list', () => {
    expect(faithfulness([])).toBe(0)
    expect(
      faithfulness([
        { label: 'supported' },
        { label: 'supported' },
        { label: 'unsupported' },
        { label: 'contradicted' },
      ]),
    ).toBeCloseTo(0.5, 8)
    expect(faithfulness([{ label: 'contradicted' }])).toBe(0)
    expect(faithfulness([{ label: 'unsupported' }])).toBe(0)
  })
})
