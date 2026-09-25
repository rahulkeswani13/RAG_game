import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'
import { getLesson } from '../src/content/lessons'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|homework|class robot|crayon|show-and-tell|drawing robot/i
const NEXT_WORLD = /tool loop|agent loop|acl filter|tenant filter|hyde|ragas|colbert/i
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

describe('World 10 play items stay adult and altitude-scoped', () => {
  const world = getWorld('context-eng')

  it('loads context-eng without later-world chrome', () => {
    expect(world?.world.id).toBe('context-eng')
    expect(world?.world.title).toBe('Context engineering')
    expect(world?.world.blurb).toMatch(/select|retrieved chunks/i)
    expect(`${world?.world.title} ${world?.world.blurb}`).not.toMatch(/citation|acl|agent/i)
    expect(`${world?.world.title} ${world?.world.blurb} ${world?.world.objective}`).not.toMatch(FACT_CHECK)
  })

  it('has no kid register, next-world junk, or unverifiable slogans', () => {
    expect(world).toBeDefined()
    for (const item of world!.items) {
      const blob = blobOf(item)
      expect(blob, item.id).not.toMatch(KID)
      expect(blob, item.id).not.toMatch(NEXT_WORLD)
      expect(blob, item.id).not.toMatch(FAKE_BENCH)
      expect(blob, item.id).not.toMatch(FACT_CHECK)
    }
  })

  it('L1 never names lost-in-the-middle, tokens, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/lost in the middle|token|Recall@k|context policy/i)
    }
  })

  it('L2 names lost in the middle; never names token budget or Recall@k', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/lost in the middle/i)
    expect(d2).not.toMatch(/token budget|Recall@k|context policy/i)
  })

  it('L3 names token budget, Recall@k, and Faithfulness; never names context policy', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/token budget/i)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).not.toMatch(/context policy/i)
  })

  it('L4 introduces order; L5 introduces policy', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/order|seat|edge/i)
    expect(d5).toMatch(/policy/i)
  })

  it('L1 s1 changes answer support without claiming retrieval improved', () => {
    const s1 = world!.items.find((i) => i.id === 'context-eng.d1.s1')
    expect(s1?.kind).toBe('scenario')
    if (s1?.kind !== 'scenario') return
    const best = s1.options.find((o) => o.best)
    expect(best?.metrics.recallAtK).toBe(0)
    expect(best?.metrics.faithfulness).toBe(0.20)
  })

  it('keeps hire-set special ids', () => {
    const cloze = world!.items.find((i) => i.id === 'context-eng.d2.q11')
    expect(cloze?.kind).toBe('quiz')
    if (cloze?.kind === 'quiz' && cloze.format === 'cloze') {
      expect(cloze.answers).toEqual([0, 1])
    }
    const hunt = world!.items.find((i) => i.id === 'context-eng.d3.q11')
    expect(hunt?.kind).toBe('quiz')
    if (hunt?.kind === 'quiz' && hunt.format === 'hunt') {
      expect(hunt.badIndex).toBe(2)
      expect(hunt.claims[2]).toMatch(/Pro includes/i)
    }
    const judge = world!.items.find((i) => i.id === 'context-eng.d3.q12')
    expect(judge?.kind).toBe('quiz')
    if (judge?.kind === 'quiz' && judge.format === 'judge') {
      expect(judge.better).toBe('A')
    }
  })

  it('glossary introduces packing terms at the naming altitude', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const pack = terms.find((t) => t.tag === 'context-eng')
    expect(pack?.firstIntroduced).toEqual({ worldId: 'context-eng', depth: 1 })
    const lost = terms.find((t) => t.tag === 'lost-middle')
    expect(lost?.firstIntroduced).toEqual({ worldId: 'context-eng', depth: 2 })
    expect(SPELLBOOK.find((c) => c.id === 'context-eng')?.antiPattern).not.toMatch(/first-token/i)
  })

  it('lessons stay teach-first and altitude-scoped', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('context-eng', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox).toBe('none')
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(KID)
      expect(blob).not.toMatch(FACT_CHECK)
      expect(blob).not.toMatch(/tool loop|acl filter/i)
    }
    const l1 = getLesson('context-eng', 1)!
    expect(l1.panels.map((p) => `${p.title} ${p.body}`).join(' ')).not.toMatch(/lost in the middle|token|Recall@k/i)
    const l2 = getLesson('context-eng', 2)!
    expect(l2.panels.map((p) => `${p.title} ${p.body}`).join(' ')).toMatch(/lost in the middle/i)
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
