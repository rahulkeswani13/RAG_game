import { z } from 'zod'
import { isMisconception } from './misconceptions'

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

export const EVIDENCE_KINDS = [
  'source-answer',
  'chunk-split',
  'ranked-matches',
  'tradeoff',
  'claim-support',
  'scorecard',
  'context-pack',
  'step-trace',
] as const
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number]

/** Non-blank copy with a hard cap. Whitespace-only artifacts fail. */
function evidenceText(max: number) {
  return z
    .string()
    .min(1)
    .max(max)
    .refine((value) => value.trim().length > 0, { message: 'empty artifact' })
}

const evidenceLineSchema = z.object({
  label: evidenceText(32),
  text: evidenceText(140),
})

export const optionEvidenceSchema = z.object({
  lines: z.array(evidenceLineSchema).min(1).max(3),
  consequence: evidenceText(140),
})

export const scenarioEvidenceSchema = z.object({
  kind: z.enum(EVIDENCE_KINDS),
  inputLabel: evidenceText(40),
  inputText: evidenceText(180),
})

const scenarioPipelineConfigSchema = z.object({
  retriever: z.enum(['keyword', 'dense', 'hybrid']),
  topK: z.number().int().min(0).max(500),
  rrfK: z.number().int().min(1).max(200),
  alpha: z.number().min(0).max(1),
  rerank: z.boolean(),
  role: z.enum(['public', 'internal', 'restricted']),
})

export const scenarioMeasurementSchema = z.object({
  queryId: z.string().min(1),
  configId: z.string().min(1),
  metricK: z.number().int().min(1).max(50).optional(),
  before: scenarioPipelineConfigSchema,
  perOption: z.array(scenarioPipelineConfigSchema).min(3).max(5),
})
export type ScenarioMeasurement = z.infer<typeof scenarioMeasurementSchema>

const scenarioOptionSchema = z.object({
  label: z.string().min(1).max(200),
  metrics: metricsDeltaSchema,
  best: z.boolean().optional(),
  evidence: optionEvidenceSchema.optional(),
  why: z.string().min(8).max(200),
  misconception: z.string().refine(isMisconception, 'unknown misconception').optional(),
})

const sourceSchema = z.object({
  title: z.string().min(3).max(120),
  url: z.url().refine((url) => url.startsWith('https://'), 'source URL must use HTTPS'),
})

