import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { labDefinitionSchema } from '../../src/content/labs/schema'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

let bundle: CorpusBundle
beforeAll(async () => {
  const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))) })
  bundle = await store.getState().load('tokens-512-o0')
})

function benchmark(scope?: 'aggregate' | 'everyQuery') {
  return labDefinitionSchema.parse({
    id: 'query-rewrite.d3.lab', worldId: 'query-rewrite', depth: 3, kind: 'rewrite',
    title: 'Compare retrieval coverage', brief: 'Inspect the evidence returned for two different questions.',
    controls: [{ id: 'queryMode', label: 'Query mode', options: [{ value: 'raw', label: 'Original' }, { value: 'multi_query', label: 'Recorded variants' }] }],
    defaults: { queryMode: 'multi_query' }, queryIds: ['q-003', 'q-025'],
    goals: [{ metric: 'recallAtK', op: 'gte', value: 0.75, label: 'Find three quarters of the labeled passages', evidence: 'measured', ...(scope ? { scope } : {}) }],
    taughtTerms: [], scoreColumns: [], resultViews: ['rankedDocuments'], hints: [],
    successCopy: 'The selected requirement is met.', reveals: [],
  })
}

describe('lab benchmark requirements', () => {
  it('rejects a suite-average pass when every query must pass', () => {
    const lab = benchmark('everyQuery')
    const result = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-003', bundle })
    // Existing exact artifacts: q-003 finds its sole source; q-025 finds two of four.
    expect(result.metrics.recallAtK).toBe(0.75)
    expect(result.allGoalsMet).toBe(false)
    expect(result.goals[0]).toMatchObject({ scope: 'everyQuery', passed: false, blockingQueryIds: ['q-025'] })
    expect(result.queries).toMatchObject([
      { queryId: 'q-003', metrics: { recallAtK: 1 }, goals: [{ passed: true }] },
      { queryId: 'q-025', metrics: { recallAtK: 0.5 }, goals: [{ passed: false }] },
    ])
  })

  it('preserves aggregate behavior for existing goals and keeps tab selection out of grading', () => {
    const lab = benchmark()
    const first = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-003', bundle })
    const second = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-025', bundle })
    expect(first.allGoalsMet).toBe(true)
    expect(first.goals[0]).toMatchObject({ scope: 'aggregate', actual: 0.75, blockingQueryIds: [] })
    expect(second.goals).toEqual(first.goals)
    expect(second.queries).toEqual(first.queries)
    expect(second.activeMetrics.recallAtK).toBe(0.5)
  })

  it('keeps a missing query visible and never counts it as passing', () => {
    const lab = benchmark('everyQuery')
    const incomplete: CorpusBundle = { ...bundle, queries: new Map([...bundle.queries].filter(([id]) => id !== 'q-025')) }
    const result = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-003', bundle: incomplete })
    expect(result.allGoalsMet).toBe(false)
    expect(result.goals[0]).toMatchObject({ available: false, passed: false, blockingQueryIds: ['q-025'] })
    expect(result.queries[1]).toMatchObject({ queryId: 'q-025', goals: [{ available: false, passed: false }] })
  })
})
