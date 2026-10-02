import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

describe('three recorded context orders', () => {
  it('uses exact Gemini outputs and passes either supported answer with a needed source first', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = getLab('context-eng', 4)
    expect(lab).toBeDefined()
    const results = ['policy_first', 'eligibility_first', 'schedule_first'].map((contextOrder) =>
      evaluateLab({ lab: lab!, controls: { queryMode: 'grounded_good', contextOrder }, queryId: 'q-075', bundle }),
    )

    expect(results.map((result) => result.answer?.recordId)).toEqual([
      'grounded_good:q-075:order-policy_first:baseline',
      'grounded_good:q-075:order-eligibility_first:baseline',
      'grounded_good:q-075:order-schedule_first:baseline',
    ])
    expect(results.map((result) => result.activeMetrics.firstGoldRecordedContextRank)).toEqual([2, 1, 1])
    expect(results.map((result) => result.activeMetrics.unsupportedClaimCount)).toEqual([0, 0, 0])
    expect(results.map((result) => result.allGoalsMet)).toEqual([false, true, true])
    for (const result of results) {
      expect(result.answer?.provenance).toMatchObject({ provider: 'gemini', model: 'gemini-3.5-flash-lite' })
      expect(result.answer?.claims).toHaveLength(2)
      expect(result.answer?.claims.every((claim) => claim.verifiedLabel === 'supported')).toBe(true)
    }
  })
})
