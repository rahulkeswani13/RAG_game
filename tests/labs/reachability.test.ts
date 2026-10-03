import { describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { analyzeLabReachability, enumerateControlGrid, type ReachabilityObservation } from '../../scripts/check-labs'

function twoGoalLab() {
  return { ...getLab('rag-basics', 3)!, goals: [
    { metric: 'recallAtK' as const, op: 'gte' as const, value: 0.75, label: 'Find evidence', evidence: 'measured' as const },
    { metric: 'faithfulness' as const, op: 'gte' as const, value: 1, label: 'Support claims', evidence: 'recorded' as const },
  ] }
}

describe('lab reachability checker', () => {
  it('enumerates the finite authored grid and includes the declared defaults', () => {
    const lab = getLab('rag-basics', 3)
    expect(lab).toBeDefined()
    const grid = enumerateControlGrid(lab!)
    expect(grid).toHaveLength(6)
    expect(grid).toContainEqual(lab!.defaults)
  })

  it('rejects goals met by defaults, unreachable goals, and controls without a visible effect', () => {
    const lab = twoGoalLab()
    expect(lab).toBeDefined()
    const controls = enumerateControlGrid(lab!)
    const observations: ReachabilityObservation[] = controls.map((values, index) => ({
      controls: values,
      goals: [
        { metric: 'recallAtK', available: true, passed: index === 0 },
        { metric: 'faithfulness', available: true, passed: false },
      ],
      allGoalsMet: false,
      visibleSignature: 'same-visible-result',
    }))
    const issues = analyzeLabReachability(lab!, observations)
    expect(issues).toEqual(expect.arrayContaining([
      expect.stringMatching(/faithfulness.*never passes/i),
      expect.stringMatching(/control .* no observable effect/i),
    ]))
  })

  it('rejects a default that already solves every requirement', () => {
    const lab = getLab('rag-basics', 2)!
    const observations = enumerateControlGrid(lab).map((controls, index) => ({ controls,
      goals: lab.goals.map((goal) => ({ metric: goal.metric, available: true, passed: true })),
      allGoalsMet: true, visibleSignature: String(index),
    }))
    expect(analyzeLabReachability(lab, observations)).toContain('default configuration already passes every requirement')
  })

  it('does not mistake an aggregate solution for a per-query solution on the same metric', () => {
    const source = getLab('rag-basics', 2)!
    const lab = { ...source, goals: [
      { ...source.goals[0], scope: 'aggregate' as const },
      { ...source.goals[0], scope: 'everyQuery' as const },
    ] }
    const observations: ReachabilityObservation[] = enumerateControlGrid(lab).map((controls, index) => ({
      controls,
      goals: [
        { metric: 'goldHitCount', available: true, passed: index > 0 },
        { metric: 'goldHitCount', available: true, passed: false },
      ],
      allGoalsMet: false, visibleSignature: String(index),
    }))
    expect(analyzeLabReachability(lab, observations)).toContain('goal goldHitCount (everyQuery) never passes in the finite control grid')
  })
})

it('allows an unsolved default to satisfy one constraint while failing another', () => {
  const lab = twoGoalLab()
  const observations: ReachabilityObservation[] = enumerateControlGrid(lab).map((controls, index) => ({
    controls,
    goals: lab.goals.map((goal, goalIndex) => ({ metric: goal.metric, available: true, passed: goalIndex === 0 || index > 0 })),
    allGoalsMet: index > 0,
    visibleSignature: String(index),
  }))
  expect(analyzeLabReachability(lab, observations).filter((issue) => issue.startsWith('default'))).toEqual([])
})
