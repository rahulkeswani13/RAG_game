import { describe, expect, it } from 'vitest'
import { getLab } from '../../src/content/labs'
import { analyzeLabReachability, enumerateControlGrid, type ReachabilityObservation } from '../../scripts/check-labs'

describe('lab reachability checker', () => {
  it('enumerates the finite authored grid and includes the declared defaults', () => {
    const lab = getLab('rag-basics', 3)
    expect(lab).toBeDefined()
    const grid = enumerateControlGrid(lab!)
    expect(grid).toHaveLength(4)
    expect(grid).toContainEqual(lab!.defaults)
  })

  it('rejects goals met by defaults, unreachable goals, and controls without a visible effect', () => {
    const lab = getLab('rag-basics', 3)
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
      expect.stringMatching(/default.*recallAtK.*already passes/i),
      expect.stringMatching(/faithfulness.*never passes/i),
      expect.stringMatching(/control .* no observable effect/i),
    ]))
  })
})
