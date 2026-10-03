import { expect, it } from 'vitest'
import { assessLabInvestigations } from '../../src/game/engine/labs/investigations'
import type { LabExercise } from '../../src/game/engine/labs/exercises'
const exercise: LabExercise = { kind: 'trace', ready: true, tasks: [{ id: 'source', prompt: 'Inspect source', options: [{ value: 'yes', label: 'Found' }, { value: 'no', label: 'Absent' }], acceptedValues: ['yes'] }] }
const cases = [{ queryId: 'q-001', key: 'first', exercise }, { queryId: 'q-002', key: 'second', exercise }]
it('requires explicit correct investigations on every authored query', () => {
  expect(assessLabInvestigations(cases, { first: { source: 'yes' } })).toEqual({ allCorrect: false, completedQueryIds: ['q-001'] })
  expect(assessLabInvestigations(cases, { first: { source: 'yes' }, second: { source: 'no' } }).allCorrect).toBe(false)
  expect(assessLabInvestigations(cases, { first: { source: 'yes' }, second: { source: 'yes' } }).allCorrect).toBe(true)
})
it('does not let a saved response to another record satisfy the current case', () => {
  expect(assessLabInvestigations([{ ...cases[0], key: 'new-record' }], { first: { source: 'yes' } }).allCorrect).toBe(false)
})
