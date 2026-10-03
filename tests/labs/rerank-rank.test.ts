import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { labDefinitionSchema } from '../../src/content/labs/schema'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

describe('measured rerank position', () => {
  it('moves the first gold result upward on q-010 using recorded corpus rerank scores', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = labDefinitionSchema.parse({
      id: 'reranking.d1.lab', worldId: 'reranking', depth: 1, kind: 'tune',
      title: 'Raise the evidence', brief: 'Move the first gold passage higher in the measured ranking.',
      controls: [
        { id: 'rerank', label: 'Rerank', options: [{ value: false, label: 'Off' }, { value: true, label: 'On' }] },
        { id: 'rerankDepth', label: 'Rerank depth', options: [{ value: 10, label: '10 candidates' }, { value: 20, label: '20 candidates' }] },
        { id: 'contextBudget', label: 'Context budget', options: [{ value: 0, label: 'No answer context' }, { value: 512, label: '512 tokens' }] },
      ],
      defaults: { rerank: false, rerankDepth: 10, contextBudget: 0 }, queryIds: ['q-010'],
      goals: [{ metric: 'firstGoldRank', op: 'lte', value: 1, label: 'Put a gold passage first', evidence: 'measured' }],
      taughtTerms: [], scoreColumns: ['rerankScore'], resultViews: ['rankedDocuments'], hints: [],
      successCopy: 'The first gold passage moved up.', reveals: [],
    })

    const before = evaluateLab({ lab, controls: { rerank: false, rerankDepth: 10 }, queryId: 'q-010', bundle })
    const after = evaluateLab({ lab, controls: { rerank: true, rerankDepth: 10 }, queryId: 'q-010', bundle })

    expect(before.activeMetrics.firstGoldRank).toBe(2)
    expect(after.activeMetrics.firstGoldRank).toBe(1)
    expect(after.hits[0].retrievalRank).toBe(2)
    expect(after.hits[0].contextRank).toBe(1)
    expect(after.activeMetricEvidence.firstGoldRank).toMatchObject({ origin: 'measured', source: 'Labeled relevant passages' })
    expect(before.activeMetrics.rerankPairCount).toBe(0)
    expect(after.activeMetrics.rerankPairCount).toBe(10)
    expect(after.activeMetricEvidence.rerankPairCount).toMatchObject({ origin: 'measured', source: 'Recorded rerank scores' })
    expect(after.activeMetrics.latencyMs).toBeGreaterThan(before.activeMetrics.latencyMs as number)
    expect(after.activeMetrics.costUsd).toBeGreaterThan(before.activeMetrics.costUsd as number)
    expect(after.activeMetricEvidence.latencyMs?.origin).toBe('estimated')
    expect(after.activeMetricEvidence.latencyMs?.detail).toContain('10 reranker query-document pairs')
    expect(after.activeMetricEvidence.costUsd?.origin).toBe('estimated')
    expect(after.allGoalsMet).toBe(true)
  })

  it('aggregates exact rerank pair counts across authored queries', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = labDefinitionSchema.parse({
      id: 'reranking.d2.lab', worldId: 'reranking', depth: 2, kind: 'compute',
      title: 'Count reranker work', brief: 'Compare exact recorded query-chunk scores across two requests.',
      controls: [
        { id: 'rerank', label: 'Rerank', options: [{ value: false, label: 'Off' }, { value: true, label: 'On' }] },
        { id: 'rerankDepth', label: 'Rerank depth', options: [{ value: 5, label: '5 candidates' }, { value: 10, label: '10 candidates' }] },
      ],
      defaults: { rerank: true, rerankDepth: 10 }, queryIds: ['q-010', 'q-117'],
      goals: [{ metric: 'rerankPairCount', op: 'lte', value: 10, label: 'Score no more than ten pairs', evidence: 'measured' }],
      taughtTerms: [], scoreColumns: ['rerankScore'], resultViews: ['rankedDocuments'], hints: [],
      successCopy: 'The selected depth scores fewer pairs.', reveals: [],
    })

    const deeper = evaluateLab({ lab, controls: { rerank: true, rerankDepth: 10 }, queryId: 'q-010', bundle })
    const shallower = evaluateLab({ lab, controls: { rerank: true, rerankDepth: 5 }, queryId: 'q-010', bundle })

    expect(deeper.metrics.rerankPairCount).toBe(20)
    expect(shallower.metrics.rerankPairCount).toBe(10)
    expect(shallower.metricEvidence.rerankPairCount?.detail).toContain('2 authored queries')
    expect(shallower.allGoalsMet).toBe(true)
  })
})
