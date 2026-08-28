import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import { buildPlaySteps, quizBurstCount } from '../src/game/engine/play-steps'

describe('quizBurstCount', () => {
  it('is 3 with a teach step and 4 without', () => {
    expect(quizBurstCount(true)).toBe(3)
    expect(quizBurstCount(false)).toBe(4)
  })
})

describe('buildPlaySteps', () => {
  it('rag-basics d1 is explain, paramlab, scenario, then 3 quiz', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0).map((s) => s.kind)
    expect(kinds).toEqual(['explain', 'paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('includes paramlab without a lesson so chunking d1 is reachable from play', () => {
    const world = getWorld('chunking')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0).map((s) => s.kind)
    expect(kinds[0]).toBe('paramlab')
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('embeddings d1 is paramlab + scenario + 3 quiz (no lesson)', () => {
    const world = getWorld('embeddings')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('no-lesson depths with no paramlab get scenario + 4 quiz', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 4, 0).map((s) => s.kind)
    expect(kinds[0]).toBe('scenario')
    expect(kinds.filter((k) => k === 'quiz')).toHaveLength(4)
    expect(kinds).toHaveLength(5)
  })
})
