import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { LABS } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
let bundle: CorpusBundle
beforeAll(async () => {
  const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))) })
  bundle = await store.getState().load('tokens-512-o0')
})
it('reorders actual context before trimming while retaining retrieval positions', () => {
  const lab = LABS.find((item) => item.id === 'context-eng.d2.lab')!
  const before = evaluateLab({ lab, controls: lab.defaults, queryId: lab.queryIds[0], bundle })
  const ids = before.hits.map((hit) => hit.id).reverse()
  const after = evaluateLab({ lab, controls: lab.defaults, queryId: lab.queryIds[0], bundle, options: { contextOrderIds: ids } })
  expect(after.hits.map((hit) => hit.id)).toEqual(ids)
  expect(after.hits[0].retrievalRank).toBe(before.hits.at(-1)!.retrievalRank)
  expect(after.activeMetrics.firstGoldContextRank).toBe(2)
})
it('rejects incomplete or duplicate arrangements rather than discarding passages', () => {
  const lab = LABS.find((item) => item.id === 'context-eng.d2.lab')!
  const result = evaluateLab({ lab, controls: lab.defaults, queryId: lab.queryIds[0], bundle, options: { contextOrderIds: ['missing', 'missing'] } })
  expect(result.availability.status).toBe('unavailable')
  expect(result.allGoalsMet).toBe(false)
})
