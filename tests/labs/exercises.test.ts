import { describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { getLab } from '../../src/content/labs'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs/evaluate'
import { enumerateExerciseResponses, evaluateLabExercise, getLabExercise, type LabExercise } from '../../src/game/engine/labs/exercises'

async function loadBundle(configId = 'tokens-512-o0') {
  const store = createCorpusStore({
    baseUrl: '/data',
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  return store.getState().load(configId)
}

describe('finite lab exercises', () => {
  it('keeps blank answers unready and requires every finite response to be correct', () => {
    const exercise: LabExercise = {
      kind: 'claimHunt',
      ready: true,
      tasks: [
        { id: 'claim-1-label', prompt: 'Classify the claim.', options: [
          { value: 'supported', label: 'Supported' }, { value: 'unsupported', label: 'Unsupported' },
        ], acceptedValues: ['unsupported'] },
        { id: 'claim-1-source', prompt: 'Choose the source with its recorded anchor.', options: [
          { value: 'source-a', label: 'Source A' }, { value: '__no_anchor__', label: 'No supplied anchor' },
        ], acceptedValues: ['__no_anchor__'] },
      ],
    }

    expect(evaluateLabExercise(exercise, {})).toMatchObject({ ready: false, allCorrect: false })
    expect(evaluateLabExercise(exercise, { 'claim-1-label': 'unsupported', 'claim-1-source': 'source-a' })).toMatchObject({
      ready: true,
      allCorrect: false,
      feedback: [
        { taskId: 'claim-1-label', status: 'correct' },
        { taskId: 'claim-1-source', status: 'incorrect' },
      ],
    })
    expect(evaluateLabExercise(exercise, { 'claim-1-label': 'unsupported', 'claim-1-source': '__no_anchor__' })).toMatchObject({
      ready: true,
      allCorrect: true,
    })
  })

  it('enumerates the blank state as well as each authored finite response', () => {
    const exercise: LabExercise = {
      kind: 'rewrite',
      ready: true,
      tasks: [{ id: 'rewrite-source-1', prompt: 'Choose a returned passage.', options: [
        { value: 'chunk-a', label: 'Passage A' }, { value: '__not_retrieved__', label: 'No matching passage returned' },
      ], acceptedValues: ['__not_retrieved__'] }],
    }

    expect(enumerateExerciseResponses(exercise)).toEqual([
      {},
      { 'rewrite-source-1': 'chunk-a' },
      { 'rewrite-source-1': '__not_retrieved__' },
    ])
  })

  it('builds claim-label and source-anchor choices from a mixed recorded answer', async () => {
    const bundle = await loadBundle()
    const authored = getLab('faithfulness', 2)!
    const lab = { ...authored, queryIds: ['q-030'] }
    const evaluation = evaluateLab({ lab, controls: { queryMode: 'grounded_good' }, queryId: 'q-030', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!
    const claim = evaluation.answer?.claims[0]
    const labelTask = exercise.tasks.find(({ id }) => id === 'claim-1-label')
    const sourceTask = exercise.tasks.find(({ id }) => id === 'claim-1-source')

    expect(exercise.ready).toBe(true)
    expect(claim?.verifiedLabel).toBe('unsupported')
    expect(labelTask?.prompt).toContain(claim?.claim)
    expect(labelTask?.acceptedValues).toEqual(['unsupported'])
    expect(sourceTask?.options.map(({ value }) => value)).toEqual(['creator-tax-form-1099', '__no_anchor__'])
    expect(sourceTask?.acceptedValues).toEqual(['__no_anchor__'])
    expect(evaluateLabExercise(exercise, {
      'claim-1-label': 'unsupported', 'claim-1-source': '__no_anchor__',
    }).allCorrect).toBe(true)
  })

  it('does not turn supplied-document metaclaims into factual claim exercises', async () => {
    const bundle = await loadBundle()
    const authored = getLab('faithfulness', 2)!
    const lab = { ...authored, queryIds: ['q-077'], controls: [{ id: 'queryMode' as const, label: 'Recorded answer', options: [{ value: 'grounded_bad', label: 'Supplied unrelated text' }, { value: 'closed_book', label: 'No text supplied' }] }], defaults: { queryMode: 'grounded_bad' } }
    const evaluation = evaluateLab({ lab, controls: { queryMode: 'grounded_bad' }, queryId: 'q-077', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!

    expect(evaluation.answer?.claims).toHaveLength(2)
    expect(exercise).toMatchObject({ ready: false, tasks: [] })
  })

  it('checks an explicit recorded refusal when the answer contains no factual claim to label', async () => {
    const bundle = await loadBundle()
    const lab = getLab('faithfulness', 5)!
    const evaluation = evaluateLab({ lab, controls: { queryMode: 'closed_book' }, queryId: 'q-096', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!
    const task = exercise.tasks[0]

    expect(evaluation.activeMetrics.abstained).toBe(true)
    expect(evaluation.answer?.claims.every(({ claim }) => /\b(?:i|we)\b/i.test(claim))).toBe(true)
    expect(exercise.ready).toBe(true)
    expect(task?.id).toBe('claim-response-stance')
    expect(exercise.comparison?.recordId).toBe('grounded_good:q-027:baseline')
    expect(exercise.tasks.some(({ id }) => id === 'comparison:claim-1-source')).toBe(true)
    expect(task?.acceptedValues).toEqual(['declines'])
    expect(task?.evidence).toBe(evaluation.answer?.text)
  })

  it('traces a dependent search to the source returned by the first search', async () => {
    const bundle = await loadBundle()
    const lab = getLab('agentic-rag', 3)!
    const evaluation = evaluateLab({ lab, controls: { traceAction: 'retrieve_again' }, queryId: 'q-081', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!
    const task = exercise.tasks.find(({ id }) => id === 'trace-followup-source')

    expect(evaluation.retrievalTrace?.[1]?.followUpBasis).toEqual({ term: 'next payout cycle', sourceDocId: 'creator-bank-details' })
    expect(exercise.ready).toBe(true)
    expect(task?.prompt).toContain('next payout cycle')
    expect(task?.options.map(({ value }) => value)).toContain('creator-bank-details')
    expect(task?.acceptedValues).toEqual(['creator-bank-details'])

    const stop = evaluateLab({ lab, controls: { traceAction: 'stop' }, queryId: 'q-081', bundle })
    expect(getLabExercise(lab, stop, bundle)).toMatchObject({ ready: false, tasks: [] })
  })

  it('adds a plain passage-inspection task when a trace lab has results but no executed-call artifact', async () => {
    const bundle = await loadBundle('tokens-256-o0')
    const lab = getLab('chunking', 2)!
    const evaluation = evaluateLab({ lab, controls: { chunkPreset: 256 }, queryId: 'q-034', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!

    expect(evaluation.retrievalTrace).toBeUndefined()
    expect(evaluation.hits.length).toBeGreaterThan(0)
    expect(exercise.ready).toBe(true)
    expect(exercise.tasks.map(({ id }) => id)).toEqual(['trace-result-source-1'])
    expect(exercise.tasks[0]?.prompt).toContain('for seven days after Brackenpost emails')
    expect(exercise.tasks[0]?.options.map(({ value }) => value)).toEqual([
      ...evaluation.hits.map(({ id }) => id), '__not_retrieved__',
    ])
  })

  it('checks each proposed-search citation against that exact call result set', async () => {
    const bundle = await loadBundle()
    const lab = getLab('agentic-rag', 1)!
    const evaluation = evaluateLab({ lab, controls: { queryMode: 'multi_hop' }, queryId: 'q-076', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!

    expect(exercise.tasks.map(({ id }) => id)).toEqual(['trace-call-1-citation', 'trace-call-2-citation'])
    expect(exercise.tasks[0]?.acceptedValues).toEqual(['__not_retrieved__'])
    expect(exercise.tasks[1]?.acceptedValues).toEqual(['creator-payout-policy-v3'])
    expect(exercise.tasks[0]?.options.map(({ value }) => value)).not.toContain('creator-eligibility-v3')
    expect(exercise.tasks[0]?.options.map(({ value }) => value)).toContain('__not_retrieved__')
  })

  it('checks q-105’s empty answer-source labels without claiming a product feature is absent', async () => {
    const bundle = await loadBundle()
    const lab = getLab('agentic-rag', 4)!
    const evaluation = evaluateLab({ lab, controls: { traceAction: 'stop' }, queryId: 'q-105', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!
    const task = exercise.tasks[0]

    expect(bundle.queries.get('q-105')?.goldDocIds).toEqual([])
    expect(task?.id).toBe('trace-labeled-source')
    expect(task?.acceptedValues).toEqual(['__not_retrieved__'])
    expect(task?.prompt).toContain('Which source does the corpus label')
    expect(task?.prompt).not.toContain('cannot export')
  })

  it('matches rewrite outputs against exact labeled chunks in the current search results', async () => {
    const bundle = await loadBundle()
    const lab = getLab('query-rewrite', 1)!
    const raw = evaluateLab({ lab, controls: { queryMode: 'raw' }, queryId: 'q-027', bundle })
    const exercise = getLabExercise(lab, raw, bundle)!
    const first = exercise.tasks.find(({ id }) => id === 'rewrite-source-1')
    const second = exercise.tasks.find(({ id }) => id === 'rewrite-source-2')

    expect(raw.hits.some(({ id }) => bundle.goldChunks.get('q-027')?.has(id))).toBe(true)
    expect(exercise.ready).toBe(true)
    expect(exercise.tasks.map(({ id }) => id)).toEqual(['rewrite-source-1', 'rewrite-source-2'])
    expect(first?.acceptedValues).toEqual(['c_5bd2a28a0b0d'])
    expect(second?.acceptedValues).toEqual(['__not_retrieved__'])
    expect(first?.options.map(({ value }) => value)).toEqual([
      ...raw.hits.map(({ id }) => id), '__not_retrieved__',
    ])
  })

  it('keeps multi-anchor rewrite exercises within the finite response-grid bound', async () => {
    const bundle = await loadBundle()
    const lab = getLab('query-rewrite', 2)!
    const evaluation = evaluateLab({ lab, controls: { queryMode: 'raw' }, queryId: 'q-025', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!

    expect(bundle.queries.get('q-025')?.goldAnchors).toHaveLength(4)
    expect(exercise.tasks.map(({ id }) => id)).toEqual(['rewrite-source-1', 'rewrite-source-2'])
    expect(enumerateExerciseResponses(exercise).length).toBeLessThanOrEqual(1_000)
  })

  it('offers a stable finite permutation grid whose order metadata tracks the current context preview', async () => {
    const bundle = await loadBundle()
    const lab = getLab('context-eng', 2)!
    const ranked = evaluateLab({ lab, controls: { contextOrder: 'ranked' }, queryId: 'q-080', bundle })
    const reversed = evaluateLab({ lab, controls: { contextOrder: 'reverse' }, queryId: 'q-080', bundle })
    const exercise = getLabExercise(lab, ranked, bundle)!
    const reversedExercise = getLabExercise(lab, reversed, bundle)!
    const task = exercise.tasks.find(({ id }) => id === 'context-order')
    const reversedTask = reversedExercise.tasks.find(({ id }) => id === 'context-order')

    expect(exercise.ready).toBe(true)
    expect(task?.options).toHaveLength(120)
    expect(task?.options.map(({ value }) => value)).toEqual(reversedTask?.options.map(({ value }) => value))
    expect(task?.contextOrderIds).toEqual(ranked.hits.map(({ id }) => id))
    expect(reversedTask?.contextOrderIds).toEqual(reversed.hits.map(({ id }) => id))
    expect(task?.options.every(({ value, contextOrderIds }) => value === JSON.stringify(contextOrderIds))).toBe(true)
    expect(task?.acceptedValues.some((value) => {
      const order = JSON.parse(String(value)) as string[]
      return order.findIndex((id) => bundle.goldChunks.get('q-080')?.has(id)) < 2
    })).toBe(true)
    expect(enumerateExerciseResponses(exercise)).toHaveLength(121)
  })

  it('compares exact recorded context orders without turning them into causal answer claims', async () => {
    const bundle = await loadBundle()
    const lab = getLab('context-eng', 4)!
    const evaluation = evaluateLab({
      lab, controls: { contextOrder: 'policy_first', queryMode: 'grounded_good' }, queryId: 'q-075', bundle,
    })
    const exercise = getLabExercise(lab, evaluation, bundle)!
    const task = exercise.tasks.find(({ id }) => id === 'context-order')

    expect(evaluation.answer?.recordId).toBe('grounded_good:q-075:order-policy_first:baseline')
    expect(task?.options.map(({ value }) => value)).toEqual(['policy_first', 'eligibility_first', 'schedule_first'])
    expect(task?.options.map(({ contextOrderIds }) => contextOrderIds)).toEqual([
      ['creator-payout-policy-v3', 'creator-eligibility-v3', 'creator-payout-schedule-v3'],
      ['creator-eligibility-v3', 'creator-payout-schedule-v3', 'creator-payout-policy-v3'],
      ['creator-payout-schedule-v3', 'creator-eligibility-v3', 'creator-payout-policy-v3'],
    ])
    expect(task?.acceptedValues).toEqual(['eligibility_first', 'schedule_first'])
    expect(task?.contextOrderIds).toEqual(evaluation.answer?.contextDocIds)
  })
})
