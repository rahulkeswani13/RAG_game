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

  it('uses World 2 authored altitudes', () => {
    expect(levelTitle('chunking', 1)).toBe('Level 1 Why cut')
    expect(levelTitle('chunking', 2)).toBe('Level 2 Clean cuts')
    expect(levelTitle('chunking', 3)).toBe('Level 3 Size tradeoff')
    expect(levelTitle('chunking', 4)).toBe('Level 4 Shared border')
    expect(levelTitle('chunking', 5)).toBe('Level 5 Structure first')
  })

  it('uses World 3 authored altitudes', () => {
    expect(levelTitle('embeddings', 1)).toBe('Level 1 Meaning nearby')
    expect(levelTitle('embeddings', 2)).toBe('Level 2 Same embedder')
    expect(levelTitle('embeddings', 3)).toBe('Level 3 Angle first')
    expect(levelTitle('embeddings', 4)).toBe('Level 4 Dims cost')
    expect(levelTitle('embeddings', 5)).toBe('Level 5 One space')
  })

  it('uses World 4 authored altitudes', () => {
    expect(levelTitle('vector-search', 1)).toBe('Level 1 Look nearby')
    expect(levelTitle('vector-search', 2)).toBe('Level 2 Need a map')
    expect(levelTitle('vector-search', 3)).toBe('Level 3 Name ANN')
    expect(levelTitle('vector-search', 4)).toBe('Level 4 Filter first')
    expect(levelTitle('vector-search', 5)).toBe('Level 5 Scale choice')
  })

  it('uses World 5 authored altitudes', () => {
    expect(levelTitle('hybrid-rrf', 1)).toBe('Level 1 Two lists')
    expect(levelTitle('hybrid-rrf', 2)).toBe('Level 2 Name RRF')
    expect(levelTitle('hybrid-rrf', 3)).toBe('Level 3 Weight knobs')
    expect(levelTitle('hybrid-rrf', 4)).toBe('Level 4 Fuse fails')
    expect(levelTitle('hybrid-rrf', 5)).toBe('Level 5 Measure mix')
  })

  it('World 4 L1–L2 tower chrome does not name ANN, HNSW, or IVF', () => {
    expect(levelTitle('vector-search', 1)).not.toMatch(/\bann\b|hnsw|\bivf\b/i)
    expect(levelTitle('vector-search', 2)).not.toMatch(/\bann\b|hnsw|\bivf\b/i)
  })

  it('World 5 L1 tower chrome does not name RRF or BM25', () => {
    expect(levelTitle('hybrid-rrf', 1)).not.toMatch(/\brrf\b|bm25/i)
  })

  it('uses short adult placeholders on later worlds, not age grades', () => {
    expect(levelTitle('chunking', 1)).not.toMatch(/like you.?re five/i)
    expect(levelTitle('production', 5)).toMatch(/^Level 5 /)
    expect(levelTitle('production', 5)).not.toMatch(/expert/i)
  })
})
