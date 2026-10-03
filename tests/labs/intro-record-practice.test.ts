import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs/evaluate'
import { getIntroRecordPracticeExercise } from '../../src/game/engine/labs/intro-record-practice'
import { evaluateLabExercise } from '../../src/game/engine/labs/exercises'

let bundle: CorpusBundle
beforeAll(async () => {
  const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1)!)))) })
  bundle = await store.getState().load('tokens-512-o0')
})

it('requires both rules from the saved answer input and never treats the live preview as supplied context', () => {
  const lab = getLab('context-eng', 1)!
  const closed = evaluateLab({ lab, controls: { queryMode: 'closed_book' }, queryId: 'q-075', bundle })
  const grounded = evaluateLab({ lab, controls: { queryMode: 'grounded_good' }, queryId: 'q-075', bundle })
  const absent = getIntroRecordPracticeExercise(lab, closed, bundle)!
  const exercise = getIntroRecordPracticeExercise(lab, grounded, bundle)!
  expect(closed.hits.some(({ docId }) => docId === 'creator-eligibility-v3')).toBe(true)
  expect(absent.tasks.slice(0, 2).every((task) => task.acceptedValues.includes('practice:no-supplied-evidence'))).toBe(true)
  expect(exercise.ready).toBe(true)
  expect(exercise.tasks).toHaveLength(3)
  expect(exercise.excerptSources?.filter(({ provenance }) => provenance.includes('Saved input'))).toHaveLength(2)
  const preview = exercise.excerptSources!.find(({ provenance }) => provenance.startsWith('Search preview only'))!
  expect(preview.text).toBe('A private profile requires a follow request to be approved before its posts appear in a new follower’s feed.')
  expect(preview.fullText).toContain(preview.text)
  expect(exercise.tasks[0]!.acceptedValues).not.toEqual(exercise.tasks[1]!.acceptedValues)
  const correct = Object.fromEntries(exercise.tasks.map((task) => [task.id, task.acceptedValues[0]]))
  const incomplete = { ...correct }
  delete incomplete[exercise.tasks[1]!.id]
  expect(evaluateLabExercise(exercise, incomplete).allCorrect).toBe(false)
  expect(evaluateLabExercise(exercise, correct).allCorrect).toBe(true)
  expect(getIntroRecordPracticeExercise(lab, grounded, { ...bundle, recordedAnswers: new Map() })?.ready).toBe(false)
})

it('distinguishes actual webhook retry evidence from acknowledgement and signature evidence', () => {
  const lab = getLab('reranking', 2)!
  const result = evaluateLab({ lab, controls: { rerank: true }, queryId: 'q-009', bundle })
  const exercise = getIntroRecordPracticeExercise(lab, result, bundle)!
  expect(exercise.ready).toBe(true)
  expect(exercise.tasks).toHaveLength(2)
  expect(exercise.excerptSources?.map(({ text }) => text)).toContain('A webhook delivery is retried at most eight times over 24 hours before it moves to the failed-delivery queue.')
  const source = exercise.tasks[0]!
  const accepted = exercise.excerptSources?.find(({ id }) => id === source.acceptedValues[0])
  expect(accepted?.provenance).toContain('api-webhook-retry')
  const correct = Object.fromEntries(exercise.tasks.map((task) => [task.id, task.acceptedValues[0]]))
  expect(evaluateLabExercise(exercise, correct).allCorrect).toBe(true)
  expect(evaluateLabExercise(exercise, { ...correct, [source.id]: source.options.find(({ value }) => !source.acceptedValues.includes(value))!.value }).allCorrect).toBe(false)
  expect(evaluateLabExercise(exercise, {}).ready).toBe(false)
})

it('checks the current payout version rather than treating a supported historical threshold as current', () => {
  const lab = getLab('production', 2)!
  const oldResult = evaluateLab({ lab, controls: { indexSnapshot: 'before-update' }, queryId: 'q-021', bundle })
  const newResult = evaluateLab({ lab, controls: { indexSnapshot: 'after-update' }, queryId: 'q-021', bundle })
  const oldPractice = getIntroRecordPracticeExercise(lab, oldResult, bundle)!
  const practice = getIntroRecordPracticeExercise(lab, newResult, bundle)!
  expect(oldPractice.ready).toBe(true)
  expect(oldPractice.tasks[0]!.acceptedValues).toEqual(['practice:no-supplied-evidence'])
  expect(practice.ready).toBe(true)
  const current = practice.excerptSources!.find(({ id }) => practice.tasks[0]!.acceptedValues.includes(id))!
  expect(current.text).toBe('Version 3 sets the minimum cleared balance at $25 and replaces version 2’s $50 withdrawal threshold.')
  expect(practice.excerptSources!.some(({ text }) => text.includes('Version 2 set the minimum withdrawal at $50'))).toBe(true)
  expect(practice.tasks.every(({ options }) => options.length === 3)).toBe(true)
  expect(practice.excerptSources!.every(({ text, fullText }) => fullText.includes(text))).toBe(true)
})
