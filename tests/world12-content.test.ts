import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'
import { getLesson } from '../src/content/lessons'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|sandwich|homework|class robot|parrot|penguin|\bstamp\b|\bbird\b|kitchen book/i
const NEXT_WORLD = /hyde|ragas|lost in the middle|tool loop|multi-hop|plan then act/i
const FAKE_BENCH = /69%|54%|feb 2026|idea-shaped|512t|5-15|ndcg@10 lift/i
const FACT_CHECK = /fact-check|fact checking|internet confirmation|confirm on the internet|google it|look it up online/i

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

describe('World 12 play items stay adult and altitude-scoped', () => {
  const world = getWorld('production')

  it('loads production without hire-bar chrome', () => {
    expect(world?.world.id).toBe('production')
    expect(world?.world.title).toBe('Production RAG')
    expect(world?.world.blurb).toMatch(/two jobs|live users/i)
    expect(`${world?.world.title} ${world?.world.blurb}`).not.toMatch(/hyde|ragas|hire-bar/i)
    expect(`${world?.world.title} ${world?.world.blurb} ${world?.world.objective}`).not.toMatch(FACT_CHECK)
    expect(world?.world.objective).not.toMatch(/\bACL\b/)
  })

  it('has no kid register, earlier-world junk, or unverifiable slogans', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      const blob = blobOf(item)
      expect(blob, item.id).not.toMatch(KID)
      expect(blob, item.id).not.toMatch(NEXT_WORLD)
      expect(blob, item.id).not.toMatch(FAKE_BENCH)
      expect(blob, item.id).not.toMatch(FACT_CHECK)
    }
  })

  it('L1 never names freshness SLA, ACL, cost budgets, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/freshness sla|acl filter|\bcost budget|ops playbook|Recall@k/i)
    }
  })

  it('L2 names freshness; never names ACL filters or cost budgets', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/freshness/i)
    expect(d2).not.toMatch(/acl filter|cost budget|ops playbook|Recall@k/i)
  })

  it('L3 names ACL and Recall@k; never names cost budgets', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/ACL/i)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).not.toMatch(/cost budget|ops playbook/i)
  })

  it('L4 introduces cost budgets; L5 introduces the ops playbook', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/cost budget/i)
    expect(d5).toMatch(/playbook/i)
  })

  it('L1 release trial does not claim an unmeasured bot improvement', () => {
    const s1 = world!.items.find((i) => i.id === 'production.d1.s1')
    expect(s1?.kind).toBe('scenario')
    if (s1?.kind !== 'scenario') return
    const best = s1.options.find((o) => o.best)
    expect(best?.metrics.recallAtK).toBe(0)
    expect(best?.metrics.faithfulness).toBe(0)
  })

  it('keeps a freshness-target buckets question', () => {
    const item = world!.items.find((i) => i.id === 'production.d2.q11')
    expect(item?.kind).toBe('quiz')
    if (item?.kind === 'quiz' && item.format === 'buckets') {
      expect(item.buckets.map((b) => b.label)).toEqual(['Meets target', 'Misses target'])
      expect(item.chips).toHaveLength(4)
    }
  })

  it('keeps an access-filter numeric question', () => {
    const item = world!.items.find((i) => i.id === 'production.d3.q11')
    expect(item?.kind).toBe('quiz')
    if (item?.kind === 'quiz' && item.format === 'numeric') {
      expect(item.answer).toBe(3)
      expect(item.unit).toBe('docs')
      expect(item.tolerance).toBe(0)
    }
  })

  it('glossary introduces ship-safely at L1', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const prod = terms.find((t) => t.tag === 'production')
    expect(prod?.firstIntroduced).toEqual({ worldId: 'production', depth: 1 })
    expect(`${prod?.shortDef} ${prod?.longDef}`).not.toMatch(/acl|slo|cache per-user/i)
    expect(SPELLBOOK.find((c) => c.id === 'production')?.example).not.toMatch(/lemonade/i)
  })

  it('lessons stay teach-first and altitude-scoped', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('production', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox).toBe('none')
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(KID)
      expect(blob).not.toMatch(FACT_CHECK)
      expect(blob).not.toMatch(/hyde|ragas|lost in the middle/i)
    }
    const l1 = getLesson('production', 1)!
    expect(l1.panels.map((p) => `${p.title} ${p.body}`).join(' ')).not.toMatch(/freshness sla|acl filter|Recall@k/i)
    const l3 = getLesson('production', 3)!
    const l3Copy = l3.panels.map((p) => `${p.title} ${p.body}`).join(' ')
    expect(l3Copy).toMatch(/ACL filter/i)
    expect(l3Copy).toMatch(/Faithfulness/i)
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
})
