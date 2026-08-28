import { describe, expect, it } from 'vitest'
import { INCIDENT_CATALOG, getIncident } from '../src/content/incidents'
import { reachableGrades, reachableNodeIds } from '../src/game/engine/incident'

const EXPECTED_IDS = [
  'stale-index',
  'bad-chunk',
  'embedding-mismatch',
  'k-size',
  'hybrid-rrf',
  'acl-leak',
  'junk-context',
  'cost-slo',
] as const

describe('incident catalog', () => {
  it('ships exactly the eight hire-bar classes', () => {
    expect(INCIDENT_CATALOG.map((g) => g.id)).toEqual([...EXPECTED_IDS])
    for (const id of EXPECTED_IDS) {
      expect(getIncident(id)?.id).toBe(id)
    }
  })

  it('every graph has ≥1 A path and ≥1 C path from start', () => {
    for (const graph of INCIDENT_CATALOG) {
      const grades = reachableGrades(graph)
      expect(grades, graph.id).toContain('A')
      expect(grades, graph.id).toContain('C')
    }
  })

  it('every choice target exists and every node is reachable', () => {
    for (const graph of INCIDENT_CATALOG) {
      expect(graph.nodes[graph.startId], graph.id).toBeDefined()
      const reachable = reachableNodeIds(graph)
      for (const [id, node] of Object.entries(graph.nodes)) {
        expect(reachable.has(id), `${graph.id} orphan ${id}`).toBe(true)
        if (node.choices) {
          expect(node.verdict, `${graph.id} ${id} mixed`).toBeUndefined()
          expect(node.choices.length).toBeGreaterThanOrEqual(2)
          for (const c of node.choices) {
            expect(graph.nodes[c.next], `${graph.id} ${id} -> ${c.next}`).toBeDefined()
          }
        } else {
          expect(node.verdict, `${graph.id} terminal ${id}`).toBeTruthy()
        }
      }
    }
  })

  it('respects copy caps', () => {
    for (const graph of INCIDENT_CATALOG) {
      expect(graph.title.length).toBeLessThanOrEqual(80)
      expect(graph.blurb.length).toBeLessThanOrEqual(200)
      for (const [id, node] of Object.entries(graph.nodes)) {
        expect(node.text.length, `${graph.id} ${id} text`).toBeLessThanOrEqual(280)
        if (node.verdict) {
          expect(node.verdict.takeaway.length, `${graph.id} ${id} takeaway`).toBeLessThanOrEqual(200)
          expect(node.verdict.title.length).toBeLessThanOrEqual(80)
        }
        for (const c of node.choices ?? []) {
          expect(c.label.length, `${graph.id} ${id} label`).toBeLessThanOrEqual(200)
          expect(c.note.length, `${graph.id} ${id} note`).toBeLessThanOrEqual(200)
        }
      }
    }
  })
})
