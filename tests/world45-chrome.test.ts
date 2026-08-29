import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getWorld } from '../src/content'
import { getLesson } from '../src/content/lessons'

const FACT_CHECK = /fact-check|fact checking|internet confirmation|confirm on the internet|google it|look it up online/i

function itemBlob(item: {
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

describe('World 4/5 map and lesson chrome stay quiet', () => {
  it('PipelineStrip retrieve label does not name ANN, HNSW, IVF, RRF, or BM25', () => {
    const src = readFileSync(new URL('../src/components/PipelineStrip.tsx', import.meta.url), 'utf8')
    expect(src).toMatch(/W4-5 search/)
    expect(src).not.toMatch(/\bRRF\b|\bBM25\b|\bHNSW\b|\bIVF\b|\bANN\b/)
  })

  it('LearnRunner hides the glossary dump and pipeline mini on Worlds 4–5', () => {
    const src = readFileSync(new URL('../src/screens/LearnRunner.tsx', import.meta.url), 'utf8')
    const fn = src.slice(src.indexOf('function hideTeachChrome'), src.indexOf('function VisualFor'))
    expect(fn).toMatch(/vector-search/)
    expect(fn).toMatch(/hybrid-rrf/)
    expect(fn).toMatch(/reranking/)
    expect(fn).toMatch(/query-rewrite/)
    expect(fn).toMatch(/eval-metrics/)
    expect(fn).toMatch(/faithfulness/)
    expect(fn).toMatch(/context-eng/)
    expect(fn).toMatch(/agentic-rag/)
    expect(fn).toMatch(/production/)
  })

  it('none/missing visuals cannot fall through to the pipeline widget on Worlds 4–5', () => {
    const src = readFileSync(new URL('../src/screens/LearnRunner.tsx', import.meta.url), 'utf8')
    const noneAt = src.indexOf("if (visual === 'none') return null")
    const w4At = src.indexOf("if (worldId === 'vector-search')")
    const w5At = src.indexOf("if (worldId === 'hybrid-rrf')")
    const w6At = src.indexOf("if (worldId === 'reranking')")
    const w7At = src.indexOf("if (worldId === 'query-rewrite')")
    const w8At = src.indexOf("if (worldId === 'eval-metrics')")
    const w9At = src.indexOf("if (worldId === 'faithfulness')")
    const w10At = src.indexOf("if (worldId === 'context-eng')")
    const w11At = src.indexOf("if (worldId === 'agentic-rag')")
    const w12At = src.indexOf("if (worldId === 'production')")
    const pipelineAt = src.indexOf("if (visual === 'pipeline')")
    expect(noneAt).toBeGreaterThan(-1)
    expect(w4At).toBeGreaterThan(noneAt)
    expect(w5At).toBeGreaterThan(w4At)
    expect(w6At).toBeGreaterThan(w5At)
    expect(w7At).toBeGreaterThan(w6At)
    expect(w8At).toBeGreaterThan(w7At)
    expect(w9At).toBeGreaterThan(w8At)
    expect(w10At).toBeGreaterThan(w9At)
    expect(w11At).toBeGreaterThan(w10At)
    expect(w12At).toBeGreaterThan(w11At)
    expect(pipelineAt).toBeGreaterThan(w12At)
  })

  it('World 4/5 play prompts stay ≤280 and explanations ≤200', () => {
    for (const id of ['vector-search', 'hybrid-rrf'] as const) {
      const world = getWorld(id)
      expect(world, id).toBeDefined()
      for (const item of world!.items) {
        expect(item.prompt.length, item.id).toBeLessThanOrEqual(280)
        expect(item.explanation.length, item.id).toBeLessThanOrEqual(200)
        if (item.kind === 'scenario' && item.situation) {
          expect(item.situation.length, item.id).toBeLessThanOrEqual(280)
        }
      }
    }
  })

  it('World 4/5 in-game copy never mentions fact-checking or internet confirmation', () => {
    for (const id of ['vector-search', 'hybrid-rrf'] as const) {
      const world = getWorld(id)
      expect(world, id).toBeDefined()
      const chrome = `${world!.world.title} ${world!.world.blurb} ${world!.world.objective}`
      expect(chrome, id).not.toMatch(FACT_CHECK)
      for (const item of world!.items) {
        expect(itemBlob(item), item.id).not.toMatch(FACT_CHECK)
      }
      for (const depth of [1, 2, 3, 4, 5] as const) {
        const lesson = getLesson(id, depth)
        expect(lesson, `${id} d${depth}`).toBeDefined()
        const blob = lesson!.panels.map((p) => `${p.title} ${p.body} ${p.caption ?? ''}`).join(' ')
        expect(blob, `${id} d${depth}`).not.toMatch(FACT_CHECK)
      }
    }
  })
})
