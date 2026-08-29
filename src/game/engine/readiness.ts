import { worlds } from '../../content'
import { GRADE_SCORE, type IncidentGrade } from './incident'

/**
 * Interview Readiness v4 =
 *   30% depth mastery
 * + 20% mean boss scores (missing worlds 0; rubric excluded)
 * + 15% lesson coverage (lessonsSeen / 60)
 * + 20% Screen best
 * + 15% incidentTerm (mean of best 3 grades; missing slots 0)
 */
export const READINESS_WEIGHTS = {
  depthMastery: 0.3,
  meanBoss: 0.2,
  coverage: 0.15,
  interviewBest: 0.2,
  incidentTerm: 0.15,
} as const

export interface ReadinessInput {
  nodes?: Record<string, { depthsCleared: number[] }>
  bosses?: Record<string, number>
  lessonsSeen?: Record<string, number[]>
  interviewBest?: number
  incidentBest?: Record<string, IncidentGrade>
}

export interface ReadinessParts {
  depthMastery: number
  meanBoss: number
  coverage: number
  interviewBest: number
  incidentTerm: number
  total: number
}

export function incidentTerm(best: Record<string, IncidentGrade> | undefined): number {
  const scores = Object.values(best ?? {})
    .map((g) => GRADE_SCORE[g] ?? 0)
    .sort((a, b) => b - a)
  const top = [scores[0] ?? 0, scores[1] ?? 0, scores[2] ?? 0]
  return (top[0] + top[1] + top[2]) / 3
}

function depthMasteryPct(nodes: Record<string, { depthsCleared: number[] }>): number {
  return (
    (worlds.reduce((acc, w) => acc + (nodes[`${w.world.id}-core`]?.depthsCleared.length ?? 0), 0) /
      (worlds.length * 5)) *
    100
  )
}

function meanBossPct(bosses: Record<string, number>): number {
  return worlds.reduce((acc, w) => acc + (bosses[w.world.id] ?? 0), 0) / worlds.length
}

export function readinessParts(input: ReadinessInput): ReadinessParts {
  const depth = depthMasteryPct(input.nodes ?? {})
  const boss = meanBossPct(input.bosses ?? {})
  const seen = Object.values(input.lessonsSeen ?? {}).reduce((acc, arr) => acc + arr.length, 0)
  const cov = (seen / (worlds.length * 5)) * 100
  const screen = Math.max(0, Math.min(100, input.interviewBest ?? 0))
  const incidents = incidentTerm(input.incidentBest)
  const total = Math.round(
    depth * READINESS_WEIGHTS.depthMastery +
      boss * READINESS_WEIGHTS.meanBoss +
      cov * READINESS_WEIGHTS.coverage +
      screen * READINESS_WEIGHTS.interviewBest +
      incidents * READINESS_WEIGHTS.incidentTerm,
  )
  return {
    depthMastery: depth,
    meanBoss: boss,
    coverage: cov,
    interviewBest: screen,
    incidentTerm: incidents,
    total,
  }
}

export function readiness(input: ReadinessInput): number {
  return readinessParts(input).total
}

export function readinessExplainer(parts: ReadinessParts): string {
  const n = (v: number) => Math.round(v)
  return `Readiness = 30% depths (${n(parts.depthMastery)}) + 20% bosses (${n(parts.meanBoss)}) + 15% coverage (${n(parts.coverage)}) + 20% Screen (${n(parts.interviewBest)}) + 15% incidents (${n(parts.incidentTerm)}). Rubric does not count.`
}
