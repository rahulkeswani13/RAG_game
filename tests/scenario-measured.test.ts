import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { getWorld, itemSchema, worlds } from '../src/content'
import { createCorpusStore, type CorpusBundle } from '../src/game/data/corpusStore'
import { scenarioMeterRows } from '../src/game/engine/scenario-meters'

describe('authored measured scenario', () => {
  let bundle: CorpusBundle

  beforeAll(async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => {
        const file = url.split('/').at(-1) ?? ''
        return new Response(new Uint8Array(await readFile(resolve('public/data', file))))
      },
    })
    bundle = await store.getState().load('tokens-512-o0')
  })

  it('shows an actual top-five reranking gain and never fabricates answer faithfulness', () => {
    const scenario = getWorld('reranking')?.items.find((entry) => entry.id === 'reranking.d3.s1')
    expect(scenario?.kind).toBe('scenario')
    if (!scenario || scenario.kind !== 'scenario') return
    expect(scenario.measured?.queryId).toBe('q-027')
    const corpus = { configId: bundle.configId, data: bundle.data, goldChunks: bundle.goldChunks }
    const best = scenarioMeterRows(scenario, 0, corpus)
    const wrong = scenarioMeterRows(scenario, 1, corpus)
    expect(best[0]).toMatchObject({ kind: 'measured', before: 0.5, after: 1 })
    expect(wrong[0]).toMatchObject({ kind: 'measured', before: 0.5, after: 0.5 })
    expect(best.find((row) => row.key === 'faithfulness')).toMatchObject({ kind: 'direction' })
  })

  it('resolves every authored measured scenario against a real query and corpus result', () => {
    const scenarios = worlds.flatMap((world) => world.items.filter((item) => item.kind === 'scenario' && item.measured))
    expect(scenarios.length).toBeGreaterThan(0)
    for (const scenario of scenarios) {
      if (scenario.kind !== 'scenario' || !scenario.measured) continue
      expect(scenario.measured.configId).toBe(bundle.configId)
      expect(bundle.queries.has(scenario.measured.queryId)).toBe(true)
      expect(scenario.measured.perOption).toHaveLength(scenario.options.length)
      for (const index of scenario.options.keys()) {
        const rows = scenarioMeterRows(scenario, index, {
          configId: bundle.configId,
          data: bundle.data,
          goldChunks: bundle.goldChunks,
        })
        expect(rows.find((row) => row.key === 'recall')?.kind, `${scenario.id} option ${index}`).toBe('measured')
      }
    }
  })

  it('rejects a measured config list that does not match the answer options', () => {
    const scenario = getWorld('reranking')?.items.find((entry) => entry.id === 'reranking.d3.s1')
    expect(scenario?.kind).toBe('scenario')
    if (!scenario || scenario.kind !== 'scenario' || !scenario.measured) return
    const broken = {
      ...scenario,
      measured: { ...scenario.measured, perOption: scenario.measured.perOption.slice(0, 2) },
    }
    expect(itemSchema.safeParse(broken).success).toBe(false)
  })
})
