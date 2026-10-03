import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs/evaluate'
import { evaluateLabExercise, getLabExercise, type LabExercise, type LabExerciseResponses } from '../../src/game/engine/labs/exercises'

let bundle: CorpusBundle
let chunkBundle128: CorpusBundle
let chunkBundle256: CorpusBundle

beforeAll(async () => {
  const store = createCorpusStore({
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  ;[bundle, chunkBundle128, chunkBundle256] = await Promise.all([
    store.getState().load('tokens-512-o0'),
    store.getState().load('tokens-128-o0'),
    store.getState().load('tokens-256-o0'),
  ])
})

function practiceLab(worldId: string, depth: number) {
  const lab = getLab(worldId, depth)
  if (!lab) throw new Error(`Missing ${worldId} depth ${depth} lab`)
  return { ...lab, activityMode: 'evidencePractice' as const }
}

function responsesForAcceptedValues(exercise: LabExercise): LabExerciseResponses {
  return Object.fromEntries(exercise.tasks.map((task) => [task.id, task.acceptedValues[0]]))
}

function expectNeutralSourceLabels(exercise: LabExercise): void {
  const sources = exercise.excerptSources ?? []
  for (const task of exercise.tasks) {
    for (const option of task.options) {
      const index = sources.findIndex(({ id }) => id === option.value)
      if (index >= 0) expect(option.label).toBe(`Passage ${String.fromCharCode(65 + index)}`)
    }
  }
}

describe('finite evidence-practice exercises', () => {
  it('keeps introductory rationales short and separates exact correction quotes from authored explanations', () => {
    const labs = [practiceLab('rag-basics', 2), practiceLab('chunking', 1), practiceLab('embeddings', 1), practiceLab('embeddings', 2), practiceLab('vector-search', 1), practiceLab('reranking', 2), practiceLab('context-eng', 1), practiceLab('production', 2)]
    for (const lab of labs) {
      const control = lab.controls[0]!
      for (const option of control.options) {
        const controls = { ...lab.defaults, [control.id]: option.value }
        const data = lab.worldId === 'chunking' ? (controls.chunkPreset === 128 ? chunkBundle128 : chunkBundle256) : bundle
        for (const queryId of lab.queryIds) {
          const exercise = getLabExercise(lab, evaluateLab({ lab, controls, queryId, bundle: data }), data)!
          expect(exercise.ready, `${lab.id}/${queryId}`).toBe(true)
          for (const task of exercise.tasks) {
            expect(task.prompt.length, `${lab.id}/${task.id} prompt`).toBeLessThanOrEqual(280)
            expect(task.evidence?.length ?? 0, `${lab.id}/${task.id} rationale`).toBeLessThanOrEqual(200)
            const quotes = Reflect.get(task, 'evidenceQuotes') as readonly string[] | undefined
            for (const quote of quotes ?? []) expect(exercise.excerptSources!.some(({ fullText }) => fullText.includes(quote))).toBe(true)
            if (task.acceptedValues.some((value) => exercise.excerptSources!.some(({ id }) => id === value))) expect(quotes?.length ?? 0).toBeGreaterThan(0)
          }
        }
      }
    }
  })
  it('requires the two q-025 payout passages and an interpretation, with exact returned excerpts', async () => {
    const lab = practiceLab('rag-basics', 2)
    const evaluation = evaluateLab({ lab, controls: { ...lab.defaults, topK: 8 }, queryId: 'q-025', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)

    expect(exercise).not.toBeNull()
    expect(exercise?.ready).toBe(true)
    expect(exercise?.tasks.map(({ id }) => id)).toEqual([
      'practice-evidence-1', 'practice-evidence-2', 'practice-interpretation',
    ])
    expect(exercise?.tasks.every(({ options }) => options.length === 3)).toBe(true)
    expect(exercise?.tasks.every((task) => typeof Reflect.get(task, 'wrongFeedback') === 'string')).toBe(true)

    const sources = Reflect.get(exercise, 'excerptSources') as Array<{ id: string; text: string; fullText: string; provenance: string }>
    expect(sources.some(({ id, fullText }) => id === 'c_8593abffce42' && fullText.includes('Only paid subscriptions attributed to an eligible post enter'))).toBe(true)
    expect(sources.some(({ id, fullText }) => id === 'c_e1d6f75286de' && fullText.includes('within seven days of opening that creator’s eligible post'))).toBe(true)
    expect(sources.every(({ text, fullText, provenance }) => fullText.includes(text) && provenance.length > 0)).toBe(true)
    expect(sources.every(({ text }) => !text.startsWith('#'))).toBe(true)
    expectNeutralSourceLabels(exercise!)

    const accepted = responsesForAcceptedValues(exercise!)
    expect(evaluateLabExercise(exercise!, accepted)).toMatchObject({ ready: true, allCorrect: true })
    expect(evaluateLabExercise(exercise!, {})).toMatchObject({ ready: false, allCorrect: false })
    const wrong = Object.fromEntries(exercise!.tasks.map((task) => [
      task.id,
      task.options.find(({ value }) => !task.acceptedValues.includes(value))?.value,
    ]))
    expect(evaluateLabExercise(exercise!, wrong)).toMatchObject({ ready: true, allCorrect: false })
  })

  it('checks whether the 30-minute subject and condition survive each actual q-120 cut', () => {
    const lab = practiceLab('chunking', 1)
    const evaluation128 = evaluateLab({ lab, controls: { ...lab.defaults, chunkPreset: 128 }, queryId: 'q-120', bundle: chunkBundle128 })
    const exercise128 = getLabExercise(lab, evaluation128, chunkBundle128)
    const evaluation256 = evaluateLab({ lab, controls: { ...lab.defaults, chunkPreset: 256 }, queryId: 'q-120', bundle: chunkBundle256 })
    const exercise256 = getLabExercise(lab, evaluation256, chunkBundle256)
    const anchor = 'The confirmation link stays valid for 30 minutes after it is issued.'

    expect(exercise128).toMatchObject({ ready: true })
    expect(exercise128?.tasks.map(({ id }) => id)).toEqual([
      'practice-evidence-1', 'practice-interpretation',
    ])
    expect(exercise128?.tasks.every(({ options }) => options.length === 3)).toBe(true)
    expect(exercise128?.tasks[0]?.acceptedValues).toEqual(['__practice_no_returned_evidence__'])
    const sources128 = Reflect.get(exercise128, 'excerptSources') as Array<{ id: string; text: string; fullText: string }>
    expect(sources128.some(({ id, fullText }) => id === 'c_9822ee9411ed' && fullText.includes('link stays valid for 30 minutes') && !fullText.includes(anchor))).toBe(true)
    expect(sources128.every(({ text }) => !text.startsWith('#'))).toBe(true)
    expectNeutralSourceLabels(exercise128!)

    expect(exercise256).toMatchObject({ ready: true })
    expect(exercise256?.tasks.every(({ options }) => options.length === 3)).toBe(true)
    expect(exercise256?.tasks[0]?.acceptedValues).toEqual(['c_13e65725f63a'])
    const sources256 = Reflect.get(exercise256, 'excerptSources') as Array<{ id: string; text: string; fullText: string }>
    expect(sources256.some(({ id, fullText }) => id === 'c_13e65725f63a' && fullText.includes(anchor))).toBe(true)
    expect(sources256.every(({ text }) => !text.startsWith('#'))).toBe(true)
    expectNeutralSourceLabels(exercise256!)
  })

  it('compares keyword and dense q-025 results using the actual eligible-post evidence', () => {
    const lab = practiceLab('embeddings', 1)
    const evaluation = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-025', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)
    const eligibleAnchor = 'Only paid subscriptions attributed to an eligible post enter the monthly revenue-share calculation.'
    const attributionAnchor = 'A subscription is attributed to a creator when a reader subscribes within seven days of opening that creator’s eligible post.'

    expect(exercise).toMatchObject({ ready: true })
    expect(exercise?.tasks.map(({ id }) => id)).toEqual([
      'practice-evidence-1', 'practice-evidence-2', 'practice-interpretation',
    ])
    expect(exercise?.tasks.every(({ options }) => options.length === 3)).toBe(true)
    const sources = Reflect.get(exercise, 'excerptSources') as Array<{ id: string; text: string; fullText: string; provenance: string }>
    expect(sources.some(({ id, text, fullText }) => id === 'c_8593abffce42' && text === eligibleAnchor && fullText.includes(eligibleAnchor))).toBe(true)
    expect(sources.some(({ id, text, fullText }) => id === 'c_e1d6f75286de' && text === attributionAnchor && fullText.includes(attributionAnchor))).toBe(true)
    expect(sources.every(({ provenance }) => provenance.includes('retriever='))).toBe(true)
    expect(sources.every(({ text }) => !text.startsWith('#'))).toBe(true)
    expectNeutralSourceLabels(exercise!)
    expect(evaluateLabExercise(exercise!, responsesForAcceptedValues(exercise!))).toMatchObject({ ready: true, allCorrect: true })
  })

  it('grades q-026 and q-027 misses separately and uses q-079 as a finite counterexample', () => {
    const lab = practiceLab('embeddings', 2)
    const payoutAnchor = 'Brackenpost sends approved balances on the 15th of each month; if the 15th is a bank holiday or weekend, transfer starts on the next business day.'
    const monthlyCloseAnchor = 'The earnings month closes at 23:59 UTC on its final calendar day before refund reconciliation begins.'

    const cases = ['q-026', 'q-027', 'q-079'].map((queryId) => {
      const evaluation = evaluateLab({ lab, controls: lab.defaults, queryId, bundle })
      const exercise = getLabExercise(lab, evaluation, bundle)
      return { queryId, exercise }
    })
    for (const { queryId, exercise } of cases) {
      expect(exercise, `${queryId} should have finite evidence tasks`).toMatchObject({ ready: true })
      expect(exercise?.tasks.map(({ id }) => id)).toEqual(queryId === 'q-079'
        ? ['practice-evidence-1', 'practice-counterexample', 'practice-interpretation']
        : ['practice-evidence-1'])
      expect(exercise?.tasks.every(({ options }) => options.length === 3)).toBe(true)
      expect(exercise?.tasks.every(({ wrongFeedback }) => Boolean(wrongFeedback))).toBe(true)
      const sources = Reflect.get(exercise, 'excerptSources') as Array<{ id: string; text: string; fullText: string; provenance: string }>
      if (queryId === 'q-079') {
        const interpretation = exercise!.tasks.find(({ id }) => id === 'practice-interpretation')!
        const supported = interpretation.options.find(({ value }) => interpretation.acceptedValues.includes(value))!
        expect(supported.label).toMatch(/equal output lengths.*compatible coordinates/i)
        expect(interpretation.evidence).toMatch(/equal output lengths.*compatible coordinates/i)
        expect(sources.some(({ id, text, fullText, provenance }) => id === 'c_5bd2a28a0b0d' && text === payoutAnchor && fullText.includes(payoutAnchor) && provenance.includes('q-079'))).toBe(true)
        expect(sources.some(({ id, text, fullText, provenance }) => id === 'c_721bb45af9ce' && text === monthlyCloseAnchor && fullText.includes(monthlyCloseAnchor) && provenance.includes('q-079'))).toBe(true)
        expect(sources.some(({ id }) => id === 'c_97ec0dd9ca6c')).toBe(true)
      } else {
        expect(sources.every(({ provenance }) => provenance.includes(queryId))).toBe(true)
        expect(sources.some(({ provenance }) => provenance.includes('q-079'))).toBe(false)
      }
      expect(evaluateLabExercise(exercise!, responsesForAcceptedValues(exercise!))).toMatchObject({ ready: true, allCorrect: true })
      if (queryId === 'q-026' || queryId === 'q-027') {
        expect(exercise?.tasks[0]?.acceptedValues).toEqual(['__practice_no_returned_evidence__'])
      } else {
        expect(exercise?.tasks[0]?.acceptedValues).not.toEqual(['__practice_no_returned_evidence__'])
        expect(exercise?.tasks[1]?.acceptedValues).toEqual(['pair-close-payout'])
      }
    }
  })

  it('keeps each embeddings depth-two evidence task reachable in both authored coordinate setups', () => {
    const lab = practiceLab('embeddings', 2)
    for (const embeddingVariant of ['query-permuted-384', 'aligned-384']) {
      for (const queryId of ['q-026', 'q-027']) {
        const evaluation = evaluateLab({
          lab,
          controls: { ...lab.defaults, embeddingVariant },
          queryId,
          bundle,
        })
        const exercise = getLabExercise(lab, evaluation, bundle)
        expect(exercise, `${embeddingVariant} ${queryId}`).toMatchObject({ ready: true })
        const task = exercise?.tasks[0]
        expect(task?.options).toHaveLength(3)
        expect(evaluateLabExercise(exercise!, responsesForAcceptedValues(exercise!))).toMatchObject({ ready: true, allCorrect: true })
        if (embeddingVariant === 'query-permuted-384') {
          expect(task?.acceptedValues).toEqual(['__practice_no_returned_evidence__'])
        } else {
          expect(task?.acceptedValues).not.toEqual(['__practice_no_returned_evidence__'])
        }
      }
    }
  })

  it('distinguishes the account-recovery passage from nearby phone-change and diagnostic passages', () => {
    const lab = practiceLab('vector-search', 1)
    const evaluation = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-031', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)
    const recoveryAnchor = 'If you no longer have the phone on the account, choose “I can’t use this phone” and confirm the recovery email; recovery codes are not sent by SMS.'

    expect(exercise).toMatchObject({ ready: true })
    expect(exercise?.tasks.map(({ id }) => id)).toEqual(['practice-evidence-1', 'practice-interpretation'])
    expect(exercise?.tasks.every(({ options }) => options.length === 3)).toBe(true)
    const sources = Reflect.get(exercise, 'excerptSources') as Array<{ id: string; text: string; fullText: string; provenance: string }>
    expect(sources.some(({ id, text, fullText }) => id === 'c_6281f1380524' && text === recoveryAnchor && fullText.includes(recoveryAnchor))).toBe(true)
    expect(sources.some(({ id }) => id === 'c_a37eed6d9512')).toBe(true)
    expect(sources.some(({ id }) => id === 'c_f82bf8873d91')).toBe(true)
    expect(sources.every(({ provenance }) => provenance.includes('topK='))).toBe(true)
    expect(sources.every(({ text }) => !text.startsWith('#'))).toBe(true)
    expectNeutralSourceLabels(exercise!)
    expect(evaluateLabExercise(exercise!, responsesForAcceptedValues(exercise!))).toMatchObject({ ready: true, allCorrect: true })
  })

  it('keeps the q-079 counterexample exercise reachable under both coordinate setups', () => {
    const lab = practiceLab('embeddings', 2)
    for (const embeddingVariant of ['query-permuted-384', 'aligned-384']) {
      const evaluation = evaluateLab({ lab, controls: { ...lab.defaults, embeddingVariant }, queryId: 'q-079', bundle })
      const exercise = getLabExercise(lab, evaluation, bundle)
      expect(exercise, embeddingVariant).toMatchObject({ ready: true })
      expect(exercise?.tasks.map(({ id }) => id)).toEqual([
        'practice-evidence-1', 'practice-counterexample', 'practice-interpretation',
      ])
      expect(evaluateLabExercise(exercise!, responsesForAcceptedValues(exercise!))).toMatchObject({ ready: true, allCorrect: true })
      expectNeutralSourceLabels(exercise!)
      const sources = exercise?.excerptSources ?? []
      expect(sources.every(({ text, fullText }) => fullText.includes(text) && !text.startsWith('#'))).toBe(true)
      expect(sources.some(({ id, provenance }) => id === 'c_5bd2a28a0b0d' && provenance.includes('embeddingVariant=query-permuted-384'))).toBe(true)
      expect(sources.some(({ id, provenance }) => id === 'c_721bb45af9ce' && provenance.includes('embeddingVariant=query-permuted-384'))).toBe(true)
    }
  })
})
