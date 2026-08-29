import { describe, expect, it } from 'vitest'
import {
  LAB_XP_FIRST,
  LAB_XP_REPEAT,
  lessonRecapXp,
  paramLabShipBase,
  shipItemXp,
} from '../src/game/engine/learn-xp'

describe('paramLabShipBase', () => {
  it('haircuts 10 on first Ship and 2 on repeat', () => {
    expect(paramLabShipBase(true, 0)).toBe(LAB_XP_FIRST)
    expect(paramLabShipBase(false, 0)).toBe(LAB_XP_REPEAT)
    expect(paramLabShipBase(true, 2)).toBe(8)
    expect(paramLabShipBase(true, 3)).toBe(5)
    expect(paramLabShipBase(false, 3)).toBe(1)
  })
})

describe('shipItemXp (haircut before combo)', () => {
  it('awards ×2 on the 3rd hit after haircut', () => {
    const hit = shipItemXp({ streak: 2 }, true, 10, 2)
    expect(hit.combo.streak).toBe(3)
    expect(hit.xp).toBe(16) // haircut 8, then ×2
  })

  it('wrong answer is 0 XP even after a reveal', () => {
    const miss = shipItemXp({ streak: 5 }, false, 36, 3)
    expect(miss.xp).toBe(0)
    expect(miss.combo.streak).toBe(0)
  })

  it('scenario uses the same path as quiz (correct gets haircut×combo)', () => {
    const first = shipItemXp({ streak: 0 }, true, 18, 0)
    expect(first.xp).toBe(18)
    const third = shipItemXp({ streak: 2 }, true, 18, 0)
    expect(third.xp).toBe(36)
  })
})

describe('lessonRecapXp', () => {
  it('sums lesson XP with lab XP posted separately (no double-fold)', () => {
    // Lab was awarded via recordActivity; recap display adds it, recordLesson must not.
    expect(lessonRecapXp(40, 10)).toBe(50)
    expect(lessonRecapXp(40, 0)).toBe(40)
  })
})
