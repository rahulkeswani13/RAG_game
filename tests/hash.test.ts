import { describe, expect, it } from 'vitest'
import { hashString, lcgNext } from '../src/game/engine/hash'

describe('hashString', () => {
  it('is deterministic (FNV-1a 32-bit)', () => {
    expect(hashString('2026-08-24')).toBe(hashString('2026-08-24'))
  })
  it('differs for different inputs', () => {
    expect(hashString('a')).not.toBe(hashString('b'))
  })
  it('matches the reference implementation used by quests', async () => {
    // same algorithm as the private hash in quests.ts (pre-refactor reference value)
    const ref = (() => {
      const s = 'gauntlet:2026-W34'
      let h = 2166136261
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i)
        h = Math.imul(h, 16777619)
      }
      return h >>> 0
    })()
    expect(hashString('gauntlet:2026-W34')).toBe(ref)
  })
})

describe('lcgNext', () => {
  it('is deterministic and advances the seed', () => {
    expect(lcgNext(1)).toBe(lcgNext(1))
    expect(lcgNext(1)).not.toBe(1)
    expect(lcgNext(lcgNext(7))).not.toBe(lcgNext(7))
  })
})