export const lessonPanelSchema = z.object({
  title: z.string().min(2).max(80),
  body: z.string().min(10).max(400),
  visual: z.enum([
    'pipeline',
    'chunks',
    'embed-scatter',
    'hybrid-venn',
    'rerank-bars',
    'metrics-radar',
    'look-first',
    'closed-open',
    'few-pages',
    'two-jobs',
    'two-scores',
    'trim-cite',
    'speed-cost',
    'cite-or-stop',
    'three-levers',
    'why-cut',
    'name-chunk',
    'clean-cut',
    'cold-read',
    'too-big-small',
    'idea-size',
    'overlap-border',
    'overlap-waste',
    'header-path',
    'table-intact',
    'start-default',
    'when-to-deviate',
    'meaning-nearby',
    'name-embedding',
    'same-embedder',
    'mixed-spaces',
    'angle-not-length',
    'name-cosine',
    'dims-cost',
    'dims-waste',
    'one-space',
    'your-evals',
    'look-nearby',
    'name-neighbors',
    'full-scan',
    'two-indexes',
    'skip-can-miss',
    'name-ann',
    'filter-first',
    'postfilter-starve',
    'hnsw-vs-ivf',
    'scale-choice',
    'two-lists',
    'name-hybrid',
    'rank-not-score',
    'name-rrf',
    'weight-knobs',
    'named-scores-hybrid',
    'fuse-fail',
    'dual-retrieve',
    'measure-mix',
    'lean-mix',
    'second-pass',
    'name-rerank',
    'pair-score',
    'name-cross',
    'pair-wait',
    'name-rerank-scores',
    'when-skip',
    'skip-budget',
    'cascade-funnel',
    'spend-few',
    'restated-ask',
    'name-rewrite',
    'fake-passage',
    'name-hyde',
    'several-asks',
    'name-multi-scores',
    'dangling-that',
    'followup-budget',
    'rewrite-vs-raw',
    'keep-ids',
    'two-jobs-score',
    'name-score-answers',
    'gold-card',
    'name-gold-set',
    'offline-run',
    'name-offline-scores',
    'live-signals',
    'online-budget',
    'gate-bar',
    'ship-or-stop',
    'stay-on-pages',
    'name-grounded',
    'cite-span',
    'name-cite-claim',
    'two-hallucinations',
    'name-faith-scores',
    'judge-rubric',
    'judge-budget',
    'cite-or-stop-guard',
    'guard-stack',
    'pack-few',
    'name-pack',
    'lost-middle',
    'name-u-shape',
    'token-budget',
    'name-budget-scores',
    'order-edges',
    'order-budget',
    'policy-card',
    'policy-drop',
    'look-then-check',
    'name-tool-loop',
    'next-look-first',
    'name-plan-act',
    'chain-of-looks',
    'name-multi-hop',
    'pass-cap-refuse',
    'stop-budget',
    'path-not-last-line',
    'name-agent-eval',
    'ship-gate',
    'name-ship-safely',
    'fresh-clock',
    'name-fresh-sla',
    'acl-at-retrieve',
    'name-acl-scores',
    'cost-cap',
    'cost-budget-meters',
    'ops-card',
    'ops-never-cut',
    'none',
  ]).optional(),
  caption: z.string().max(120).optional(),
  sources: z.array(sourceSchema).min(1),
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
  hint1: z.string().min(8).max(160).optional(),
  hint2: z.string().min(8).max(160).optional(),
  reveal: z.string().min(8).max(160).optional(),
}

type QuizFormat = 'mcq' | 'multi' | 'ordering' | 'matching' | 'numeric' | 'buckets' | 'cloze' | 'stages' | 'hunt' | 'judge' | 'querylab' | 'scatter'

const quizBranch = <F extends QuizFormat, P extends z.ZodRawShape>(format: F, payload: P) =>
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
    rationales: z.array(z.string().min(8).max(160)),
    misconceptions: z.array(z.string().nullable()),
  }),
  quizBranch('multi', {
    choices: z.array(z.string().min(1).max(200)).min(3).max(6),
    answerIndices: z.array(z.number().int().min(0)).min(2).max(5),
    rationales: z.array(z.string().min(8).max(160)),
    misconceptions: z.array(z.string().nullable()),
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
  quizBranch('numeric', {
    unit: z.string().min(1).max(12).optional(),
    answer: z.number(),
    tolerance: z.number().min(0).optional(),
    placeholder: z.string().min(1).max(40).optional(),
  }),
  quizBranch('buckets', {
    /** 2-3 named buckets */
    buckets: z.array(z.object({ label: z.string().min(1).max(60) })).min(2).max(3),
    /** chips to sort; `to` = index into buckets */
    chips: z
      .array(z.object({ label: z.string().min(1).max(120), to: z.number().int().min(0) }))
      .min(4)
      .max(6),
  }),
  quizBranch('cloze', {
    /** sentence with ___ markers; one per answer */
    template: z.string().min(10).max(240),
    /** word bank */
    options: z.array(z.string().min(1).max(60)).min(3).max(6),
    /** correct option index per blank, in order */
    answers: z.array(z.number().int().min(0)),
  }),
  quizBranch('stages', {
    /** Custom ordered labels. Omit for the canonical ingest→eval pipeline. */
    steps: z.array(z.string().min(1).max(40)).min(3).max(6).optional(),
  }),
  quizBranch('hunt', {
    /** retrieved-context lines shown above the answer */
    context: z.array(z.string().min(1).max(200)).min(1).max(4),
    claims: z.array(z.string().min(1).max(160)).min(3).max(5),
    badIndex: z.number().int().min(0),
  }),
  quizBranch('judge', {
    context: z.string().min(1).max(240),
    answerA: z.string().min(1).max(200),
    answerB: z.string().min(1).max(200),
    better: z.enum(['A', 'B']),
    why: z.string().min(1).max(200),
  }),
  quizBranch('querylab', {
    goldTerms: z.array(z.string().min(2).max(30)).min(2).max(5),
    goldAlternates: z.record(z.string(), z.array(z.string().min(2).max(30)).min(1).max(5)).optional(),
    minCoverage: z.number().int().min(1),
    antiTerms: z.array(z.string().min(1).max(20)).max(3).optional(),
  }),
  quizBranch('scatter', {
    chips: z
      .array(z.object({ label: z.string().min(1).max(80), gx: z.number().int().min(0).max(7), gy: z.number().int().min(0).max(5) }))
      .min(3)
      .max(6),
    tolerance: z.number().int().min(0).max(2),
  }),
])

