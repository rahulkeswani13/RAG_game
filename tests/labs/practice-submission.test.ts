import { expect, it } from 'vitest'
import { assessPracticeSubmission } from '../../src/game/engine/labs/practice-submission'
import type { LabInvestigationCase } from '../../src/game/engine/labs/investigations'

const cases: LabInvestigationCase[] = [{ queryId: 'q-001', key: 'case', exercise: {
  kind: 'trace', ready: true, tasks: [{ id: 'source', prompt: 'Which passage supports this answer?',
    options: [{ value: 'a', label: 'Passage A' }, { value: 'b', label: 'Passage B' }], acceptedValues: ['b'] }],
} }]

it('allows a wrong completed decision to be checked but never shipped', () => {
  expect(assessPracticeSubmission(cases, { case: { source: 'a' } }, null, 'current')).toEqual({
    canCheck: true, checked: false, canShip: false, answeredQueryIds: ['q-001'], completedQueryIds: [],
  })
  expect(assessPracticeSubmission(cases, { case: { source: 'a' } }, 'current', 'current').canShip).toBe(false)
})

it('requires a current explicit check, including after an answer or case changes', () => {
  const correct = { case: { source: 'b' } }
  expect(assessPracticeSubmission(cases, correct, null, 'first').canShip).toBe(false)
  expect(assessPracticeSubmission(cases, correct, 'first', 'first').canShip).toBe(true)
  expect(assessPracticeSubmission(cases, correct, 'first', 'changed').canShip).toBe(false)
  expect(assessPracticeSubmission(cases, {}, 'first', 'first').canCheck).toBe(false)
  expect(assessPracticeSubmission([], {}, 'first', 'first').canShip).toBe(false)
  expect(assessPracticeSubmission([{ ...cases[0]!, exercise: { ...cases[0]!.exercise, ready: false } }], correct, 'first', 'first').canShip).toBe(false)
})

it('requires the evidence decisions for every query before checking the suite', () => {
  const suite = [...cases, { ...cases[0]!, queryId: 'q-002', key: 'other' }]
  expect(assessPracticeSubmission(suite, { case: { source: 'b' } }, null, 'suite').canCheck).toBe(false)
  expect(assessPracticeSubmission(suite, { case: { source: 'b' }, other: { source: 'a' } }, 'suite', 'suite').completedQueryIds).toEqual(['q-001'])
  expect(assessPracticeSubmission(suite, { case: { source: 'b' }, other: { source: 'b' } }, 'suite', 'suite').canShip).toBe(true)
})
