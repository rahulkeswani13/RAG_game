import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|homework|class robot|kids to grade/i
const NEXT_WORLD = /hyde|colbert|lost.in.the.middle|llm-as-judge|judge model|acl filter|tenant filter|agent loop|ragas/i
const FAKE_BENCH = /69%|54%|feb 2026|idea-shaped|512t|5-15|ndcg@10 lift/i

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

describe('World 8 play items stay adult and altitude-scoped', () => {
  const world = getWorld('eval-metrics')

  it('loads eval-metrics without RAGAS in the map chrome', () => {
    expect(world?.world.id).toBe('eval-metrics')
    expect(world?.world.blurb).toMatch(/score|labeled/i)
    expect(`${world?.world.title} ${world?.world.blurb} ${world?.world.objective}`).not.toMatch(/ragas/i)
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

  it('L1 never names gold set, offline, online, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/gold set|offline|online|recall@k|ragas|canary/i)
    }
  })

  it('L2 names gold set; never names offline, online, or Recall@k', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/gold set/i)
    expect(d2).not.toMatch(/offline|online signal|Recall@k|ragas/i)
  })

  it('L3 names offline, Recall@k, and Faithfulness; never names canary gates', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/offline/i)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).not.toMatch(/canary|rollback|ragas/i)
  })

  it('L4 introduces online signals; L5 introduces gates', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/online|live/i)
    expect(d4).not.toMatch(/ragas|canary/i)
    expect(d5).toMatch(/gate|canary|rollback/i)
    expect(d5).not.toMatch(/ragas/i)
  })

  it('glossary introduces scoring terms at the naming altitude', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const faith = terms.find((t) => t.tag === 'faithfulness')
    expect(faith?.firstIntroduced).toEqual({ worldId: 'eval-metrics', depth: 3 })
    expect(`${faith?.shortDef} ${faith?.longDef}`).not.toMatch(/ragas/i)
    expect(SPELLBOOK.find((c) => c.id === 'faithfulness')?.worldId).toBe('eval-metrics')
  })

  it('every item has three distinct hint rungs', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      expect(item.hint1, item.id).toBeTruthy()
      expect(item.hint2, item.id).toBeTruthy()
      expect(item.reveal, item.id).toBeTruthy()
      expect(item.hint1).not.toBe(item.hint2)
      expect(item.hint2).not.toBe(item.reveal)
    }
  })

  it('evaluation-only choices do not pretend to change the bot metrics', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      if (item.kind !== 'scenario' || item.id === 'eval-metrics.d1.s1') continue
      for (const option of item.options) {
        if (item.id === 'eval-metrics.d3.s2' && option.label.startsWith('Raise k')) continue
        expect(option.metrics, `${item.id}: ${option.label}`).toEqual({
          recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0,
        })
      }
    }
  })
})
