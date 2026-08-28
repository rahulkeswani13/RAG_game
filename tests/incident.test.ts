import { describe, expect, it } from 'vitest'
import {
  applyChoice,
  betterGrade,
  GRADE_SCORE,
  incidentXp,
  isIncidentOver,
  reachableGrades,
  reachableNodeIds,
  startIncident,
  type IncidentGraph,
} from '../src/game/engine/incident'
import type { Metrics } from '../src/content/schema'

const BASE: Metrics = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

const toy: IncidentGraph = {
  id: 'toy',
  title: 'Toy outage',
  blurb: 'A tiny graph for engine tests.',
  classLabel: 'Toy',
  startId: 'start',
  startMetrics: BASE,
  nodes: {
    start: {
      text: 'Pager. First move?',
      choices: [
        { label: 'Diagnose', note: 'You looked.', next: 'win' },
        { label: 'Guess', note: 'You guessed.', next: 'lose' },
      ],
    },
    win: { text: 'Closed well.', verdict: { title: 'Clean', grade: 'A', takeaway: 'Measure first.' } },
    lose: { text: 'Closed badly.', verdict: { title: 'Mess', grade: 'C', takeaway: 'Guessing fails.' } },
  },
}

describe('incident engine', () => {
  it('starts on the graph start node with that graph’s metrics', () => {
    const s = startIncident(toy)
    expect(s.nodeId).toBe('start')
    expect(s.metrics).toEqual(BASE)
    expect(s.log).toEqual([])
    expect(s.over).toBe(false)
  })

  it('applyChoice is scoped to the given graph', () => {
    let s = startIncident(toy)
    s = applyChoice(toy, s, 0)
    expect(s.nodeId).toBe('win')
    expect(s.log).toEqual(['You looked.'])
    expect(s.over).toBe(true)
    expect(isIncidentOver(toy, s)).toBe(true)
  })

  it('ignores choices once the graph is over', () => {
    let s = startIncident(toy)
    s = applyChoice(toy, s, 0)
    const frozen = applyChoice(toy, s, 1)
    expect(frozen).toEqual(s)
  })

  it('reachableGrades walks from start, not orphan terminals', () => {
    const grades = reachableGrades(toy)
    expect(grades.sort()).toEqual(['A', 'C'])
    expect(reachableNodeIds(toy)).toEqual(new Set(['start', 'win', 'lose']))
  })
})

describe('grade map + XP', () => {
  it('maps A=100, B=75, C=40, S=100', () => {
    expect(GRADE_SCORE).toEqual({ S: 100, A: 100, B: 75, C: 40 })
  })

  it('keeps the better letter (S>A>B>C)', () => {
    expect(betterGrade('C', 'A')).toBe('A')
    expect(betterGrade('A', 'B')).toBe('A')
    expect(betterGrade('A', 'S')).toBe('S')
    expect(betterGrade('B', 'B')).toBe('B')
  })

  it('awards modest XP by grade', () => {
    expect(incidentXp('A')).toBe(24)
    expect(incidentXp('S')).toBe(24)
    expect(incidentXp('B')).toBe(16)
    expect(incidentXp('C')).toBe(8)
  })
})
