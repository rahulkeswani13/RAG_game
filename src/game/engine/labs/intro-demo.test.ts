import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { LABS } from '../../../content/labs/definitions'
import { getLab } from '../../../content/labs'
import { createCorpusStore, type CorpusBundle } from '../../data/corpusStore'
import { buildIntroDemo, canContinueIntroDemo } from './intro-demo'

async function loadBundle(): Promise<CorpusBundle> {
  const store = createCorpusStore({
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  return store.getState().load('tokens-512-o0')
}

describe('introductory lab activity contracts', () => {
  let bundle: CorpusBundle

  beforeAll(async () => {
    bundle = await loadBundle()
  })

  it('marks only the two evidence-backed comparisons as guided demos and the eight named labs as practice', () => {
    expect(LABS.filter((lab) => lab.activityMode === 'guidedDemo').map(({ id }) => id).sort()).toEqual([
      'rag-basics.d1.lab',
      'reranking.d1.lab',
    ])
    expect(LABS.filter((lab) => lab.activityMode === 'evidencePractice').map(({ id }) => id).sort()).toEqual([
      'chunking.d1.lab',
      'context-eng.d1.lab',
      'embeddings.d1.lab',
      'embeddings.d2.lab',
      'production.d2.lab',
      'rag-basics.d2.lab',
      'reranking.d2.lab',
      'vector-search.d1.lab',
    ])
  })

  it('shows q-001’s actual no-context and source-backed recorded answers in order', () => {
    const lab = getLab('rag-basics', 1)
    expect(lab?.activityMode).toBe('guidedDemo')
    const demo = buildIntroDemo(lab!, bundle)
    expect(demo).not.toBeNull()
    expect(demo!.steps.map(({ id }) => id)).toEqual(['baseline', 'changed'])
    expect(demo!.steps.map(({ ready }) => ready)).toEqual([true, true])
    expect(demo!.steps[0]).toMatchObject({
      controls: { queryMode: 'closed_book' },
      evaluation: { answer: { recordId: 'closed_book:q-001:baseline', contextDocIds: [] } },
    })
    expect(demo!.steps[1]).toMatchObject({
      controls: { queryMode: 'grounded_good' },
      evaluation: { answer: { recordId: 'grounded_good:q-001:baseline', contextDocIds: ['api-err-2041'] } },
    })
    expect(demo!.steps[1]!.evaluation.answer?.text)
      .toContain('ERR-2041 means the request body failed schema validation')
    const sourceRecord = bundle.recordedAnswers.get(demo!.steps[1]!.evaluation.answer!.recordId)
    expect(sourceRecord?.input.context?.[0]?.text)
      .toContain('ERR-2041 means the request body failed schema validation')
    expect(bundle.recordedAnswers.get(demo!.steps[0]!.evaluation.answer!.recordId)?.input.context).toBeUndefined()
  })

  it('shows q-010’s same candidates with the API passage moving from second to first', () => {
    const lab = getLab('reranking', 1)
    expect(lab?.activityMode).toBe('guidedDemo')
    const demo = buildIntroDemo(lab!, bundle)
    expect(demo).not.toBeNull()
    const baseline = demo!.steps[0]!
    const changed = demo!.steps[1]!
    expect(baseline.controls).toMatchObject({ rerank: false })
    expect(changed.controls).toMatchObject({ rerank: true })
    expect(baseline.evaluation.activeMetrics.firstGoldRank).toBe(2)
    expect(changed.evaluation.activeMetrics.firstGoldRank).toBe(1)
    expect(changed.evaluation.hits[0]?.docId).toBe('api-posts-endpoint-v2')
    expect(baseline.evaluation.hits.map(({ id }) => id).sort())
      .toEqual(changed.evaluation.hits.map(({ id }) => id).sort())
    expect(baseline.evaluation.hits.map(({ retrievalRank }) => retrievalRank).sort((a, b) => a - b))
      .toEqual(changed.evaluation.hits.map(({ retrievalRank }) => retrievalRank).sort((a, b) => a - b))
    expect([baseline.ready, changed.ready]).toEqual([true, true])
  })

  it('requires both ready demo artifacts to be visited before Continue', () => {
    const demo = buildIntroDemo(getLab('rag-basics', 1)!, bundle)
    expect(demo).not.toBeNull()
    expect(canContinueIntroDemo(demo!, new Set())).toBe(false)
    expect(canContinueIntroDemo(demo!, new Set(['baseline']))).toBe(false)
    expect(canContinueIntroDemo(demo!, new Set(['changed']))).toBe(false)
    expect(canContinueIntroDemo(demo!, new Set(['baseline', 'changed']))).toBe(true)
  })

  it('keeps Continue closed when a required recorded answer is missing', () => {
    const missingAnswers: CorpusBundle = { ...bundle, recordedAnswers: new Map() }
    const demo = buildIntroDemo(getLab('rag-basics', 1)!, missingAnswers)
    expect(demo).not.toBeNull()
    expect(demo!.steps.map(({ ready }) => ready)).toEqual([false, false])
    expect(canContinueIntroDemo(demo!, new Set(['baseline', 'changed']))).toBe(false)
  })

  it('keeps Continue closed when the changed rerank artifact is unavailable', () => {
    const missingScores: CorpusBundle = { ...bundle, data: { ...bundle.data, rerankScores: {} } }
    const demo = buildIntroDemo(getLab('reranking', 1)!, missingScores)
    expect(demo).not.toBeNull()
    expect(demo!.steps[0]!.ready).toBe(true)
    expect(demo!.steps[1]!.ready).toBe(false)
    expect(canContinueIntroDemo(demo!, new Set(['baseline', 'changed']))).toBe(false)
  })
})
