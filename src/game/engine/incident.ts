import type { Metrics } from '../../content/schema'

/**
 * Branching production-incident simulator.
 * Catalog graphs live in `src/content/incidents.ts`. This file is pure types
 * plus apply/start/grade helpers — no React, no store.
 */

export type IncidentGrade = 'S' | 'A' | 'B' | 'C'

/** Readiness map (Epic 7). S matches A. Missing graphs score 0 there. */
export const GRADE_SCORE: Record<IncidentGrade, number> = {
  S: 100,
  A: 100,
  B: 75,
  C: 40,
}

/** Modest first-clear XP. Store applies 20% on replay of that id. */
export const INCIDENT_XP: Record<IncidentGrade, number> = {
  S: 24,
  A: 24,
  B: 16,
  C: 8,
}

const GRADE_RANK: Record<IncidentGrade, number> = { C: 1, B: 2, A: 3, S: 4 }

export function gradeScore(grade: IncidentGrade): number {
  return GRADE_SCORE[grade]
}

export function betterGrade(a: IncidentGrade, b: IncidentGrade): IncidentGrade {
  return GRADE_RANK[a] >= GRADE_RANK[b] ? a : b
}

export function incidentXp(grade: IncidentGrade): number {
  return INCIDENT_XP[grade]
}

export interface IncidentState {
  nodeId: string
  metrics: Metrics
  log: string[]
  over: boolean
}

type MetricsDelta = Partial<Metrics>

export interface IncidentChoice {
  label: string
  /** metric deltas applied immediately */
  delta?: MetricsDelta
  /** one-line story beat appended to the incident log */
  note: string
  next: string
}

export interface IncidentNode {
  /** situation text; supports the same tone as scenario items */
  text: string
  choices?: IncidentChoice[]
  /** terminal nodes carry a verdict instead of choices */
  verdict?: { title: string; grade: IncidentGrade; takeaway: string }
}

export interface IncidentGraph {
  id: string
  title: string
  blurb: string
  classLabel: string
  startId: string
  startMetrics: Metrics
  nodes: Record<string, IncidentNode>
  hint1?: string
  hint2?: string
  reveal?: string
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

function applyDelta(m: Metrics, d: MetricsDelta): Metrics {
  return {
    recallAtK: clamp01(m.recallAtK + (d.recallAtK ?? 0)),
    faithfulness: clamp01(m.faithfulness + (d.faithfulness ?? 0)),
    latencyMs: Math.max(0, m.latencyMs + (d.latencyMs ?? 0)),
    costUsdPer1k: Math.max(0, Math.round((m.costUsdPer1k + (d.costUsdPer1k ?? 0)) * 100) / 100),
  }
}

export function startIncident(graph: IncidentGraph): IncidentState {
  return {
    nodeId: graph.startId,
    metrics: { ...graph.startMetrics },
    log: [],
    over: false,
  }
}

export function applyChoice(
  graph: IncidentGraph,
  state: IncidentState,
  choiceIdx: number,
): IncidentState {
  const node = graph.nodes[state.nodeId]
  if (!node?.choices || state.over) return state
  const choice = node.choices[choiceIdx]
  if (!choice) return state
  const next = graph.nodes[choice.next]
  return {
    nodeId: choice.next,
    metrics: applyDelta(state.metrics, choice.delta ?? {}),
    log: [...state.log, choice.note],
    over: Boolean(next?.verdict),
  }
}

export function isIncidentOver(graph: IncidentGraph, state: IncidentState): boolean {
  return state.over || Boolean(graph.nodes[state.nodeId]?.verdict)
}

export function reachableNodeIds(graph: IncidentGraph): Set<string> {
  const seen = new Set<string>()
  const queue = [graph.startId]
  while (queue.length > 0) {
    const id = queue.pop() as string
    if (seen.has(id)) continue
    seen.add(id)
    const node = graph.nodes[id]
    for (const c of node?.choices ?? []) queue.push(c.next)
  }
  return seen
}

export function reachableGrades(graph: IncidentGraph): IncidentGrade[] {
  const grades = new Set<IncidentGrade>()
  for (const id of reachableNodeIds(graph)) {
    const verdict = graph.nodes[id]?.verdict
    if (verdict) grades.add(verdict.grade)
  }
  return [...grades]
}
