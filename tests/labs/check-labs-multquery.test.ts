import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
import { getLabExercise } from '../../src/game/engine/labs/exercises'
import { analyzeExerciseReachability, checkLabs } from '../../scripts/check-labs'

let bundle: CorpusBundle

beforeAll(async () => {
  const store = createCorpusStore({
    fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
  })
  bundle = await store.getState().load('tokens-512-o0')
})

describe('multi-query lab checker', () => {
  it('requires a shared control configuration with correct exercises for every query', () => {
    const lab = getLab('agentic-rag', 5)!
    const controls = { ...lab.defaults, queryMode: 'multi_hop' }

    const perQuery = lab.queryIds.map((queryId) => {
      const result = evaluateLab({ lab, controls, queryId, bundle })
      const exercise = getLabExercise(lab, result, bundle)
      return { queryId, exercise, goalsMet: result.allGoalsMet }
    })

    expect(perQuery.map(({ exercise }) => exercise?.ready)).toEqual([true, true, true])
    expect(perQuery.every(({ exercise, goalsMet }) => {
      if (!exercise) return false
      return goalsMet && analyzeExerciseReachability(exercise).passingResponses.length > 0
    })).toBe(true)

    const issues = checkLabs([lab], new Map([[bundle.configId, bundle]]))
    expect(issues.filter(({ labId }) => labId === lab.id)).toEqual([])
  })

  it('reports an unready secondary query even when the primary query has a ready exercise', () => {
    const lab = getLab('agentic-rag', 5)!
    const incompleteBundle: CorpusBundle = {
      ...bundle,
      queries: new Map([...bundle.queries].filter(([queryId]) => queryId !== 'q-078')),
    }
    const controls = { ...lab.defaults, queryMode: 'multi_hop' }
    const primary = evaluateLab({ lab, controls, queryId: 'q-075', bundle: incompleteBundle })
    const secondary = evaluateLab({ lab, controls, queryId: 'q-078', bundle: incompleteBundle })

    expect(getLabExercise(lab, primary, incompleteBundle)?.ready).toBe(true)
    expect(secondary.availability.status).toBe('unavailable')

    const issues = checkLabs([lab], new Map([[incompleteBundle.configId, incompleteBundle]]))
    expect(issues.some(({ labId, message }) => labId === lab.id && message.includes('unavailable for q-078'))).toBe(true)
  })
})
