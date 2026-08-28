import { describe, expect, it } from 'vitest'
import { INCIDENT, startIncident, applyChoice, isIncidentOver } from '../src/game/engine/incident'
import type { Metrics } from '../../src/content/schema'

const BASE: Metrics = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

describe('incident simulator', () => {
  it('starts at the intro node with base metrics', () => {
    const s = startIncident()
    expect(s.nodeId).toBe(INCIDENT.startId)
    expect(s.metrics).toEqual(BASE)
    expect(s.log).toEqual([])
    expect(s.over).toBe(false)
  })

  it('applying a choice moves to the next node and updates metrics', () => {
    let s = startIncident()
    const node = INCIDENT.nodes[s.nodeId]
    const choice = node.choices[0]
    s = applyChoice(s, 0)
    expect(s.nodeId).toBe(choice.next)
    expect(s.log).toHaveLength(1)
    for (const k of ['recallAtK', 'faithfulness'] as const) {
      expect(s.metrics[k]).toBeGreaterThanOrEqual(0)
      expect(s.metrics[k]).toBeLessThanOrEqual(1)
    }
  })

  it('ends at a terminal node', () => {
    let s = startIncident()
    // always take the first choice; must terminate within 20 steps
    let guard = 20
    while (!s.over && guard-- > 0) s = applyChoice(s, 0)
    expect(isIncidentOver(s)).toBe(true)
    expect(guard).toBeGreaterThan(0)
  })

  it('every choice target references an existing node', () => {
    for (const [id, node] of Object.entries(INCIDENT.nodes)) {
      if (node.choices) {
        for (const c of node.choices) {
          expect(INCIDENT.nodes[c.next], `${id} -> ${c.next} missing`).toBeDefined()
        }
      } else {
        expect(node.verdict, `terminal ${id} needs a verdict`).toBeTruthy()
      }
    }
  })

  it('start id exists', () => {
    expect(INCIDENT.nodes[INCIDENT.startId]).toBeDefined()
  })
})
