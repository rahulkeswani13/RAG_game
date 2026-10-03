import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
import { enumerateExerciseResponses, getLabExercise } from '../../src/game/engine/labs/exercises'

let bundle: CorpusBundle

beforeAll(async () => {
  const store = createCorpusStore({
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  bundle = await store.getState().load('tokens-512-o0')
})

describe('agentic trace claim audit', () => {
  it('adds only the first substantive recorded claim and its source to each executed trace', () => {
    const lab = getLab('agentic-rag', 5)!
    const controls = { ...lab.defaults, queryMode: 'multi_hop' }

    for (const queryId of lab.queryIds) {
      const evaluation = evaluateLab({ lab, controls, queryId, bundle })
      const exercise = getLabExercise(lab, evaluation, bundle)!
      const substantiveClaims = evaluation.answer?.claims.filter(({ claim }) => {
        const text = claim.trim()
        return !/^(?:the\s+)?(?:supplied|provided|given|attached|retrieved|available)\s+(?:document|source|text|context|passage|evidence|information)\s+(?:does\s+not|doesn't|did\s+not|didn't|contains?\s+no|lacks|has\s+no|states?\s+no|mentions?\s+no)\b/i.test(text)
          && !/\b(?:i|we|the assistant|this model)\s+(?:do\s+not|don't|cannot|can't|can\s+not|have\s+no|don't\s+know|do\s+not\s+know|cannot\s+access|can't\s+access)\b/i.test(text)
      }) ?? []
      const labelTask = exercise.tasks.find(({ id }) => id === 'claim-1-label')
      const sourceTask = exercise.tasks.find(({ id }) => id === 'claim-1-source')
      const expectedClaim = substantiveClaims[0]

      expect(exercise.ready, `${queryId} has a ready recorded trace`).toBe(true)
      expect(exercise.tasks.map(({ id }) => id).filter((id) => id.startsWith('trace-call-'))).toEqual([
        'trace-call-1-citation', 'trace-call-2-citation',
      ])
      expect(labelTask?.prompt).toContain(expectedClaim?.claim)
      expect(labelTask?.acceptedValues).toEqual([expectedClaim?.verifiedLabel])
      expect(sourceTask?.acceptedValues).toHaveLength(1)
      expect(exercise.tasks.some(({ id }) => id === 'claim-2-label' || id === 'claim-2-source')).toBe(false)
      expect(enumerateExerciseResponses(exercise).length).toBeLessThanOrEqual(1_000)

      const repeated = getLabExercise(lab, evaluation, bundle)
      expect(repeated?.tasks.find(({ id }) => id === 'claim-1-source')?.options).toEqual(sourceTask?.options)
    }
  })

  it('does not append claim tasks to other trace labs', () => {
    const lab = getLab('agentic-rag', 1)!
    const evaluation = evaluateLab({ lab, controls: { ...lab.defaults, queryMode: 'multi_hop' }, queryId: 'q-076', bundle })
    const exercise = getLabExercise(lab, evaluation, bundle)!

    expect(exercise.tasks.map(({ id }) => id)).toEqual(['trace-call-1-citation', 'trace-call-2-citation'])
  })

  it('fails closed when a recorded trace has no reviewed claim evidence', () => {
    const lab = getLab('agentic-rag', 5)!
    const recordId = 'multi_hop:q-075:baseline'
    const incompleteBundle: CorpusBundle = {
      ...bundle,
      claimsByRecord: new Map([...bundle.claimsByRecord].filter(([id]) => id !== recordId)),
    }
    const evaluation = evaluateLab({
      lab,
      controls: { ...lab.defaults, queryMode: 'multi_hop' },
      queryId: 'q-075',
      bundle: incompleteBundle,
    })

    expect(getLabExercise(lab, evaluation, incompleteBundle)).toMatchObject({ kind: 'trace', ready: false, tasks: [] })
  })
})
