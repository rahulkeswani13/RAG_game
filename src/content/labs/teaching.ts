import { LAB_CONTROLS, LAB_METRICS, LAB_RESULT_VIEWS, LAB_SCORE_COLUMNS } from './schema'
import type { LabControl, LabMetric, TeachingAllowance, TeachingPoint } from './types'
import { W2_W4_TEACHING_POINTS } from './worlds/w2-w4'
import { W5_W6_TEACHING_POINTS } from './worlds/w5-w6'
import { W7_W8_TEACHING_POINTS } from './worlds/w7-w8'
import { W9_W10_TEACHING_POINTS } from './worlds/w9-w10'
import { W11_W12_TEACHING_POINTS } from './worlds/w11-w12'

/**
 * Capability prerequisites anchored to the exact panel that first teaches each
 * concept. `id` is the stable token used by a lab's `taughtTerms` list.
 */
export const TEACHING_POINTS: readonly TeachingPoint[] = [
  {
    id: 'rag', worldId: 'rag-basics', depth: 1, panelIndex: 0,
    term: 'Retrieval-augmented generation (RAG)',
    gloss: 'pairs retrieval—finding relevant source documents—with generation',
  },
  {
    id: 'retrieval', worldId: 'rag-basics', depth: 1, panelIndex: 0,
    term: 'retrieval', gloss: 'finding relevant source documents',
    controls: ['queryMode'], metrics: ['recordedContextCount'], resultViews: ['rankedDocuments'],
  },
  {
    id: 'generation', worldId: 'rag-basics', depth: 1, panelIndex: 0,
    term: 'generation', gloss: 'where a language model writes an answer using those results',
    metrics: ['recordedContextCount'], resultViews: ['recordedAnswer'],
  },
  {
    id: 'relevant-sources', worldId: 'rag-basics', depth: 2, panelIndex: 0,
    term: 'relevant passages', gloss: 'generation should receive the relevant passages, not the entire collection',
    controls: ['topK'], metrics: ['goldHitCount'], resultViews: ['rankedDocuments', 'goldAnchors'],
  },
  {
    id: 'retrieval-miss', worldId: 'rag-basics', depth: 3, panelIndex: 0,
    term: 'retrieval miss', gloss: 'when a relevant source is absent from the search results',
  },
  {
    id: 'hallucination', worldId: 'rag-basics', depth: 3, panelIndex: 0,
    term: 'hallucination', gloss: 'a generated claim unsupported by the source text supplied to the model',
  },
  {
    id: 'recall-at-k', worldId: 'rag-basics', depth: 3, panelIndex: 1,
    term: 'Recall@k', gloss: 'the fraction of relevant sources found among the first k results',
    controls: ['topK'], metrics: ['recallAtK', 'goldHitCount'], resultViews: ['rankedDocuments', 'goldAnchors'],
  },
  {
    id: 'faithfulness', worldId: 'rag-basics', depth: 3, panelIndex: 1,
    term: 'Faithfulness', gloss: 'the share of answer claims supported by source text supplied to the model',
    controls: ['queryMode'], metrics: ['faithfulness', 'supportedClaimCount', 'unsupportedClaimCount', 'claimCount'],
    resultViews: ['recordedAnswer', 'claimLabels'],
  },
  {
    id: 'context', worldId: 'rag-basics', depth: 4, panelIndex: 0,
    term: 'Context', gloss: 'the retrieved text supplied to the language model',
    resultViews: ['rankedDocuments'],
  },
  {
    id: 'context-budget', worldId: 'rag-basics', depth: 4, panelIndex: 0,
    term: 'context budget', gloss: 'the amount of that text the model can read for this request',
    controls: ['contextBudget'], metrics: ['goldHitCount', 'contextTokenCount'], resultViews: ['rankedDocuments', 'goldAnchors'],
  },
  {
    id: 'citation', worldId: 'rag-basics', depth: 4, panelIndex: 0,
    term: 'citation', gloss: 'a pointer to the source passage',
    metrics: ['citationCoverage'], resultViews: ['recordedAnswer', 'claimLabels'],
  },
  {
    id: 'latency', worldId: 'rag-basics', depth: 4, panelIndex: 1,
    term: 'Latency', gloss: 'elapsed time from request to response',
    metrics: ['latencyMs'],
  },
  {
    id: 'time-to-first-token', worldId: 'rag-basics', depth: 4, panelIndex: 1,
    term: 'time to first token', gloss: 'the first unit of generated text',
  },
  {
    id: 'input-cost', worldId: 'rag-basics', depth: 4, panelIndex: 1,
    term: 'input tokens', gloss: 'input tokens add to the bill',
    metrics: ['costUsd'],
  },
  {
    id: 'abstention', worldId: 'rag-basics', depth: 5, panelIndex: 0,
    term: 'Abstention', gloss: 'declining to answer when the available evidence cannot support a claim',
    controls: ['queryMode'], metrics: ['abstained'], resultViews: ['recordedAnswer', 'claimLabels'],
  },
  {
    id: 'index', worldId: 'rag-basics', depth: 5, panelIndex: 1,
    term: 'index', gloss: 'a searchable structure built from documents',
  },
  {
    id: 'fine-tuning', worldId: 'rag-basics', depth: 5, panelIndex: 1,
    term: 'Fine-tuning', gloss: 'changes model behavior through examples',
  },
  {
    id: 'context-window', worldId: 'rag-basics', depth: 5, panelIndex: 1,
    term: 'context window', gloss: 'the text a model can consider in one request',
  },
  ...W2_W4_TEACHING_POINTS,
  ...W5_W6_TEACHING_POINTS,
  ...W7_W8_TEACHING_POINTS,
  ...W9_W10_TEACHING_POINTS,
  ...W11_W12_TEACHING_POINTS,
]

const knownControls = new Set<string>(LAB_CONTROLS)
const knownMetrics = new Set<string>(LAB_METRICS)
const knownScoreColumns = new Set<string>(LAB_SCORE_COLUMNS)
const knownResultViews = new Set<string>(LAB_RESULT_VIEWS)

function unique(values: readonly string[]): string[] {
  return [...new Set(values)]
}

/** Capabilities taught by this depth or an earlier depth in the same world. */
export function getTeachingAllowance(worldId: string, depth: number): TeachingAllowance {
  const available = TEACHING_POINTS.filter((point) => point.worldId === worldId && point.depth <= depth)
  const controls = unique(available.flatMap((point) => point.controls ?? []))
    .filter((value): value is LabControl => knownControls.has(value))
  const metrics = unique(available.flatMap((point) => point.metrics ?? []))
    .filter((value): value is LabMetric => knownMetrics.has(value))
  const scoreColumns = unique(available.flatMap((point) => point.scoreColumns ?? []))
    .filter((value) => knownScoreColumns.has(value))
  const resultViews = unique(available.flatMap((point) => point.resultViews ?? []))
    .filter((value) => knownResultViews.has(value))
  return {
    taughtTerms: available.map((point) => point.id),
    controls,
    metrics,
    scoreColumns,
    resultViews,
  }
}

/** Resolve a registered point by its prerequisite id. */
export function getTeachingPoint(pointId: string): TeachingPoint | undefined {
  return TEACHING_POINTS.find((point) => point.id === pointId)
}
