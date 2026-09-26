import { describe, expect, it } from 'vitest'
import type { StateStorage } from 'zustand/middleware'
import { createProgressStore } from './progress'

const storage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

function makeStore() {
  return createProgressStore(storage)
}

const result = {
  nodeId: 'rag-basics-core',
  labId: 'rag-basics.d1',
  depth: 1,
  scorePct: 67,
  xpEarned: 24,
  answers: 3,
  correct: 2,
  bestCombo: 2,
}

describe('real-lab lesson clearing', () => {
  it('records the first-lab introduction as seen', () => {
    const store = makeStore()
    expect(store.getState().labIntroSeen).toBe(false)
    store.getState().recordLabIntroSeen()
    expect(store.getState().labIntroSeen).toBe(true)
  })

  it('does not clear a new level without its real lab result', () => {
    const store = makeStore()
    store.getState().recordLessonSeen(result.nodeId, result.depth)
    store.getState().recordLesson({ ...result, scorePct: 100, correct: 3 })

    expect(store.getState().nodes[result.nodeId]?.depthsCleared).toEqual([])
  })

  it('clears at two of three correct after shipping the real lab', () => {
    const store = makeStore()
    store.getState().recordLessonSeen(result.nodeId, result.depth)
    store.getState().recordLabSolved(result.labId, {
      bestConfig: { topK: 5 },
      metrics: { recallAtK: 0.8 },
      solvedAt: '2026-09-26T12:00:00.000Z',
    })
    store.getState().recordLesson(result)

    expect(store.getState().nodes[result.nodeId]?.depthsCleared).toEqual([1])
    expect(store.getState().nodes[result.nodeId]?.bestScore[1]).toBe(67)
  })
})
