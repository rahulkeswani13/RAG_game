import { describe, expect, it } from 'vitest'
import { readiness } from '../src/game/engine/readiness'

const cleared = (worldId: string, depths: number[]) => ({
  nodes: { [`${worldId}-core`]: { depthsCleared: depths } },
  bosses: {},
})

const fullLessons = (worldIds: string[], depths = [1, 2, 3, 4, 5]) =>
  Object.fromEntries(worldIds.map((w) => [`${w}-core`, depths]))

describe('readiness (45 depth / 35 boss / 20 coverage)', () => {
  it('is 0 for a fresh player', () => {
    expect(readiness({}, {})).toBe(0)
  })

  it('full learn coverage alone yields 20', () => {
    const lessonsSeen = fullLessons(['rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production'])
    expect(readiness({}, {}, lessonsSeen)).toBe(20)
  })

  it('full world mastery + full coverage but no bosses = 65', () => {
    const ids = ['rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production']
    const nodes = Object.fromEntries(ids.map((w) => [`${w}-core`, { depthsCleared: [1, 2, 3, 4, 5] }]))
    const lessonsSeen = fullLessons(ids)
    expect(readiness(nodes, {}, lessonsSeen)).toBe(65)
  })

  it('full everything = 100', () => {
    const ids = ['rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production']
    const nodes = Object.fromEntries(ids.map((w) => [`${w}-core`, { depthsCleared: [1, 2, 3, 4, 5] }]))
    const bosses = Object.fromEntries(ids.map((w) => [w, 100]))
    const lessonsSeen = fullLessons(ids)
    expect(readiness(nodes, bosses, lessonsSeen)).toBe(100)
  })

  it('omitted lessonsSeen behaves as zero coverage (back-compat)', () => {
    // same call shape as before the change
    const m = readiness(cleared('rag-basics', [1, 2, 3, 4, 5]).nodes, {})
    const b = readiness(cleared('rag-basics', []).nodes, { 'rag-basics': 100 })
    // 45/35 ratio between the two single-lever maxima
    expect(Math.abs(m - b * (0.45 / 0.35))).toBeLessThanOrEqual(1)
  })

  it('learn-only player now moves the needle (the bug this fixes)', () => {
    const lessonsSeen = fullLessons(['rag-basics'], [1, 2])
    expect(readiness({}, {}, lessonsSeen)).toBeGreaterThan(0)
  })

  it('rounds to an integer', () => {
    expect(Number.isInteger(readiness(cleared('rag-basics', [1]).nodes, {}))).toBe(true)
  })
})
