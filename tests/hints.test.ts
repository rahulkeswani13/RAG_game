import { describe, expect, it } from 'vitest'
import type { QuizItem } from '../src/content/schema'
import { applyCombo } from '../src/game/engine/scoring'
import {
  HINT_XP_FACTOR,
  canTakeHint,
  haircutXp,
  nextHintTier,
  resolveHints,
  type HintSet,
  type HintTier,
} from '../src/game/engine/hints'
import { formatHints } from '../src/content/format-hints'

const mcq: QuizItem = {
  kind: 'quiz',
  format: 'mcq',
  id: 'w.d4.q1',
  worldId: 'w',
  depth: 4,
  prompt: 'Recall@k answers which question about retrieval coverage?',
  explanation: 'Recall@k scores whether the gold passage survives into the kept set.',
  xpBase: 10,
  choices: ['A', 'B', 'C'],
  answerIndex: 1,
}

describe('hint XP haircut', () => {
  it('hint1 is free, hint2 is 75%, reveal is 50%, rounded', () => {
    expect(HINT_XP_FACTOR[0]).toBe(1)
    expect(HINT_XP_FACTOR[1]).toBe(1)
    expect(HINT_XP_FACTOR[2]).toBe(0.75)
    expect(HINT_XP_FACTOR[3]).toBe(0.5)
    expect(haircutXp(10, 0)).toBe(10)
    expect(haircutXp(10, 1)).toBe(10)
    expect(haircutXp(10, 2)).toBe(8)
    expect(haircutXp(10, 3)).toBe(5)
    expect(haircutXp(26, 2)).toBe(20)
  })

  it('applies haircut to xpBase before combo', () => {
    const combo = { streak: 2 }
    const withHint2 = applyCombo(combo, true, haircutXp(10, 2))
    expect(withHint2.combo.streak).toBe(3)
    expect(withHint2.xp).toBe(16)
    const noHint = applyCombo(combo, true, haircutXp(10, 0))
    expect(noHint.xp).toBe(20)
  })

  it('wrong answer is still 0 XP after a reveal', () => {
    const applied = applyCombo({ streak: 6 }, false, haircutXp(36, 3))
    expect(applied.xp).toBe(0)
    expect(applied.combo.streak).toBe(0)
  })
})

describe('hint ladder rungs', () => {
  it('must take hint1 before hint2 before reveal', () => {
    expect(canTakeHint(0, 1)).toBe(true)
    expect(canTakeHint(0, 2)).toBe(false)
    expect(canTakeHint(0, 3)).toBe(false)
    expect(canTakeHint(1, 2)).toBe(true)
    expect(canTakeHint(1, 3)).toBe(false)
    expect(canTakeHint(2, 3)).toBe(true)
    expect(canTakeHint(3, 3)).toBe(false)
    expect(nextHintTier(0)).toBe(1)
    expect(nextHintTier(3)).toBeNull()
  })

  it('highest rung used is the haircut (monotonic)', () => {
    const tier: HintTier = 3
    expect(haircutXp(mcq.xpBase, tier)).toBeLessThan(haircutXp(mcq.xpBase, 2))
  })
})

describe('resolveHints', () => {
  it('uses authored triple when all three exist', () => {
    const authored: HintSet = {
      hint1: 'Ask whether the gold passage made the cut.',
      hint2: 'This metric is about coverage, not confidence.',
      reveal: 'Recall@k asks if the needed passage survived into top-k.',
    }
    expect(resolveHints(authored, formatHints('mcq'))).toEqual(authored)
  })

  it('falls back to format nudges when authored hints are missing', () => {
    const generic = formatHints('mcq')
    expect(resolveHints({}, generic)).toEqual(generic)
    expect(resolveHints({ hint1: 'only one' }, generic)).toEqual(generic)
    expect(generic.hint1.length).toBeGreaterThanOrEqual(8)
    expect(generic.hint1).not.toEqual(generic.hint2)
    expect(generic.hint2).not.toEqual(generic.reveal)
  })

  it('covers every quiz format plus scenario', () => {
    const formats = [
      'mcq',
      'multi',
      'ordering',
      'matching',
      'numeric',
      'buckets',
      'cloze',
      'stages',
      'hunt',
      'judge',
      'querylab',
      'scatter',
      'scenario',
    ] as const
    for (const f of formats) {
      const h = formatHints(f)
      expect(h.hint1.length).toBeLessThanOrEqual(160)
      expect(h.hint2.length).toBeLessThanOrEqual(160)
      expect(h.reveal.length).toBeLessThanOrEqual(160)
    }
  })
})
