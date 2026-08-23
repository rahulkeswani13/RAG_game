import { describe, expect, it } from 'vitest'
import { checkTagPrerequisites, glossaryCoverage, ordinalFor } from '../src/content/prerequisites'
import type { ContentItem, GlossaryEntry } from '../src/content/schema'

function gloss(tag: string, worldId: string, depth: number): GlossaryEntry {
  return { tag, term: tag, shortDef: 'short def enough length ok', longDef: 'long def enough length ok for test', firstIntroduced: { worldId, depth: depth as 1 | 2 | 3 | 4 | 5 } }
}
function item(worldId: string, depth: number, tags: string[], id = `${worldId}.d${depth}.q1`): ContentItem {
  return {
    id,
    worldId,
    depth: depth as 1 | 2 | 3 | 4 | 5,
    kind: 'quiz',
    format: 'mcq',
    prompt: 'prompt for test of retrieval',
    explanation: 'explanation for test',
    choices: ['a', 'b', 'c'],
    answerIndex: 0,
    xpBase: 10,
    tags,
  } as ContentItem
}

describe('ordinalFor', () => {
  it('world order primary then depth', () => {
    const m = new Map([['a', 1], ['b', 2]])
    expect(ordinalFor('a', 5, m)).toBe(15)
    expect(ordinalFor('b', 1, m)).toBe(21)
    expect(ordinalFor('a', 5, m)).toBeLessThan(ordinalFor('b', 1, m))
  })
})

describe('checkTagPrerequisites', () => {
  const order = new Map([['rag-basics', 1], ['chunking', 2], ['embeddings', 3], ['vector-search', 4]])

  it('passes when item depth == firstIntroduced', () => {
    const g = [gloss('chunk', 'chunking', 2)]
    const items = [item('chunking', 2, ['chunk'])]
    expect(checkTagPrerequisites(items, g, order)).toEqual([])
  })
  it('fails when item before firstIntroduced (same world earlier depth)', () => {
    const g = [gloss('chunk', 'chunking', 3)]
    const items = [item('chunking', 2, ['chunk'])]
    const f = checkTagPrerequisites(items, g, order)
    expect(f.length).toBe(1)
    expect(f[0].message).toContain('precedes firstIntroduced')
  })
  it('fails when world order earlier than gloss world', () => {
    const g = [gloss('embedding', 'embeddings', 2)]
    const items = [item('rag-basics', 4, ['embedding'])]
    // rag-basics order 1 vs embeddings 3 => item ordinal 14 < gloss 32 => fail
    const f = checkTagPrerequisites(items, g, order)
    expect(f.length).toBe(1)
  })
  it('fails unknown tag', () => {
    const g = [gloss('chunk', 'chunking', 1)]
    const items = [item('chunking', 1, ['nope'])]
    const f = checkTagPrerequisites(items, g, order)
    expect(f[0].message).toContain('unknown tag')
  })
  it('duplicate glossary tag flagged', () => {
    const g = [gloss('chunk', 'chunking', 1), gloss('chunk', 'chunking', 2)]
    const f = checkTagPrerequisites([], g, order)
    expect(f.some((x) => x.message.includes('duplicate tag'))).toBe(true)
  })
  it('unknown worldId in glossary flagged', () => {
    const g = [gloss('chunk', 'nope-world', 1)]
    const f = checkTagPrerequisites([], g, order)
    expect(f.some((x) => x.message.includes('unknown worldId'))).toBe(true)
  })
  it('empty glossary with no tags never fails', () => {
    const g: GlossaryEntry[] = []
    const items = [item('rag-basics', 1, []), item('rag-basics', 1, undefined as unknown as string[])]
    expect(checkTagPrerequisites(items, g, order)).toEqual([])
  })
})

describe('glossaryCoverage', () => {
  it('seen if lessonsSeen contains at or beyond firstIntroduced depth', () => {
    const g = [gloss('chunk', 'chunking', 2), gloss('embedding', 'embeddings', 2)]
    expect(glossaryCoverage(g, { 'chunking-core': [2], 'embeddings-core': [3] }).pct).toBe(100)
    expect(glossaryCoverage(g, { 'chunking-core': [1] }).seen).toBe(0)
    expect(glossaryCoverage(g, { 'chunking-core': [2] }).seen).toBe(1)
  })
  it('0 glossary => 0 pct', () => {
    expect(glossaryCoverage([], {})).toEqual({ seen: 0, total: 0, pct: 0 })
  })
})
