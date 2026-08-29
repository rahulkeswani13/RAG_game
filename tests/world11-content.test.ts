import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import glossary from '../src/content/glossary.json'
import { SPELLBOOK } from '../src/content/spellbook'
import { getLesson } from '../src/content/lessons'
import { pipelineOrder } from '../src/content/schema'

const KID = /kite|dragon|toy-room|lemonade|roaring|story robot|sandwich|homework|class robot|parrot|penguin|stamp|bird/i
const NEXT_WORLD = /acl filter|tenant filter|freshness sla|ops playbook|hyde|ragas|lost in the middle/i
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

describe('World 11 play items stay adult and altitude-scoped', () => {
  const world = getWorld('agentic-rag')

  it('loads agentic-rag without later-world chrome', () => {
    expect(world?.world.id).toBe('agentic-rag')
    expect(world?.world.title).toBe('Agentic RAG')
    expect(world?.world.blurb).toMatch(/look|check/i)
    expect(`${world?.world.title} ${world?.world.blurb}`).not.toMatch(/acl|sla|hyde/i)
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

  it('L1 never names plan-then-act, multi-hop, stop rules, or Recall@k', () => {
    expect(world).toBeDefined()
    for (const item of world!.items.filter((i) => i.depth === 1)) {
      expect(blobOf(item), item.id).not.toMatch(/plan then act|multi-hop|stop rule|Recall@k|agent eval/i)
    }
  })

  it('L2 names plan then act; never names multi-hop or stop rules', () => {
    expect(world).toBeDefined()
    const d2 = world!.items.filter((i) => i.depth === 2).map(blobOf).join(' ')
    expect(d2).toMatch(/plan then act/i)
    expect(d2).not.toMatch(/multi-hop|stop rule|Recall@k|agent eval/i)
  })

  it('L3 names multi-hop, Recall@k, and Faithfulness; never names stop rules', () => {
    expect(world).toBeDefined()
    const d3 = world!.items.filter((i) => i.depth === 3).map(blobOf).join(' ')
    expect(d3).toMatch(/multi-hop/i)
    expect(d3).toMatch(/Recall@k/)
    expect(d3).toMatch(/Faithfulness/)
    expect(d3).not.toMatch(/stop rule|agent eval/i)
  })

  it('L4 introduces stop rules; L5 introduces agent eval', () => {
    expect(world).toBeDefined()
    const d4 = world!.items.filter((i) => i.depth === 4).map(blobOf).join(' ')
    const d5 = world!.items.filter((i) => i.depth === 5).map(blobOf).join(' ')
    expect(d4).toMatch(/stop/i)
    expect(d5).toMatch(/agent eval|path/i)
  })

  it('L1 s1 best option moves the two page bars 55→77 and 60→80', () => {
    const s1 = world!.items.find((i) => i.id === 'agentic-rag.d1.s1')
    expect(s1?.kind).toBe('scenario')
    if (s1?.kind !== 'scenario') return
    const best = s1.options.find((o) => o.best)
    expect(best?.metrics.recallAtK).toBe(0.22)
    expect(best?.metrics.faithfulness).toBe(0.20)
  })

  it('keeps the retrieve-check-retrieve stages clone', () => {
    const item = world!.items.find((i) => i.id === 'agentic-rag.d2.q11')
    expect(item?.kind).toBe('quiz')
    if (item?.kind === 'quiz' && item.format === 'stages') {
      expect(pipelineOrder(item)).toEqual(['retrieve', 'generate', 'check grounding', 'retrieve again', 'generate final'])
    }
  })

  it('glossary introduces the loop at L1', () => {
    const terms = Array.isArray(glossary) ? glossary : []
    const loop = terms.find((t) => t.tag === 'agentic-rag')
    expect(loop?.firstIntroduced).toEqual({ worldId: 'agentic-rag', depth: 1 })
    expect(`${loop?.shortDef} ${loop?.longDef}`).not.toMatch(/multi-hop|acl/i)
    expect(SPELLBOOK.find((c) => c.id === 'agentic-rag')?.example).not.toMatch(/bm25/i)
  })

  it('lessons stay teach-first and altitude-scoped', () => {
    for (const depth of [1, 2, 3, 4, 5] as const) {
      const lesson = getLesson('agentic-rag', depth)
      expect(lesson, `d${depth}`).toBeDefined()
      expect(lesson!.panels).toHaveLength(2)
      expect(lesson!.sandbox).toBe('none')
      const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
      expect(blob).not.toMatch(KID)
      expect(blob).not.toMatch(FACT_CHECK)
      expect(blob).not.toMatch(/acl filter|freshness sla/i)
    }
    const l1 = getLesson('agentic-rag', 1)!
    expect(l1.panels.map((p) => `${p.title} ${p.body}`).join(' ')).not.toMatch(/plan then act|multi-hop|Recall@k/i)
    const l3 = getLesson('agentic-rag', 3)!
    expect(l3.panels.map((p) => `${p.title} ${p.body}`).join(' ')).toMatch(/multi-hop/i)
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
