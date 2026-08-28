import { describe, expect, it } from 'vitest'
import { BOX_INTERVALS, GRADUATED_BOX, scheduleReview, isDue } from '../src/game/engine/srs'

const mk = (over: Record<string, unknown> = {}) => ({
  itemId: 'q1',
  tag: 't',
  due: '2026-08-25',
  created: '2026-08-24',
  box: 1,
  ...over,
})

describe('scheduleReview', () => {
  it('correct answer promotes one box and pushes due out by that interval', () => {
    const next = scheduleReview(mk(), true, '2026-08-24')
    expect(next.box).toBe(2)
    expect(next.due).toBe('2026-08-26') // BOX_INTERVALS[2] = 2 days
  })
  it('wrong answer resets to box 1 due tomorrow', () => {
    const next = scheduleReview(mk({ box: 4 }), false, '2026-08-24')
    expect(next.box).toBe(1)
    expect(next.due).toBe('2026-08-25')
  })
  it('graduates after the last box', () => {
    const top = mk({ box: BOX_INTERVALS.length })
    const next = scheduleReview(top, true, '2026-08-24')
    expect(next.box).toBe(GRADUATED_BOX)
  })
  it('never schedules into the past', () => {
    const next = scheduleReview(mk({ due: '2026-08-01' }), false, '2026-08-24')
    expect(next.due).toBe('2026-08-25')
  })
  it('does not mutate the input card', () => {
    const card = mk()
    scheduleReview(card, true, '2026-08-24')
    expect(card.box).toBe(1)
    expect(card.due).toBe('2026-08-25')
  })
})

describe('isDue', () => {
  it('due today or earlier counts', () => {
    expect(isDue(mk({ due: '2026-08-24' }), '2026-08-24')).toBe(true)
    expect(isDue(mk({ due: '2026-08-23' }), '2026-08-24')).toBe(true)
  })
  it('future does not count', () => {
    expect(isDue(mk({ due: '2026-08-25' }), '2026-08-24')).toBe(false)
  })
})
