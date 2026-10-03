import { evaluateLabExercise, type LabExercise, type LabExerciseResponses } from './exercises'

export interface LabInvestigationCase {
  queryId: string
  key: string
  exercise: LabExercise
}

/** Responses are independent across queries; all current cases must be checked. */
export function assessLabInvestigations(
  cases: readonly LabInvestigationCase[],
  responses: Readonly<Record<string, LabExerciseResponses>>,
): { allCorrect: boolean; completedQueryIds: string[] } {
  const completedQueryIds = cases.filter(({ key, exercise }) => evaluateLabExercise(exercise, responses[key] ?? {}).allCorrect).map(({ queryId }) => queryId)
  return { allCorrect: completedQueryIds.length === cases.length, completedQueryIds }
}
