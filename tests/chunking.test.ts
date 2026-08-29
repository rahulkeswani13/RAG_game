import { describe, expect, it } from 'vitest'
import { approxTokens, chunkStats, chunkText, recommendChunking } from '../src/game/engine/chunking'

describe('approxTokens', () => {
  it('counts words as tokens', () => {
    expect(approxTokens('hello world')).toBe(2)
    expect(approxTokens('  hello   world  ')).toBe(2)
    expect(approxTokens('')).toBe(0)
    expect(approxTokens('   ')).toBe(0)
  })
})

describe('chunkText', () => {
  const txt = Array.from({ length: 20 }, (_, i) => `w${i}`).join(' ') // 20 tokens

  it('slices into target size with overlap step', () => {
    // 512t with 50 overlap not needed, use small for test: 8t target, 2 overlap => step 6
    const chunks = chunkText(txt, 8, 2)
    expect(chunks).toEqual([
      'w0 w1 w2 w3 w4 w5 w6 w7',
      'w6 w7 w8 w9 w10 w11 w12 w13',
      'w12 w13 w14 w15 w16 w17 w18 w19',
    ])
  })
  it('no overlap', () => {
    const chunks = chunkText(txt, 8, 0)
    expect(chunks.length).toBe(3) // 20/8 ceil =3 with naive
    expect(chunks[0]).toBe('w0 w1 w2 w3 w4 w5 w6 w7')
  })
  it('handles empty', () => {
    expect(chunkText('', 512, 50)).toEqual([])
    expect(chunkText('   ', 512, 50)).toEqual([])
  })
  it('caps overlap to half target', () => {
    const c = chunkText(txt, 8, 100) // overlap > half => capped to 4, step 4
    expect(c.length).toBeGreaterThan(1)
    // first chunk 8, second starts at 4
    expect(c[1].startsWith('w4')).toBe(true)
  })
  it('single chunk when text shorter than target', () => {
    expect(chunkText('hello world', 512, 50)).toEqual(['hello world'])
  })
})

describe('chunkStats', () => {
  it('computes count avg min max', () => {
    const s = chunkStats(['a b', 'a b c', 'a'])
    expect(s.count).toBe(3)
    expect(s.avgTokens).toBe(2)
    expect(s.min).toBe(1)
    expect(s.max).toBe(3)
  })
  it('empty array', () => {
    expect(chunkStats([])).toEqual({ count: 0, avgTokens: 0, min: 0, max: 0 })
  })
})

describe('recommendChunking', () => {
  it('recommends 512/50 for prose', () => {
    expect(recommendChunking('prose')).toEqual({
      size: 512,
      overlap: 50,
      note: expect.stringContaining('starting default'),
    })
    expect(recommendChunking('prose').note).not.toMatch(/69%/)
  })
  it('header-aware for structured', () => {
    expect(recommendChunking('structured').note).toMatch(/header/)
  })
})
