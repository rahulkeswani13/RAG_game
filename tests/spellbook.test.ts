import { describe, expect, it } from 'vitest'
import type { ContentItem } from '../src/content/schema'
import { spellbookTitle } from '../src/content/spellbook'
import { SPELLBOOK } from '../src/content/spellbook'
import {
  applyConceptMiss,
  applyWorldClear,
  conceptForItem,
  WORLD_PRIMARY_CONCEPT,
} from '../src/game/engine/spellbook'

const cards = [
  {
    id: 'chunk',
    glossaryTerm: 'chunk',
    worldId: 'chunking',
    definition: 'A stand-alone slice of a document used for retrieval.',
    example: 'A refund table row stays in one chunk with overlap.',
    antiPattern: 'Splitting a table across chunks with zero overlap.',
  },
  {
    id: 'rag',
    glossaryTerm: 'rag',
    worldId: 'rag-basics',
    definition: 'Look up real docs before answering.',
    example: 'Retrieve the kite clues, then speak.',
    antiPattern: 'Answering from weights when the album is in the room.',
  },
]

describe('spellbook catalog', () => {
  it('has 24–30 glossary-keyed cards with unique ids', () => {
    expect(SPELLBOOK.length).toBeGreaterThanOrEqual(24)
    expect(SPELLBOOK.length).toBeLessThanOrEqual(30)
    const ids = SPELLBOOK.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    const terms = SPELLBOOK.map((c) => c.glossaryTerm)
    expect(new Set(terms).size).toBe(terms.length)
  })

  it('shows the glossary display casing without changing stable keys', () => {
    const rag = SPELLBOOK.find((card) => card.glossaryTerm === 'rag')!
    expect(spellbookTitle(rag)).toBe('RAG')
    expect(rag.glossaryTerm).toBe('rag')
  })
})

describe('concept miss unlock + auto-open', () => {
  it('first miss unlocks the card and does not auto-open', () => {
    const out = applyConceptMiss([], {}, 'chunk', cards)
    expect(out.unlocked).toEqual(['chunk'])
    expect(out.conceptMisses.chunk).toBe(1)
    expect(out.autoOpenId).toBeNull()
  })

  it('second miss of the same concept auto-opens that card', () => {
    const first = applyConceptMiss([], {}, 'chunk', cards)
    const second = applyConceptMiss(first.unlocked, first.conceptMisses, 'chunk', cards)
    expect(second.unlocked).toEqual(['chunk'])
    expect(second.conceptMisses.chunk).toBe(2)
    expect(second.autoOpenId).toBe('chunk')
  })

  it('unknown concepts are ignored', () => {
    const out = applyConceptMiss([], {}, 'not-a-card', cards)
    expect(out.unlocked).toEqual([])
    expect(out.autoOpenId).toBeNull()
  })
})

describe('world clear unlocks that world’s cards', () => {
  it('adds every card whose worldId matches', () => {
    const out = applyWorldClear(['chunk'], 'rag-basics', cards)
    expect(out.sort()).toEqual(['chunk', 'rag'])
  })

  it('is idempotent', () => {
    const once = applyWorldClear([], 'rag-basics', cards)
    const twice = applyWorldClear(once, 'rag-basics', cards)
    expect(twice).toEqual(once)
  })
})

describe('conceptForItem', () => {
  it('prefers the first glossary tag when it is a card', () => {
    const item = {
      id: 'chunking.d4.q1',
      worldId: 'chunking',
      depth: 4,
      kind: 'quiz',
      format: 'mcq',
      prompt: 'Why do we overlap chunks in a refund table?',
      explanation: 'Overlap keeps a split row retrievable.',
      xpBase: 30,
      choices: ['A', 'B', 'C'],
      answerIndex: 0,
      tags: ['chunk'],
    } as ContentItem
    expect(conceptForItem(item)).toBe('chunk')
  })

  it('falls back to the world’s primary concept when untagged', () => {
    const item = {
      id: 'rag-basics.d4.q1',
      worldId: 'rag-basics',
      depth: 4,
      kind: 'quiz',
      format: 'mcq',
      prompt: 'Typical retrieval time in a modest RAG stack is roughly…',
      explanation: 'Query embed plus index lookup is tens to hundreds of ms.',
      xpBase: 30,
      choices: ['A', 'B', 'C'],
      answerIndex: 0,
    } as ContentItem
    expect(WORLD_PRIMARY_CONCEPT['rag-basics']).toBe('rag')
    expect(conceptForItem(item)).toBe('rag')
  })
})
