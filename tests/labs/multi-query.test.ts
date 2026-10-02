import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { labDefinitionSchema } from '../../src/content/labs/schema'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

describe('recorded multi-query retrieval', () => {
  it('fuses the parsed q-003 and q-025 paraphrases without searching the JSON envelope', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = labDefinitionSchema.parse({
      id: 'query-rewrite.d3.lab', worldId: 'query-rewrite', depth: 3, kind: 'rewrite',
      title: 'Fuse recorded paraphrases', brief: 'Search with the real parsed query variants and inspect their fused results.',
      controls: [
        { id: 'queryMode', label: 'Query mode', options: [{ value: 'raw', label: 'Original query' }, { value: 'multi_query', label: 'Three paraphrases' }] },
        { id: 'retriever', label: 'Retriever', options: [{ value: 'hybrid', label: 'Hybrid' }, { value: 'keyword', label: 'Keyword' }] },
        { id: 'topK', label: 'Results', options: [{ value: 5, label: 'Five' }, { value: 10, label: 'Ten' }] },
      ],
      defaults: { queryMode: 'multi_query', retriever: 'hybrid', topK: 5 }, queryIds: ['q-003', 'q-025'],
      goals: [{ metric: 'firstGoldRank', op: 'lte', value: 1.5, label: 'Keep the first gold result near the top', evidence: 'measured' }],
      taughtTerms: [], scoreColumns: ['mergedScore'], resultViews: ['rankedDocuments'], hints: [],
      successCopy: 'The parsed variants now return a useful fused list.', reveals: [],
    })

    const errorQuery = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-003', bundle })
    const paymentQuery = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-025', bundle })

    expect(errorQuery.activeMetrics).toMatchObject({ recallAtK: 1, goldHitCount: 1, firstGoldRank: 1 })
    expect(errorQuery.hits.map(({ id }) => id)).toEqual([
      'c_5a6ad1df91f5', 'c_3e987804b88d', 'c_de0854f440a1', 'c_88339d6f5404', 'c_891f1ce04cab',
    ])
    expect(paymentQuery.activeMetrics).toMatchObject({ recallAtK: 0.5, goldHitCount: 2, firstGoldRank: 2 })
    expect(paymentQuery.hits.map(({ id }) => id)).toEqual([
      'c_d0b06f2ba162', 'c_e1d6f75286de', 'c_bcec6c7c8184', 'c_8593abffce42', 'c_c4dfc7869286',
    ])
    expect(paymentQuery.metrics.firstGoldRank).toBe(1.5)
    expect(paymentQuery.allGoalsMet).toBe(true)
  })
})