export const itemSchema = z.union([
  z.object({
    ...baseFields,
    kind: z.literal('scenario'),
    situation: z.string().min(20).max(280),
    evidence: scenarioEvidenceSchema.optional(),
    measured: scenarioMeasurementSchema.optional(),
    options: z.array(scenarioOptionSchema).min(3).max(5),
    xpBase: z.number().int().min(10).max(100),
  }),
  quizUnion,
]).superRefine((item, ctx) => {
  if (item.kind === 'scenario') {
    if (item.measured && item.measured.perOption.length !== item.options.length) {
      ctx.addIssue({ code: 'custom', path: ['measured', 'perOption'], message: 'measured configs must match scenario options' })
    }
    for (const [index, option] of item.options.entries()) {
      if (option.best && option.misconception) {
        ctx.addIssue({ code: 'custom', path: ['options', index, 'misconception'], message: 'correct option must not have a misconception' })
      }
      if (!option.best && !option.misconception) {
        ctx.addIssue({ code: 'custom', path: ['options', index, 'misconception'], message: 'wrong option needs a misconception' })
      }
    }
    return
  }
  if (item.format !== 'mcq' && item.format !== 'multi') return
  const count = item.choices.length
  if (item.rationales.length !== count) {
    ctx.addIssue({ code: 'custom', path: ['rationales'], message: 'rationales must match choices length' })
  }
  if (item.misconceptions.length !== count) {
    ctx.addIssue({ code: 'custom', path: ['misconceptions'], message: 'misconceptions must match choices length' })
  }
  for (const [index, tag] of item.misconceptions.entries()) {
    if (tag !== null && !isMisconception(tag)) {
      ctx.addIssue({ code: 'custom', path: ['misconceptions', index], message: `unknown misconception: ${tag}` })
    }
    const correct = item.format === 'mcq' ? index === item.answerIndex : item.answerIndices.includes(index)
    if (correct && tag !== null) ctx.addIssue({ code: 'custom', path: ['misconceptions', index], message: 'correct choice must use null' })
    if (!correct && tag === null) ctx.addIssue({ code: 'custom', path: ['misconceptions', index], message: 'wrong choice needs a misconception' })
  }
})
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

export const spellbookCardSchema = z.object({
  id: z.string().min(2).max(40),
  glossaryTerm: z.string().min(2).max(30),
  worldId: z.string().min(1),
  definition: z.string().min(10).max(140),
  example: z.string().min(10).max(160),
  antiPattern: z.string().min(10).max(160),
})

export const spellbookFileSchema = z.array(spellbookCardSchema).min(24).max(30)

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
  tags?: string[]
  hint1?: string
  hint2?: string
  reveal?: string
}

export interface EvidenceLine {
  label: string
  text: string
}

export interface OptionEvidence {
  lines: EvidenceLine[]
  consequence: string
}

export interface ScenarioEvidence {
  kind: EvidenceKind
  inputLabel: string
  inputText: string
}

export interface ScenarioItem extends BaseItem {
  kind: 'scenario'
  situation: string
  evidence?: ScenarioEvidence
  measured?: ScenarioMeasurement
  options: { label: string; metrics: MetricsDelta; best?: boolean; evidence?: OptionEvidence; why: string; misconception?: string }[]
  xpBase: number
}

