import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
import { buildContextDedupCase, buildHistoryRewriteCase } from '../../src/game/engine/labs/context-operations'

let bundle: CorpusBundle

beforeAll(async () => {
  const store = createCorpusStore({
    baseUrl: '/data',
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  bundle = await store.getState().load('tokens-512-o0')
})

describe('constructed history rewrite operation', () => {
  it('resolves the prior payout entity and runs each finite candidate through keyword retrieval', () => {
    const result = buildHistoryRewriteCase(bundle)

    expect(result.ready).toBe(true)
    expect(result.queryId).toBe('q-027')
    expect(result.history.map(({ role, text }) => [role, text])).toEqual([
      ['user', 'What day does Brackenpost send creator payout transfers?'],
      ['user', 'When does it arrive?'],
    ])
    expect(result.provenance.kind).toBe('constructed-history-rewrite')
    expect(result.provenance.note).toMatch(/not a recorded model rewrite/i)
    expect(result.candidates.map(({ id }) => id)).toEqual(['preserve-payout', 'wrong-password-reset', 'unresolved'])

    const resolved = result.candidates[0]!
    const wrongEntity = result.candidates[1]!
    const unresolved = result.candidates[2]!
    expect(resolved.searchInput).toBe('When does the Brackenpost creator payout transfer arrive?')
    expect(resolved.historyBasis).toBe('prior-entity')
    expect(resolved.pipeline.retriever).toBe('keyword')
    expect(resolved.hits.some((hit) => hit.matchedGoldAnchors.length > 0)).toBe(true)
    expect(resolved.hits.find((hit) => hit.matchedGoldAnchors.length > 0)).toMatchObject({
      docId: 'creator-payout-schedule-v3',
      matchedGoldAnchors: [
        'Brackenpost sends approved balances on the 15th of each month; if the 15th is a bank holiday or weekend, transfer starts on the next business day.',
      ],
    })

    expect(wrongEntity.searchInput).toBe('When does the password-reset link arrive?')
    expect(wrongEntity.historyBasis).toBe('wrong-entity')
    expect(wrongEntity.hits.flatMap((hit) => hit.matchedGoldAnchors)).toEqual([])
    expect(unresolved.searchInput).toBe('When does it arrive?')
    expect(unresolved.historyBasis).toBe('none')
    expect(unresolved.hits.flatMap((hit) => hit.matchedGoldAnchors)).toEqual([])
  })
})

describe('constructed exact context dedup operation', () => {
  it('compares repeated actual retrieved passages under the same token budget', () => {
    const result = buildContextDedupCase(bundle)

    expect(result.ready).toBe(true)
    expect(result.queryId).toBe('q-025')
    expect(result.provenance.kind).toBe('constructed-context-assembly')
    expect(result.provenance.note).toMatch(/not a generated answer effect or an MMR result/i)
    expect(result.retrievalConfig).toMatchObject({ retriever: 'hybrid', topK: 5, rerank: false, rrfK: 60, alpha: 0.5, role: 'public' })
    expect(result.retrievedSources).toHaveLength(5)
    expect(result.scenarios.map(({ id }) => id)).toEqual([
      'repeats-before-needed-source',
      'needed-source-before-repeats',
    ])

    const positive = result.scenarios[0]!
    const retain = positive.runs['retain-repeats']
    const collapse = positive.runs['collapse-exact-chunk-ids']
    expect(result.retrievedSources.map(({ chunkId }) => chunkId)).toEqual([
      'c_8593abffce42', 'c_e1d6f75286de', 'c_e24105543265', 'c_d0b06f2ba162', 'c_bcec6c7c8184',
    ])
    expect(result.retrievedSources[0]).toMatchObject({
      docId: 'creator-eligible-revenue',
      retrievalRank: 1,
      tokenCount: 320,
      goldAnchors: ['Only paid subscriptions attributed to an eligible post enter the monthly revenue-share calculation.'],
    })
    expect(positive.repeatedChunkId).toBe('c_d0b06f2ba162')
    expect(positive.budgetTokens).toBe(350)
    expect(positive.sourceIds).toEqual(result.retrievedSources.map(({ chunkId }) => chunkId))
    expect(retain.inputPassages.slice(0, 2).map(({ chunkId, copyIndex }) => [chunkId, copyIndex])).toEqual([
      [positive.repeatedChunkId, 1],
      [positive.repeatedChunkId, 2],
    ])
    expect(retain.inputPassages.find(({ chunkId }) => chunkId === positive.neededChunkId)?.goldAnchors.length).toBeGreaterThan(0)
    expect(retain.survivingGoldAnchors).toEqual([])
    expect(collapse.duplicateCopiesRemoved).toBe(1)
    expect(collapse.survivingGoldAnchors.length).toBeGreaterThan(0)
    expect(collapse.survivingGoldAnchors[0]).toBe(
      result.retrievedSources.flatMap(({ goldAnchors }) => goldAnchors)[0],
    )
    expect(collapse.includedPassages.find(({ chunkId }) => chunkId === positive.neededChunkId)?.includedText)
      .toContain(collapse.survivingGoldAnchors[0]!)

    const counterexample = result.scenarios[1]!
    expect(counterexample.runs['retain-repeats'].survivingGoldAnchors.length).toBeGreaterThan(0)
    expect(counterexample.runs['collapse-exact-chunk-ids'].survivingGoldAnchors)
      .toEqual(counterexample.runs['retain-repeats'].survivingGoldAnchors)
  })
})

describe('context operation lab evaluation integration', () => {
  it('uses the selected constructed history candidate as the actual ranked result set', () => {
    const lab = getLab('query-rewrite', 4)!
    const result = evaluateLab({
      lab,
      controls: { ...lab.defaults, historyRewrite: 'preserve-payout' },
      queryId: 'q-027',
      bundle,
    })
    const candidate = result.historyRewrite?.candidate

    expect(result.availability.status).toBe('ready')
    expect(candidate?.id).toBe('preserve-payout')
    expect(result.historyRewrite?.case.queryId).toBe('q-027')
    expect(result.hits.map(({ id, score, retrievalRank, keywordScore }) => ({ id, score, retrievalRank, keywordScore })))
      .toEqual(candidate?.hits.map((hit) => ({ id: hit.chunkId, score: hit.score, retrievalRank: hit.rank, keywordScore: hit.score })))
    expect(result.activeMetrics.goldHitCount).toBeGreaterThan(0)

    const unresolved = evaluateLab({
      lab,
      controls: { ...lab.defaults, historyRewrite: 'unresolved' },
      queryId: 'q-027',
      bundle,
    })
    expect(unresolved.historyRewrite?.candidate.id).toBe('unresolved')
    expect(unresolved.hits.flatMap((hit) => hit.isGold ? [hit.id] : [])).toEqual([])
    expect(unresolved.allGoalsMet).toBe(false)
  })

  it('rejects history control use outside q-027 and when its corpus evidence is unready', () => {
    const lab = getLab('query-rewrite', 4)!
    const wrongQuery = evaluateLab({
      lab,
      controls: { ...lab.defaults, historyRewrite: 'preserve-payout' },
      queryId: 'q-026',
      bundle,
    })
    expect(wrongQuery.availability.status).toBe('unavailable')
    expect(wrongQuery.historyRewrite).toBeUndefined()

    const query = bundle.queries.get('q-027')!
    const noAnchors: CorpusBundle = {
      ...bundle,
      queries: new Map(bundle.queries).set('q-027', { ...query, goldAnchors: [] }),
    }
    const unready = evaluateLab({
      lab,
      controls: { ...lab.defaults, historyRewrite: 'preserve-payout' },
      queryId: 'q-027',
      bundle: noAnchors,
    })
    expect(unready.availability.status).toBe('unavailable')
    expect(unready.historyRewrite).toBeUndefined()
    expect(unready.warnings.join(' ')).toMatch(/verified|contrast|anchor/i)
  })

  it('derives context evidence and duplicate removal from the selected context run while keeping real search hits', () => {
    const lab = getLab('context-eng', 5)!
    const controls = { ...lab.defaults, contextAssembly: 'repeats-before-needed-source', dedupPolicy: 'retain-repeats' }
    const retained = evaluateLab({ lab, controls, queryId: 'q-025', bundle })
    const collapsed = evaluateLab({
      lab,
      controls: { ...controls, dedupPolicy: 'collapse-exact-chunk-ids' },
      queryId: 'q-025',
      bundle,
    })

    expect(retained.availability.status).toBe('ready')
    expect(retained.contextDedup?.scenario.id).toBe('repeats-before-needed-source')
    expect(retained.contextDedup?.run.policy).toBe('retain-repeats')
    expect(retained.activeMetrics.contextEvidenceCount).toBe(0)
    expect(retained.activeMetrics.duplicateCopiesRemoved).toBe(0)
    expect(collapsed.contextDedup?.run.policy).toBe('collapse-exact-chunk-ids')
    expect(collapsed.activeMetrics.contextEvidenceCount).toBe(1)
    expect(collapsed.activeMetrics.duplicateCopiesRemoved).toBe(1)
    expect(collapsed.activeMetricEvidence.contextEvidenceCount).toMatchObject({ origin: 'measured' })
    expect(retained.hits.map(({ id, retrievalRank }) => [id, retrievalRank])).toEqual(
      retained.contextDedup?.case.retrievedSources.map(({ chunkId, retrievalRank }) => [chunkId, retrievalRank]),
    )
    expect(collapsed.hits.map(({ id, score, retrievalRank }) => [id, score, retrievalRank]))
      .toEqual(retained.hits.map(({ id, score, retrievalRank }) => [id, score, retrievalRank]))

    const neededFirstRetained = evaluateLab({
      lab,
      controls: { ...controls, contextAssembly: 'needed-source-before-repeats' },
      queryId: 'q-025',
      bundle,
    })
    const neededFirstCollapsed = evaluateLab({
      lab,
      controls: { ...controls, contextAssembly: 'needed-source-before-repeats', dedupPolicy: 'collapse-exact-chunk-ids' },
      queryId: 'q-025',
      bundle,
    })
    expect(neededFirstRetained.activeMetrics.contextEvidenceCount).toBe(1)
    expect(neededFirstCollapsed.activeMetrics.contextEvidenceCount).toBe(1)
    expect(neededFirstCollapsed.contextDedup?.run.duplicateCopiesRemoved).toBe(1)
  })

  it('rejects context assembly outside q-025 and when verified anchors are unavailable', () => {
    const lab = getLab('context-eng', 5)!
    const controls = { ...lab.defaults, contextAssembly: 'repeats-before-needed-source', dedupPolicy: 'collapse-exact-chunk-ids' }
    const wrongQuery = evaluateLab({ lab, controls, queryId: 'q-026', bundle })
    expect(wrongQuery.availability.status).toBe('unavailable')
    expect(wrongQuery.contextDedup).toBeUndefined()

    const query = bundle.queries.get('q-025')!
    const noAnchors: CorpusBundle = {
      ...bundle,
      queries: new Map(bundle.queries).set('q-025', { ...query, goldAnchors: [] }),
    }
    const unready = evaluateLab({ lab, controls, queryId: 'q-025', bundle: noAnchors })
    expect(unready.availability.status).toBe('unavailable')
    expect(unready.contextDedup).toBeUndefined()
    expect(unready.warnings.join(' ')).toMatch(/retrieved|anchor|gold/i)
  })
})
