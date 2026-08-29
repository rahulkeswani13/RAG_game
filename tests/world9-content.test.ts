import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'
import { getLesson } from '../src/content/lessons'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|storybook|sandwich|homework|class robot|kids to grade|hamster|bedtime/i
const NEXT_WORLD = /lost.in.the.middle|acl filter|tenant filter|agent loop|tool loop|hyde|colbert/i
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

describe('World 9 play items stay adult and altitude-scoped', () => {
  const world = getWorld('faithfulness')

  it('loads faithfulness without later-world chrome', () => {
    expect(world?.world.id).toBe('faithfulness')
    expect(world?.world.title).toBe('Faithfulness')
    expect(world?.world.blurb).toMatch(/pages you retrieved|stop/i)
    expect(`${world?.world.title} ${world?.world.blurb} ${world?.world.objective}`).not.toMatch(FACT_CHECK)
    expect(`${world?.world.title} ${world?.world.blurb}`).not.toMatch(/ragas|lost.middle|acl/i)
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

  it('L1 never names hallucination, judge, RAGAS, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/hallucination|judge|ragas|Recall@k|guard rail/i)
    }
  })

  it('L2 names cite support; never names hallucination, judge, or RAGAS', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/cite|span|pointer/i)
    expect(d2).not.toMatch(/hallucination|judge model|ragas|Recall@k/i)
  })

  it('L3 names hallucination, Recall@k, and Faithfulness; never names RAGAS or guards', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/hallucination/i)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).not.toMatch(/ragas|guard rail|canary/i)
  })

  it('L4 introduces judge models and RAGAS; L5 introduces guards', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/judge/i)
    expect(d4).toMatch(/ragas/i)
    expect(d5).toMatch(/guard|refuse|block/i)
  })

  it('L1 s1 best option moves the two page bars 55→77 and 60→80', () => {
    const s1 = world!.items.find((i) => i.id === 'faithfulness.d1.s1')
    expect(s1?.kind).toBe('scenario')
    if (s1?.kind !== 'scenario') return
    const best = s1.options.find((o) => o.best)
    expect(best?.metrics.recallAtK).toBe(0.22)
    expect(best?.metrics.faithfulness).toBe(0.20)
  })

  it('keeps hire-set special ids and the fixed judge pair', () => {
    expect(world!.items.some((i) => i.id === 'faithfulness.d2.q11' && i.kind === 'quiz' && i.format === 'buckets')).toBe(true)
    expect(world!.items.some((i) => i.id === 'faithfulness.d3.q12' && i.kind === 'quiz' && i.format === 'hunt')).toBe(true)
    const judge = world!.items.find((i) => i.id === 'faithfulness.d3.q13')
    expect(judge?.kind).toBe('quiz')
    if (judge?.kind === 'quiz' && judge.format === 'judge') {
      expect(judge.better).toBe('A')
      expect(judge.answerB).toMatch(/store credit/i)
    }
    expect(world!.items.some((i) => i.id === 'faithfulness.d4.q11' && i.kind === 'quiz' && i.format === 'hunt')).toBe(true)
    expect(world!.items.some((i) => i.id === 'faithfulness.d4.q12' && i.kind === 'quiz' && i.format === 'judge')).toBe(true)
  })

  it('glossary keeps Faithfulness named at eval-metrics; RAGAS unlocks at L4', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const faith = terms.find((t) => t.tag === 'faithfulness')
    expect(faith?.firstIntroduced).toEqual({ worldId: 'eval-metrics', depth: 3 })
    expect(`${faith?.shortDef} ${faith?.longDef}`).not.toMatch(/ragas/i)
    expect(SPELLBOOK.find((c) => c.id === 'faithfulness')?.worldId).toBe('eval-metrics')
    const ragas = terms.find((t) => t.tag === 'ragas')
    expect(ragas?.firstIntroduced).toEqual({ worldId: 'faithfulness', depth: 4 })
    expect(SPELLBOOK.find((c) => c.id === 'hallucination')?.example).not.toMatch(/dragon/i)
  })

  it('lessons stay teach-first and altitude-scoped', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('faithfulness', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox).toBe('none')
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(KID)
      expect(blob).not.toMatch(FACT_CHECK)
      expect(blob).not.toMatch(/lost.middle|acl filter|tool loop/i)
    }
    const l1 = getLesson('faithfulness', 1)!
    expect(l1.panels.map((p) => p.title).join(' ')).not.toMatch(/hallucination|judge|ragas|Recall@k/i)
    const l4 = getLesson('faithfulness', 4)!
    expect(l4.panels.map((p) => `${p.title} ${p.body}`).join(' ')).toMatch(/judge|RAGAS/)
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
