import { describe, expect, it } from 'vitest'
import { scoreBlindResponse } from './blind-score'
import { seededOrder } from '../game/engine/shuffle'
import type { ContentItem } from './schema'

const common = {
  worldId: 'rag-basics', depth: 1 as const, kind: 'quiz' as const,
  prompt: 'Choose the correct response for this example.',
  explanation: 'The correct response follows the supplied evidence.', xpBase: 10,
}

describe('blind review scoring', () => {
  it('maps displayed choice numbers back to keyed original positions', () => {
    const item: ContentItem = { ...common, id: 'rag-basics.d1.q1', format: 'mcq',
      choices: ['Wrong one', 'Correct', 'Wrong two'], answerIndex: 1,
      rationales: ['Wrong one is unsupported.', 'Correct follows the evidence.', 'Wrong two is unsupported.'],
      misconceptions: ['prompt-replaces-retrieval', null, 'plausibility-is-support'] }
    const display = seededOrder(3, `${item.id}:blind`).indexOf(1) + 1
    expect(scoreBlindResponse(item, display)).toBe(true)
    expect(scoreBlindResponse(item, display === 1 ? 2 : 1)).toBe(false)
  })

  it('scores ordering and matching against both independent display shuffles', () => {
    const ordering: ContentItem = { ...common, id: 'rag-basics.d1.q6', format: 'ordering',
      steps: ['B', 'A', 'C'], correctOrder: [1, 0, 2] }
    const shown = seededOrder(3, `${ordering.id}:blind`)
    expect(scoreBlindResponse(ordering, [1, 0, 2].map((index) => shown.indexOf(index) + 1))).toBe(true)

    const matching: ContentItem = { ...common, id: 'rag-basics.d1.q7', format: 'matching',
      pairs: [{ left: 'A', right: 'a' }, { left: 'B', right: 'b' }, { left: 'C', right: 'c' }] }
    const left = seededOrder(3, `${matching.id}:blind-left`)
    const right = seededOrder(3, `${matching.id}:blind-right`)
    expect(scoreBlindResponse(matching, left.map((index) => right.indexOf(index) + 1))).toBe(true)
  })

  it('scores shuffled scenarios, multi-select, cloze, buckets, and stage sequences', () => {
    const metrics = { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 }
    const scenario: ContentItem = { id: 'rag-basics.d1.s1', worldId: 'rag-basics', depth: 1,
      kind: 'scenario', prompt: 'Which change provides evidence?', situation: 'The answer has no source text.',
      explanation: 'Retrieving the source provides evidence for the answer.', xpBase: 10,
      options: [
        { label: 'Guess', metrics, why: 'Guessing has no source.', misconception: 'prompt-replaces-retrieval' },
        { label: 'Retrieve', metrics, best: true, why: 'Retrieval supplies evidence.' },
        { label: 'Reword', metrics, why: 'Rewording has no source.', misconception: 'plausibility-is-support' },
      ] }
    expect(scoreBlindResponse(scenario, seededOrder(3, `${scenario.id}:blind`).indexOf(1) + 1)).toBe(true)

    const multi: ContentItem = { ...common, id: 'rag-basics.d1.q5', format: 'multi',
      choices: ['A', 'B', 'C', 'D'], answerIndices: [0, 2],
      rationales: ['A is supported.', 'B is unsupported.', 'C is supported.', 'D is unsupported.'],
      misconceptions: [null, 'prompt-replaces-retrieval', null, 'plausibility-is-support'] }
    const multiOrder = seededOrder(4, `${multi.id}:blind`)
    expect(scoreBlindResponse(multi, [0, 2].map((index) => multiOrder.indexOf(index) + 1))).toBe(true)

    const cloze: ContentItem = { ...common, id: 'rag-basics.d1.q8', format: 'cloze',
      template: 'First ___, then ___.', options: ['retrieve', 'generate', 'guess'], answers: [0, 1] }
    const clozeOrder = seededOrder(3, `${cloze.id}:blind`)
    expect(scoreBlindResponse(cloze, [0, 1].map((index) => clozeOrder.indexOf(index) + 1))).toBe(true)

    const buckets: ContentItem = { ...common, id: 'rag-basics.d1.q9', format: 'buckets',
      buckets: [{ label: 'Retrieval' }, { label: 'Generation' }],
      chips: [{ label: 'Find', to: 0 }, { label: 'Write', to: 1 }, { label: 'Search', to: 0 }, { label: 'Draft', to: 1 }] }
    const chipOrder = seededOrder(4, `${buckets.id}:blind`)
    expect(scoreBlindResponse(buckets, chipOrder.map((index) => buckets.chips[index]!.to + 1))).toBe(true)

    const stages: ContentItem = { ...common, id: 'rag-basics.d1.q11', format: 'stages',
      steps: ['Ask', 'Retrieve', 'Generate'] }
    const stageOrder = seededOrder(3, `${stages.id}:blind`)
    expect(scoreBlindResponse(stages, [0, 1, 2].map((index) => stageOrder.indexOf(index) + 1))).toBe(true)
  })

  it('scores free-text rewrites and relative scatter layouts', () => {
    const query: ContentItem = { ...common, id: 'rag-basics.d1.q11', format: 'querylab',
      goldTerms: ['refund', 'policy'], minCoverage: 2 }
    expect(scoreBlindResponse(query, 'current refund policy')).toBe(true)
    expect(scoreBlindResponse(query, 'current policy')).toBe(false)
    const scatter: ContentItem = { ...common, id: 'rag-basics.d1.q12', format: 'scatter',
      chips: [{ label: 'A', gx: 1, gy: 1 }, { label: 'B', gx: 2, gy: 1 }, { label: 'C', gx: 7, gy: 5 }], tolerance: 1 }
    const shown = seededOrder(3, `${scatter.id}:blind`)
    const layout = [{ gx: 0, gy: 0 }, { gx: 0, gy: 1 }, { gx: 7, gy: 5 }]
    expect(scoreBlindResponse(scatter, shown.map((index) => [layout[index]!.gx, layout[index]!.gy]))).toBe(true)
    expect(scoreBlindResponse(scatter, shown.map(() => [0, 0]))).toBe(false)
  })
})
