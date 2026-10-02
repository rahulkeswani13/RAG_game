import { z } from 'zod'

export const LAB_KINDS = ['tune', 'claimHunt', 'trace', 'compute', 'rewrite', 'order'] as const
export const LAB_CONTROLS = [
  'chunkPreset',
  'overlap',
  'topK',
  'retriever',
  'alpha',
  'rrfK',
  'rerank',
  'rerankDepth',
  'ivfProbes',
  'contextBudget',
  'contextOrder',
  'docType',
  'filterTiming',
  'queryMode',
  'aclRole',
  'citeRequired',
  'traceAction',
  'indexSnapshot',
  'cachePolicy',
  'recallGuess',
  'precisionGuess',
  'mrrGuess',
  'ndcgGuess',
] as const
export const LAB_METRICS = [
  'recallAtK',
  'precisionAtK',
  'mrr',
  'ndcgAtK',
  'faithfulness',
  'supportedClaimCount',
  'unsupportedClaimCount',
  'claimCount',
  'goldHitCount',
  'retrievedCount',
  'recordedContextCount',
  'answerable',
  'abstained',
  'citationCoverage',
  'stepCount',
  'traceComplete',
  'traceGoldCoverage',
  'neighborRecallAtK',
  'firstGoldRank',
  'firstGoldContextRank',
  'firstGoldRecordedContextRank',
  'rerankPairCount',
  'eligibleCount',
  'citationRequirementMet',
  'latencyMs',
  'costUsd',
  'cacheHitRate',
  'manualRecallCorrect',
  'manualPrecisionCorrect',
  'manualMrrCorrect',
  'manualNdcgCorrect',
] as const
export const LAB_SCORE_COLUMNS = ['keywordScore', 'meaningScore', 'mergedScore', 'rerankScore'] as const
export const LAB_RESULT_VIEWS = [
  'rankedDocuments',
  'goldAnchors',
  'recordedAnswer',
  'claimLabels',
  'retrievalTrace',
  'contextOrder',
  'manualScorecard',
  'ivfSearch',
  'cacheReplay',
  'manualScorecard',
] as const

const primitiveSchema = z.union([z.string(), z.number().finite(), z.boolean()])

export const labControlSchema = z.object({
  id: z.enum(LAB_CONTROLS),
  label: z.string().min(2).max(72),
  options: z.array(z.object({
    value: primitiveSchema,
    label: z.string().min(1).max(72),
  })).min(2).max(10),
})

export const labGoalSchema = z.object({
  metric: z.enum(LAB_METRICS),
  op: z.enum(['gte', 'lte', 'eq', 'includes', 'excludes']),
  value: primitiveSchema,
  label: z.string().min(2).max(100),
  evidence: z.enum(['measured', 'recorded', 'estimated', 'derived']),
})

const prerequisiteTextSchema = z.object({
  text: z.string().min(8).max(200),
  taughtTerms: z.array(z.string().min(2).max(80)),
})

export const labDefinitionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+\.d[1-5]\.lab$/),
  worldId: z.string().min(1),
  depth: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  kind: z.enum(LAB_KINDS),
  title: z.string().min(4).max(72),
  brief: z.string().min(12).max(220),
  controls: z.array(labControlSchema).max(8),
  defaults: z.record(z.string(), primitiveSchema),
  queryIds: z.array(z.string().regex(/^q-\d{3}$/)).min(1).max(12),
  goals: z.array(labGoalSchema).min(1).max(6),
  taughtTerms: z.array(z.string().min(2).max(80)),
  scoreColumns: z.array(z.enum(LAB_SCORE_COLUMNS)),
  resultViews: z.array(z.enum(LAB_RESULT_VIEWS)).min(1),
  hints: z.array(prerequisiteTextSchema).max(3),
  successCopy: z.string().min(8).max(160),
  reveals: z.array(prerequisiteTextSchema).max(4),
})
  .strict()
  .superRefine((lab, ctx) => {
    const controlsById = new Map(lab.controls.map((control) => [control.id, control]))
    if (controlsById.size !== lab.controls.length) {
      ctx.addIssue({ code: 'custom', path: ['controls'], message: 'control ids must be unique' })
    }
    if (new Set(lab.queryIds).size !== lab.queryIds.length) {
      ctx.addIssue({ code: 'custom', path: ['queryIds'], message: 'query ids must be unique' })
    }
    if (new Set(lab.taughtTerms).size !== lab.taughtTerms.length) {
      ctx.addIssue({ code: 'custom', path: ['taughtTerms'], message: 'taughtTerms must be unique' })
    }
    const defaultIds = Object.keys(lab.defaults)
    for (const controlId of defaultIds) {
      const control = controlsById.get(controlId as (typeof LAB_CONTROLS)[number])
      if (!control) {
        ctx.addIssue({ code: 'custom', path: ['defaults', controlId], message: 'default must correspond to a visible control' })
        continue
      }
      if (!control.options.some((option) => Object.is(option.value, lab.defaults[controlId]))) {
        ctx.addIssue({ code: 'custom', path: ['defaults', controlId], message: 'default must be one of the visible options' })
      }
    }
    for (const control of lab.controls) {
      if (!(control.id in lab.defaults)) {
        ctx.addIssue({ code: 'custom', path: ['defaults', control.id], message: 'every visible control needs an explicit default' })
      }
      if (new Set(control.options.map((option) => `${typeof option.value}:${String(option.value)}`)).size !== control.options.length) {
        ctx.addIssue({ code: 'custom', path: ['controls'], message: `${control.id} options must have unique values` })
      }
    }
    if (new Set(lab.goals.map((goal) => `${goal.metric}:${goal.op}:${String(goal.value)}`)).size !== lab.goals.length) {
      ctx.addIssue({ code: 'custom', path: ['goals'], message: 'goal metric and operator pairs must be unique' })
    }
  })

export const labDefinitionsSchema = z.array(labDefinitionSchema)
