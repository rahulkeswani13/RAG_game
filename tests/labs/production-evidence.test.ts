import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import {
  createSourceSubset,
  replayCachedRetrieval,
  retrieveSourceSubset,
} from '../../src/game/engine/labs/productionEvidence'

async function loadCorpus() {
  const store = createCorpusStore({
    baseUrl: '/data',
    fetcher: async (url) => {
      const file = url.split('/').at(-1) ?? ''
      return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
    },
  })
  return store.getState().load('tokens-512-o0')
}

const keywordSearch = { retriever: 'keyword', topK: 8, rrfK: 60, alpha: 0.5, rerank: false } as const

describe('production evidence helpers', () => {
  it('retrieves q021 against constructed subsets of the actual superseded and current policy documents', async () => {
    const corpus = await loadCorpus()
    const stale = createSourceSubset(corpus, ['creator-payout-policy-v2'])
    const current = createSourceSubset(corpus, ['creator-payout-policy-v3'])

    const staleRun = retrieveSourceSubset({ source: stale, queryId: 'q-021', role: 'public', config: keywordSearch })
    const currentRun = retrieveSourceSubset({ source: current, queryId: 'q-021', role: 'public', config: keywordSearch })

    expect(stale.provenance.kind).toBe('constructed-source-subset')
    expect(stale.documents).toMatchObject([{ id: 'creator-payout-policy-v2', version: '2.0', updatedAt: '2025-01-15' }])
    expect(current.documents).toMatchObject([{ id: 'creator-payout-policy-v3', version: '3.0', updatedAt: '2026-08-20', supersedes: 'creator-payout-policy-v2' }])
    expect(staleRun.hits.length).toBeGreaterThan(0)
    expect(staleRun.hits.every((hit) => hit.docId === 'creator-payout-policy-v2')).toBe(true)
    expect(staleRun.goldHitCount).toBe(0)
    expect(currentRun.hits.length).toBeGreaterThan(0)
    expect(currentRun.hits.every((hit) => hit.docId === 'creator-payout-policy-v3')).toBe(true)
    expect(currentRun.goldHitCount).toBeGreaterThan(0)
    expect(currentRun.firstGoldRank).not.toBeNull()
    expect(stale.sourceVersion.fingerprint).not.toBe(current.sourceVersion.fingerprint)
    expect(stale.provenance.note).toMatch(/constructed source subset/i)
  })

  it('reuses only identical requests and separates cache entries by source version and caller role', async () => {
    const corpus = await loadCorpus()
    const stale = createSourceSubset(corpus, ['creator-payout-policy-v2'])
    const current = createSourceSubset(corpus, ['creator-payout-policy-v3'])
    const fullCorpus = createSourceSubset(corpus, [...corpus.documents.keys()])
    const result = replayCachedRetrieval([
      { source: stale, queryId: 'q-021', role: 'public', config: keywordSearch },
      { source: stale, queryId: 'q-021', role: 'public', config: keywordSearch },
      { source: current, queryId: 'q-021', role: 'public', config: keywordSearch },
      { source: fullCorpus, queryId: 'q-090', role: 'public', config: keywordSearch },
      { source: fullCorpus, queryId: 'q-021', role: 'public', config: keywordSearch },
      { source: fullCorpus, queryId: 'q-090', role: 'restricted', config: keywordSearch },
      { source: fullCorpus, queryId: 'q-090', role: 'public', config: keywordSearch },
    ])

    expect(result.requests.map((request) => request.cacheStatus)).toEqual(['miss', 'hit', 'miss', 'miss', 'miss', 'miss', 'hit'])
    expect(result.summary).toEqual({ requestCount: 7, hitCount: 2, missCount: 5, hitRate: 2 / 7 })
    expect(result.requests[0]?.hits.map((hit) => hit.docId)).toContain('creator-payout-policy-v2')
    expect(result.requests[2]?.hits.map((hit) => hit.docId)).toContain('creator-payout-policy-v3')
    expect(result.requests[3]?.hits.some((hit) => hit.docId === 'restricted-roadmap-unreleased')).toBe(false)
    expect(result.requests[5]?.hits.some((hit) => hit.docId === 'restricted-roadmap-unreleased')).toBe(true)
    expect(result.provenance.kind).toBe('fixed-corpus-request-replay')
    expect(result.provenance.note).toMatch(/not production telemetry/i)
  })
})
