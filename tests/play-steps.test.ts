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

describe('buildPlaySteps (World 1 teach-first)', () => {
  it('rag-basics d1 is always explain×2, scenario, quiz×3 — even when explain is locked', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const steps = buildPlaySteps(world!, 1, 0, { explainUnlocked: false })
    expect(steps.map((s) => s.kind)).toEqual(['explain', 'explain', 'scenario', 'quiz', 'quiz', 'quiz'])
    expect(steps.some((s) => s.kind === 'paramlab')).toBe(false)
    const panels = steps.filter((s) => s.kind === 'explain').map((s) => (s.kind === 'explain' ? s.panel : -1))
    expect(panels).toEqual([0, 1])
  })

  it('rag-basics ignores explainUnlocked and never ships a ParamLab', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
      }
    }
  })

  it('chunking d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('chunking')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('rag-basics d3 stays teach-first with no ParamLab', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 3, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['explain', 'explain', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('embeddings d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('embeddings')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('hybrid-rrf d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('hybrid-rrf')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('embeddings d3 stays teach-first with no ParamLab', () => {
    const world = getWorld('embeddings')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 3, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds).toEqual(['explain', 'explain', 'scenario', 'quiz', 'quiz', 'quiz'])
  })

  it('vector-search d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('vector-search')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('reranking d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('reranking')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('query-rewrite d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('query-rewrite')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('eval-metrics d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('eval-metrics')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
      }
    }
  })

  it('faithfulness d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('faithfulness')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('context-eng d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('context-eng')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('agentic-rag d1–d5 is always explain×2, scenario, quiz×3 — no ParamLab', () => {
    const world = getWorld('agentic-rag')
    expect(world).toBeDefined()
    for (const depth of [1, 2, 3, 4, 5] as const) {
      for (const unlocked of [false, true] as const) {
        const kinds = buildPlaySteps(world!, depth, 0, { explainUnlocked: unlocked }).map((s) => s.kind)
        expect(kinds, `d${depth} unlocked=${unlocked}`).toEqual([
          'explain',
          'explain',
          'scenario',
          'quiz',
          'quiz',
          'quiz',
        ])
        expect(kinds).not.toContain('paramlab')
        expect(kinds).not.toContain('sandbox')
      }
    }
  })

  it('no-lesson depths with no paramlab get scenario + 4 quiz', () => {
    const world = getWorld('production')
    expect(world).toBeDefined()
    const kinds = buildPlaySteps(world!, 1, 0, { explainUnlocked: false }).map((s) => s.kind)
    expect(kinds[0]).toBe('scenario')
    expect(kinds.filter((k) => k === 'quiz')).toHaveLength(4)
    expect(kinds).toHaveLength(5)
  })
})
