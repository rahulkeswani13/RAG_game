import { expect, it } from 'vitest'
import { analyzeExerciseReachability, analyzeQueryExerciseReachability } from '../../scripts/check-labs'
import type { LabExercise } from '../../src/game/engine/labs/exercises'
const exercise: LabExercise = { kind: 'trace', ready: true, tasks: [{ id: 'source', prompt: 'Find source', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], acceptedValues: ['b'] }] }
it('exhausts explicit answers and the blank state, finding a real solution', () => {
  const result = analyzeExerciseReachability(exercise)
  expect(result.issues).toEqual([])
  expect(result.responseCount).toBe(3)
  expect(result.passingResponses).toEqual([{ source: 'b' }])
})
it('rejects accepted choices missing from the finite options', () => {
  const invalid: LabExercise = { ...exercise, tasks: [{ ...exercise.tasks[0], acceptedValues: ['missing'] }] }
  expect(analyzeExerciseReachability(invalid).issues).toContain('exercise task source accepts an unauthored option')
})
it('rejects a ready exercise with no substantive tasks', () => {
  expect(analyzeExerciseReachability({ ...exercise, tasks: [] }).issues).toContain('ready exercise contains no tasks')
})
it('rejects a task where every visible choice passes without an evidence distinction', () => {
  const invalid: LabExercise = { ...exercise, tasks: [{ ...exercise.tasks[0], acceptedValues: ['a', 'b'] }] }
  expect(analyzeExerciseReachability(invalid).issues).toContain('exercise task source has no incorrect authored choice')
})

it('does not let a ready primary-query exercise hide an unready secondary query', () => {
  const lab = {
    id: 'agentic-rag.d5.lab',
    queryIds: ['q-075', 'q-078'],
    kind: 'trace',
    goals: [],
  } as const
  const result = analyzeQueryExerciseReachability(lab, [
    { queryId: 'q-075', exercise },
    { queryId: 'q-078', exercise: { kind: 'trace', ready: false, tasks: [] } },
  ])

  expect(result.issues).toContain('q-078: learner exercise is not ready')
  expect(result.allQueriesReady).toBe(false)
  expect(result.responseCountsByQuery['q-075']).toBe(3)
  expect(result.responseCountsByQuery['q-078']).toBe(0)
})

it('requires a finite learner solution for every query under the shared controls', () => {
  const lab = {
    id: 'agentic-rag.d5.lab',
    queryIds: ['q-075', 'q-078'],
    kind: 'trace',
    goals: [],
  } as const
  const result = analyzeQueryExerciseReachability(lab, [
    { queryId: 'q-075', exercise, canShip: true },
    { queryId: 'q-078', exercise, canShip: false },
  ])

  expect(result.issues).toEqual([])
  expect(result.allQueriesReady).toBe(true)
  expect(result.allQueriesCanShip).toBe(false)
})
