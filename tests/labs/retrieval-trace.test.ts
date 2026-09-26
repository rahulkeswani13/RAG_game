import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import type { CorpusBundle } from '../../src/game/data/corpusStore'
import { replayRetrievalTrace } from '../../src/game/engine/labs/retrievalTrace'

function makeBundle(): CorpusBundle {
  const query = {
    id: 'q-loop',
    text: 'creator eligibility and payout schedule',
    type: 'multi-hop' as const,
    userRole: 'public' as const,
    goldDocIds: ['creator-eligibility', 'creator-schedule'],
    goldAnchors: ['500 followers', '15th of each month'],
  }
  const docs = [
    {
      id: 'creator-eligibility', title: 'Creator eligibility', type: 'policy', version: '1', updatedAt: '2026-01-01',
      acl: 'public' as const, text: 'Creator eligibility requires 500 followers and an account age of 90 days.',
    },
    {
      id: 'creator-schedule', title: 'Creator payout schedule', type: 'policy', version: '1', updatedAt: '2026-01-01',
      acl: 'public' as const, text: 'Payout schedule: approved creator balances are sent on the fifteenth of each month.',
    },
  ]
  const chunks = [
    { id: 'chunk-eligibility', docId: docs[0]!.id, configId: 'tokens-512-o0', ordinal: 0, startToken: 0, endToken: 11 },
    { id: 'chunk-schedule', docId: docs[1]!.id, configId: 'tokens-512-o0', ordinal: 0, startToken: 0, endToken: 10 },
  ]
  return {
    configId: 'tokens-512-o0',
    data: {
      documents: [
        { id: 'chunk-eligibility', text: docs[0]!.text, acl: 'public' },
        { id: 'chunk-schedule', text: docs[1]!.text, acl: 'public' },
      ],
      queries: new Map([[query.id, query]]),
    },
    queries: new Map([[query.id, query]]),
    goldChunks: new Map([[query.id, new Set(['chunk-eligibility', 'chunk-schedule'])]]),
    documents: new Map(docs.map((doc) => [doc.id, doc])),
    chunkRefs: new Map(chunks.map((chunk) => [chunk.id, chunk])),
    recordedVariants: new Map(),
    variantVectors: new Map(),
    recordedAnswers: new Map(),
    claimsByRecord: new Map(),
  }
}

