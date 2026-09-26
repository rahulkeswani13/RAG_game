import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { createCorpusStore } from '../../src/game/data/corpusStore'
import { evaluateLab } from '../../src/game/engine/labs'

describe('World 8 learner-computed ranking scores', () => {
  it('grades four entered scores against one actual labeled ranking', async () => {
    const store = createCorpusStore({
      baseUrl: '/data',
      fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))),
    })
    const bundle = await store.getState().load('tokens-512-o0')
    const lab = getLab('eval-metrics', 3)!
    expect(lab.kind).toBe('compute')
    expect(lab.resultViews).toContain('manualScorecard')
    expect(lab.queryIds).toEqual(['q-076'])
    const defaults = evaluateLab({ lab, controls: lab.defaults, queryId: 'q-076', bundle })
    expect(defaults.allGoalsMet).toBe(false)
    expect(defaults.hits.slice(0, 5).map((hit) => bundle.goldChunks.get('q-076')?.has(hit.id))).toEqual([false, true, false, false, true])
    const entered = evaluateLab({
      lab,
      controls: { recallGuess: 1, precisionGuess: 0.4, mrrGuess: 0.5, ndcgGuess: 0.62 },
      queryId: 'q-076',
      bundle,
    })
    expect(entered.allGoalsMet).toBe(true)
    expect(entered.goals).toHaveLength(4)
    expect(entered.goals.every((goal) => goal.evidence.origin === 'derived')).toBe(true)
    expect(entered.activeMetrics.ndcgAtK).toBeCloseTo(0.624, 2)
    expect(entered.activeMetrics.manualNdcgCorrect).toBe(true)
  })
})
