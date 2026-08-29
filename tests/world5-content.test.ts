import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|fox lose|picture day|friendship map|toy shelf|new kid|dinosaurs sit|classmates|\bmia\b|\bzoe\b|purple kite|green eggs/i
const NEXT_WORLD = /cross-encoder|bi-encoder|rerank|colbert|maxsim|matryoshka|\bmrl\b|hnsw|\bann\b|hyde|ragas|nomic|splade|text-embedding-3/i
const FAKE_BENCH = /69%|54%|feb 2026|anthropic|late chunking|idea-shaped|512t|strictly better/i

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

describe('World 5 play items stay adult and altitude-scoped', () => {
  const world = getWorld('hybrid-rrf')

  it('loads the hybrid-rrf world', () => {
    expect(world?.world.id).toBe('hybrid-rrf')
    expect(world?.world.title).toBe('Hybrid Search')
    expect(world?.world.blurb).toMatch(/keyword|meaning|rank/i)
    expect(world?.world.objective).toMatch(/fuse|rank|mix/i)
  })

  it('map chrome does not name RRF or BM25 before those altitudes', () => {
    const chrome = `${world?.world.title} ${world?.world.blurb} ${world?.world.objective}`
    expect(chrome).not.toMatch(/\brrf\b|bm25/i)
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

  it('L1–2 never name BM25, Recall@k, or raw-score interpolation α', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth <= 2)) {
      expect(blobOf(item), item.id).not.toMatch(/bm25|recall@k|faithfulness|\balpha\b|α/i)
    }
  })

  it('L1 feels two lists and never names RRF', () => {
    expect(world).toBeDefined()
    const d1 = world!.items.filter((i) => i.depth === 1).map(blobOf).join(' ')
    expect(d1).toMatch(/keyword|exact/i)
    expect(d1).toMatch(/meaning|paraphrase|other words/i)
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/\brrf\b|reciprocal rank/i)
    }
  })

  it('L2 lead scenario is rank-not-score, not a synonym miss', () => {
    const s1 = world!.items.find((i) => i.id === 'hybrid-rrf.d2.s1')
    expect(s1).toBeDefined()
    expect(blobOf(s1!)).toMatch(/rank|place|list/i)
    expect(blobOf(s1!)).toMatch(/score/i)
    expect(blobOf(s1!)).not.toMatch(/holiday watering|vacation plant|purple kite/i)
  })

  it('L2 names rank fusion; L3 names BM25 and the two scores', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d2).toMatch(/rank|reciprocal|fuse/i)
    expect(d3).toMatch(/bm25/i)
    expect(d3).toMatch(/recall@k/i)
    expect(d3).toMatch(/faithfulness/i)
    expect(d3).not.toMatch(/hnsw|\bann\b|colbert|splade/i)
  })

  it('L4 introduces fuse failures and wait/cost; L5 introduces a measured mix', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/zero|smoother|wait|bill|cost|speed/i)
    expect(d4).not.toMatch(/splade|colbert|cross-encoder/i)
    expect(d5).toMatch(/label|golden|measure|weight/i)
    expect(d5).not.toMatch(/splade|colbert|hnsw/i)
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
