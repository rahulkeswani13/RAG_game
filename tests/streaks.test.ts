import { describe, expect, it } from 'vitest'
import { dayKey, addDaysKey, diffDays, advanceStreak } from '../src/game/progression/streaks'

describe('dayKey', () => {
  it('formats local date as YYYY-MM-DD', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(dayKey(new Date(2026, 10, 23))).toBe('2026-11-23')
  })
})

describe('addDaysKey / diffDays', () => {
  it('adds and diffs days across month boundaries', () => {
    expect(addDaysKey('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDaysKey('2026-02-28', 1)).toBe('2026-03-01')
    expect(diffDays('2026-02-28', '2026-03-01')).toBe(1)
    expect(diffDays('2026-03-01', '2026-02-28')).toBe(-1)
    expect(diffDays('2026-05-05', '2026-05-05')).toBe(0)
  })
})

describe('advanceStreak', () => {
  const base = { current: 3, best: 3, freezes: 1 }

  it('same-day activity keeps streak unchanged', () => {
    const out = advanceStreak(base, '2026-05-05', '2026-05-05')
    expect(out.current).toBe(3)
    expect(out.lastDay).toBe('2026-05-05')
  })

  it('consecutive day increments and tracks best', () => {
    const out = advanceStreak({ ...base }, '2026-05-04', '2026-05-05')
    expect(out.current).toBe(4)
    expect(out.best).toBe(4)
  })

  it('one missed day consumes a freeze and preserves streak', () => {
    const out = advanceStreak({ ...base }, '2026-05-03', '2026-05-05')
    expect(out.current).toBe(4)
    expect(out.freezes).toBe(0)
  })

  it('missed day without freeze resets to 1', () => {
    const out = advanceStreak({ current: 9, best: 9, freezes: 0 }, '2026-05-01', '2026-05-05')
    expect(out.current).toBe(1)
    expect(out.best).toBe(9)
  })

  it('multi-day gap eats all freezes then resets', () => {
    const out = advanceStreak({ current: 5, best: 5, freezes: 2 }, '2026-05-01', '2026-05-05')
    expect(out.current).toBe(1)
    expect(out.freezes).toBe(0)
  })

  it('first ever activity starts streak at 1', () => {
    const out = advanceStreak({ current: 0, best: 0, freezes: 0, lastDay: null }, null, '2026-05-05')
    expect(out.current).toBe(1)
    expect(out.best).toBe(1)
  })

  it('crossing a 7-day milestone grants a freeze', () => {
    const out = advanceStreak({ current: 6, best: 6, freezes: 0 }, '2026-05-05', '2026-05-06')
    expect(out.current).toBe(7)
    expect(out.freezes).toBe(1)
    const again = advanceStreak(out, '2026-05-06', '2026-05-07')
    expect(again.freezes).toBe(1)
    expect(again.current).toBe(8)
  })
})
