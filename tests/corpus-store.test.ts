import { describe, expect, it, vi } from 'vitest'
import { createCorpusStore } from '../src/game/data/corpusStore'
import { runPipeline } from '../src/game/engine/retrieval/pipeline'

const fixture: Record<string, unknown> = {
  'manifest.json': {
    schemaVersion: 1,
    files: {
      documents: 'documents.json', chunks: 'chunks.json', queries: 'queries.json',
      vectors: 'vectors.i8.bin', vectorIndex: 'vectors.index.json', rerank: 'rerank.json',
      rerankScores: 'rerank.f32.bin',
      recordedVariants: 'recorded-variants.json',
      recordedAnswers: 'recorded-answers.json',
      claims: 'claims.json',
    },
    configs: ['tokens-128-o0', 'tokens-256-o0'],
  },
  'documents.json': { schemaVersion: 1, documents: [
    { id: 'payout', title: 'Payouts', type: 'faq', version: 1, updatedAt: '2026-01-01', acl: 'public', text: 'Approved balances are sent on the 15th.' },
    { id: 'private', title: 'Roadmap', type: 'restricted', version: 1, updatedAt: '2026-01-01', acl: 'restricted', text: 'The private launch date is April.' },
  ] },
  'chunks.json': { schemaVersion: 1, chunker: 'chunkText-whitespace-v1', configs: [
    { id: 'tokens-128-o0', sizeTokens: 128, overlapTokens: 0, headingAware: false },
    { id: 'tokens-256-o0', sizeTokens: 256, overlapTokens: 0, headingAware: false },
  ], chunks: [
    { id: 'c_payout', docId: 'payout', configId: 'tokens-128-o0', ordinal: 0, startToken: 0, endToken: 7 },
    { id: 'c_private', docId: 'private', configId: 'tokens-128-o0', ordinal: 0, startToken: 0, endToken: 6 },
    { id: 'c_payout_256', docId: 'payout', configId: 'tokens-256-o0', ordinal: 0, startToken: 0, endToken: 7 },
    { id: 'c_private_256', docId: 'private', configId: 'tokens-256-o0', ordinal: 0, startToken: 0, endToken: 6 },
  ] },
  'queries.json': [{ id: 'q-pay', text: 'when do i get paid?', type: 'semantic', userRole: 'public', goldDocIds: ['payout'], goldAnchors: ['Approved balances are sent on the 15th.'] }],
  'vectors.index.json': { schemaVersion: 1, model: 'test', dimension: 2, encoding: 'int8-symmetric-per-vector-max-abs', binaryFile: 'vectors.i8.bin', vectorCount: 6, vectors: [
    { id: 'c_payout', kind: 'chunk', configId: 'tokens-128-o0', offset: 0, scale: 1 },
    { id: 'c_private', kind: 'chunk', configId: 'tokens-128-o0', offset: 2, scale: 1 },
    { id: 'q-pay', kind: 'query', offset: 4, scale: 1 },
    { id: 'c_payout_256', kind: 'chunk', configId: 'tokens-256-o0', offset: 6, scale: 1 },
    { id: 'c_private_256', kind: 'chunk', configId: 'tokens-256-o0', offset: 8, scale: 1 },
    { id: 'record:rewrite:q-pay:baseline:0', kind: 'rewrite', queryId: 'q-pay', recordId: 'rewrite:q-pay:baseline', itemIndex: 0, offset: 10, scale: 1 },
  ] },
  'rerank.json': {
    schemaVersion: 1, model: 'test', queryIds: ['q-pay'], configIds: ['tokens-128-o0', 'tokens-256-o0'],
    chunkIds: ['c_payout', 'c_private', 'c_payout_256', 'c_private_256'],
    candidateChunkIndexesByQueryConfig: [[0, 1], [2, 3]],
    scoreFile: 'rerank.f32.bin', scoreEncoding: 'float32-le',
  },
  'recorded-variants.json': { schemaVersion: 1, variants: [{
    recordId: 'rewrite:q-pay:baseline', task: 'rewrite', queryId: 'q-pay',
    outputs: [{ itemIndex: 0, text: 'creator payment timing' }],
    provenance: { provider: 'ollama', model: 'test', date: '2026-01-01', promptTemplateId: 'rewrite-v1', temperature: 0.4 },
  }] },
  'recorded-answers.json': { schemaVersion: 1, records: [{
    id: 'grounded_good:q-pay:baseline', task: 'grounded_good', queryId: 'q-pay',
    input: { query: 'when do i get paid?', context: [{ docId: 'payout', title: 'Payouts', text: 'Approved balances are sent on the 15th.' }], userRole: 'public' },
    output: { text: 'Approved balances are sent on the 15th [payout].' },
    provenance: { provider: 'gemini', model: 'test', date: '2026-01-01', promptTemplateId: 'grounded-answer-v1', temperature: 0.4 },
  }] },
  'claims.json': { schemaVersion: 1, generatedAt: '2026-01-01', records: [{
    recordId: 'grounded_good:q-pay:baseline', task: 'grounded_good', queryId: 'q-pay', claims: [{
      id: 'claim-1', claim: 'Approved balances are sent on the 15th.', verifiedLabel: 'supported',
      supportAnchor: 'Approved balances are sent on the 15th.', verificationStatus: 'verified',
    }],
  }] },
}

