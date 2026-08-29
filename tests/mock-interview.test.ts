import { describe, expect, it } from 'vitest'
import { buildInterview, INTERVIEW_FORMATS, weakestWorld } from '../src/game/engine/mock-interview'
import { findItem } from '../src/content'

describe('buildInterview', () => {
  const emptyNodes = {}

  it('is deterministic for the same day, mode, and progress', () => {
    expect(buildInterview('2026-08-24', emptyNodes, 'practice')).toEqual(
      buildInterview('2026-08-24', emptyNodes, 'practice'),
    )
    expect(buildInterview('2026-08-24', emptyNodes, 'screen')).toEqual(
      buildInterview('2026-08-24', emptyNodes, 'screen'),
    )
  })

  it('practice and screen seeds diverge', () => {
    const p = buildInterview('2026-08-24', emptyNodes, 'practice')
    const s = buildInterview('2026-08-24', emptyNodes, 'screen')
    expect(p.steps.map((x) => x.itemId)).not.toEqual(s.steps.map((x) => x.itemId))
  })

  it('returns 15 resolvable quiz steps at depths 2-5 in the hire formats', () => {
    const plan = buildInterview('2026-08-24', emptyNodes)
    expect(plan.steps).toHaveLength(15)
    const allowed = new Set<string>(INTERVIEW_FORMATS)
    for (const s of plan.steps) {
      const item = findItem(s.itemId)
      expect(item, `${s.itemId} must resolve`).toBeDefined()
      expect(item!.kind).toBe('quiz')
      expect(item!.depth).toBeGreaterThanOrEqual(2)
      expect(item!.depth).toBeLessThanOrEqual(5)
      if (item!.kind === 'quiz') expect(allowed.has(item.format)).toBe(true)
    }
  })

  it('starts easy and reaches depth 5 somewhere in the plan', () => {
    const plan = buildInterview('2026-08-24', emptyNodes)
    expect(plan.steps[0].depth).toBe(2)
    expect(Math.max(...plan.steps.map((s) => s.depth))).toBe(5)
  })

  it('never repeats an item id in a 15-q plan', () => {
    for (const mode of ['practice', 'screen'] as const) {
      for (let d = 0; d < 40; d++) {
        const ids = buildInterview(`day-${d}`, emptyNodes, mode).steps.map((s) => s.itemId)
        expect(new Set(ids).size, `${mode} day-${d}`).toBe(ids.length)
      }
    }
  })

  it('never asks the same world twice in a row', () => {
    const plan = buildInterview('2026-08-24', emptyNodes)
    for (let i = 1; i < plan.steps.length; i++) {
      const prev = plan.steps[i - 1].itemId.split('.')[0]
      const cur = plan.steps[i].itemId.split('.')[0]
      expect(cur, `consecutive worlds repeat at ${i}`).not.toBe(prev)
    }
  })

  it('weights weak worlds higher: a mastered world barely appears', () => {
    const nodes = {
      'rag-basics-core': { depthsCleared: [1, 2, 3, 4, 5] },
    }
    const counts: Record<string, number> = {}
    for (const s of buildInterview('2026-08-24', nodes).steps) {
      const w = s.itemId.split('.')[0]
      counts[w] = (counts[w] ?? 0) + 1
    }
    expect(counts['rag-basics'] ?? 0).toBeLessThanOrEqual(2)
    const maxOther = Math.max(...Object.entries(counts).filter(([w]) => w !== 'rag-basics').map(([, c]) => c))
    expect(maxOther).toBeGreaterThanOrEqual(2)
  })

  it('differs across most days', () => {
    const keys = Array.from({ length: 20 }, (_, i) => `d-${i}`)
    const sigs = new Set(keys.map((k) => JSON.stringify(buildInterview(k, emptyNodes).steps)))
    expect(sigs.size).toBeGreaterThanOrEqual(14)
  })
})

describe('weakestWorld', () => {
  it('returns the world with the most misses', () => {
    expect(weakestWorld(['a', 'b', 'a', 'c'], [false, true, false, false])).toBe('a')
  })

  it('returns null when nothing was missed', () => {
    expect(weakestWorld(['a', 'b'], [true, true])).toBeNull()
  })
})
