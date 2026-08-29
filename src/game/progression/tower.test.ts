import { describe, expect, it } from 'vitest'
import { depthUnlocked, levelTitle, unlockAllDepths } from './tower'

describe('unlockAllDepths', () => {
  it('is true only for rag-basics', () => {
    expect(unlockAllDepths('rag-basics')).toBe(true)
    expect(unlockAllDepths('chunking')).toBe(false)
    expect(unlockAllDepths('embeddings')).toBe(false)
  })
})

describe('depthUnlocked', () => {
  it('opens every rag-basics depth with no clears recorded', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      expect(depthUnlocked('rag-basics', depth, [])).toBe(true)
    }
  })

  it('keeps other worlds sequential', () => {
    expect(depthUnlocked('chunking', 1, [])).toBe(true)
    expect(depthUnlocked('chunking', 2, [])).toBe(false)
    expect(depthUnlocked('chunking', 2, [1])).toBe(true)
    expect(depthUnlocked('chunking', 3, [1])).toBe(false)
    expect(depthUnlocked('chunking', 5, [1, 2, 3, 4])).toBe(true)
  })
})

describe('levelTitle', () => {
  it('uses World 1 authored altitudes', () => {
    expect(levelTitle('rag-basics', 1)).toBe('Level 1 Look first')
    expect(levelTitle('rag-basics', 2)).toBe('Level 2 Why look')
    expect(levelTitle('rag-basics', 3)).toBe('Level 3 Two scores')
    expect(levelTitle('rag-basics', 4)).toBe('Level 4 Two failures')
    expect(levelTitle('rag-basics', 5)).toBe('Level 5 Cite or stop')
  })

  it('uses short adult placeholders on later worlds, not age grades', () => {
    expect(levelTitle('chunking', 1)).toMatch(/^Level 1 /)
    expect(levelTitle('chunking', 1)).not.toMatch(/like you.?re five/i)
    expect(levelTitle('production', 5)).toMatch(/^Level 5 /)
    expect(levelTitle('production', 5)).not.toMatch(/expert/i)
  })
})