function mockFetch(files: Record<string, unknown> = fixture) {
  return vi.fn(async (url: string) => {
    const file = url.split('/').at(-1)!
    if (file === 'vectors.i8.bin') return new Response(new Int8Array([127, 0, 0, 127, 127, 0, 127, 0, 0, 127, 0, 127]))
    if (file === 'rerank.f32.bin') return new Response(new Float32Array([0.8, 0.2, 0.3, 0.9]))
    if (!(file in files)) return new Response('missing', { status: 404 })
    return new Response(JSON.stringify(files[file]), { headers: { 'Content-Type': 'application/json' } })
  })
}

describe('corpus store', () => {
  it('loads only when asked, exposes loading state, and joins chunks, vectors, and gold passages', async () => {
    const fetcher = mockFetch()
    const store = createCorpusStore({ fetcher, baseUrl: '/data' })
    expect(store.getState().status).toBe('idle')
    expect(fetcher).not.toHaveBeenCalled()

    const loading = store.getState().load('tokens-128-o0')
    expect(store.getState().status).toBe('loading')
    const bundle = await loading
    expect(store.getState().status).toBe('ready')
    expect(bundle.data.documents).toHaveLength(2)
    expect(bundle.data.documents[0]).toMatchObject({ id: 'c_payout', text: 'Approved balances are sent on the 15th.', acl: 'public' })
    expect(bundle.queries.get('q-pay')?.vector).toMatchObject({ scale: 1, values: new Int8Array([127, 0]) })
    expect(bundle.goldChunks.get('q-pay')).toEqual(new Set(['c_payout']))
    expect(bundle.recordedVariants.get('rewrite:q-pay:baseline')?.outputs[0]?.text).toBe('creator payment timing')
    expect(bundle.variantVectors.get('record:rewrite:q-pay:baseline:0')?.values).toEqual(new Int8Array([0, 127]))
    expect(bundle.recordedAnswers.get('grounded_good:q-pay:baseline')?.output.text).toContain('[payout]')
    expect(bundle.claimsByRecord.get('grounded_good:q-pay:baseline')?.[0]?.verifiedLabel).toBe('supported')

    const query = bundle.queries.get('q-pay')!
    const result = runPipeline({ retriever: 'dense', topK: 2, rrfK: 60, alpha: 1, rerank: true, role: 'public' }, query, bundle.data)
    expect(result.hits.map((hit) => hit.id)).toEqual(['c_payout'])
    expect(result.reranked).toBe(true)
    expect(fetcher).toHaveBeenCalledTimes(11)
  })

  it('moves to error state when an artifact cannot be fetched', async () => {
    const fetcher = vi.fn(async () => new Response('missing', { status: 404 }))
    const store = createCorpusStore({ fetcher, baseUrl: '/data' })
    await expect(store.getState().load('tokens-128-o0')).rejects.toThrow('manifest.json')
    expect(store.getState().status).toBe('error')
    expect(store.getState().error).toContain('manifest.json')
  })

  it('reuses downloaded artifacts when a learner changes chunk settings', async () => {
    const fetcher = mockFetch()
    const store = createCorpusStore({ fetcher, baseUrl: '/data' })
    await store.getState().load('tokens-128-o0')
    const second = await store.getState().load('tokens-256-o0')
    expect(second.data.documents.map((doc) => doc.id)).toEqual(['c_payout_256', 'c_private_256'])
    const result = runPipeline({ retriever: 'dense', topK: 2, rrfK: 60, alpha: 1, rerank: true, role: 'restricted' }, 'q-pay', second.data)
    expect(result.hits.map((hit) => hit.id)).toEqual(['c_payout_256', 'c_private_256'])
    expect(result.reranked).toBe(true)
    await store.getState().load('tokens-128-o0')
    expect(fetcher).toHaveBeenCalledTimes(11)
  })

  it('rejects an incomplete embedding artifact instead of silently disabling dense retrieval', async () => {
    const index = fixture['vectors.index.json'] as { schemaVersion: number; dimension: number; vectors: Array<{ id: string }> }
    const files = {
      ...fixture,
      'vectors.index.json': { ...index, vectors: index.vectors.filter((vector) => vector.id !== 'c_payout') },
    }
    const store = createCorpusStore({ fetcher: mockFetch(files) })
    await expect(store.getState().load('tokens-128-o0')).rejects.toThrow('Missing embedding for chunk c_payout')
    expect(store.getState().status).toBe('error')
  })

  it('rejects a missing query embedding', async () => {
    const index = fixture['vectors.index.json'] as { schemaVersion: number; dimension: number; vectors: Array<{ id: string }> }
    const files = {
      ...fixture,
      'vectors.index.json': { ...index, vectors: index.vectors.filter((vector) => vector.id !== 'q-pay') },
    }
    const store = createCorpusStore({ fetcher: mockFetch(files) })
    await expect(store.getState().load('tokens-128-o0')).rejects.toThrow('Missing embedding for query q-pay')
  })
})
