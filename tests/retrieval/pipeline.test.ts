import { describe, expect, it } from 'vitest'
import { filterByAcl } from '../../src/game/engine/retrieval/acl'
import { bm25Score } from '../../src/game/engine/retrieval/bm25'
import { FIXTURE_DOCUMENTS } from '../../src/game/engine/retrieval/fixture'
import { runPipeline, runPipelineDetailed } from '../../src/game/engine/retrieval/pipeline'
import type { PipelineConfig, PipelineQuery } from '../../src/game/engine/retrieval/types'

const PARAMS = { k1: 1.2, b: 0.75 }

function config(overrides: Partial<PipelineConfig> = {}): PipelineConfig {
  return {
    retriever: 'keyword',
    topK: 5,
    rrfK: 60,
    alpha: 0.5,
    rerank: false,
    role: 'public',
    ...overrides,
  }
}

const codeQuery: PipelineQuery = {
  id: 'q-err-2041',
  text: 'ERR-2041',
  vector: [0, 0, 1],
}

describe('runPipeline', () => {
  it('resolves a query id from the supplied data', () => {
    const result = runPipeline(config({ topK: 1 }), 'q-err-2041', {
      documents: FIXTURE_DOCUMENTS,
      queries: [codeQuery],
    })
    expect(result.hits[0]?.id).toBe('runbook-err')
  })

  it('uses a five-document fixture', () => {
    expect(FIXTURE_DOCUMENTS).toHaveLength(5)
  })

  it('removes restricted and internal docs before ranking for a public role', () => {
    const result = runPipeline(config({ topK: 5 }), codeQuery, { documents: FIXTURE_DOCUMENTS })
    const ids = result.hits.map((hit) => hit.id)
    expect(ids).not.toContain('signing-key')
    expect(ids).not.toContain('oncall')
    expect(ids[0]).toBe('runbook-err')
    expect(result.reranked).toBe(false)

    const visible = filterByAcl(FIXTURE_DOCUMENTS, 'public')
    const runbook = visible.find((doc) => doc.id === 'runbook-err')
    const onFiltered = bm25Score(runbook!, codeQuery.text, visible, PARAMS)
    const onAll = bm25Score(runbook!, codeQuery.text, FIXTURE_DOCUMENTS, PARAMS)
    expect(onFiltered).not.toBeCloseTo(onAll, 8)
    expect(result.hits[0]?.score).toBeCloseTo(onFiltered, 8)
  })

  it('still hides restricted docs when a rerank score would put them first', () => {
    const result = runPipeline(config({ rerank: true, topK: 3 }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
      rerankScores: {
        'q-err-2041': {
          'signing-key': 1,
          'runbook-err': 0.2,
          'faq-error': 0.1,
          pricing: 0.05,
        },
      },
    })
    expect(result.hits.map((hit) => hit.id)).not.toContain('signing-key')
    expect(result.reranked).toBe(true)
    expect(result.hits[0]?.id).toBe('runbook-err')
  })

  it('leaves order unchanged and reports reranked false when a score is missing', () => {
    const keyword = runPipeline(config({ topK: 3, rerank: false }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
    })
    const missing = runPipeline(config({ topK: 3, rerank: true }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
      rerankScores: {
        'q-err-2041': { 'runbook-err': 0.01, 'faq-error': 0.99 },
      },
    })
    expect(missing.reranked).toBe(false)
    expect(missing.hits).toEqual(keyword.hits)
  })

  it('reorders candidates when every rerank score is present', () => {
    const result = runPipeline(config({ retriever: 'hybrid', topK: 3, rerank: true }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
      rerankScores: {
        'q-err-2041': { 'runbook-err': 0.1, 'faq-error': 0.9, pricing: 0.4 },
      },
    })
    expect(result.reranked).toBe(true)
    expect(result.hits.map((hit) => hit.id)).toEqual(['runbook-err', 'faq-error', 'pricing'])
    expect(result.hits[0]?.score).toBe(1)
  })

  it('reranks the configured candidate depth before returning topK', () => {
    const result = runPipeline(config({ retriever: 'hybrid', topK: 1, rerankDepth: 3, rerank: true }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
      rerankScores: {
        'q-err-2041': { 'runbook-err': 0, pricing: 1, 'faq-error': 0 },
      },
    })
    expect(result.reranked).toBe(true)
    expect(result.hits).toHaveLength(1)
    expect(result.hits[0]?.id).toBe('pricing')
  })

  it('reports an unavailable rerank depth when one candidate score is missing', () => {
    const result = runPipeline(config({ topK: 1, rerankDepth: 3, rerank: true }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
      rerankScores: {
        'q-err-2041': { 'runbook-err': 0.1, 'faq-error': 0.9 },
      },
    })
    expect(result.reranked).toBe(false)
    expect(result.rerankStatus).toBe('unavailable')
    expect(result.hits[0]?.id).toBe('runbook-err')
  })

  it('exposes only the score components computed by the selected retrieval run', () => {
    const result = runPipelineDetailed(config({ retriever: 'hybrid', topK: 3 }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
    })
    expect(result.availableScores).toEqual(['keyword', 'meaning', 'merged'])
    expect(result.hits[0]).toMatchObject({
      id: 'runbook-err',
      keywordScore: expect.any(Number),
      meaningScore: expect.any(Number),
      mergedScore: expect.any(Number),
    })
    expect(result.hits[0]).not.toHaveProperty('rerankScore')
  })

  it('lets alpha 0 follow keyword order and alpha 1 follow dense order', () => {
    const data = { documents: FIXTURE_DOCUMENTS }
    const keywordFirst = runPipeline(
      config({ retriever: 'hybrid', alpha: 0, rrfK: 60, topK: 3 }),
      codeQuery,
      data,
    )
    const denseFirst = runPipeline(
      config({ retriever: 'hybrid', alpha: 1, rrfK: 60, topK: 3 }),
      codeQuery,
      data,
    )
    expect(keywordFirst.hits.map((hit) => hit.id)).toEqual(['runbook-err', 'faq-error', 'pricing'])
    expect(denseFirst.hits.map((hit) => hit.id)).toEqual(['pricing', 'runbook-err', 'faq-error'])
    expect(keywordFirst.hits[0]?.score).toBeCloseTo(1 / 61, 8)
  })

  it('shows internal docs to an internal role and restricted docs only to restricted', () => {
    const internal = runPipeline(config({ role: 'internal', topK: 10 }), codeQuery, {
      documents: FIXTURE_DOCUMENTS,
    })
    const restricted = runPipeline(config({ role: 'restricted', topK: 10, retriever: 'keyword' }), {
      id: 'none',
      text: 'zzzz-unmatched',
    }, { documents: FIXTURE_DOCUMENTS })
    expect(internal.hits.map((hit) => hit.id)).toContain('oncall')
    expect(internal.hits.map((hit) => hit.id)).not.toContain('signing-key')
    expect(restricted.hits.map((hit) => hit.id)).toEqual([
      'runbook-err',
      'faq-error',
      'pricing',
      'oncall',
      'signing-key',
    ])
  })
})
