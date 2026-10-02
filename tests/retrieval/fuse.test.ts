import { describe, expect, it } from 'vitest'
import { linearAlpha, rrf } from '../../src/game/engine/retrieval/fuse'

describe('rrf', () => {
  it('merges two lists and a doc ranked 1 on both beats a doc ranked 1 on only one', () => {
    const k = 60
    const fused = rrf(
      [
        [
          { id: 'both', score: 3 },
          { id: 'tail', score: 1 },
        ],
        [
          { id: 'both', score: 4 },
          { id: 'tail', score: 2 },
        ],
      ],
      k,
    )
    const only = rrf([[{ id: 'only', score: 10 }], []], k)
    const bothScore = fused.find((hit) => hit.id === 'both')?.score ?? 0
    const onlyScore = only[0]?.score ?? 0
    expect(fused[0]?.id).toBe('both')
    expect(bothScore).toBeCloseTo(1 / (k + 1) + 1 / (k + 1), 8)
    expect(onlyScore).toBeCloseTo(1 / (k + 1), 8)
    expect(bothScore).toBeGreaterThan(onlyScore)
    expect(fused.find((hit) => hit.id === 'tail')?.score).toBeCloseTo(1 / (k + 2) + 1 / (k + 2), 8)
  })

  it('uses k 60 by default and lets the caller set k', () => {
    const lists = [[{ id: 'a', score: 1 }]]
    expect(rrf(lists)[0]?.score).toBeCloseTo(1 / 61, 8)
    expect(rrf(lists, 10)[0]?.score).toBeCloseTo(1 / 11, 8)
  })

  it('gives a missing list a contribution of 0 and keeps the best rank', () => {
    const fused = rrf(
      [
        [
          { id: 'a', score: 5 },
          { id: 'a', score: 1 },
          { id: 'b', score: 1 },
        ],
        [{ id: 'c', score: 1 }],
      ],
      60,
    )
    expect(fused.find((hit) => hit.id === 'b')?.score).toBeCloseTo(1 / 62, 8)
    expect(fused.find((hit) => hit.id === 'c')?.score).toBeCloseTo(1 / 61, 8)
    expect(fused.find((hit) => hit.id === 'a')?.score).toBeCloseTo(1 / 61, 8)
  })
})

describe('linearAlpha', () => {
  const dense = [
    { id: 'a', score: 0.2 },
    { id: 'b', score: 0.9 },
  ]
  const keyword = [
    { id: 'a', score: 10 },
    { id: 'b', score: 1 },
  ]

  it('follows the dense order at alpha 1 and the keyword order at alpha 0', () => {
    const denseWins = linearAlpha(dense, keyword, 1)
    const keywordWins = linearAlpha(dense, keyword, 0)
    expect(denseWins.map((hit) => hit.id)).toEqual(['b', 'a'])
    expect(keywordWins.map((hit) => hit.id)).toEqual(['a', 'b'])
    expect(denseWins[0]?.score).toBeCloseTo(1, 8)
    expect(denseWins[1]?.score).toBeCloseTo(0, 8)
    expect(keywordWins[0]?.score).toBeCloseTo(1, 8)
    expect(keywordWins[1]?.score).toBeCloseTo(0, 8)
  })

  it('min-max normalises each list and treats a missing list as 0', () => {
    const mixed = linearAlpha(
      [{ id: 'only-dense', score: 4 }],
      [{ id: 'only-keyword', score: 8 }],
      0.25,
    )
    const byId = new Map(mixed.map((hit) => [hit.id, hit.score]))
    expect(byId.get('only-dense')).toBeCloseTo(0.25, 8)
    expect(byId.get('only-keyword')).toBeCloseTo(0.75, 8)
  })
})
