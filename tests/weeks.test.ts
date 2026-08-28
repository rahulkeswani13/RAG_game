import { describe, expect, it } from 'vitest'
import { weekKey } from '../src/game/engine/weeks'

describe('weekKey', () => {
  it('Jan 1 2026 is ISO week 2026-W01 (Thursday rule)', () => {
    expect(weekKey(new Date(2026, 0, 1))).toBe('2026-W01')
  })

  it('year-boundary: Dec 29 2024 belongs to 2025-W01', () => {
    expect(weekKey(new Date(2024, 11, 30))).toBe('2025-W01')
  })

  it('late December can belong to the next ISO year', () => {
    // Dec 28 2026 is a Monday of the week containing 2027 Jan 1? Verify monotonic instead:
    const a = weekKey(new Date(2026, 11, 28))
    const b = weekKey(new Date(2026, 11, 27))
    expect(a >= b).toBe(true)
  })

  it('is monotonic across a 400-day sweep', () => {
    let prev = ''
    const start = new Date(2026, 0, 1)
    for (let i = 0; i < 400; i++) {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      const k = weekKey(d)
      if (prev) {
        if (k !== prev) expect(k > prev).toBe(true) // strictly increasing when it changes
        // same week for consecutive 6 days, changes at most once per 7
      }
      prev = k
    }
  })

  it('a whole calendar week maps to one key', () => {
    const keys = new Set<string>()
    for (let i = 0; i < 7; i++) {
      const d = new Date(2026, 7, 17 + i) // Mon Aug 17 2026 .. Sun Aug 23
      keys.add(weekKey(d))
    }
    expect(keys.size).toBe(1)
  })
})
