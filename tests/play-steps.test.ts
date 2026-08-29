import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import { buildPlaySteps, explainUnlockedForVisit, quizBurstCount } from '../src/game/engine/play-steps'

describe('explainUnlockedForVisit', () => {
  it('same-visit aha unlocks; scenario persist does not until the next visit', () => {
    expect(explainUnlockedForVisit(false, false)).toBe(false)
    expect(explainUnlockedForVisit(false, true)).toBe(true)
    expect(explainUnlockedForVisit(true, false)).toBe(true)
    expect(explainUnlockedForVisit(true, true)).toBe(true)
  })
})

describe('quizBurstCount', () => {
  it('is 3 with a teach step and 4 without', () => {
    expect(quizBurstCount(true)).toBe(3)
    expect(quizBurstCount(false)).toBe(4)
  })
})

describe('buildPlaySteps (action-first)', () => {
  it('rag-basics d1 locked: paramlab, scenario, quiz×3', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('rag-basics d1 unlocked: paramlab, explain×3, scenario, quiz×3', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const steps = buildPlaySteps(world!, 1, 0, { explainUnlocked: true })
    const kinds = steps.map((s) => s.kind)
    expect(kinds).toEqual([
      'paramlab',
      'explain',
      'explain',
      'explain',
      'scenario',
      'quiz',
      'quiz',
      'quiz',
    ])
    const panels = steps.filter((s) => s.kind === 'explain').map((s) => (s.kind === 'explain' ? s.panel : -1))
    expect(panels).toEqual([0, 1, 2])
  })

  it('chunking d1 is paramlab-first (no lesson)', () => {
    const world = getWorld('chunking')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds[0]).toBe('paramlab')
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('chunking d2 locked: sandbox, paramlab, scenario, quiz×3', () => {
    const world = getWorld('chunking')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 2, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['sandbox', 'paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('rag-basics d3 locked: paramlab, scenario, quiz×3', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 3, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('rag-basics d3 unlocked: paramlab, explain×3, scenario, quiz×3', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 3, 0, { explainUnlocked: true }).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'explain', 'explain', 'explain', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('chunking d3 locked: sandbox, paramlab, scenario, quiz×3', () => {
    const world = getWorld('chunking')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 3, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['sandbox', 'paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('embeddings d3 is paramlab + scenario + 3 quiz (no lesson)', () => {
    const world = getWorld('embeddings')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 3, 0, { explainUnlocked: true }).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('hybrid-rrf d1 is paramlab-first (action-first, no world gate)', () => {
    const world = getWorld('hybrid-rrf')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('embeddings d1 is paramlab + scenario + 3 quiz (no lesson)', () => {
    const world = getWorld('embeddings')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0, { explainUnlocked: true }).map((s) => s.kind)
    expect(kinds).toEqual(['paramlab', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('no-lesson depths with no paramlab get scenario + 4 quiz', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 4, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds[0]).toBe('scenario')
    expect(kinds.filter((k) => k === 'quiz')).toHaveLength(4)
    expect(kinds).toHaveLength(5)
  })
})
