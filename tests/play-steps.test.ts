import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import { getLab } from '../src/content/labs'
import { buildPlaySteps, quizBurstCount } from '../src/game/engine/play-steps'

describe('Phase 5 level flow', () => {
  it('uses two quiz questions when a real lab exists', () => {
    expect(quizBurstCount(true)).toBe(2)
    expect(quizBurstCount(false, true)).toBe(3)
    expect(quizBurstCount(false, false)).toBe(4)
  })

  it('places the real lab after teach panels and before one scenario and two quizzes', () => {
    const world = getWorld('rag-basics')
    const lab = getLab('rag-basics', 1)
    expect(world).toBeDefined()
    expect(lab).toBeDefined()
    if (!world || !lab) return

    const steps = buildPlaySteps(world, 1, 0, { explainUnlocked: true })
    expect(steps.map((step) => step.kind)).toEqual([
      'explain',
      'explain',
      'lab',
      'scenario',
      'quiz',
      'quiz',
    ])
    expect(steps[2]).toMatchObject({ kind: 'lab', lab: { id: lab.id } })
  })

  it('shows an explicit unavailable step when authored real-lab content is missing', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    if (!world) return
    const missingLabWorld = { ...world, world: { ...world.world, id: 'missing-real-lab' } }

    expect(buildPlaySteps(missingLabWorld, 1, 0, { explainUnlocked: true })).toEqual([
      { kind: 'labUnavailable', worldId: 'missing-real-lab', depth: 1 },
    ])
  })

  it('never substitutes simulated controls when real-lab content is unavailable', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    if (!world) return
    const missingLabWorld = { ...world, world: { ...world.world, id: 'missing-real-lab' } }

    expect(buildPlaySteps(missingLabWorld, 1, 0, { explainUnlocked: true, simParamLab: true })).toEqual([
      { kind: 'labUnavailable', worldId: 'missing-real-lab', depth: 1 },
    ])
  })
})
