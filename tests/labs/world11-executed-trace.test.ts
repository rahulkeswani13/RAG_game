import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

describe('World 11 executed search evidence', () => {
  it('counts corpus searches that ran instead of model-written plan steps', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = getLab('agentic-rag', 2)
    expect(lab).toBeDefined()

    const noSearch = evaluateLab({ lab: lab!, controls: { queryMode: 'closed_book' }, queryId: 'q-075', bundle })
    const replay = evaluateLab({ lab: lab!, controls: { queryMode: 'multi_hop' }, queryId: 'q-075', bundle })
    expect(noSearch.activeMetrics.stepCount).toBeUndefined()
    expect(noSearch.retrievalTrace).toBeUndefined()
    expect(replay.activeMetrics.stepCount).toBe(2)
    expect(replay.retrievalTrace).toHaveLength(2)
    for (const call of replay.retrievalTrace ?? []) {
      expect(call.hits.length).toBeGreaterThan(0)
      expect(call.hits[0]?.docId).toBeTruthy()
    }
  })

  it('derives the second search from the payout cycle found in the first returned source', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = getLab('agentic-rag', 3)!
    const result = evaluateLab({ lab, controls: { traceAction: 'retrieve_again' }, queryId: 'q-081', bundle })
    expect(result.retrievalTrace).toHaveLength(2)
    const [first, second] = result.retrievalTrace ?? []
    expect(first?.hits.some((hit) => hit.docId === 'creator-bank-details')).toBe(true)
    expect(first?.hits.some((hit) => hit.docId === 'creator-payout-schedule-v3')).toBe(false)
    expect(second?.query).toContain('next payout cycle')
    expect(second?.followUpBasis?.sourceDocId).toBe('creator-bank-details')
    expect(second?.hits.some((hit) => hit.docId === 'creator-payout-schedule-v3')).toBe(true)
    expect(result.allGoalsMet).toBe(true)
  })

  it('uses a public unanswerable question for the stop decision', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = getLab('agentic-rag', 4)!
    const queryId = lab.queryIds[0]!
    expect(bundle.queries.get(queryId)?.type).toBe('unanswerable')
    const stop = evaluateLab({ lab, controls: { traceAction: 'stop' }, queryId, bundle })
    const again = evaluateLab({ lab, controls: { traceAction: 'retrieve_again' }, queryId, bundle })
    expect(stop.retrievalTrace).toHaveLength(1)
    expect(again.retrievalTrace).toHaveLength(2)
    expect(stop.allGoalsMet).toBe(true)
    expect(again.allGoalsMet).toBe(false)
  })
})
