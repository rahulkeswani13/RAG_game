import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|fox lose|picture day|friendship map|toy shelf|new kid|dinosaurs sit|classmates|eats them|hides them under|pages get lonely|purple/i
const NEXT_WORLD = /hyde|ragas|colbert|maxsim|matryoshka|\bmrl\b|lost.in.the.middle|lost middle|\bnomic\b|text-embedding-3|rankgpt|listwise/i
const FAKE_BENCH = /69%|54%|feb 2026|anthropic|late chunking|idea-shaped|512t|5-15|ndcg@10 lift/i

function blobOf(item: {
  prompt: string
  explanation: string
  situation?: string
  hint1?: string
  hint2?: string
  reveal?: string
  choices?: string[]
  steps?: string[]
  options?: { label: string }[]
}): string {
  return [
    item.prompt,
    item.explanation,
    item.situation ?? '',
    item.hint1 ?? '',
    item.hint2 ?? '',
    item.reveal ?? '',
    ...(item.choices ?? []),
    ...(item.steps ?? []),
    ...(item.options?.map((o) => o.label) ?? []),
  ].join(' ')
}

describe('World 6 play items stay adult and altitude-scoped', () => {
  const world = getWorld('reranking')

  it('loads the reranking world', () => {
    expect(world?.world.id).toBe('reranking')
    expect(world?.world.blurb).toMatch(/shortlist/i)
    expect(world?.world.objective).toMatch(/retrieved candidates.*ordered/i)
  })

  it('has no kid register, next-world junk, or unverifiable slogans', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      const blob = blobOf(item)
      expect(blob, item.id).not.toMatch(KID)
      expect(blob, item.id).not.toMatch(NEXT_WORLD)
      expect(blob, item.id).not.toMatch(FAKE_BENCH)
    }
  })

  it('L1 never names cross-encoder, bi-encoder, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/cross-encoder|bi-encoder|recall@k|cascade/i)
    }
  })

  it('L1 stays on second-pass order, not pair-scoring folklore', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/joint|forward pass|precompute/i)
    }
  })

  it('L2 names cross-encoder and bi-encoder; never names cascade', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/cross-encoder/i)
    expect(d2).toMatch(/bi-encoder/i)
    expect(d2).not.toMatch(/cascade|Recall@k/i)
  })

  it('L3 names Recall@k, Faithfulness, and pair-count wait; never names cascade skip rules', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).toMatch(/pair/i)
    expect(d3).not.toMatch(/typeahead|ticket 1842|cascade/i)
  })

  it('L4 introduces skip; L5 introduces cascade', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/skip/i)
    expect(d4).not.toMatch(/cascade/i)
    expect(d5).toMatch(/cascade/i)
    expect(d5).not.toMatch(/colbert|maxsim|listwise/i)
  })

  it('glossary and spellbook introduce rerank at L1 and cross-encoder at L2', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const rerank = terms.find((t) => t.tag === 'rerank')
    const cross = terms.find((t) => t.tag === 'cross-encoder')
    expect(rerank?.firstIntroduced).toEqual({ worldId: 'reranking', depth: 1 })
    expect(cross?.firstIntroduced).toEqual({ worldId: 'reranking', depth: 2 })
    expect(rerank?.shortDef).not.toMatch(/cross-encoder/i)
    expect(SPELLBOOK.find((c) => c.id === 'rerank')?.worldId).toBe('reranking')
    expect(SPELLBOOK.find((c) => c.id === 'cross-encoder')?.worldId).toBe('reranking')
  })

  it('d4–d5 items have three distinct hint rungs', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth >= 4)) {
      expect(item.hint1, item.id).toBeTruthy()
      expect(item.hint2, item.id).toBeTruthy()
      expect(item.reveal, item.id).toBeTruthy()
      expect(item.hint1).not.toBe(item.hint2)
      expect(item.hint2).not.toBe(item.reveal)
    }
  })
})
