import { describe, expect, it } from 'vitest'
import { getLab, getTeachingAllowance, LABS, TEACHING_POINTS } from '../../src/content/labs'
import { lessons } from '../../src/content/lessons'

describe('authored lab content', () => {
  it('provides one real-data lab for every taught world-depth pair', () => {
    const expectedLevels = lessons.flatMap(({ worldId, depth }) => [`${worldId}:${depth}`]).sort()
    const authoredLevels = LABS.map(({ worldId, depth }) => `${worldId}:${depth}`).sort()

    expect(authoredLevels).toEqual(expectedLevels)
    for (const { worldId, depth } of lessons) expect(getLab(worldId, depth)).toBeDefined()
  })

  it('provides one authored lab for every World 1 depth', () => {
    expect(Array.from({ length: 5 }, (_, index) => getLab('rag-basics', index + 1)?.depth)).toEqual([1, 2, 3, 4, 5])
  })

  it('uses distinct stable ids and gives every visible control a playable default', () => {
    expect(new Set(LABS.map((lab) => lab.id)).size).toBe(LABS.length)
    for (const lab of LABS.filter(({ worldId }) => worldId === 'rag-basics')) {
      expect(Object.keys(lab.defaults).sort()).toEqual(lab.controls.map(({ id }) => id).sort())
      expect(lab.queryIds.length).toBeGreaterThan(0)
      expect(lab.goals.length).toBeGreaterThan(0)
    }
  })

  it('anchors every W1 prerequisite to the teach panel that gives its term and gloss', () => {
    for (const point of TEACHING_POINTS.filter(({ worldId }) => worldId === 'rag-basics')) {
      const lesson = lessons.find(({ worldId, depth }) => worldId === point.worldId && depth === point.depth)
      const body = lesson?.panels[point.panelIndex]?.body.toLocaleLowerCase()
      expect(body, point.id).toBeDefined()
      expect(body, `${point.id} term`).toContain(point.term.toLocaleLowerCase())
      expect(body, `${point.id} gloss`).toContain(point.gloss.toLocaleLowerCase())
    }
  })

  it('allows only the controls and metrics taught by this depth in this world', () => {
    expect(getTeachingAllowance('rag-basics', 1).controls).toEqual(expect.arrayContaining(['queryMode']))
    expect(getTeachingAllowance('rag-basics', 1).controls).not.toContain('contextBudget')
    expect(getTeachingAllowance('rag-basics', 2).metrics).not.toContain('faithfulness')
    expect(getTeachingAllowance('rag-basics', 3).metrics).toContain('faithfulness')
    expect(getTeachingAllowance('chunking', 3).controls).toContain('chunkPreset')
  })
})
