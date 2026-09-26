import type { z } from 'zod'
import type { labDefinitionSchema } from './schema'

export type LabDefinition = z.infer<typeof labDefinitionSchema>
export type LabControl = LabDefinition['controls'][number]['id']
export type LabGoal = LabDefinition['goals'][number]
export type LabMetric = LabGoal['metric']
export type LabPrimitive = string | number | boolean

export interface TeachingPoint {
  /** Stable content id used by a lab's taughtTerms prerequisite list. */
  id: string
  worldId: string
  depth: 1 | 2 | 3 | 4 | 5
  /** Zero-based index into this level's teach panels. */
  panelIndex: number
  /** The real term that appears in the panel. */
  term: string
  /** Exact plain-English gloss that appears beside the term in the panel. */
  gloss: string
  /** Lab surfaces that become valid after this point is taught. */
  controls?: LabControl[]
  metrics?: LabMetric[]
  scoreColumns?: string[]
  resultViews?: string[]
}

export interface TeachingAllowance {
  taughtTerms: readonly string[]
  controls: readonly LabControl[]
  metrics: readonly LabMetric[]
  scoreColumns: readonly string[]
  resultViews: readonly string[]
}

export interface LabQuerySummary {
  id: string
  text: string
  type: string
  userRole: string
}
