import type { LabDefinition, LabGoal, LabPrimitive } from '../../../content/labs/types'
import type { CorpusBundle, RecordedAnswer, VerifiedClaim } from '../../data/corpusStore'
import type { DetailedRankedHit } from '../retrieval/types'
import type {
  ContextDedupCase,
  ContextDedupRun,
  ContextDedupScenario,
  HistoryRewriteCandidate,
  HistoryRewriteCase,
} from './context-operations'

export type LabControlValues = Readonly<Record<string, LabPrimitive>>
export type LabMetricValue = number | string | boolean
export type LabMetricOrigin = 'measured' | 'estimated' | 'recorded' | 'derived' | 'unavailable'

export interface LabMetricEvidence {
  origin: LabMetricOrigin
  source: string
  detail?: string
}

export interface LabGoalResult {
  scope: 'aggregate' | 'everyQuery'
  /** Queries blocking an explicitly per-query requirement; empty for aggregates. */
  blockingQueryIds: string[]
  metric: string
  label: string
  op: LabGoal['op']
  expected: LabPrimitive
  actual?: LabMetricValue
  available: boolean
  passed: boolean
  evidence: LabMetricEvidence
}

export interface LabQueryEvaluation {
  queryId: string
  text: string
  metrics: Readonly<Record<string, LabMetricValue>>
  metricEvidence: Readonly<Record<string, LabMetricEvidence>>
  goals: LabGoalResult[]
}

export interface LabRankedResult extends DetailedRankedHit {
  docId: string
  title: string
  type: string
  version: string | number
  updatedAt: string
  acl: string
  text: string
  includedText: string
  includedTokens: number
  retrievalRank: number
  contextRank: number
  isGold?: boolean
}

export interface LabAnswerEvidence {
  recordId: string
  task: string
  text: string
  provenance: RecordedAnswer['provenance']
  contextDocIds: string[]
  claims: readonly VerifiedClaim[]
  steps?: Array<{ query: string; answer: string }>
}

export interface LabExecutedSearch {
  query: string
  hits: Array<{ chunkId: string; docId: string; title: string; score: number; text: string }>
  citedDocId?: string
  citedDocFound: boolean
  followUpBasis?: { term: string; sourceDocId: string }
}

export interface LabCacheReplay {
  requests: Array<{ queryId: string; role: string; sourceVersion: string; hit: boolean }>
  hitRate: number
}

export interface LabEvaluation {
  labId: string
  queryId: string
  controls: LabControlValues
  availability: { status: 'ready' | 'unavailable'; reason?: string }
  metrics: Readonly<Record<string, LabMetricValue>>
  metricEvidence: Readonly<Record<string, LabMetricEvidence>>
  /** Current query tab's values; `metrics` above aggregates the full authored query set. */
  activeMetrics: Readonly<Record<string, LabMetricValue>>
  activeMetricEvidence: Readonly<Record<string, LabMetricEvidence>>
  goals: LabGoalResult[]
  /** All authored queries, independent of the selected results tab. */
  queries: LabQueryEvaluation[]
  allGoalsMet: boolean
  hits: LabRankedResult[]
  answer?: LabAnswerEvidence
  ivfSearch?: {
    groups: Array<{ id: number; candidateCount: number; selected: boolean }>
    exactNeighborIds: string[]
  }
  historyRewrite?: { case: HistoryRewriteCase; candidate: HistoryRewriteCandidate }
  contextDedup?: { case: ContextDedupCase; scenario: ContextDedupScenario; run: ContextDedupRun }
  /** Corpus searches actually executed while inspecting a proposed plan. */
  retrievalTrace?: LabExecutedSearch[]
  retrievalDecision?: { action: 'stop' | 'retrieve_again'; applied: boolean }
  cacheReplay?: LabCacheReplay
  warnings: string[]
}

export interface EvaluateLabOptions {
  /** Exact permutation of the active query's retrieved passages, before trimming. */
  contextOrderIds?: readonly string[]
  /** Reveal anchor matches only after the player ships a passing run. */
  revealGold?: boolean
  /** Select an exact recorded answer for the active query when multiple exist. */
  recordId?: string
}

export interface LabEvaluationInput {
  lab: LabDefinition
  controls: LabControlValues
  queryId: string
  /** A single exact selected bundle, or a map keyed by configId. */
  bundle?: CorpusBundle
  bundles?: ReadonlyMap<string, CorpusBundle>
  options?: EvaluateLabOptions
}
