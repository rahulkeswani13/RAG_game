import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
import { evaluateLabExercise, getLabExercise } from '../../src/game/engine/labs/exercises'

let standardBundle: CorpusBundle
let smallNoOverlap: CorpusBundle
let smallOverlap: CorpusBundle
let headingAwareBundle: CorpusBundle

beforeAll(async () => {
  const store = createCorpusStore({
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  ;[standardBundle, smallNoOverlap, smallOverlap, headingAwareBundle] = await Promise.all([
    store.getState().load('tokens-512-o0'),
    store.getState().load('tokens-128-o0'),
    store.getState().load('tokens-128-o20'),
    store.getState().load('heading-aware'),
  ])
})

describe('Worlds 1–6 real-data labs', () => {
  it('compares two q-032 answers while keeping them separate from live retrieval', () => {
    const lab = getLab('rag-basics', 3)
    expect(lab?.kind).toBe('claimHunt')
    expect(lab?.queryIds).toEqual(['q-032'])
    expect(lab?.controls.find(({ id }) => id === 'queryMode')?.options.map(({ value }) => value)).toEqual([
      'raw', 'closed_book', 'grounded_good',
    ])

    const defaults = evaluateLab({
      lab: lab!,
      controls: lab!.defaults,
      queryId: 'q-032',
      bundle: standardBundle,
    })
    const audit = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, topK: 10, queryMode: 'closed_book' },
      queryId: 'q-032',
      bundle: standardBundle,
    })
    const grounded = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, topK: 10, queryMode: 'grounded_good' },
      queryId: 'q-032',
      bundle: standardBundle,
    })

    expect(defaults.goals[0]).toMatchObject({ actual: 0, passed: false })
    expect(defaults.allGoalsMet).toBe(false)
    expect(audit.availability.status).toBe('ready')
    expect(audit.activeMetrics.recallAtK).toBe(1)
    expect(audit.activeMetrics.faithfulness).toBe(0)
    expect(audit.answer?.contextDocIds).toEqual([])
    expect(audit.answer?.claims.some((claim) => claim.confidentUnsupported && claim.claim.includes('request a new password reset email'))).toBe(true)

    const exercise = getLabExercise(lab!, audit, standardBundle)!
    const unsupportedInstruction = exercise.tasks.find((task) => task.prompt.includes('request a new password reset email'))
    expect(exercise.ready).toBe(true)
    expect(unsupportedInstruction?.acceptedValues).toEqual(['unsupported'])
    const responses = Object.fromEntries(exercise.tasks.map((task) => [task.id, task.acceptedValues[0]!]))
    expect(evaluateLabExercise(exercise, responses).allCorrect).toBe(true)

    expect(grounded.allGoalsMet).toBe(true)
    expect(grounded.activeMetrics.recallAtK).toBe(1)
    expect(grounded.activeMetrics.faithfulness).toBe(1)
    expect(grounded.answer?.contextDocIds).toEqual(['help-password-reset'])
    expect(grounded.answer?.claims).toHaveLength(1)
    expect(grounded.answer?.claims[0]).toMatchObject({
      verifiedLabel: 'supported',
      supportAnchor: 'A password reset link expires 20 minutes after it is issued',
    })
  })

  it('shows overlap recovering the exact confirmation-link boundary on q-120', () => {
    const lab = getLab('chunking', 4)
    expect(lab?.queryIds).toEqual(['q-120'])

    const withoutOverlap = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, chunkPreset: 128, overlap: 0 },
      queryId: 'q-120',
      bundle: smallNoOverlap,
    })
    const withOverlap = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, chunkPreset: 128, overlap: 20 },
      queryId: 'q-120',
      bundle: smallOverlap,
    })

    expect(withoutOverlap.availability.status).toBe('ready')
    expect(withOverlap.availability.status).toBe('ready')
    expect(withoutOverlap.activeMetrics.goldHitCount).toBe(0)
    expect(withOverlap.activeMetrics.goldHitCount).toBe(1)
  })

  it('shows the fixed-size table cut succeeds where heading-aware misses one real row', () => {
    const lab = getLab('chunking', 5)
    expect(lab?.queryIds).toEqual(['q-015', 'q-016', 'q-017'])
    expect(lab?.goals[0]?.scope).toBe('everyQuery')

    const structured = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, chunkPreset: 'heading-aware' },
      queryId: 'q-015',
      bundle: headingAwareBundle,
    })
    const fixed = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, chunkPreset: 512 },
      queryId: 'q-015',
      bundle: standardBundle,
    })

    expect(structured.goals[0]).toMatchObject({ passed: false, blockingQueryIds: ['q-017'] })
    expect(fixed.goals[0]).toMatchObject({ passed: true, blockingQueryIds: [] })
    expect(fixed.queries.map(({ goals }) => goals[0]?.passed)).toEqual([true, true, true])
  })

  it('requires exact-code retrieval evidence on each of the seven recorded queries', () => {
    const lab = getLab('embeddings', 5)
    expect(lab?.queryIds).toEqual(['q-001', 'q-002', 'q-003', 'q-004', 'q-005', 'q-006', 'q-007'])
    expect(lab?.goals[0]?.scope).toBe('everyQuery')

    const vector = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, retriever: 'dense' },
      queryId: 'q-001',
      bundle: standardBundle,
    })
    const keyword = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, retriever: 'keyword' },
      queryId: 'q-001',
      bundle: standardBundle,
    })

    expect(vector.goals[0]?.passed).toBe(false)
    expect(vector.goals[0]?.blockingQueryIds).toContain('q-001')
    expect(keyword.goals[0]).toMatchObject({ passed: true, blockingQueryIds: [] })
  })

  it('requires hybrid search to return relevant evidence for both query types', () => {
    const lab = getLab('hybrid-rrf', 1)
    expect(lab?.goals[0]?.scope).toBe('everyQuery')

    const keyword = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, retriever: 'keyword' },
      queryId: 'q-001',
      bundle: standardBundle,
    })
    const hybrid = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, retriever: 'hybrid' },
      queryId: 'q-001',
      bundle: standardBundle,
    })

    expect(keyword.goals[0]?.passed).toBe(false)
    expect(keyword.goals[0]?.blockingQueryIds).toContain('q-025')
    expect(hybrid.goals[0]).toMatchObject({ passed: true, blockingQueryIds: [] })
  })

  it('prevents a hybrid query-set total from hiding the eligibility miss', () => {
    const lab = getLab('hybrid-rrf', 5)
    expect(lab?.goals[0]?.scope).toBe('everyQuery')

    const defaultRun = evaluateLab({
      lab: lab!,
      controls: lab!.defaults,
      queryId: 'q-001',
      bundle: standardBundle,
    })
    const balanced = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, alpha: 0.75 },
      queryId: 'q-001',
      bundle: standardBundle,
    })

    expect(defaultRun.goals[0]?.blockingQueryIds).toContain('q-026')
    expect(balanced.goals[0]).toMatchObject({ passed: true, blockingQueryIds: [] })
  })

  it('requires the rerank candidate cut to put the needed source first for every query', () => {
    const lab = getLab('reranking', 5)
    expect(lab?.goals[0]?.scope).toBe('everyQuery')
    expect(lab?.controls.find(({ id }) => id === 'rerankDepth')?.options.at(-1)?.label).toBe('Ten candidates')
    expect(lab?.controls.find(({ id }) => id === 'rerankDepth')?.label).toBe('Candidates scored again')

    const result = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, rerank: true, rerankDepth: 10 },
      queryId: 'q-010',
      bundle: standardBundle,
    })

    expect(result.goals[0]).toMatchObject({ scope: 'everyQuery', passed: true, blockingQueryIds: [] })
    expect(result.queries.map(({ queryId, goals }) => [queryId, goals[0]?.passed])).toEqual([
      ['q-010', true],
      ['q-117', true],
    ])

    const tooNarrow = evaluateLab({
      lab: lab!,
      controls: { ...lab!.defaults, rerank: true, rerankDepth: 1 },
      queryId: 'q-010',
      bundle: standardBundle,
    })
    expect(tooNarrow.goals[0]?.blockingQueryIds).toEqual(['q-010', 'q-117'])
  })
})
