import { describe, expect, it } from 'vitest'
import {
  buildStreakPack,
  dueCount,
  dueMisses,
  hasClearedAnyDepth,
  hireCta,
  latestClearedWorldId,
  nextRecommendedPlay,
} from '../src/game/engine/today'
import { createProgressStore } from '../src/game/state/progress'
import type { MissItem } from '../src/game/progression/migrations'

const WORLDS = [
  { id: 'rag-basics', order: 1 },
  { id: 'chunking', order: 2 },
  { id: 'embeddings', order: 3 },
  { id: 'vector-search', order: 4 },
]

function miss(over: Partial<MissItem> & { itemId: string }): MissItem {
  return {
    tag: 't',
    due: '2026-08-28',
    created: '2026-08-20',
    box: 1,
    ...over,
  }
}

function node(depths: number[], bestScore: Record<number, number> = {}) {
  return { depthsCleared: depths, bestScore, attempts: depths.length }
}

function makeStore() {
  const mem = new Map<string, string>()
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v)
    },
    removeItem: (k: string) => {
      mem.delete(k)
    },
  }
  return createProgressStore(storage as never)
}

describe('hasClearedAnyDepth', () => {
  it('is false on first-run empty nodes', () => {
    expect(hasClearedAnyDepth({})).toBe(false)
    expect(hasClearedAnyDepth({ 'rag-basics-core': { depthsCleared: [] } })).toBe(false)
  })

  it('is true once any depth 1–5 is cleared', () => {
    expect(hasClearedAnyDepth({ 'rag-basics-core': node([1]) })).toBe(true)
    expect(hasClearedAnyDepth({ 'chunking-core': node([3]) })).toBe(true)
  })
})

describe('dueMisses / dueCount', () => {
  const today = '2026-08-28'
  const misses = [
    miss({ itemId: 'a', due: '2026-08-27' }),
    miss({ itemId: 'b', due: '2026-08-28' }),
    miss({ itemId: 'c', due: '2026-08-29' }),
  ]

  it('counts due today or earlier via isDue', () => {
    expect(dueMisses(misses, today).map((m) => m.itemId)).toEqual(['a', 'b'])
    expect(dueCount(misses, today)).toBe(2)
  })

  it('is zero when the queue is empty or all future', () => {
    expect(dueCount([], today)).toBe(0)
    expect(dueCount([miss({ itemId: 'z', due: '2026-09-01' })], today)).toBe(0)
  })
})

describe('hireCta', () => {
  it('maps local weekday to one hire path', () => {
    // Sun Aug 23 2026 … Sat Aug 29 2026
    const rows: [number, string, string][] = [
      [23, '/weekly', 'Weekly gauntlet'],
      [24, '/weekly', 'Weekly gauntlet'],
      [25, '/incident', 'Incident sim'],
      [26, '/incident', 'Incident sim'],
      [27, '/incident', 'Incident sim'],
      [28, '/interview', 'Mock interview'],
      [29, '/interview', 'Mock interview'],
    ]
    for (const [dom, to, label] of rows) {
      expect(hireCta(new Date(2026, 7, dom))).toEqual({ to, label })
    }
  })

  it('Friday label stays Mock interview (not Screen)', () => {
    expect(hireCta(new Date(2026, 7, 28)).label).toBe('Mock interview')
    expect(hireCta(new Date(2026, 7, 28)).to).toBe('/interview')
  })
})

describe('nextRecommendedPlay', () => {
  it('picks the first reachable uncleared depth in curriculum order', () => {
    const nodes = { 'rag-basics-core': node([1]) }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'rag-basics',
      depth: 2,
      kind: 'next',
    })
  })

  it('fills a hole before later worlds', () => {
    const nodes = { 'rag-basics-core': node([1, 3], { 1: 90, 3: 80 }) }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'rag-basics',
      depth: 2,
      kind: 'next',
    })
  })

  it('skips a 5/5 world (boss is not a Today row) and advances', () => {
    const nodes = {
      'rag-basics-core': node([1, 2, 3, 4, 5], { 1: 70, 2: 70, 3: 70, 4: 70, 5: 70 }),
      'chunking-core': node([]),
    }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'chunking',
      depth: 1,
      kind: 'next',
    })
  })

  it('does not recommend W4 while the W1–3 gate is closed', () => {
    const nodes = {
      'rag-basics-core': node([1, 2, 3, 4, 5]),
      'chunking-core': node([1, 2, 3, 4, 5]),
      // embeddings never cleared → gate closed, vector-search locked
    }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'embeddings',
      depth: 1,
      kind: 'next',
    })
  })

  it('unlocks W4 after each of rag-basics, chunking, embeddings has ≥1 clear', () => {
    const nodes = {
      'rag-basics-core': node([1, 2, 3, 4, 5]),
      'chunking-core': node([1, 2, 3, 4, 5]),
      'embeddings-core': node([1, 2, 3, 4, 5]),
    }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'vector-search',
      depth: 1,
      kind: 'next',
    })
  })

  it('skips a locked depth that still needs the previous clear', () => {
    const nodes = { 'rag-basics-core': node([]) }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'rag-basics',
      depth: 1,
      kind: 'next',
    })
  })

  it('replays the lowest bestScore when every reachable depth is clear', () => {
    const nodes = {
      'rag-basics-core': node([1, 2, 3, 4, 5], { 1: 90, 2: 40, 3: 88, 4: 91, 5: 70 }),
      'chunking-core': node([1, 2, 3, 4, 5], { 1: 80, 2: 81, 3: 82, 4: 83, 5: 84 }),
      'embeddings-core': node([1, 2, 3, 4, 5], { 1: 95, 2: 96, 3: 97, 4: 98, 5: 99 }),
      'vector-search-core': node([1, 2, 3, 4, 5], { 1: 60, 2: 61, 3: 62, 4: 63, 5: 64 }),
    }
    expect(nextRecommendedPlay(nodes, WORLDS)).toEqual({
      worldId: 'rag-basics',
      depth: 2,
      kind: 'replay',
    })
  })

  it('omits the row when there are no worlds', () => {
    expect(nextRecommendedPlay({ 'rag-basics-core': node([1]) }, [])).toBeNull()
  })
})

