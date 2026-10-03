import { describe, expect, it } from 'vitest'
import { LABS } from '../../src/content/labs/definitions'
import type { LabExercise } from '../../src/game/engine/labs/exercises'
import type { LabInvestigationCase } from '../../src/game/engine/labs/investigations'
import { analyzePracticeSubmissionReachability, introActivityModeIssues } from '../../scripts/check-labs'

function exercise(id: string, accepted: string): LabExercise {
  return {
    kind: 'tune',
    ready: true,
    tasks: [{
      id,
      prompt: `Choose the supported ${id}.`,
      options: [
        { value: 'supported', label: 'Supported by the source' },
        { value: 'unsupported', label: 'Not supported by the source' },
      ],
      acceptedValues: [accepted],
    }],
  }
}

describe('introductory activity reachability checks', () => {
  it('accepts the fixed guided-demo and evidence-practice assignment while leaving other labs legacy', () => {
    expect(introActivityModeIssues(LABS)).toEqual([])
    expect(LABS.filter((lab) => lab.activityMode === undefined)).toHaveLength(50)
  })

  it('rejects an unplanned mode assignment or a missing expected practice mode', () => {
    const planned = LABS.map((lab) => lab.id === 'rag-basics.d1.lab'
      ? { ...lab, activityMode: 'evidencePractice' as const }
      : lab)
    const missing = planned.filter((lab) => lab.id !== 'rag-basics.d2.lab')
    const issues = introActivityModeIssues(missing)
    expect(issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ labId: 'rag-basics.d1.lab', message: 'activityMode must be guidedDemo' }),
      expect.objectContaining({ labId: 'rag-basics.d2.lab', message: 'expected introductory activity mode evidencePractice is missing' }),
    ]))
  })

  it('checks blank, unchecked, stale, incorrect, and correctly checked responses across query cases', () => {
    const cases: LabInvestigationCase[] = [
      { queryId: 'q-001', key: 'q-001', exercise: exercise('source', 'supported') },
      { queryId: 'q-010', key: 'q-010', exercise: exercise('rank', 'supported') },
    ]
    expect(analyzePracticeSubmissionReachability(cases)).toEqual([])
  })

  it('keeps each finite practice response grid at or below one thousand states', () => {
    const options = Array.from({ length: 10 }, (_, value) => ({ value, label: `Option ${value}` }))
    const oversized: LabExercise = {
      kind: 'tune',
      ready: true,
      tasks: ['a', 'b', 'c'].map((id) => ({
        id,
        prompt: `Choose ${id}.`,
        options,
        acceptedValues: [0],
      })),
    }
    expect(analyzePracticeSubmissionReachability([
      { queryId: 'q-001', key: 'q-001', exercise: oversized },
    ])).toEqual(expect.arrayContaining([
      expect.stringMatching(/q-001:.*limit is 1000/i),
    ]))
  })
})
