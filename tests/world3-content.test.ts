import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|fox lose|picture day|friendship map|toy shelf|new kid|dinosaurs sit|classmates/i
const NEXT_WORLD = /hybrid|rrf|bm25|cross-encoder|bi-encoder|rerank|colbert|maxsim|matryoshka|\bmrl\b|hnsw|\bann\b|hyde|ragas|nomic|text-embedding-3/i
const FAKE_BENCH = /69%|54%|feb 2026|anthropic|late chunking|idea-shaped|512t/i

function blobOf(item: {
  prompt: string
  explanation: string
  situation?: string
  hint1?: string
  hint2?: string
  reveal?: string
  choices?: string[]
  steps?: string[]
  options?: { label: string; evidence?: { consequence: string; lines: { label: string; text: string }[] } }[]
  evidence?: { inputLabel: string; inputText: string }
}): string {
  return [
    item.prompt,
    item.explanation,
    item.situation ?? '',
    item.hint1 ?? '',
    item.hint2 ?? '',
    item.reveal ?? '',
    item.evidence?.inputLabel ?? '',
    item.evidence?.inputText ?? '',
    ...(item.choices ?? []),
    ...(item.steps ?? []),
    ...(item.options?.flatMap((o) => [
      o.label,
      o.evidence?.consequence ?? '',
      ...(o.evidence?.lines.flatMap((line) => [line.label, line.text]) ?? []),
    ]) ?? []),
  ].join(' ')
}

describe('World 3 play items stay adult and altitude-scoped', () => {
  const world = getWorld('embeddings')

  it('loads the embeddings world', () => {
    expect(world?.world.id).toBe('embeddings')
    expect(world?.world.blurb).toMatch(/meaning/i)
    expect(world?.world.objective).toMatch(/embed/i)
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

  it('L1–2 never name vector, cosine, dimension, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth <= 2)) {
      expect(blobOf(item), item.id).not.toMatch(/vector|cosine|dimension|recall@k|euclid/i)
    }
  })

  it('L1 stays on meaning-nearby, not same-embedder folklore', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/re-embed|mixed model|two embedders|incompatible/i)
    }
  })

  it('L2 lead scenario is a mixed-embedder failure, not a keyword miss', () => {
    const s1 = world!.items.find((i) => i.id === 'embeddings.d2.s1')
    expect(s1).toBeDefined()
    expect(blobOf(s1!)).toMatch(/model|embedder|tool/i)
    expect(blobOf(s1!)).not.toMatch(/holiday watering|vacation plant/i)
  })

  it('L3 names vector and cosine; never names dimension cost or leaderboards', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/vector/i)
    expect(d3).toMatch(/cosine/i)
    expect(d3).not.toMatch(/MTEB|leaderboard|dimension/i)
  })

  it('L4 introduces dimensions and wait/cost; L5 introduces your evals', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/dimension/i)
    expect(d4).not.toMatch(/MTEB|fine-tune|finetune/i)
    expect(d5).toMatch(/re-embed|reembed|golden|labeled/i)
    expect(d5).not.toMatch(/colbert|matryoshka|maxsim/i)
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
