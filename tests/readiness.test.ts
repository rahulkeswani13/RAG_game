import { describe, expect, it } from 'vitest'
import {
  incidentTerm,
  readiness,
  readinessExplainer,
  readinessParts,
} from '../src/game/engine/readiness'

const WORLD_IDS = [
  'rag-basics',
  'chunking',
  'embeddings',
  'vector-search',
  'hybrid-rrf',
  'reranking',
  'query-rewrite',
  'eval-metrics',
  'faithfulness',
  'context-eng',
  'agentic-rag',
  'production',
] as const

const fullNodes = () =>
  Object.fromEntries(WORLD_IDS.map((w) => [`${w}-core`, { depthsCleared: [1, 2, 3, 4, 5] }]))
const fullBosses = () => Object.fromEntries(WORLD_IDS.map((w) => [w, 100]))
const fullLessons = (ids: readonly string[] = WORLD_IDS, depths = [1, 2, 3, 4, 5]) =>
  Object.fromEntries(ids.map((w) => [`${w}-core`, depths]))

describe('incidentTerm', () => {
  it('is 0 when nothing is graded', () => {
    expect(incidentTerm({})).toBe(0)
    expect(incidentTerm(undefined)).toBe(0)
  })

  it('pads missing slots with 0 (one A is 100/3)', () => {
    expect(incidentTerm({ 'stale-index': 'A' })).toBeCloseTo(100 / 3)
  })

  it('three A grades fill 100 (the 15% term)', () => {
    expect(
      incidentTerm({ 'stale-index': 'A', 'acl-leak': 'A', 'cost-slo': 'A' }),
    ).toBe(100)
  })

  it('uses the best 3 only (S counts as 100)', () => {
    expect(
      incidentTerm({
        'stale-index': 'C',
        'acl-leak': 'B',
        'cost-slo': 'A',
        'k-size': 'S',
      }),
    ).toBeCloseTo((100 + 100 + 75) / 3)
  })
})

describe('readiness v4 (30 depths / 20 bosses / 15 coverage / 20 Screen / 15 incidents)', () => {
  it('is 0 for a fresh player', () => {
    expect(readiness({})).toBe(0)
  })

  it('full learn coverage alone yields 15', () => {
    expect(readiness({ lessonsSeen: fullLessons() })).toBe(15)
  })

  it('full mastery + coverage with no bosses/Screen/incidents = 45', () => {
    expect(readiness({ nodes: fullNodes(), lessonsSeen: fullLessons() })).toBe(45)
  })

  it('three A incidents alone yield 15', () => {
    expect(
      readiness({
        incidentBest: { 'stale-index': 'A', 'acl-leak': 'A', 'cost-slo': 'A' },
      }),
    ).toBe(15)
  })

  it('Screen 80 alone yields 16', () => {
    expect(readiness({ interviewBest: 80 })).toBe(16)
  })

  it('full everything including Screen + three A incidents = 100', () => {
    expect(
      readiness({
        nodes: fullNodes(),
        bosses: fullBosses(),
        lessonsSeen: fullLessons(),
        interviewBest: 100,
        incidentBest: { a: 'A', b: 'A', c: 'A' },
      }),
    ).toBe(100)
  })

  it('learn-only player still moves the needle', () => {
    expect(readiness({ lessonsSeen: fullLessons(['rag-basics'], [1, 2]) })).toBeGreaterThan(0)
  })

  it('rounds to an integer', () => {
    expect(
      Number.isInteger(
        readiness({ nodes: { 'rag-basics-core': { depthsCleared: [1] } } }),
      ),
    ).toBe(true)
  })

  it('explainer spells the five weights and omits the old hedge', () => {
    const parts = readinessParts({
      interviewBest: 80,
      incidentBest: { 'stale-index': 'A', 'acl-leak': 'A', 'cost-slo': 'A' },
    })
    const copy = readinessExplainer(parts)
    expect(copy).toContain('30% depths')
    expect(copy).toContain('20% bosses')
    expect(copy).toContain('15% coverage')
    expect(copy).toContain('20% Screen (80)')
    expect(copy).toContain('15% incidents (100)')
    expect(copy).toMatch(/rubric does not count/i)
    expect(copy).not.toMatch(/not in this dial yet/i)
    expect(copy.length).toBeLessThanOrEqual(280)
    expect(parts.total).toBe(31)
  })
})
