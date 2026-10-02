import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createCorpusStore } from '../src/game/data/corpusStore'
import { buildIvfIndex, ivfNeighborRecallAtK } from '../src/game/engine/ivf'
import { labDefinitionSchema } from '../src/content/labs/schema'
import { evaluateLab } from '../src/game/engine/labs'

describe('real corpus IVF lab evidence', () => {
  it('recovers exact neighbors by probing more k-means lists', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const docs = bundle.data.documents.flatMap((doc) => doc.vector ? [{ id: doc.id, vector: doc.vector }] : [])
    const query = bundle.queries.get('q-002')
    expect(query?.vector).toBeDefined()
    if (!query?.vector) return
    const index = buildIvfIndex(docs, 8)
    expect(ivfNeighborRecallAtK(index, query.vector, 1, 5)).toBe(0.4)
    expect(ivfNeighborRecallAtK(index, query.vector, 2, 5)).toBe(1)
    expect(ivfNeighborRecallAtK(index, query.vector, 8, 5)).toBe(1)
  })

  it('exposes IVF probe recall through the same pure lab evaluator used by Ship', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = labDefinitionSchema.parse({
      id: 'vector-search.d5.lab', worldId: 'vector-search', depth: 5, kind: 'compute',
      title: 'Probe more lists', brief: 'Compare approximate neighbors with exact dense neighbors.',
      controls: [
        { id: 'topK', label: 'Neighbors', options: [{ value: 5, label: 'Five' }, { value: 10, label: 'Ten' }] },
        { id: 'ivfProbes', label: 'Lists probed', options: [{ value: 1, label: 'One' }, { value: 2, label: 'Two' }] },
      ],
      defaults: { topK: 5, ivfProbes: 1 }, queryIds: ['q-002'],
      goals: [{ metric: 'neighborRecallAtK', op: 'gte', value: 0.9, label: 'Recover exact neighbors', evidence: 'measured' }],
      taughtTerms: [], scoreColumns: ['meaningScore'], resultViews: ['ivfSearch'], hints: [],
      successCopy: 'You recovered the exact neighbors.', reveals: [],
    })
    const sparse = evaluateLab({ lab, controls: { topK: 5, ivfProbes: 1 }, queryId: 'q-002', bundle })
    const broad = evaluateLab({ lab, controls: { topK: 5, ivfProbes: 2 }, queryId: 'q-002', bundle })
    expect(sparse.metrics.neighborRecallAtK).toBe(0.4)
    expect(broad.metrics.neighborRecallAtK).toBe(1)
    expect(broad.metricEvidence.neighborRecallAtK?.source).toBe('Approximate index vs exact dense search')
    expect(broad.metricEvidence.neighborRecallAtK?.source).not.toContain('IVF')
    expect(broad.metricEvidence.neighborRecallAtK?.detail).toContain('not gold-answer recall')
    expect(broad.allGoalsMet).toBe(true)
  })
})
