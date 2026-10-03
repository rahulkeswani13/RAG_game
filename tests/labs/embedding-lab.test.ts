import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { labDefinitionSchema } from '../../src/content/labs/schema'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
let bundle: CorpusBundle
beforeAll(async () => {
  const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))) })
  bundle = await store.getState().load('tokens-512-o0')
})
function experimentLab() {
  return labDefinitionSchema.parse({ ...getLab('embeddings', 4), kind: 'tune', queryIds: ['q-002'],
    controls: [{ id: 'embeddingVariant', label: 'Vector coordinates', options: [
      { value: 'query-permuted-384', label: 'Constructed mismatch' }, { value: 'aligned-384', label: 'Aligned' }, { value: 'projected-128', label: 'Projected to 128' },
    ] }], defaults: { embeddingVariant: 'query-permuted-384' },
    goals: [{ metric: 'goldHitCount', op: 'gte', value: 1, label: 'Find needed evidence', evidence: 'measured' }],
  })
}
it('runs controlled coordinate conditions through the lab evaluator', () => {
  const lab = experimentLab()
  const mismatch = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-002', bundle })
  const aligned = evaluateLab({ lab, controls: { embeddingVariant: 'aligned-384' }, queryId: 'q-002', bundle })
  expect(mismatch.activeMetrics.goldHitCount).toBe(0)
  expect(aligned.activeMetrics.goldHitCount).toBe(1)
  expect(mismatch.allGoalsMet).toBe(false)
  expect(aligned.allGoalsMet).toBe(true)
  expect(mismatch.warnings.join(' ')).toContain('constructed')
})
it('counts transformed signed-int8 index coordinates and labels excluded metadata', () => {
  const lab = experimentLab()
  const projected = evaluateLab({ lab, controls: { embeddingVariant: 'projected-128' }, queryId: 'q-002', bundle })
  expect(projected.activeMetrics.vectorDimensions).toBe(128)
  expect(projected.activeMetrics.vectorCoordinateBytes).toBe(168 * 128)
  expect(projected.activeMetricEvidence.vectorCoordinateBytes.detail).toContain('excludes')
})
it('authors a dimension tradeoff that cannot be solved by choosing either extreme', () => {
  const lab = getLab('embeddings', 4)!
  expect(lab.controls.some((control) => control.id === 'embeddingVariant')).toBe(true)
  const full = evaluateLab({ lab, controls: { embeddingVariant: 'aligned-384' }, queryId: lab.queryIds[0], bundle })
  const smallest = evaluateLab({ lab, controls: { embeddingVariant: 'projected-64' }, queryId: lab.queryIds[0], bundle })
  const middle = evaluateLab({ lab, controls: { embeddingVariant: 'projected-128' }, queryId: lab.queryIds[0], bundle })
  expect(full.allGoalsMet).toBe(false)
  expect(smallest.allGoalsMet).toBe(false)
  expect(middle.allGoalsMet).toBe(true)
})
