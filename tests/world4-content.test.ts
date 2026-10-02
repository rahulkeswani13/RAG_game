import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|fox lose|picture day|friendship map|toy shelf|new kid|dinosaurs sit|classmates|magic shelf|playroom/i
const NEXT_WORLD = /hybrid|rrf|bm25|cross-encoder|bi-encoder|rerank|colbert|maxsim|matryoshka|\bmrl\b|hyde|ragas|nomic|text-embedding-3/i
const FAKE_BENCH = /69%|54%|feb 2026|anthropic|late chunking|idea-shaped|512t/i
const COMPRESSION = /product quant|\bpq\b|asymmetric distance|\badc\b|mmap|residual encoding|subquantizer/i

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

describe('World 4 play items stay adult and altitude-scoped', () => {
  const world = getWorld('vector-search')

  it('loads the vector-search world', () => {
    expect(world?.world.id).toBe('vector-search')
    expect(world?.world.title).toMatch(/^Vector Search$/)
    expect(world?.world.blurb).toMatch(/nearest/i)
    expect(world?.world.objective).toMatch(/index|filter|scale/i)
  })

  it('map chrome does not name ANN, HNSW, or IVF', () => {
    const chrome = `${world?.world.title} ${world?.world.blurb} ${world?.world.objective}`
    expect(chrome).not.toMatch(/\bann\b|hnsw|\bivf\b/i)
  })

  it('has no kid register, next-world junk, or unverifiable slogans', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      const blob = blobOf(item)
      expect(blob, item.id).not.toMatch(KID)
      expect(blob, item.id).not.toMatch(NEXT_WORLD)
      expect(blob, item.id).not.toMatch(FAKE_BENCH)
      expect(blob, item.id).not.toMatch(COMPRESSION)
    }
  })

  it('L1–2 never name ANN, HNSW, IVF, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth <= 2)) {
      expect(blobOf(item), item.id).not.toMatch(/\bann\b|hnsw|\bivf\b|recall@k|efsearch|nprobe/i)
    }
  })

  it('L1 stays on nearest neighbors, not index folklore', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/neighbor graph|cluster bucket|flat store|rebuild the index/i)
    }
  })

  it('L2 lead scenario is a full-scan failure, not a keyword miss', () => {
    const s1 = world!.items.find((i) => i.id === 'vector-search.d2.s1')
    expect(s1).toBeDefined()
    expect(blobOf(s1!)).toMatch(/every|scan|compar/i)
    expect(blobOf(s1!)).not.toMatch(/holiday watering|vacation plant|dinosaur/i)
  })

  it('L3 names ANN and the two scores; never names HNSW or IVF', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/\bANN\b/)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).not.toMatch(/hnsw|\bivf\b|efsearch|nprobe/i)
  })

  it('L4 introduces filter-first; L5 names HNSW and IVF', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/filter/i)
    expect(d4).not.toMatch(/hnsw|\bivf\b|efsearch|nprobe/i)
    expect(d5).toMatch(/HNSW/)
    expect(d5).toMatch(/\bIVF\b/)
    expect(d5).not.toMatch(COMPRESSION)
  })

  it('keeps authorization mechanics for the production world', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      expect(blobOf(item), item.id).not.toMatch(/\bACL\b|authori[sz](?:ed|ation)|tenant access|access (?:rule|check|boundary)/i)
    }
  })

  it('d4–d5 hire items have three distinct hint rungs', () => {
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
