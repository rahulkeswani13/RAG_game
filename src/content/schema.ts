import { z } from 'zod'

export const DEPTHS = [1, 2, 3, 4, 5] as const
export type Depth = (typeof DEPTHS)[number]

export const metricsDeltaSchema = z.object({
  recallAtK: z.number().min(-1).max(1),
  faithfulness: z.number().min(-1).max(1),
  latencyMs: z.number(),
  costUsdPer1k: z.number(),
})
export type Metrics = z.infer<typeof metricsDeltaSchema>
export type MetricsDelta = Metrics

const scenarioOptionSchema = z.object({
  label: z.string().min(1).max(200),
  metrics: metricsDeltaSchema,
  best: z.boolean().optional(),
})

export const lessonPanelSchema = z.object({
  title: z.string().min(2).max(80),
  body: z.string().min(10).max(400),
  visual: z.enum(['pipeline', 'chunks', 'embed-scatter', 'hybrid-venn', 'rerank-bars', 'metrics-radar', 'none']).optional(),
  caption: z.string().max(120).optional(),
})

const baseFields = {
  id: z
    .string()
    .regex(/^[a-z0-9-]+\.d[1-5]\.(s|q)\d+$/, 'id must look like "<world>.d<depth>.s1" or ".q3"'),
  worldId: z.string().min(1),
  depth: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  prompt: z.string().min(10).max(280),
  explanation: z.string().min(10).max(200),
  tags: z.array(z.string().min(2).max(30)).max(4).optional(),
}

type QuizFormat = 'mcq' | 'multi' | 'ordering' | 'matching'

const quizBranch = (format: QuizFormat, payload: z.ZodRawShape) =>
  z.object({
    ...baseFields,
    kind: z.literal('quiz'),
    xpBase: z.number().int().min(5).max(50),
    format: z.literal(format),
    ...payload,
  })

const quizUnion = z.discriminatedUnion('format', [
  quizBranch('mcq', {
    choices: z.array(z.string().min(1).max(200)).min(3).max(6),
    answerIndex: z.number().int().min(0),
  }),
  quizBranch('multi', {
    choices: z.array(z.string().min(1).max(200)).min(3).max(6),
    answerIndices: z.array(z.number().int().min(0)).min(2).max(5),
  }),
  quizBranch('ordering', {
    steps: z.array(z.string().min(1).max(160)).min(3).max(6),
    correctOrder: z.array(z.number().int().min(0)),
  }),
  quizBranch('matching', {
    pairs: z
      .array(
        z.object({
          left: z.string().min(1).max(120),
          right: z.string().min(1).max(120),
        }),
      )
      .min(2)
      .max(5),
  }),
])

export const itemSchema = z.union([
  z.object({
    ...baseFields,
    kind: z.literal('scenario'),
    situation: z.string().min(20).max(280),
    options: z.array(scenarioOptionSchema).min(3).max(5),
    xpBase: z.number().int().min(10).max(100),
  }),
  quizUnion,
])
/* runtime-validated (loose) — precise mirrors defined below */

export const worldMetaSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(1).max(12),
  title: z.string().min(3).max(60),
  blurb: z.string().min(10).max(140),
  hue: z.enum(['retrieval', 'generation', 'evalmint', 'agentic', 'medal']),
  objective: z.string().min(10).max(160).optional(),
})

export const lessonSchema = z.object({
  worldId: z.string().min(1),
  depth: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  panels: z.array(lessonPanelSchema).min(2).max(3),
  sandbox: z.enum(['chunkSlicer', 'embedScatter', 'hybridRrf', 'rerank', 'none']).optional(),
})
/* runtime-validated (loose) — precise mirrors defined below */

export const glossaryEntrySchema = z.object({
  tag: z.string().min(2).max(30),
  term: z.string().min(2).max(60),
  shortDef: z.string().min(10).max(140),
  longDef: z.string().min(10).max(280),
  firstIntroduced: z.object({
    worldId: z.string().min(1),
    depth: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  }),
  related: z.array(z.string().min(2).max(30)).max(6).optional(),
})

export const glossaryFileSchema = z.union([
  z.array(glossaryEntrySchema),
  z.object({ terms: z.array(glossaryEntrySchema) }),
])

export const worldFileSchema = z.object({
  world: worldMetaSchema,
  items: z.array(itemSchema).min(1),
  lessons: z.array(lessonSchema).optional(),
})

/* ── hand-precise TS mirrors of the validated shapes ──────────────── */

interface BaseItem {
  id: string
  worldId: string
  depth: Depth
  prompt: string
  explanation: string
}

export interface ScenarioItem extends BaseItem {
  kind: 'scenario'
  situation: string
  options: { label: string; metrics: MetricsDelta; best?: boolean }[]
  xpBase: number
}

export interface McqItem extends BaseItem {
  kind: 'quiz'
  format: 'mcq'
  choices: string[]
  answerIndex: number
  xpBase: number
}
export interface MultiItem extends BaseItem {
  kind: 'quiz'
  format: 'multi'
  choices: string[]
  answerIndices: number[]
  xpBase: number
}
export interface OrderingItem extends BaseItem {
  kind: 'quiz'
  format: 'ordering'
  steps: string[]
  correctOrder: number[]
  xpBase: number
}
export interface MatchingItem extends BaseItem {
  kind: 'quiz'
  format: 'matching'
  pairs: { left: string; right: string }[]
  xpBase: number
}

export type QuizItem = McqItem | MultiItem | OrderingItem | MatchingItem
export type ContentItem = ScenarioItem | QuizItem

export interface LessonPanel {
  title: string
  body: string
  visual?: 'pipeline' | 'chunks' | 'embed-scatter' | 'hybrid-venn' | 'rerank-bars' | 'metrics-radar' | 'none'
  caption?: string
}

export interface Lesson {
  worldId: string
  depth: number
  panels: LessonPanel[]
  sandbox?: 'chunkSlicer' | 'embedScatter' | 'hybridRrf' | 'rerank' | 'none'
}

export interface WorldMeta {
  id: string
  order: number
  title: string
  blurb: string
  hue: 'retrieval' | 'generation' | 'evalmint' | 'agentic' | 'medal'
  objective?: string
}

export interface GlossaryEntry {
  tag: string
  term: string
  shortDef: string
  longDef: string
  firstIntroduced: { worldId: string; depth: Depth }
  related?: string[]
}

export interface WorldFile {
  world: WorldMeta
  items: ContentItem[]
  lessons?: Lesson[]
}

export function scenarioBestIndex(item: ScenarioItem): number {
  const idx = item.options.findIndex((o) => o.best)
  if (idx === -1) throw new Error(`scenario ${item.id} has no option marked best`)
  return idx
}
