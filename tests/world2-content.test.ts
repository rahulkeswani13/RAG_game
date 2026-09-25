import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|fox lose|picture day/i
const FAKE_BENCH = /69%|54%|feb 2026|anthropic|late chunking|bm25|cross-encoder|ragas|bi-encoder|hyde|idea-shaped|512t/i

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

describe('World 2 play items stay adult and altitude-scoped', () => {
  const world = getWorld('chunking')
  it('loads the chunking world', () => {
    expect(world?.world.id).toBe('chunking')
    expect(world?.world.blurb).toMatch(/chunk that still makes sense/i)
  })

  it('has no kid register or unverifiable benchmark slogans', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      const blob = blobOf(item)
      expect(blob, item.id).not.toMatch(KID)
      expect(blob, item.id).not.toMatch(FAKE_BENCH)
    }
  })

  it('L1–2 never name overlap, tokens, or 512', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth <= 2)) {
      expect(blobOf(item), item.id).not.toMatch(/overlap|512|token/i)
    }
  })

  it('L1 stays on why-cut, not clean-cut or size folklore', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/mid-sentence|paragraph end|cold-read|natural breaks/i)
    }
  })

  it('L2 lead scenario is a mid-sentence cut, not a whole-file dump', () => {
    const s1 = world!.items.find((i) => i.id === 'chunking.d2.s1')
    expect(s1).toBeDefined()
    expect(blobOf(s1!)).toMatch(/mid-sentence|refund window/i)
    expect(blobOf(s1!)).not.toMatch(/forty-page|whole employee handbook/i)
  })

  it('L3 never names overlap or 512 tokens', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 3)) {
      expect(blobOf(item), item.id).not.toMatch(/overlap|512/i)
    }
  })

  it('L4 introduces overlap; L5 introduces the 512 start', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/overlap/i)
    expect(d4).toMatch(/token/i)
    expect(d4).not.toMatch(/512/)
    expect(d5).toMatch(/512/)
    expect(d5).toMatch(/heading/i)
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
