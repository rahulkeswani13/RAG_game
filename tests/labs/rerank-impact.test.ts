import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'
import { getLabExercise } from '../../src/game/engine/labs/exercises'
let bundle: CorpusBundle
beforeAll(async () => {
 const store = createCorpusStore({ fetcher: async url => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1)!)))) })
 bundle = await store.getState().load('tokens-512-o0')
})
it('requires inspecting uneven rerank benefit instead of assuming every query improves', () => {
 const lab = { ...getLab('reranking', 4)!, kind: 'trace' as const, queryIds: ['q-002', 'q-010'] }
 const inspect = (queryId: string) => getLabExercise(lab, evaluateLab({lab, controls: {...lab.defaults, rerank: true}, queryId, bundle}), bundle)!
 expect(inspect('q-002').tasks.find(({id}) => id === 'trace-rank-impact')?.acceptedValues).toEqual(['same'])
 expect(inspect('q-010').tasks.find(({id}) => id === 'trace-rank-impact')?.acceptedValues).toEqual(['up'])
})