export interface McqItem extends BaseItem {
  kind: 'quiz'
  format: 'mcq'
  choices: string[]
  answerIndex: number
  rationales: string[]
  misconceptions: (string | null)[]
  xpBase: number
}
export interface MultiItem extends BaseItem {
  kind: 'quiz'
  format: 'multi'
  choices: string[]
  answerIndices: number[]
  rationales: string[]
  misconceptions: (string | null)[]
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
/** Free numeric input with optional tolerance window. */
export interface NumericItem extends BaseItem {
  kind: 'quiz'
  format: 'numeric'
  /** unit label shown after the input, e.g. '%', 'ms', '$/1k' */
  unit?: string
  /** the correct value */
  answer: number
  /** accepted half-width; answer ± tolerance passes (default 0 = exact) */
  tolerance?: number
  /** input hint, e.g. "e.g. 55" */
  placeholder?: string
  xpBase: number
}
/** Sort chips into named buckets (retrieval problem vs generation problem…). */
export interface BucketsItem extends BaseItem {
  kind: 'quiz'
  format: 'buckets'
  buckets: { label: string }[]
  chips: { label: string; to: number }[]
  xpBase: number
}
/** Fill-in-the-blanks from a word bank; template holds one ___ per answer. */
export interface ClozeItem extends BaseItem {
  kind: 'quiz'
  format: 'cloze'
  template: string
  options: string[]
  answers: number[]
  xpBase: number
}
export const CANONICAL_PIPELINE_STAGES = ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval'] as const

export function pipelineOrder(item: { steps?: string[] } | undefined): string[] {
  return item?.steps && item.steps.length >= 3 ? [...item.steps] : [...CANONICAL_PIPELINE_STAGES]
}

/** Arrange pipeline stages. Optional `steps` clone the widget with a new order. */
export interface StagesItem extends BaseItem {
  kind: 'quiz'
  format: 'stages'
  steps?: string[]
  xpBase: number
}
/** Click the one claim NOT supported by the shown context. */
export interface HuntItem extends BaseItem {
  kind: 'quiz'
  format: 'hunt'
  context: string[]
  claims: string[]
  badIndex: number
  xpBase: number
}
/** LLM-arena style: which answer is better grounded? */
export interface JudgeItem extends BaseItem {
  kind: 'quiz'
  format: 'judge'
  context: string
  answerA: string
  answerB: string
  better: 'A' | 'B'
  why: string
  xpBase: number
}
/** Type your own rewritten query; graded by concept coverage. */
export interface QueryLabItem extends BaseItem {
  kind: 'quiz'
  format: 'querylab'
  goldTerms: string[]
  goldAlternates?: Record<string, string[]>
  minCoverage: number
  antiTerms?: string[]
  xpBase: number
}
/** Place related chips near each other on a grid with no fixed origin (gx 0..7, gy 0..5). */
export interface ScatterItem extends BaseItem {
  kind: 'quiz'
  format: 'scatter'
  chips: { label: string; gx: number; gy: number }[]
  /** Gold pairs within tolerance + 1 cells are expected to cluster. */
  tolerance: number
  xpBase: number
}

export type QuizItem = McqItem | MultiItem | OrderingItem | MatchingItem | NumericItem | BucketsItem | ClozeItem | StagesItem | HuntItem | JudgeItem | QueryLabItem | ScatterItem
export type ContentItem = ScenarioItem | QuizItem

export interface LessonPanel {
  title: string
  body: string
  visual?: 'pipeline' | 'chunks' | 'embed-scatter' | 'hybrid-venn' | 'rerank-bars' | 'metrics-radar' | 'look-first' | 'closed-open' | 'few-pages' | 'two-jobs' | 'two-scores' | 'trim-cite' | 'speed-cost' | 'cite-or-stop' | 'three-levers' | 'why-cut' | 'name-chunk' | 'clean-cut' | 'cold-read' | 'too-big-small' | 'idea-size' | 'overlap-border' | 'overlap-waste' | 'header-path' | 'table-intact' | 'start-default' | 'when-to-deviate' | 'meaning-nearby' | 'name-embedding' | 'same-embedder' | 'mixed-spaces' | 'angle-not-length' | 'name-cosine' | 'dims-cost' | 'dims-waste' | 'one-space' | 'your-evals' | 'look-nearby' | 'name-neighbors' | 'full-scan' | 'two-indexes' | 'skip-can-miss' | 'name-ann' | 'filter-first' | 'postfilter-starve' | 'hnsw-vs-ivf' | 'scale-choice' | 'two-lists' | 'name-hybrid' | 'rank-not-score' | 'name-rrf' | 'weight-knobs' | 'named-scores-hybrid' | 'fuse-fail' | 'dual-retrieve' | 'measure-mix' | 'lean-mix' | 'second-pass' | 'name-rerank' | 'pair-score' | 'name-cross' | 'pair-wait' | 'name-rerank-scores' | 'when-skip' | 'skip-budget' | 'cascade-funnel' | 'spend-few' | 'restated-ask' | 'name-rewrite' | 'fake-passage' | 'name-hyde' | 'several-asks' | 'name-multi-scores' | 'dangling-that' | 'followup-budget' | 'rewrite-vs-raw' | 'keep-ids' | 'two-jobs-score' | 'name-score-answers' | 'gold-card' | 'name-gold-set' | 'offline-run' | 'name-offline-scores' | 'live-signals' | 'online-budget' | 'gate-bar' | 'ship-or-stop' | 'stay-on-pages' | 'name-grounded' | 'cite-span' | 'name-cite-claim' | 'two-hallucinations' | 'name-faith-scores' | 'judge-rubric' | 'judge-budget' | 'cite-or-stop-guard' | 'guard-stack' | 'pack-few' | 'name-pack' | 'lost-middle' | 'name-u-shape' | 'token-budget' | 'name-budget-scores' | 'order-edges' | 'order-budget' | 'policy-card' | 'policy-drop' | 'look-then-check' | 'name-tool-loop' | 'next-look-first' | 'name-plan-act' | 'chain-of-looks' | 'name-multi-hop' | 'pass-cap-refuse' | 'stop-budget' | 'path-not-last-line' | 'name-agent-eval' | 'ship-gate' | 'name-ship-safely' | 'fresh-clock' | 'name-fresh-sla' | 'acl-at-retrieve' | 'name-acl-scores' | 'cost-cap' | 'cost-budget-meters' | 'ops-card' | 'ops-never-cut' | 'none'
  caption?: string
  sources: { title: string; url: string }[]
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

export interface SpellbookCard {
  id: string
  glossaryTerm: string
  worldId: string
  definition: string
  example: string
  antiPattern: string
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
