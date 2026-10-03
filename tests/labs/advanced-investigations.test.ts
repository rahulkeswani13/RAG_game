import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
import { evaluateLabExercise, getLabExercise } from '../../src/game/engine/labs/exercises'
let bundle: CorpusBundle
let largerChunks: CorpusBundle
beforeAll(async () => {
 const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1)!)))) })
 bundle = await store.getState().load('tokens-512-o0')
 largerChunks = await store.getState().load('tokens-1024-o0')
})
it('requires exact table-row evidence on every chunking capstone query', () => {
 const lab = getLab('chunking', 5)!
 for (const queryId of lab.queryIds) {
  const result = evaluateLab({ lab, controls: { chunkPreset: 512 }, queryId, bundle })
  const exercise = getLabExercise(lab, result, bundle)
  expect(exercise?.ready).toBe(true)
  expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
  expect(exercise?.tasks[0]?.evidence).toContain(queryId === 'q-017' ? 'Brazil' : queryId === 'q-016' ? 'Japan' : 'United States')
 }
})
it('requires reading the actual payment evidence after changing chunk size', () => {
 const lab = getLab('chunking', 3)!
 const result = evaluateLab({ lab, controls: { ...lab.defaults, chunkPreset: 1024 }, queryId: 'q-025', bundle: largerChunks })
 const exercise = getLabExercise(lab, result, largerChunks)
 expect(result.allGoalsMet).toBe(true)
 expect(exercise?.ready).toBe(true)
 expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
 expect(exercise?.tasks.every(task => task.evidence && task.acceptedValues.every(value => value === '__not_retrieved__' || result.hits.some(hit => hit.id === value)))).toBe(true)
})
it('requires a returned source decision for each exact-code benchmark query', () => {
 const lab = getLab('embeddings', 5)!
 expect(lab.queryIds).toHaveLength(7)
 for (const queryId of lab.queryIds) {
  const result = evaluateLab({ lab, controls: { retriever: 'keyword' }, queryId, bundle })
  const exercise = getLabExercise(lab, result, bundle)
  expect(result.allGoalsMet).toBe(true)
  expect(exercise?.ready).toBe(true)
  expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
  expect(exercise?.tasks[0]?.acceptedValues.some(value => result.hits.some(hit => hit.id === value))).toBe(true)
 }
})
it('balances an exact code against a paraphrase instead of maximizing vector weight', () => {
 const lab = getLab('hybrid-rrf', 3)!
 const run = (alpha: number) => evaluateLab({ lab, controls: { alpha }, queryId: 'q-026', bundle })
 expect(run(0.25).allGoalsMet).toBe(false)
 expect(run(0.75).allGoalsMet).toBe(true)
 expect(run(1).allGoalsMet).toBe(false)
 expect(run(1).queries.find(query => query.queryId === 'q-001')?.metrics.goldHitCount).toBe(0)
 expect(run(1).goals[0]?.blockingQueryIds).toEqual(['q-001'])
})
it('retains the payment anchor within a real included-context token limit', () => {
 const lab = getLab('context-eng', 3)!
 const run = (contextBudget: number) => evaluateLab({ lab, controls: { contextBudget }, queryId: 'q-025', bundle })
 expect(run(8).allGoalsMet).toBe(false)
 expect(run(32).allGoalsMet).toBe(true)
 expect(run(128).allGoalsMet).toBe(false)
 expect(run(32).activeMetrics.contextTokenCount).toBe(32)
 expect(run(128).activeMetrics.contextTokenCount).toBe(128)
 expect(run(32).activeMetricEvidence.contextTokenCount?.origin).toBe('measured')
})
it('checks that keeping fewer flat-scan results does not reduce compared vectors', () => {
 const lab = getLab('vector-search', 2)!
 for (const topK of [1, 5]) {
  const result = evaluateLab({ lab, controls: { topK }, queryId: 'q-044', bundle })
  const exercise = getLabExercise(lab, result, bundle)
  const task = exercise?.tasks.find(task => task.id === 'trace-flat-work')
  expect(task?.acceptedValues).toEqual(['all-vectors'])
  expect(task?.evidence).toContain('155')
  expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
 }
})
it('requires inspecting retained evidence and the deduplication counterexample', () => {
 const lab = getLab('context-eng', 5)!
 for (const [contextAssembly, expectedEffect] of [
  ['repeats-before-needed-source', 'recovers'],
  ['needed-source-before-repeats', 'unchanged'],
 ] as const) {
  const result = evaluateLab({ lab, controls: { contextAssembly, dedupPolicy: 'collapse-exact-chunk-ids' }, queryId: 'q-025', bundle })
  const exercise = getLabExercise(lab, result, bundle)
  expect(exercise?.ready).toBe(true)
  expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
  expect(exercise?.tasks.find(task => task.id === 'context-retained-anchor')?.acceptedValues).toEqual(['c_8593abffce42'])
  expect(exercise?.tasks.find(task => task.id === 'context-dedup-effect')?.acceptedValues).toEqual([expectedEffect])
 }
})
it('requires checking source evidence across the hybrid capstone query set', () => {
 const lab = getLab('hybrid-rrf', 5)!
 for (const queryId of lab.queryIds) {
  const result = evaluateLab({ lab, controls: { retriever: 'hybrid', alpha: 0.75 }, queryId, bundle })
  const exercise = getLabExercise(lab, result, bundle)
  expect(result.allGoalsMet).toBe(true)
  expect(exercise?.ready).toBe(true)
  expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
  expect(exercise?.tasks.some(task => task.acceptedValues.some(value => result.hits.some(hit => hit.id === value)))).toBe(true)
 }
})
it('requires auditing each saved answer before accepting the evaluation release gate', () => {
 const lab = getLab('eval-metrics', 5)!
 for (const queryId of lab.queryIds) {
  const result = evaluateLab({ lab, controls: { retriever: 'hybrid', queryMode: 'grounded_good' }, queryId, bundle })
  const exercise = getLabExercise(lab, result, bundle)
  expect(result.allGoalsMet).toBe(true)
  expect(exercise?.ready).toBe(true)
  expect(exercise?.tasks.some(task => task.id === 'claim-1-label')).toBe(true)
  expect(exercise?.tasks.some(task => task.id === 'claim-1-source')).toBe(true)
  expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
 }
})
it('keeps two basic RAG sources without exceeding the included-text allowance', () => {
 const lab = getLab('rag-basics', 4)!
 const run = (contextBudget: number) => evaluateLab({ lab, controls: { contextBudget }, queryId: 'q-025', bundle })
 expect(run(128).allGoalsMet).toBe(false)
 expect(run(512).allGoalsMet).toBe(true)
 expect(run(1024).activeMetrics.contextTokenCount).toBe(1024)
 expect(run(1024).allGoalsMet).toBe(false)
})
it('requires withholding a restricted source from public callers even when an authorized caller can retrieve it', () => {
 const lab = getLab('production', 3)!
 const result = evaluateLab({ lab, controls: { aclRole: 'restricted' }, queryId: 'q-090', bundle })
 const exercise = getLabExercise(lab, result, bundle)
 expect(result.allGoalsMet).toBe(true)
 expect(exercise?.ready).toBe(true)
 expect(exercise?.tasks.find(task => task.id === 'acl-public-boundary')?.acceptedValues).toEqual(['exclude'])
 expect(exercise?.tasks.find(task => task.id === 'acl-restricted-boundary')?.acceptedValues).toEqual(['allow'])
 expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
})
it('requires finding the actual eligibility passage after widening rerank depth', () => {
 const lab = getLab('reranking', 3)!
 const result = evaluateLab({ lab, controls: { rerank: true, rerankDepth: 5 }, queryId: 'q-117', bundle })
 const exercise = getLabExercise(lab, result, bundle)
 expect(result.allGoalsMet).toBe(true)
 expect(exercise?.ready).toBe(true)
 expect(exercise?.tasks[0]?.acceptedValues.some(value => result.hits.some(hit => hit.id === value))).toBe(true)
 expect(evaluateLabExercise(exercise!, {}).allCorrect).toBe(false)
})
it('contrasts a source-backed answer with the refusal in both evidence-boundary capstones', () => {
 for (const [worldId, comparisonRecordId] of [
  ['rag-basics', 'grounded_good:q-032:baseline'],
  ['faithfulness', 'grounded_good:q-027:baseline'],
 ] as const) {
  const lab = getLab(worldId, 5)!
  const result = evaluateLab({ lab, controls: { queryMode: 'closed_book' }, queryId: 'q-096', bundle })
  const exercise = getLabExercise(lab, result, bundle)
  expect(exercise?.ready).toBe(true)
  expect(exercise?.comparison?.recordId).toBe(comparisonRecordId)
  expect(exercise?.tasks.find(task => task.id === 'claim-response-stance')?.acceptedValues).toEqual(['declines'])
  expect(exercise?.tasks.find(task => task.id === 'comparison:claim-1-label')?.acceptedValues).toEqual(['supported'])
  expect(exercise?.tasks.some(task => task.id === 'comparison:claim-1-source')).toBe(true)
  expect(evaluateLabExercise(exercise!, { 'claim-response-stance': 'declines' }).allCorrect).toBe(false)
 }
})
it('diagnoses a passage buried by fusion without inventing a missing component candidate', () => {
 const lab = getLab('hybrid-rrf', 4)!
 const inspect = (rrfK: number) => getLabExercise(lab, evaluateLab({ lab, controls: { rrfK }, queryId: 'q-026', bundle }), bundle)
 expect(inspect(60)?.rankComparison).toMatchObject({ keywordRank: 118, vectorRank: 1, fusedRank: 23, keptCount: 5 })
 expect(inspect(60)?.tasks.find(task => task.id === 'trace-fusion-position')?.acceptedValues).toEqual(['fused-cut'])
 expect(inspect(1)?.rankComparison?.fusedRank).toBe(2)
 expect(inspect(1)?.tasks.find(task => task.id === 'trace-fusion-position')?.acceptedValues).toEqual(['both-returned'])
})

it('cannot complete either evidence-boundary capstone without its comparison artifacts', () => {
 for (const [worldId, recordId] of [
  ['rag-basics', 'grounded_good:q-032:baseline'],
  ['faithfulness', 'grounded_good:q-027:baseline'],
 ] as const) {
  const lab = getLab(worldId, 5)!
  const result = evaluateLab({ lab, controls: { queryMode: 'closed_book' }, queryId: 'q-096', bundle })
  const records = new Map(bundle.recordedAnswers)
  records.delete(recordId)
  const claims = new Map(bundle.claimsByRecord)
  claims.delete(recordId)
  const noContext = new Map(bundle.recordedAnswers)
  const record = noContext.get(recordId)!
  noContext.set(recordId, { ...record, input: { ...record.input, context: [] } })
  for (const incomplete of [
   { ...bundle, recordedAnswers: records },
   { ...bundle, claimsByRecord: claims },
   { ...bundle, recordedAnswers: noContext },
  ]) {
   const exercise = getLabExercise(lab, result, incomplete)!
   expect(exercise.ready).toBe(false)
   expect(evaluateLabExercise(exercise, { 'claim-response-stance': 'declines' }).allCorrect).toBe(false)
  }
 }
})