describe('latestClearedWorldId', () => {
  it('falls back to rag-basics when nothing is cleared', () => {
    expect(latestClearedWorldId({}, WORLDS)).toBe('rag-basics')
  })

  it('picks the highest-order world that has a clear', () => {
    const nodes = {
      'rag-basics-core': node([1]),
      'chunking-core': node([1]),
    }
    expect(latestClearedWorldId(nodes, WORLDS)).toBe('chunking')
  })
})

describe('buildStreakPack', () => {
  const today = '2026-08-28'
  const quizzes = [
    { id: 'rag-basics.d1.q1', kind: 'quiz' },
    { id: 'rag-basics.d1.q2', kind: 'quiz' },
    { id: 'rag-basics.d1.q3', kind: 'quiz' },
    { id: 'rag-basics.d1.s1', kind: 'scenario' },
  ]

  it('fills due misses, then other queued misses, then filler quizzes up to 3', () => {
    const pack = buildStreakPack({
      misses: [
        miss({ itemId: 'due-1', due: '2026-08-27' }),
        miss({ itemId: 'queued-1', due: '2026-09-01' }),
      ],
      todayKey: today,
      itemsForWorld: quizzes,
    })
    expect(pack).toEqual([
      { itemId: 'due-1', fromMiss: true },
      { itemId: 'queued-1', fromMiss: true },
      { itemId: 'rag-basics.d1.q1', fromMiss: false },
    ])
  })

  it('takes at most 3 due misses and never includes scenarios as filler', () => {
    const pack = buildStreakPack({
      misses: [
        miss({ itemId: 'd1', due: today }),
        miss({ itemId: 'd2', due: today }),
        miss({ itemId: 'd3', due: today }),
        miss({ itemId: 'd4', due: today }),
      ],
      todayKey: today,
      itemsForWorld: quizzes,
    })
    expect(pack).toEqual([
      { itemId: 'd1', fromMiss: true },
      { itemId: 'd2', fromMiss: true },
      { itemId: 'd3', fromMiss: true },
    ])
  })

  it('allows a short pack of 1–3 when content is thin', () => {
    const pack = buildStreakPack({
      misses: [],
      todayKey: today,
      itemsForWorld: [{ id: 'only-q', kind: 'quiz' }],
    })
    expect(pack).toEqual([{ itemId: 'only-q', fromMiss: false }])
  })

  it('skips filler ids already taken from the miss queue', () => {
    const pack = buildStreakPack({
      misses: [miss({ itemId: 'rag-basics.d1.q1', due: today })],
      todayKey: today,
      itemsForWorld: quizzes,
    })
    expect(pack.map((p) => p.itemId)).toEqual([
      'rag-basics.d1.q1',
      'rag-basics.d1.q2',
      'rag-basics.d1.q3',
    ])
    expect(pack[0].fromMiss).toBe(true)
    expect(pack[1].fromMiss).toBe(false)
  })
})

describe('zero-xp streak-save path', () => {
  it('recordReview xpEach 0 and recordActivity xpEarned 0 do not call recordLesson or unlock a world', () => {
    const use = makeStore()
    let lessonCalls = 0
    const original = use.getState().recordLesson
    use.setState({
      recordLesson: (r) => {
        lessonCalls += 1
        original(r)
      },
    })

    use.getState().addMiss('q1', 't')
    const xpBefore = use.getState().xp
    const nodesBefore = use.getState().nodes

    use.getState().recordReview([{ itemId: 'q1', correct: true, xpEach: 0 }])
    use.getState().recordActivity({ answers: 1, correct: 1, xpEarned: 0 })

    expect(lessonCalls).toBe(0)
    expect(use.getState().xp).toBe(xpBefore)
    expect(use.getState().nodes).toEqual(nodesBefore)
    expect(Object.keys(use.getState().nodes)).toHaveLength(0)
  })
})
