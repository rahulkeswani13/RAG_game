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

  it('authors three outcomes for every scenario in worlds 1–4', () => {
    for (const worldId of ['rag-basics', 'chunking', 'embeddings', 'vector-search']) {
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

  it('leaves worlds 5–12 on the explanation-only path', () => {
    for (const world of worlds.filter((entry) => entry.world.order > 4)) {
      for (const item of world.items) {
        if (item.kind !== 'scenario') continue
        expect(item.evidence, item.id).toBeUndefined()
        expect(missingScenarioEvidence(world.world.order, item), item.id).toEqual([])
      }
    }
  })

  it('keeps teach-moment words out of worlds 1–3 evidence', () => {
    for (const worldId of ['rag-basics', 'chunking', 'embeddings', 'vector-search']) {
      for (const item of scenarios(worldId)) {
        expect(earlyTeachMomentTerms(worldId, item.depth, evidenceTextBlob(item)), item.id).toEqual([])
      }
    }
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
})
