import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'
import { passed } from '../src/game/engine/scoring'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|fox lose|picture day|friendship map|toy shelf|new kid|dinosaurs sit|classmates|eats them|hides them under|pages get lonely|purple/i
const NEXT_WORLD = /ragas|colbert|maxsim|matryoshka|\bmrl\b|lost.in.the.middle|lost middle|\bnomic\b|text-embedding-3|rankgpt|listwise|gold set|llm-as-judge|lost middle|acl filter|tenant filter/i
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

describe('World 7 play items stay adult and altitude-scoped', () => {
  const world = getWorld('query-rewrite')

  it('loads the query-rewrite world without HyDE in the map title', () => {
    expect(world?.world.id).toBe('query-rewrite')
    expect(world?.world.title).toMatch(/query rewriting/i)
    expect(world?.world.title).not.toMatch(/hyde/i)
    expect(world?.world.blurb).toMatch(/restate|lookup/i)
    expect(world?.world.objective).toMatch(/rewrite/i)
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

  it('L1 never names HyDE, multi-query, follow-up, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/hyde|multi-query|follow-up|recall@k|cascade/i)
    }
  })

  it('L2 names HyDE; never names multi-query or follow-up', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/hyde/i)
    expect(d2).not.toMatch(/multi-query|follow-up|Recall@k/i)
  })

  it('L3 names multi-query, Recall@k, and Faithfulness; never names follow-up', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/multi-query/i)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).not.toMatch(/follow-up|ragas/i)
  })

  it('L4 introduces follow-ups; L5 introduces rewrite eval', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/follow-up/i)
    expect(d4).not.toMatch(/ragas|gold set/i)
    expect(d5).toMatch(/labeled/i)
    expect(d5).not.toMatch(/ragas/i)
  })

  it('glossary and spellbook introduce rewrite at L1 and HyDE at L2', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const rewrite = terms.find((t) => t.tag === 'query-rewrite')
    const hyde = terms.find((t) => t.tag === 'hyde')
    expect(rewrite?.firstIntroduced).toEqual({ worldId: 'query-rewrite', depth: 1 })
    expect(hyde?.firstIntroduced).toEqual({ worldId: 'query-rewrite', depth: 2 })
    expect(rewrite?.shortDef).not.toMatch(/hyde|follow-up/i)
    expect(hyde?.shortDef).toMatch(/fake passage|hypothetical|neighbor/i)
    expect(SPELLBOOK.find((c) => c.id === 'query-rewrite')?.worldId).toBe('query-rewrite')
    expect(SPELLBOOK.find((c) => c.id === 'hyde')?.worldId).toBe('query-rewrite')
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

  it('accepts a standalone annual-plan refund SLA query', () => {
    const item = world!.items.find((entry) => entry.id === 'query-rewrite.d4.q11')
    expect(item?.kind === 'quiz' && item.format === 'querylab').toBe(true)
    if (item?.kind !== 'quiz' || item.format !== 'querylab') return
    expect(passed(item, 'What is the refund SLA for annual plans?')).toBe(true)
  })

  it('accepts a clear refund processing-time rewrite', () => {
    const item = world!.items.find((entry) => entry.id === 'query-rewrite.d2.q11')
    expect(item?.kind === 'quiz' && item.format === 'querylab').toBe(true)
    if (item?.kind !== 'quiz' || item.format !== 'querylab') return
    expect(passed(item, 'refund processing time')).toBe(true)
    expect(passed(item, 'How long does a refund take to process?')).toBe(true)
  })
})
