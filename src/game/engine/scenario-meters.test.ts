import { describe, expect, it } from 'vitest'
import type { ScenarioItem } from '../../content/schema'
import type { PipelineData } from './retrieval/types'
import { scenarioMeterRows } from './scenario-meters'

const zero = { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 }
const keyword = { retriever: 'keyword', topK: 1, rrfK: 60, alpha: 0.5, rerank: false, role: 'public' } as const

function item(measured = false): ScenarioItem {
  return {
    id: 'rag-basics.d3.s1', worldId: 'rag-basics', depth: 3, kind: 'scenario',
    prompt: 'Choose a retrieval change.', situation: 'The current search misses the answer.',
    explanation: 'The right page must be retrieved.', xpBase: 20,
    options: [
      { label: 'Keep one result', metrics: zero, why: 'The answer is still absent.' },
      { label: 'Keep two results', metrics: { ...zero, recallAtK: 0.2, faithfulness: 0.1 }, best: true, why: 'The answer enters the result list.' },
      { label: 'Return nothing', metrics: { ...zero, recallAtK: -0.2 }, why: 'No answer is retrieved.' },
    ],
    ...(measured ? {
      measured: {
        queryId: 'q-test', configId: 'tokens-512-o0',
        before: keyword,
        perOption: [keyword, { ...keyword, topK: 2 }, { ...keyword, topK: 0 }],
      },
    } : {}),
  } as ScenarioItem
}

const data: PipelineData = {
  documents: [
    { id: 'distractor', text: 'refund policy policy refund', acl: 'public' },
    { id: 'gold', text: 'refunds take 30 days', acl: 'public' },
  ],
  queries: [{ id: 'q-test', text: 'refund policy' }],
}
const gold = new Map([['q-test', new Set(['gold'])]])

describe('scenario meter provenance', () => {
  it('shows direction only for an illustrative scenario, without numeric baselines', () => {
    const rows = scenarioMeterRows(item(), 1)
    expect(rows.map((row) => row.key)).toEqual(['recall', 'faithfulness'])
    expect(rows.every((row) => row.kind === 'direction')).toBe(true)
    expect(rows[0]).toMatchObject({ direction: 'up', provenance: 'Illustrative direction' })
    expect(rows.some((row) => 'before' in row || 'after' in row)).toBe(false)
  })

  it('measures recall from the exact corpus configurations and leaves unsupported metrics directional', () => {
    const rows = scenarioMeterRows(item(true), 1, { data, goldChunks: gold, configId: 'tokens-512-o0' })
    expect(rows[0]).toMatchObject({ key: 'recall', kind: 'measured', before: 0, after: 1, provenance: 'Measured on the corpus' })
    expect(rows[1]).toMatchObject({ key: 'faithfulness', kind: 'direction', provenance: 'Illustrative direction' })
    expect(rows[1]).not.toHaveProperty('after')
  })

  it('does not claim a measurement when the matching corpus bundle is unavailable', () => {
    const rows = scenarioMeterRows(item(true), 1)
    expect(rows[0]).toMatchObject({ kind: 'unavailable', provenance: 'Corpus result unavailable' })
    expect(rows[0]).not.toHaveProperty('after')
  })

  it('keeps only plain taught labels in World 1 Level 1', () => {
    const early = { ...item(), depth: 1 as const }
    const rows = scenarioMeterRows(early, null)
    expect(rows.map((row) => row.label)).toEqual(['Found the right pages', 'Stuck to the pages'])
  })
})
