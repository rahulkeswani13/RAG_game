import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { labDefinitionSchema } from '../../src/content/labs/schema'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

describe('real metadata prefiltering', () => {
  it('filters by corpus document type before top-k and measures eligible chunks', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = labDefinitionSchema.parse({
      id: 'hybrid-rrf.d4.lab', worldId: 'hybrid-rrf', depth: 4, kind: 'tune',
      title: 'Filter metadata before top-k', brief: 'Compare exact document types before and after the real top-k selection.',
      controls: [
        { id: 'docType', label: 'Document type', options: [{ value: 'policy', label: 'Policy' }, { value: 'faq', label: 'FAQ' }] },
        { id: 'filterTiming', label: 'Filter timing', options: [{ value: 'pre', label: 'Before top-k' }, { value: 'post', label: 'After top-k' }] },
        { id: 'topK', label: 'Pages', options: [{ value: 2, label: 'Two' }, { value: 8, label: 'Eight' }] },
      ],
      defaults: { docType: 'policy', filterTiming: 'post', topK: 8 }, queryIds: ['q-025'],
      goals: [{ metric: 'eligibleCount', op: 'gte', value: 10, label: 'Keep the eligible passages available', evidence: 'measured' }],
      taughtTerms: [], scoreColumns: [], resultViews: ['rankedDocuments'], hints: [],
      successCopy: 'The filter keeps eligible passages in the candidate set.', reveals: [],
    })
    const pre = evaluateLab({ lab, controls: { docType: 'policy', filterTiming: 'pre', topK: 8 }, queryId: 'q-025', bundle })
    const post = evaluateLab({ lab, controls: { docType: 'policy', filterTiming: 'post', topK: 8 }, queryId: 'q-025', bundle })

    expect(pre.activeMetrics.eligibleCount).toBe(17)
    expect(post.activeMetrics.eligibleCount).toBe(17)
    expect(pre.metricEvidence.eligibleCount?.origin).toBe('measured')
    expect(pre.activeMetrics.retrievedCount).toBe(8)
    expect(post.activeMetrics.retrievedCount).toBe(2)
    expect(pre.hits.every((hit) => hit.type === 'policy')).toBe(true)
    expect(post.hits.every((hit) => hit.type === 'policy')).toBe(true)
    expect(pre.hits.map((hit) => hit.id)).not.toEqual(post.hits.map((hit) => hit.id))
  })
})
