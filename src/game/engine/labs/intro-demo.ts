import type { LabDefinition } from '../../../content/labs/types'
import type { CorpusBundle } from '../../data/corpusStore'
import { evaluateLab } from './evaluate'
import type { LabControlValues, LabEvaluation } from './types'

export type IntroDemoStepId = 'baseline' | 'changed'

export interface IntroDemoStep {
  id: IntroDemoStepId
  label: string
  controls: LabControlValues
  evaluation: LabEvaluation
  /** True only when this step has the authored, complete corpus artifact. */
  ready: boolean
}

export interface IntroDemo {
  labId: string
  steps: readonly [IntroDemoStep, IntroDemoStep]
}

interface DemoSpec {
  queryId: string
  baselineLabel: string
  changedLabel: string
  baselineControls: LabControlValues
  changedControls: LabControlValues
  baselineRecordId?: string
  changedRecordId?: string
  isBaselineReady(evaluation: LabEvaluation, bundle: CorpusBundle): boolean
  isChangedReady(baseline: LabEvaluation, changed: LabEvaluation, bundle: CorpusBundle): boolean
}

function sameStrings(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

function recordedAnswerReady(
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
  recordId: string,
  expectedContextIds: readonly string[],
): boolean {
  const answer = evaluation.answer
  const record = bundle.recordedAnswers.get(recordId)
  if (evaluation.availability.status !== 'ready' || !answer || !record || answer.recordId !== recordId) return false
  const context = record.input.context ?? []
  return answer.text.length > 0 &&
    sameStrings(answer.contextDocIds, expectedContextIds) &&
    sameStrings(context.map(({ docId }) => docId), expectedContextIds) &&
    context.every(({ docId, title, text }) => docId.length > 0 && title.length > 0 && text.length > 0)
}

function q001BaselineReady(evaluation: LabEvaluation, bundle: CorpusBundle): boolean {
  return recordedAnswerReady(evaluation, bundle, 'closed_book:q-001:baseline', [])
}

function q001ChangedReady(_baseline: LabEvaluation, evaluation: LabEvaluation, bundle: CorpusBundle): boolean {
  const source = bundle.recordedAnswers.get('grounded_good:q-001:baseline')?.input.context?.find(({ docId }) => docId === 'api-err-2041')
  const query = bundle.queries.get('q-001')
  const anchor = query?.goldAnchors[0]
  const answerSentence = anchor?.replace(/[.!?]\s*$/, '')
  return source !== undefined && anchor !== undefined && source.text.includes(anchor) &&
    recordedAnswerReady(evaluation, bundle, 'grounded_good:q-001:baseline', ['api-err-2041']) &&
    (answerSentence !== undefined && (evaluation.answer?.text.includes(answerSentence) ?? false)) &&
    (evaluation.answer?.contextDocIds.length ?? 0) === 1
}

function retrievalOrder(evaluation: LabEvaluation): string[] {
  return [...evaluation.hits]
    .sort((left, right) => left.retrievalRank - right.retrievalRank || left.id.localeCompare(right.id))
    .map(({ id }) => id)
}

function q010BaselineReady(evaluation: LabEvaluation, bundle: CorpusBundle): boolean {
  const query = bundle.queries.get('q-010')
  const goldDocIds = query?.goldDocIds ?? []
  return evaluation.availability.status === 'ready' && evaluation.hits.length > 0 &&
    evaluation.activeMetrics.firstGoldRank === 2 &&
    evaluation.hits.some(({ docId }) => goldDocIds.includes(docId))
}

function q010ChangedReady(baseline: LabEvaluation, changed: LabEvaluation, bundle: CorpusBundle): boolean {
  const query = bundle.queries.get('q-010')
  const goldDocIds = query?.goldDocIds ?? []
  const changedFirstHit = changed.hits[0]
  return baseline.availability.status === 'ready' && changed.availability.status === 'ready' &&
    baseline.hits.length > 0 && sameStrings(retrievalOrder(baseline), retrievalOrder(changed)) &&
    baseline.activeMetrics.firstGoldRank === 2 && changed.activeMetrics.firstGoldRank === 1 &&
    changedFirstHit !== undefined && goldDocIds.includes(changedFirstHit.docId)
}

const INTRO_DEMO_SPECS: Readonly<Record<string, (lab: LabDefinition) => DemoSpec>> = {
  'rag-basics.d1.lab': (lab) => ({
    queryId: 'q-001',
    baselineLabel: 'Baseline · no supplied context',
    changedLabel: 'Changed · source supplied',
    baselineControls: { ...lab.defaults, queryMode: 'closed_book' },
    changedControls: { ...lab.defaults, queryMode: 'grounded_good' },
    baselineRecordId: 'closed_book:q-001:baseline',
    changedRecordId: 'grounded_good:q-001:baseline',
    isBaselineReady: q001BaselineReady,
    isChangedReady: q001ChangedReady,
  }),
  'reranking.d1.lab': (lab) => ({
    queryId: 'q-010',
    baselineLabel: 'Baseline · reranking off',
    changedLabel: 'Changed · reranking on',
    baselineControls: { ...lab.defaults, rerank: false },
    changedControls: { ...lab.defaults, rerank: true },
    isBaselineReady: q010BaselineReady,
    isChangedReady: q010ChangedReady,
  }),
}

/** Build the two fixed introductory comparisons from the same evaluator the lab uses. */
export function buildIntroDemo(lab: LabDefinition, bundle: CorpusBundle): IntroDemo | null {
  if (lab.activityMode !== 'guidedDemo') return null
  const createSpec = INTRO_DEMO_SPECS[lab.id]
  if (!createSpec) return null
  const spec = createSpec(lab)
  const evaluateStep = (controls: LabControlValues, recordId: string | undefined): LabEvaluation => evaluateLab({
    lab,
    controls,
    queryId: spec.queryId,
    bundle,
    ...(recordId ? { options: { recordId } } : {}),
  })
  const baselineEvaluation = evaluateStep(spec.baselineControls, spec.baselineRecordId)
  const changedEvaluation = evaluateStep(spec.changedControls, spec.changedRecordId)
  const baselineReady = spec.isBaselineReady(baselineEvaluation, bundle)
  const changedReady = spec.isChangedReady(baselineEvaluation, changedEvaluation, bundle)
  return {
    labId: lab.id,
    steps: [
      {
        id: 'baseline',
        label: spec.baselineLabel,
        controls: spec.baselineControls,
        evaluation: baselineEvaluation,
        ready: baselineReady,
      },
      {
        id: 'changed',
        label: spec.changedLabel,
        controls: spec.changedControls,
        evaluation: changedEvaluation,
        ready: changedReady,
      },
    ],
  }
}

/** Participation completion depends on seeing both valid artifacts, never on mastery goals. */
export function canContinueIntroDemo(
  demo: IntroDemo,
  visited: ReadonlySet<IntroDemoStepId> | readonly IntroDemoStepId[],
): boolean {
  const visitedIds = new Set(visited)
  return demo.steps.every((step) => step.ready && visitedIds.has(step.id))
}
