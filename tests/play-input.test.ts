import { describe, expect, it } from 'vitest'
import {
  beginOnce,
  createOnceGate,
  createPlayLocks,
  hasPlayableResponse,
  isHeldKey,
  parseNumericInput,
  releaseOnce,
  releasePlayLocks,
} from '../src/game/engine/play-input'
import { shipItemXp } from '../src/game/engine/learn-xp'

describe('isHeldKey', () => {
  it('treats key-repeat as held and a first press as not', () => {
    expect(isHeldKey({ repeat: true })).toBe(true)
    expect(isHeldKey({ repeat: false })).toBe(false)
    expect(isHeldKey({})).toBe(false)
  })
})

describe('once-gate (double Ship / Enter-repeat)', () => {
  it('accepts the first call and rejects the next until released', () => {
    const gate = createOnceGate()
    expect(beginOnce(gate)).toBe(true)
    expect(beginOnce(gate)).toBe(false)
    expect(beginOnce(gate)).toBe(false)
    releaseOnce(gate)
    expect(beginOnce(gate)).toBe(true)
  })

  it('awards quiz XP once when two Ships race before React re-renders', () => {
    const gate = createOnceGate()
    let xp = 0
    const submit = () => {
      if (!beginOnce(gate)) return
      xp += shipItemXp({ streak: 0 }, true, 10, 0).xp
    }
    submit()
    submit()
    expect(xp).toBe(10)
  })

  it('keeps Next from skipping two steps on a double-click', () => {
    const locks = createPlayLocks()
    let index = 0
    const next = () => {
      if (!beginOnce(locks.next)) return
      index += 1
    }
    next()
    next()
    expect(index).toBe(1)
    releasePlayLocks(locks)
    next()
    expect(index).toBe(2)
  })
})

describe('hasPlayableResponse', () => {
  it('rejects empty and non-finite numeric drafts so Ship stays gated', () => {
    expect(hasPlayableResponse(null)).toBe(false)
    expect(hasPlayableResponse(Number.NaN)).toBe(false)
    expect(hasPlayableResponse(Number.POSITIVE_INFINITY)).toBe(false)
  })

  it('accepts 0 and a selected choice', () => {
    expect(hasPlayableResponse(0)).toBe(true)
    expect(hasPlayableResponse(2)).toBe(true)
    expect(hasPlayableResponse([0, 2])).toBe(true)
  })
})

describe('parseNumericInput', () => {
  it('maps a cleared or junk field to null, not NaN', () => {
    expect(parseNumericInput('')).toBeNull()
    expect(parseNumericInput('   ')).toBeNull()
    expect(parseNumericInput('abc')).toBeNull()
    expect(parseNumericInput('Infinity')).toBeNull()
  })

  it('parses finite numbers including 0', () => {
    expect(parseNumericInput('60')).toBe(60)
    expect(parseNumericInput(' 0 ')).toBe(0)
    expect(parseNumericInput('-1.5')).toBe(-1.5)
    // Incomplete "0." is 0 — the editor must keep the raw draft so decimals can be typed.
    expect(parseNumericInput('0.')).toBe(0)
    expect(parseNumericInput('0.25')).toBe(0.25)
  })
})
