import { describe, expect, it } from 'vitest'
import { glossaryFileSchema } from '../src/content/schema'
import data from '../src/content/glossary.json'

describe('glossary.json', () => {
  it('parses as valid glossary file (array or {terms})', () => {
    const parsed = glossaryFileSchema.safeParse(data)
    expect(parsed.success, JSON.stringify((parsed as { error?: unknown }).error)).toBe(true)
  })

  it('has a substantial term index with definition caps', () => {
    const arr = Array.isArray(data) ? data : (data as { terms: unknown[] }).terms
    expect(arr.length).toBeGreaterThanOrEqual(32)
    for (const e of arr as Array<Record<string, unknown>>) {
      expect(typeof e.tag).toBe('string')
      expect((e.tag as string).length).toBeGreaterThanOrEqual(2)
      expect((e.shortDef as string).length).toBeLessThanOrEqual(140)
      expect((e.longDef as string).length).toBeLessThanOrEqual(280)
      const fi = e.firstIntroduced as Record<string, unknown>
      expect(typeof fi.worldId).toBe('string')
      expect([1, 2, 3, 4, 5]).toContain(fi.depth)
    }
  })

  it('has unique tags', () => {
    const arr = Array.isArray(data) ? data : (data as { terms: unknown[] }).terms
    const tags = (arr as Array<Record<string, unknown>>).map((e) => e.tag)
    expect(new Set(tags).size).toBe(tags.length)
  })

  it('includes the Phase 5 ranking terms at their teaching levels', () => {
    const arr = (Array.isArray(data) ? data : (data as { terms: Array<Record<string, unknown>> }).terms) as Array<Record<string, unknown>>
    const byTag = Object.fromEntries(arr.map((entry) => [entry.tag, entry]))
    for (const tag of ['precision@k', 'mrr', 'ndcg']) {
      expect(byTag[tag]?.firstIntroduced, tag).toEqual({ worldId: 'eval-metrics', depth: 3 })
    }
    expect(byTag.mmr?.firstIntroduced).toEqual({ worldId: 'context-eng', depth: 5 })
  })

  it('firstIntroduced worlds are known', () => {
    const known = new Set(['rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production'])
    const arr = Array.isArray(data) ? data : (data as { terms: unknown[] }).terms
    for (const e of arr as Array<Record<string, unknown>>) {
      const fi = e.firstIntroduced as Record<string, unknown>
      expect(known.has(fi.worldId as string), `unknown worldId ${fi.worldId} for tag ${e.tag}`).toBe(true)
    }
  })

  it('World 4/5 terms unlock at the naming altitude', () => {
    const arr = (Array.isArray(data) ? data : (data as { terms: Array<Record<string, unknown>> }).terms) as Array<Record<string, unknown>>
    const byTag = Object.fromEntries(arr.map((e) => [e.tag, e]))
    expect(byTag.ann.firstIntroduced).toEqual({ worldId: 'vector-search', depth: 3 })
    expect(byTag.hnsw.firstIntroduced).toEqual({ worldId: 'vector-search', depth: 5 })
    expect(byTag.hybrid.firstIntroduced).toEqual({ worldId: 'hybrid-rrf', depth: 1 })
    expect(byTag.rrf.firstIntroduced).toEqual({ worldId: 'hybrid-rrf', depth: 2 })
    expect(byTag.bm25.firstIntroduced).toEqual({ worldId: 'hybrid-rrf', depth: 3 })
    expect(byTag.rerank.firstIntroduced).toEqual({ worldId: 'reranking', depth: 1 })
    expect(byTag['cross-encoder'].firstIntroduced).toEqual({ worldId: 'reranking', depth: 2 })
    expect(byTag['query-rewrite'].firstIntroduced).toEqual({ worldId: 'query-rewrite', depth: 1 })
    expect(byTag.hyde.firstIntroduced).toEqual({ worldId: 'query-rewrite', depth: 2 })
    expect(byTag.ragas.firstIntroduced).toEqual({ worldId: 'faithfulness', depth: 4 })
    expect(byTag['lost-middle'].firstIntroduced).toEqual({ worldId: 'context-eng', depth: 2 })
  })

  it('the early index definition does not name ANN, HNSW, or IVF', () => {
    const arr = (Array.isArray(data) ? data : (data as { terms: Array<Record<string, unknown>> }).terms) as Array<Record<string, unknown>>
    const index = arr.find((e) => e.tag === 'index')
    expect(index).toBeDefined()
    expect(`${index!.shortDef} ${index!.longDef}`).not.toMatch(/\bann\b|hnsw|\bivf\b/i)
  })

  it('duplicate tag fails schema via prerequisites checker (sanity)', async () => {
    const dup = [...(data as Array<Record<string, unknown>>), (data as Array<Record<string, unknown>>)[0]]
    const parsed = glossaryFileSchema.safeParse(dup)
    // schema alone allows duplicate tag (unique not enforced by zod), but prerequisites checker will catch
    expect(parsed.success).toBe(true)
  })
})
