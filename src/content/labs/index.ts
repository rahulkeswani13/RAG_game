export { LABS } from './definitions'
export { labDefinitionSchema, labDefinitionsSchema } from './schema'
export { TEACHING_POINTS, getTeachingAllowance, getTeachingPoint } from './teaching'
export type { LabControl, LabDefinition, LabGoal, LabMetric, LabPrimitive, LabQuerySummary, TeachingAllowance, TeachingPoint } from './types'

import { LABS } from './definitions'
import type { LabDefinition, LabQuerySummary } from './types'

export function getLab(worldId: string, depth: number): LabDefinition | undefined {
  return LABS.find((lab) => lab.worldId === worldId && lab.depth === depth)
}

/** Resolve authored ids into learner-facing query text without exposing gold labels. */
export function getLabQueries(
  lab: LabDefinition,
  queries: ReadonlyMap<string, LabQuerySummary>,
): LabQuerySummary[] {
  return lab.queryIds.flatMap((id) => {
    const query = queries.get(id)
    return query ? [{ id: query.id, text: query.text, type: query.type, userRole: query.userRole }] : []
  })
}