describe('replayRetrievalTrace', () => {
  it('executes the first proposed query against corpus chunks and records its actual result', () => {
    const result = replayRetrievalTrace({
      bundle: makeBundle(),
      queryId: 'q-loop',
      proposedSteps: [{ query: 'creator eligibility followers', answer: 'Eligibility requires 500 followers (creator-eligibility).' }],
      maxCalls: 1,
      action: 'stop',
      topK: 1,
    })

    expect(result.executedCallCount).toBe(1)
    expect(result).toMatchObject({ configId: 'tokens-512-o0', retriever: 'keyword', topK: 1, role: 'public' })
    expect(result.calls[0]).toMatchObject({
      callIndex: 1,
      query: 'creator eligibility followers',
      hits: [{ chunkId: 'chunk-eligibility', docId: 'creator-eligibility', title: 'Creator eligibility' }],
      citedDocIds: ['creator-eligibility'],
      citedDocFound: true,
      goldDocCoverage: 0.5,
      cumulativeGoldDocCount: 1,
      cumulativeGoldDocCoverage: 0.5,
    })
    expect(result.decision).toEqual({ action: 'stop', applied: true })
  })

  it('executes a second real search only when the learner retrieves again within the call limit', () => {
    const result = replayRetrievalTrace({
      bundle: makeBundle(),
      queryId: 'q-loop',
      proposedSteps: [
        { query: 'creator eligibility followers', answer: 'Eligibility is in creator-eligibility.' },
        { query: 'payout schedule fifteenth', answer: 'Approved balances are sent on the 15th (creator-schedule).' },
      ],
      maxCalls: 2,
      action: 'retrieve_again',
      topK: 1,
    })

    expect(result.executedCallCount).toBe(2)
    expect(result.decision).toEqual({ action: 'retrieve_again', applied: true })
    expect(result.calls.map(({ hits }) => hits.map(({ chunkId, docId }) => ({ chunkId, docId })))).toEqual([
      [{ chunkId: 'chunk-eligibility', docId: 'creator-eligibility' }],
      [{ chunkId: 'chunk-schedule', docId: 'creator-schedule' }],
    ])
    expect(result.calls.map(({ citedDocFound, goldDocCoverage, cumulativeGoldDocCoverage }) => ({
      citedDocFound, goldDocCoverage, cumulativeGoldDocCoverage,
    }))).toEqual([
      { citedDocFound: true, goldDocCoverage: 0.5, cumulativeGoldDocCoverage: 0.5 },
      { citedDocFound: true, goldDocCoverage: 0.5, cumulativeGoldDocCoverage: 1 },
    ])
    expect(result).toMatchObject({
      goldDocCount: 2,
      cumulativeGoldDocIds: ['creator-eligibility', 'creator-schedule'],
      cumulativeGoldDocCount: 2,
      cumulativeGoldDocCoverage: 1,
    })
  })

  it('records a retrieve-again choice without executing an over-budget follow-up search', () => {
    const result = replayRetrievalTrace({
      bundle: makeBundle(),
      queryId: 'q-loop',
      proposedSteps: [
        { query: 'creator eligibility followers', answer: 'Eligibility is in creator-eligibility.' },
        { query: 'payout schedule fifteenth', answer: 'Approved balances are sent on the 15th (creator-schedule).' },
      ],
      maxCalls: 1,
      action: 'retrieve_again',
      topK: 1,
    })

    expect(result.executedCallCount).toBe(1)
    expect(result.calls).toHaveLength(1)
    expect(result.decision).toEqual({ action: 'retrieve_again', applied: false, reason: 'max_calls_reached' })
  })

  it('checks cited documents against this call’s hits, not every source in the original query', () => {
    const result = replayRetrievalTrace({
      bundle: makeBundle(),
      queryId: 'q-loop',
      proposedSteps: [{ query: 'creator eligibility followers', answer: 'The schedule is in creator-schedule.' }],
      maxCalls: 1,
      action: 'stop',
      topK: 1,
    })

    expect(result.calls[0]).toMatchObject({
      citedDocIds: ['creator-schedule'],
      citedDocFound: false,
      hits: [{ docId: 'creator-eligibility' }],
    })
  })

  it('replays recorded q-075 model proposals through the shipped corpus and returns measured call coverage', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const filename = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', filename))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const record = bundle.recordedAnswers.get('multi_hop:q-075:baseline')
    expect(record?.output.steps).toHaveLength(2)
    if (!record?.output.steps) throw new Error('Expected the shipped q-075 multi-hop proposal.')

    const stopped = replayRetrievalTrace({
      bundle, queryId: 'q-075', proposedSteps: record.output.steps,
      maxCalls: 2, action: 'stop', topK: 5,
    })
    const continued = replayRetrievalTrace({
      bundle, queryId: 'q-075', proposedSteps: record.output.steps,
      maxCalls: 2, action: 'retrieve_again', topK: 5,
    })

    expect(stopped).toMatchObject({ execution: 'browser_keyword_replay', retriever: 'keyword', executedCallCount: 1 })
    expect(stopped.cumulativeGoldDocCoverage).toBe(0.5)
    expect(continued.executedCallCount).toBe(2)
    expect(continued.calls.every(({ hits, citedDocFound }) => hits.length > 0 && citedDocFound)).toBe(true)
    expect(continued.cumulativeGoldDocCount).toBe(2)
    expect(continued.cumulativeGoldDocCoverage).toBe(1)
    expect(continued.calls[0]?.query).toBe(record.output.steps[0]?.query)
    expect(continued.calls[0]?.hits[0]).toHaveProperty('chunkId')
    expect(continued.calls[0]?.hits[0]).toHaveProperty('docId')
  })
})
