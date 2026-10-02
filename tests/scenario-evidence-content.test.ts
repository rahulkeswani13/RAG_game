import { describe, expect, it } from 'vitest'
import { worlds, getWorld } from '../src/content'
import type { ScenarioItem } from '../src/content/schema'
import { earlyTeachMomentTerms, evidenceTextBlob, missingScenarioEvidence } from '../src/game/engine/scenario-evidence'

function scenarios(worldId: string): ScenarioItem[] {
  const world = getWorld(worldId)
  expect(world, worldId).toBeDefined()
  return world!.items.filter((item): item is ScenarioItem => item.kind === 'scenario')
}

function evidenceBlob(item: ScenarioItem): string {
  return [
    item.evidence?.inputLabel ?? '',
    item.evidence?.inputText ?? '',
    ...item.options.flatMap((option) => [
      option.evidence?.consequence ?? '',
      ...(option.evidence?.lines.flatMap((line) => [line.label, line.text]) ?? []),
    ]),
  ].join(' ')
}

describe('scenario evidence content', () => {
  it('keeps all 12 worlds parsing', () => {
    expect(worlds.map((world) => world.world.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })

  it('authors three outcomes for every scenario in worlds 1–12', () => {
    for (const worldId of ['rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production']) {
      const world = getWorld(worldId)!
      const items = scenarios(worldId)
      expect(items, worldId).toHaveLength(15)
      for (const item of items) {
        expect(missingScenarioEvidence(world.world.order, item), item.id).toEqual([])
        expect(item.options, item.id).toHaveLength(3)
        expect(item.options.filter((option) => option.best), item.id).toHaveLength(1)
        for (const option of item.options) {
          expect(option.evidence?.consequence, item.id).not.toBe(item.explanation)
        }
      }
    }
  })

  it('requires evidence for every scenario once all 12 worlds are in the set', () => {
    for (const world of worlds) {
      for (const item of world.items) {
        if (item.kind !== 'scenario') continue
        expect(item.evidence, item.id).toBeDefined()
        expect(missingScenarioEvidence(world.world.order, item), item.id).toEqual([])
      }
    }
  })

  it('keeps teach-moment words out until that world has taught them', () => {
    for (const worldId of ['rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production']) {
      for (const item of scenarios(worldId)) {
        expect(earlyTeachMomentTerms(worldId, item.depth, evidenceTextBlob(item)), item.id).toEqual([])
      }
    }
  })

  it('shows the angle winning on the embeddings length scenario', () => {
    const item = scenarios('embeddings').find((entry) => entry.id === 'embeddings.d3.s1')
    expect(item).toBeDefined()
    const best = item!.options.find((option) => option.best)
    const lines = best?.evidence?.lines.map((line) => line.text).join(' ') ?? ''
    expect(lines).toMatch(/cosine ranks the short refund chunk first/i)
    expect(lines).not.toMatch(/larger raw length/i)
    expect(best?.evidence?.consequence).toMatch(/vector direction instead of raw magnitude/i)
  })

  it('keeps world 1 evidence inside the depth that taught those words', () => {
    for (const item of scenarios('rag-basics').filter((entry) => entry.depth <= 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/recall@k|faithfulness|prefill|\btoken\b/i)
    }
    for (const item of scenarios('rag-basics').filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bindex\b/i)
    }
  })

  it('keeps vector-search evidence inside the depth that taught those words', () => {
    const items = scenarios('vector-search')
    for (const item of items.filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bindex\b|\bANN\b|Recall@k|\btenants?\b/i)
    }
    for (const item of items.filter((entry) => entry.depth === 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bANN\b|Recall@k|HNSW|IVF|\btenants?\b/)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\btenants?\b|HNSW|IVF/)
    }
    for (const item of items.filter((entry) => entry.depth === 4)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/HNSW|IVF/)
    }
  })

  it('keeps hybrid evidence inside the depth that taught those words', () => {
    const items = scenarios('hybrid-rrf')
    for (const item of items.filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bRRF\b|BM25|Recall@k|Faithfulness/)
    }
    for (const item of items.filter((entry) => entry.depth === 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/BM25|Recall@k|Faithfulness/)
    }
  })

  it('keeps rerank evidence inside the depth that taught those words', () => {
    const items = scenarios('reranking')
    for (const item of items.filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/cross-encoder|bi-encoder|Recall@k|Faithfulness/)
    }
    for (const item of items.filter((entry) => entry.depth <= 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness/)
    }
  })

  it('keeps query-rewrite evidence inside the depth that taught those words', () => {
    const items = scenarios('query-rewrite')
    for (const item of items.filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bHyDE\b|Recall@k|Faithfulness/)
    }
    for (const item of items.filter((entry) => entry.depth === 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness/)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bbill\b/i)
    }
  })

  it('keeps eval evidence inside the depth that taught those words', () => {
    const items = scenarios('eval-metrics')
    for (const item of items.filter((entry) => entry.depth <= 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness|RAGAS/)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bbill\b/i)
    }
  })

  it('keeps faithfulness evidence inside the depth that taught those words', () => {
    const items = scenarios('faithfulness')
    for (const item of items.filter((entry) => entry.depth <= 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness|RAGAS/)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/RAGAS|\bbill\b/i)
    }
  })

  it('keeps context-pack evidence inside the depth that taught those words', () => {
    const items = scenarios('context-eng')
    for (const item of items.filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/lost in the middle|Recall@k|Faithfulness|\btoken\b|\bbill\b/i)
    }
    for (const item of items.filter((entry) => entry.depth === 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness|\btoken\b|\bbill\b/i)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bbill\b/i)
    }
  })

  it('keeps agentic evidence inside the depth that taught those words', () => {
    const items = scenarios('agentic-rag')
    for (const item of items.filter((entry) => entry.depth <= 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness|\bbill\b/i)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bbill\b/i)
    }
  })

  it('keeps production evidence inside the depth that taught those words', () => {
    const items = scenarios('production')
    for (const item of items) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\btenants?\b/i)
    }
    for (const item of items.filter((entry) => entry.depth === 1)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/freshness|Recall@k|Faithfulness|\bACL\b|\bbill\b/i)
    }
    for (const item of items.filter((entry) => entry.depth <= 2)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/Recall@k|Faithfulness|\bACL\b|\bbill\b/i)
    }
    for (const item of items.filter((entry) => entry.depth <= 3)) {
      expect(evidenceBlob(item), item.id).not.toMatch(/\bbill\b/i)
    }
  })
})
