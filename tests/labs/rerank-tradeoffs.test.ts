import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

let bundle: CorpusBundle

beforeAll(async () => {
  const store = createCorpusStore({
    baseUrl: '/data',
    fetcher: async (url) => {
      const file = url.split('/').at(-1) ?? ''
      return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
    },
  })
  bundle = await store.getState().load('tokens-512-o0')
})

describe('reranking work tradeoffs', () => {
  it('traces one query that needs reranking beside one that already ranks first', () => {
    const lab = getLab('reranking', 4)!
    expect(lab.kind).toBe('trace')
    expect(lab.queryIds).toEqual(['q-002', 'q-010'])
    expect(lab.defaults).toMatchObject({ rerank: false })
    expect(lab.goals).toEqual(expect.arrayContaining([
      expect.objectContaining({ metric: 'firstGoldRank', op: 'lte', value: 1, scope: 'everyQuery' }),
      expect.objectContaining({ metric: 'rerankPairCount', op: 'lte', value: 10 }),
    ]))

    const off = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-002', bundle })
    const on = evaluateLab({ lab, controls: { rerank: true }, queryId: 'q-002', bundle })

    expect(off.availability.status).toBe('ready')
    expect(off.allGoalsMet).toBe(false)
    expect(off.metrics.rerankPairCount).toBe(0)
    expect(off.queries.map(({ queryId, metrics }) => [queryId, metrics.firstGoldRank])).toEqual([
      ['q-002', 1],
      ['q-010', 2],
    ])
    expect(on.availability.status).toBe('ready')
    expect(on.allGoalsMet).toBe(true)
    expect(on.metrics.rerankPairCount).toBe(10)
    expect(on.queries.map(({ queryId, metrics }) => [queryId, metrics.firstGoldRank])).toEqual([
      ['q-002', 1],
      ['q-010', 1],
    ])
  })

  it('requires the smallest depth that meets both rank and pair-work limits', () => {
    const lab = getLab('reranking', 5)!
    expect(lab.queryIds).toEqual(['q-010', 'q-117'])
    expect(lab.controls.find(({ id }) => id === 'rerankDepth')?.options.map(({ value }) => value)).toEqual([1, 3, 5, 10])
    expect(lab.goals).toEqual(expect.arrayContaining([
      expect.objectContaining({ metric: 'firstGoldRank', op: 'lte', value: 1, scope: 'everyQuery' }),
      expect.objectContaining({ metric: 'rerankPairCount', op: 'lte', value: 10 }),
    ]))

    const evaluateAtDepth = (rerankDepth: number) => evaluateLab({
      lab,
      controls: { rerank: true, rerankDepth },
      queryId: 'q-010',
      bundle,
    })
    const tooNarrow = evaluateAtDepth(3)
    const minimumValid = evaluateAtDepth(5)
    const tooWide = evaluateAtDepth(10)

    expect(tooNarrow.metrics.rerankPairCount).toBe(6)
    expect(tooNarrow.goals.find(({ metric }) => metric === 'firstGoldRank')).toMatchObject({
      passed: false,
      blockingQueryIds: ['q-117'],
    })
    expect(minimumValid.metrics.rerankPairCount).toBe(10)
    expect(minimumValid.queries.map(({ metrics }) => metrics.firstGoldRank)).toEqual([1, 1])
    expect(minimumValid.allGoalsMet).toBe(true)
    expect(tooWide.metrics.rerankPairCount).toBe(20)
    expect(tooWide.goals.find(({ metric }) => metric === 'firstGoldRank')?.passed).toBe(true)
    expect(tooWide.goals.find(({ metric }) => metric === 'rerankPairCount')).toMatchObject({
      passed: false,
      actual: 20,
    })
    expect(tooWide.allGoalsMet).toBe(false)
  })
})
