import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

let bundle: CorpusBundle
beforeAll(async () => {
  const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1)!)))) })
  bundle = await store.getState().load('tokens-512-o0')
})

it('reports actual IVF candidate scoring work separately from returned neighbors', () => {
  const lab = getLab('vector-search', 3)!
  const result = evaluateLab({ lab, controls: { ivfProbes: 2 }, queryId: 'q-002', bundle })
  // Independently inspected cluster assignments contain 64 candidates in the two nearest groups.
  expect(result.activeMetrics.ivfCandidateCount).toBe(64)
  expect(result.activeMetrics.retrievedCount).toBe(5)
  expect(result.activeMetricEvidence.ivfCandidateCount?.origin).toBe('measured')
})

it('makes IVF breadth a recovery-versus-work decision rather than searching every group', () => {
  const lab = getLab('vector-search', 5)!
  const run = (ivfProbes: number) => evaluateLab({ lab, controls: { ivfProbes }, queryId: 'q-010', bundle })
  expect(lab.controls[0]?.options.map(({ value }) => value)).toContain(3)
  expect(run(2).allGoalsMet).toBe(false)
  expect(run(3).allGoalsMet).toBe(true)
  expect(run(3).activeMetrics.ivfCandidateCount).toBe(55)
  expect(run(8).goals.find(({ metric }) => metric === 'ivfCandidateCount')).toMatchObject({ actual: 155, passed: false })
  expect(run(8).allGoalsMet).toBe(false)
})

it('exposes the actual selected groups and exact reference neighbors for a missed-neighbor inspection', () => {
 const lab = getLab('vector-search', 3)!
 const result = evaluateLab({ lab, controls: { ivfProbes: 1 }, queryId: 'q-002', bundle })
 expect(result.ivfSearch?.groups.filter(({ selected }) => selected)).toHaveLength(1)
 expect(result.ivfSearch?.groups.reduce((count, group) => count + (group.selected ? group.candidateCount : 0), 0)).toBe(36)
 expect(result.ivfSearch?.exactNeighborIds).toHaveLength(5)
 expect(result.ivfSearch?.exactNeighborIds.filter((id) => result.hits.some((hit) => hit.id === id))).toHaveLength(2)
})
