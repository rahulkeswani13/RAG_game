import { describe, expect, it } from 'vitest'
import { worlds } from '../src/content'
import { isHireHintItem } from '../src/content/hire-set'
import { INCIDENT_CATALOG } from '../src/content/incidents'
import { PARAM_LAB_HINTS } from '../src/content/format-hints'
import { isCompleteHintSet } from '../src/game/engine/hints'

describe('hire-set authored hints', () => {
  it('every hire-set quiz/scenario has three distinct rungs', () => {
    let n = 0
    for (const w of worlds) {
      for (const item of w.items) {
        if (!isHireHintItem(item.worldId, item.depth)) continue
        n += 1
        expect(isCompleteHintSet(item), item.id).toBe(true)
        expect(item.hint1).not.toEqual(item.hint2)
        expect(item.hint2).not.toEqual(item.reveal)
        expect(item.hint1!.length).toBeLessThanOrEqual(160)
      }
    }
    expect(n).toBe(280)
  })

  it('each incident graph has an authored ladder', () => {
    expect(INCIDENT_CATALOG).toHaveLength(8)
    for (const g of INCIDENT_CATALOG) {
      expect(isCompleteHintSet(g), g.id).toBe(true)
    }
  })

  it('each current ParamLab has authored hints', () => {
    const keys = [
      'rag-basics:1',
      'rag-basics:2',
      'chunking:1',
      'chunking:2',
      'embeddings:1',
      'embeddings:2',
    ]
    expect(Object.keys(PARAM_LAB_HINTS).sort()).toEqual([...keys].sort())
    for (const k of keys) expect(isCompleteHintSet(PARAM_LAB_HINTS[k])).toBe(true)
  })
})
