import { evaluateLabExercise, type LabExerciseResponses } from './exercises'
import type { LabInvestigationCase } from './investigations'

/** A completed choice may be checked even when wrong. Only a current check can Ship. */
export function assessPracticeSubmission(
  cases: readonly LabInvestigationCase[],
  responses: Readonly<Record<string, LabExerciseResponses>>,
  checkedFingerprint: string | null,
  currentFingerprint: string,
): { canCheck: boolean; checked: boolean; canShip: boolean; answeredQueryIds: string[]; completedQueryIds: string[] } {
  const results = cases.map(({ key, queryId, exercise }) => ({ queryId, result: evaluateLabExercise(exercise, responses[key] ?? {}) }))
  const answeredQueryIds = results.filter(({ result }) => result.ready).map(({ queryId }) => queryId)
  const canCheck = cases.length > 0 && answeredQueryIds.length === cases.length
  const checked = canCheck && checkedFingerprint === currentFingerprint
  const completedQueryIds = checked ? results.filter(({ result }) => result.allCorrect).map(({ queryId }) => queryId) : []
  return { canCheck, checked, canShip: checked && completedQueryIds.length === cases.length, answeredQueryIds, completedQueryIds }
}
