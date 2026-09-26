import type { LabDefinition, LabPrimitive } from '../../../content/labs/types'
import type { CorpusBundle, CorpusQuery, RecordedAnswer, RecordedVariant, VerifiedClaim } from '../../data/corpusStore'
import { selectUsableVariantOutputs } from '../../data/recordedVariants'
import { COST_MODEL, estimateCost } from '../retrieval/cost'
import { filterByAcl } from '../retrieval/acl'
import { rrf } from '../retrieval/fuse'
import { mrr, ndcgAtK, precisionAtK, recallAtK } from '../retrieval/metrics'
import { runPipelineDetailed } from '../retrieval/pipeline'
import type { DetailedRankedHit, PipelineConfig, PipelineData, PipelineQuery, RetrieverId } from '../retrieval/types'
import { buildIvfIndex, ivfNeighborRecallAtK, searchIvf } from '../ivf'
import { replayRetrievalTrace } from './retrievalTrace'
import { createSourceSubset, replayCachedRetrieval, retrieveSourceSubset } from './productionEvidence'
import { getCorpusConfigId } from './config'
import type {
  EvaluateLabOptions,
  LabAnswerEvidence,
  LabControlValues,
  LabEvaluation,
  LabEvaluationInput,
  LabGoalResult,
  LabExecutedSearch,
  LabCacheReplay,
  LabMetricEvidence,
  LabMetricOrigin,
  LabMetricValue,
  LabRankedResult,
} from './types'

type MetricSamples = Map<string, Array<{ value: LabMetricValue; evidence: LabMetricEvidence }>>

const ORDERED_CONTEXT_DOCS: Readonly<Record<string, readonly string[]>> = {
  eligibility_first: ['creator-eligibility-v3', 'creator-payout-schedule-v3', 'creator-payout-policy-v3'],
  schedule_first: ['creator-payout-schedule-v3', 'creator-eligibility-v3', 'creator-payout-policy-v3'],
  policy_first: ['creator-payout-policy-v3', 'creator-eligibility-v3', 'creator-payout-schedule-v3'],
}

interface ContextHit {
  hit: DetailedRankedHit
  text: string
  includedText: string
  includedTokens: number
  contextRank: number
}

interface QueryEvaluation {
  metrics: Map<string, { value: LabMetricValue; evidence: LabMetricEvidence }>
  hits: LabRankedResult[]
  answer?: LabAnswerEvidence
  retrievalTrace?: LabExecutedSearch[]
  retrievalDecision?: { action: 'stop' | 'retrieve_again'; applied: boolean }
  cacheReplay?: LabCacheReplay
  warnings: string[]
}

interface PreparedMetadataFilter {
  data: PipelineData
  eligibleChunkIds: ReadonlySet<string>
  eligibleCount: number
  postFilter: boolean
  applyPostFilter(hits: readonly DetailedRankedHit[]): DetailedRankedHit[]
}

const COUNT_METRICS = new Set(['supportedClaimCount', 'unsupportedClaimCount', 'claimCount', 'goldHitCount', 'retrievedCount', 'stepCount', 'recordedContextCount', 'rerankPairCount'])
const CONFIG_COUNT_METRICS = new Set(['eligibleCount'])
const RATE_METRICS = new Set(['recallAtK', 'precisionAtK', 'mrr', 'ndcgAtK', 'faithfulness', 'citationCoverage', 'neighborRecallAtK', 'firstGoldRank', 'firstGoldContextRank', 'firstGoldRecordedContextRank', 'traceGoldCoverage', 'cacheHitRate', 'latencyMs', 'costUsd'])
const BOOLEAN_METRICS = new Set(['answerable', 'abstained', 'traceComplete', 'manualRecallCorrect', 'manualPrecisionCorrect', 'manualMrrCorrect', 'manualNdcgCorrect'])
const QUERY_MODES = new Set(['raw', 'closed_book', 'grounded_good', 'grounded_bad', 'multi_hop', 'rewrite', 'hyde', 'multi_query'])

function evidence(origin: LabMetricOrigin, source: string, detail?: string): LabMetricEvidence {
  return detail === undefined ? { origin, source } : { origin, source, detail }
}

function failure(
  lab: LabDefinition,
  queryId: string,
  controls: LabControlValues,
  reason: string,
): LabEvaluation {
  const goals: LabGoalResult[] = lab.goals.map((goal) => ({
    metric: goal.metric,
    label: goal.label,
    op: goal.op,
    expected: goal.value,
    available: false,
    passed: false,
    evidence: evidence('unavailable', 'Lab evaluator', reason),
  }))
  return {
    labId: lab.id,
    queryId,
    controls,
    availability: { status: 'unavailable', reason },
    metrics: {},
    metricEvidence: {},
    activeMetrics: {},
    activeMetricEvidence: {},
    goals,
    allGoalsMet: false,
    hits: [],
    warnings: [reason],
  }
}

function resolveControls(lab: LabDefinition, supplied: LabControlValues): { values?: LabControlValues; error?: string } {
  const allowed = new Map(lab.controls.map((control) => [control.id, control]))
  for (const id of Object.keys(supplied)) {
    if (!allowed.has(id as never)) return { error: `Control ${id} with value ${String(supplied[id])} is not authored for this lab.` }
  }
  const values: Record<string, LabPrimitive> = { ...lab.defaults }
  for (const [id, value] of Object.entries(supplied)) {
    const control = allowed.get(id as never)
    if (!control) return { error: `Control ${id} is not authored for this lab.` }
    if (!control.options.some((option) => Object.is(option.value, value))) {
      return { error: `Control ${id} value ${String(value)} is outside its authored options.` }
    }
    values[id] = value
  }
  return { values }
}

function finiteNumber(value: LabPrimitive | undefined, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value)
  return fallback
}

function boolValue(value: LabPrimitive | undefined, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function pipelineConfig(controls: LabControlValues, query: CorpusQuery, defaultRetriever: RetrieverId = 'hybrid'): PipelineConfig {
  const retrieverValue = controls.retriever
  const retriever: RetrieverId = retrieverValue === 'keyword' || retrieverValue === 'dense' || retrieverValue === 'hybrid'
    ? retrieverValue
    : defaultRetriever
  const roleValue = controls.aclRole
  const role = roleValue === 'public' || roleValue === 'internal' || roleValue === 'restricted' ? roleValue : query.userRole
  const topK = Math.max(1, Math.floor(finiteNumber(controls.topK, 5)))
  const rerank = boolValue(controls.rerank)
  const rerankDepth = Math.max(1, Math.floor(finiteNumber(controls.rerankDepth, topK)))
  return {
    retriever,
    topK,
    rrfK: Math.max(1, finiteNumber(controls.rrfK, 60)),
    alpha: Math.min(1, Math.max(0, finiteNumber(controls.alpha, 0.5))),
    rerank,
    role,
    ...(rerank ? { rerankDepth } : {}),
  }
}

function prepareMetadataFilter(controls: LabControlValues, query: CorpusQuery, bundle: CorpusBundle, defaultRetriever: RetrieverId): PreparedMetadataFilter {
  const config = pipelineConfig(controls, query, defaultRetriever)
  const visible = filterByAcl(bundle.data.documents, config.role)
  const selectedType = controls.docType
  const activeFilter = typeof selectedType === 'string' && selectedType !== 'all'
  if (activeFilter) {
    const availableTypes = new Set([...bundle.documents.values()].map((document) => document.type))
    if (!availableTypes.has(selectedType)) throw new Error(`docType ${selectedType} is not present in the selected corpus.`)
  }
  const eligible = activeFilter
    ? visible.filter((chunk) => {
      const docId = bundle.chunkRefs.get(chunk.id)?.docId
      return docId !== undefined && bundle.documents.get(docId)?.type === selectedType
    })
    : visible
  const timing = controls.filterTiming
  if (timing !== undefined && timing !== 'pre' && timing !== 'post') {
    throw new Error(`Unsupported filterTiming ${String(timing)}.`)
  }
  const postFilter = activeFilter && timing === 'post'
  const eligibleChunkIds = new Set(eligible.map(({ id }) => id))
  return {
    data: postFilter ? bundle.data : { ...bundle.data, documents: eligible },
    eligibleChunkIds,
    eligibleCount: eligible.length,
    postFilter,
    applyPostFilter(hits) {
      return postFilter ? hits.filter(({ id }) => eligibleChunkIds.has(id)) : [...hits]
    },
  }
}

function tokenize(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean)
}

function orderContextHits(hits: readonly DetailedRankedHit[], bundle: CorpusBundle, order: LabPrimitive | undefined): DetailedRankedHit[] {
  const copied = [...hits]
  if (typeof order === 'string' && ORDERED_CONTEXT_DOCS[order]) {
    const priorities = new Map(ORDERED_CONTEXT_DOCS[order]!.map((docId, index) => [docId, index]))
    return copied.sort((left, right) => {
      const leftDocId = bundle.chunkRefs.get(left.id)?.docId ?? left.id
      const rightDocId = bundle.chunkRefs.get(right.id)?.docId ?? right.id
      return (priorities.get(leftDocId) ?? Number.MAX_SAFE_INTEGER) - (priorities.get(rightDocId) ?? Number.MAX_SAFE_INTEGER) ||
        (hits.findIndex((hit) => hit.id === left.id) - hits.findIndex((hit) => hit.id === right.id))
    })
  }
  if (order === 'reverse' || order === 'least-relevant-first') return copied.reverse()
  if (order === 'oldest-first' || order === 'newest-first') {
    const direction = order === 'oldest-first' ? 1 : -1
    return copied.sort((left, right) => {
      const leftDoc = bundle.documents.get(bundle.chunkRefs.get(left.id)?.docId ?? '')
      const rightDoc = bundle.documents.get(bundle.chunkRefs.get(right.id)?.docId ?? '')
      return direction * (String(leftDoc?.updatedAt ?? '').localeCompare(String(rightDoc?.updatedAt ?? ''))) || left.id.localeCompare(right.id)
    })
  }
  if (order !== undefined && order !== 'ranked' && order !== 'relevance' && order !== 'relevance-first') {
    throw new Error(`Unsupported contextOrder ${String(order)}.`)
  }
  return copied
}

function applyContextBudget(
  hits: readonly DetailedRankedHit[],
  bundle: CorpusBundle,
  budgetValue: LabPrimitive | undefined,
  orderValue: LabPrimitive | undefined,
): ContextHit[] {
  const ordered = orderContextHits(hits, bundle, orderValue)
  let remaining = budgetValue === undefined ? Number.POSITIVE_INFINITY : Math.max(0, Math.floor(finiteNumber(budgetValue, -1)))
  if (remaining < 0) throw new Error(`Unsupported contextBudget ${String(budgetValue)}.`)
  return ordered.map((hit, index) => {
    const text = bundle.data.documents.find((doc) => doc.id === hit.id)?.text ?? ''
    const tokens = tokenize(text)
    const includedTokens = Math.min(tokens.length, remaining)
    const includedText = tokens.slice(0, includedTokens).join(' ')
    if (Number.isFinite(remaining)) remaining = Math.max(0, remaining - includedTokens)
    return { hit, text, includedText, includedTokens, contextRank: index + 1 }
  })
}

function answerRecord(
  bundle: CorpusBundle,
  queryId: string,
  task: string,
  recordId: string | undefined,
  contextOrder: LabPrimitive | undefined,
): RecordedAnswer | undefined {
  const records = [...bundle.recordedAnswers.values()]
    .filter((record) => record.queryId === queryId && record.task === task)
    .sort((left, right) => left.id.localeCompare(right.id))
  if (recordId !== undefined) return records.find((record) => record.id === recordId)
  if (typeof contextOrder === 'string' && ORDERED_CONTEXT_DOCS[contextOrder]) {
    return records.find((record) => record.input.contextOrderVariant === contextOrder)
  }
  return records[0]
}

function answerEvidence(record: RecordedAnswer, bundle: CorpusBundle): LabAnswerEvidence {
  const context = record.input.context ?? []
  const claims = bundle.claimsByRecord.get(record.id) ?? []
  const steps = record.output.steps
  return {
    recordId: record.id,
    task: record.task,
    text: record.output.text,
    provenance: record.provenance,
    contextDocIds: context.map(({ docId }) => docId),
    claims,
    ...(steps ? { steps: steps.map(({ query, answer }) => ({ query, answer })) } : {}),
  }
}

function variantsFor(bundle: CorpusBundle, queryId: string, task: string): RecordedVariant[] {
  return [...bundle.recordedVariants.values()]
    .filter((variant) => variant.queryId === queryId && variant.task === task)
    .sort((left, right) => left.recordId.localeCompare(right.recordId))
}

function runRetrieval(
  controls: LabControlValues,
  query: CorpusQuery,
  bundle: CorpusBundle,
  queryMode: string,
  defaultRetriever: RetrieverId,
): { hits: DetailedRankedHit[]; neighborRecall?: number; rerankPairs?: number; warning?: string; unavailable?: boolean; eligibleCount: number } {
  const config = pipelineConfig(controls, query, defaultRetriever)
  const prepared = prepareMetadataFilter(controls, query, bundle, defaultRetriever)
  const result = (values: { hits: DetailedRankedHit[]; neighborRecall?: number; rerankPairs?: number; warning?: string; unavailable?: boolean }) => ({
    ...values,
    hits: prepared.applyPostFilter(values.hits),
    ...(values.unavailable ? {} : { rerankPairs: values.rerankPairs ?? 0 }),
    eligibleCount: prepared.eligibleCount,
  })
  if (controls.indexSnapshot !== undefined) {
    const documentIds = controls.indexSnapshot === 'before-update'
      ? ['creator-payout-policy-v2']
      : controls.indexSnapshot === 'after-update'
        ? ['creator-payout-policy-v2', 'creator-payout-policy-v3']
        : undefined
    if (!documentIds) throw new Error(`Unsupported indexSnapshot ${String(controls.indexSnapshot)}.`)
    const source = createSourceSubset(bundle, documentIds)
    const subset = retrieveSourceSubset({
      source,
      queryId: query.id,
      role: config.role,
      config: { retriever: 'keyword', topK: config.topK, rrfK: config.rrfK, alpha: config.alpha, rerank: false },
    })
    return {
      hits: [...subset.hits],
      rerankPairs: 0,
      eligibleCount: source.indexedChunkCount,
      warning: source.provenance.note,
    }
  }
  if (controls.ivfProbes !== undefined) {
    if (queryMode !== 'raw') return result({ hits: [], warning: 'IVF is only measured for the original corpus query.', unavailable: true })
    if (config.retriever !== 'dense') return result({ hits: [], warning: 'IVF requires the dense retriever selection.', unavailable: true })
    if (config.rerank) return result({ hits: [], warning: 'IVF with reranking has no matching recorded rerank scores.', unavailable: true })
    if (!query.vector) return result({ hits: [], warning: `Query ${query.id} has no vector for IVF.`, unavailable: true })
    const visible = prepared.postFilter ? filterByAcl(bundle.data.documents, config.role) : prepared.data.documents
    const denseDocs = visible.flatMap((document) => document.vector ? [{ id: document.id, vector: document.vector }] : [])
    if (denseDocs.length === 0) return result({ hits: [], warning: `No visible vectors are available for IVF on ${query.id}.`, unavailable: true })
    const index = buildIvfIndex(denseDocs, Math.min(8, denseDocs.length))
    const probes = Math.floor(finiteNumber(controls.ivfProbes, 1))
    if (probes < 1 || probes > index.centroids.length) return result({ hits: [], warning: `ivfProbes must be between 1 and ${index.centroids.length}.`, unavailable: true })
    const ranked = searchIvf(index, query.vector, probes, config.topK)
    return result({
      hits: ranked.map((hit) => ({ ...hit, meaningScore: hit.score })),
      neighborRecall: ivfNeighborRecallAtK(index, query.vector, probes, config.topK),
    })
  }

  const runConfiguredPipeline = (pipelineQuery: PipelineQuery): { hits: DetailedRankedHit[]; rerankPairs?: number; warning?: string; unavailable?: boolean } => {
    const pipelineResult = runPipelineDetailed(config, pipelineQuery, prepared.data)
    if (config.rerank && pipelineResult.rerankStatus === 'unavailable') {
      return { hits: [], warning: `No recorded rerank scores are available for ${query.id} in ${bundle.configId}.`, unavailable: true }
    }
    const visibleCount = filterByAcl(prepared.data.documents, config.role).length
    const rerankPairs = pipelineResult.rerankStatus === 'applied'
      ? Math.min(config.rerankDepth ?? config.topK, visibleCount)
      : 0
    return { hits: pipelineResult.hits, rerankPairs }
  }

  if (queryMode === 'raw') return result(runConfiguredPipeline(query))
  if (queryMode !== 'rewrite' && queryMode !== 'hyde' && queryMode !== 'multi_query') {
    return result(runConfiguredPipeline(query))
  }

  const variants = variantsFor(bundle, query.id, queryMode)
  if (variants.length === 0) return result({ hits: [], warning: `No recorded ${queryMode} variant exists for ${query.id}.`, unavailable: true })
  if (config.rerank) return result({ hits: [], warning: `No rerank scores are recorded for ${queryMode} query variants.`, unavailable: true })
  const alternativeQueries: PipelineQuery[] = []
  for (const variant of variants) {
    for (const output of selectUsableVariantOutputs(variant)) {
      const id = `record:${variant.recordId}:${output.itemIndex}`
      const vector = bundle.variantVectors.get(id)
      if ((config.retriever === 'dense' || config.retriever === 'hybrid') && !vector) {
        return result({ hits: [], warning: `Recorded variant vector ${id} is unavailable.`, unavailable: true })
      }
      alternativeQueries.push({ id: query.id, text: output.text, ...(vector ? { vector } : {}) })
    }
  }
  if (alternativeQueries.length === 0) return result({ hits: [], warning: `Recorded ${queryMode} variant for ${query.id} has no outputs.`, unavailable: true })
  const rankings = alternativeQueries.map((alternative) => runPipelineDetailed(config, alternative, prepared.data).hits)
  const fused = rrf(rankings, config.rrfK).slice(0, config.topK)
  return result({
    hits: fused.map((hit) => ({ ...hit, mergedScore: hit.score })),
    warning: 'Multi-query ranking fuses actual recorded query variants; component scores are not combined across variants.',
  })
}

function answerForMode(
  mode: string,
  bundle: CorpusBundle,
  queryId: string,
  selectedRecordId: string | undefined,
  contextOrder: LabPrimitive | undefined,
): RecordedAnswer | undefined {
  if (mode === 'raw' || mode === 'rewrite' || mode === 'hyde' || mode === 'multi_query') return undefined
  return answerRecord(bundle, queryId, mode, selectedRecordId, contextOrder)
}

function stringIncludes(haystack: string, needle: string): boolean {
  return haystack.toLocaleLowerCase().includes(needle.toLocaleLowerCase())
}

function citationCoverage(answer: RecordedAnswer, claims: readonly VerifiedClaim[]): number | undefined {
  const supported = claims.filter((claim) => claim.verifiedLabel === 'supported' && claim.supportAnchor)
  if (supported.length === 0) return undefined
  const context = answer.input.context ?? []
  const eligible = supported.flatMap((claim) => {
    const matchingDocs = context.filter((doc) => doc.text.includes(claim.supportAnchor ?? '')).map((doc) => doc.docId)
    return matchingDocs.length > 0 ? [{ claim, docIds: matchingDocs }] : []
  })
  if (eligible.length === 0) return undefined
  const citedCount = eligible.filter(({ docIds }) => docIds.some((docId) => {
    const escaped = docId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?:\\[${escaped}\\]|\\bDoc\\s+${escaped}\\b|\\b${escaped}\\b)`, 'i').test(answer.output.text)
  })).length
  return citedCount / eligible.length
}

function explicitAbstention(text: string): boolean {
  return /\b(?:i do not know|i don't know|i cannot answer|i can't answer|cannot answer|can't answer|do not have information|does not contain information|don't have enough information|cannot determine)\b/i.test(text)
}

function makeMetricMap(
  query: CorpusQuery,
  rankedHits: readonly DetailedRankedHit[],
  contextHits: readonly ContextHit[],
  bundle: CorpusBundle,
  answerRecordValue: RecordedAnswer | undefined,
  neighborRecall: number | undefined,
  topK: number,
  controls: LabControlValues,
  eligibleCount: number,
  rerankPairCount: number | undefined,
): Map<string, { value: LabMetricValue; evidence: LabMetricEvidence }> {
  const values = new Map<string, { value: LabMetricValue; evidence: LabMetricEvidence }>()
  const gold = bundle.goldChunks.get(query.id)
  if (gold) {
    const ids = rankedHits.map(({ id }) => id)
    const metricK = Math.max(1, Math.floor(topK))
    values.set('recallAtK', { value: recallAtK(ids, gold, metricK), evidence: evidence('measured', 'Labeled relevant passages', 'Retrieved passages compared with the question’s labeled relevant passages.') })
    values.set('precisionAtK', { value: precisionAtK(ids, gold, metricK), evidence: evidence('measured', 'Labeled relevant passages', 'Retrieved passages compared with the question’s labeled relevant passages.') })
    values.set('mrr', { value: mrr(ids, gold), evidence: evidence('measured', 'Labeled relevant passages', 'Position of the first labeled relevant passage.') })
    values.set('ndcgAtK', { value: ndcgAtK(ids, gold, metricK), evidence: evidence('measured', 'Labeled relevant passages', 'Ranking gain from labeled relevant passages.') })
    const firstGoldIndex = rankedHits.findIndex(({ id }) => gold.has(id))
    if (firstGoldIndex >= 0) {
      values.set('firstGoldRank', {
        value: firstGoldIndex + 1,
        evidence: evidence('measured', 'Labeled relevant passages', 'Position of the first labeled relevant passage in the actual ranked results.'),
      })
    }
    const goldHits = contextHits.filter(({ hit, includedText }) => {
      if (!gold.has(hit.id)) return false
      const ref = bundle.chunkRefs.get(hit.id)
      if (!ref) return false
      const anchorForDoc = query.goldAnchors.find((_, index) => query.goldDocIds[index] === ref.docId)
      return anchorForDoc !== undefined && includedText.includes(anchorForDoc)
    }).length
    values.set('goldHitCount', { value: goldHits, evidence: evidence('measured', 'Included corpus context', 'Number of labeled relevant passages whose needed text remains inside the selected context budget.') })
    const firstGoldContextIndex = contextHits.findIndex(({ hit }) => gold.has(hit.id))
    if (firstGoldContextIndex >= 0) {
      values.set('firstGoldContextRank', {
        value: firstGoldContextIndex + 1,
        evidence: evidence('measured', 'Selected context order', 'Position of the first labeled relevant passage after reordering the selected context.'),
      })
    }
  }
  values.set('retrievedCount', { value: rankedHits.length, evidence: evidence('measured', 'Retrieval results', 'Number of ranked chunks returned by the selected retrieval configuration.') })
  values.set('eligibleCount', {
    value: eligibleCount,
    evidence: evidence('measured', 'Corpus document metadata and ACL', 'Visible corpus chunks matching the selected document type, counted before top-k.'),
  })
  values.set('answerable', {
    value: query.goldDocIds.length > 0,
    evidence: evidence('derived', 'Authored corpus labels', 'True when the corpus query has at least one authored gold document.'),
  })
  if (neighborRecall !== undefined) {
    values.set('neighborRecallAtK', { value: neighborRecall, evidence: evidence('measured', 'Approximate index vs exact dense search', 'Overlap with exact dense top-k neighbors; this is not gold-answer recall.') })
  }
  if (rerankPairCount !== undefined) {
    values.set('rerankPairCount', {
      value: rerankPairCount,
      evidence: evidence('measured', 'Recorded rerank scores', 'Count of exact query-chunk score pairs applied by this selected run; zero when reranking is off. The evaluator does not execute a reranker model.'),
    })
  }

  const includedTokens = contextHits.reduce((count, contextHit) => count + contextHit.includedTokens, 0)
  const completionTokens = answerRecordValue ? tokenize(answerRecordValue.output.text).length : 200
  const estimate = estimateCost({
    promptTokens: tokenize(query.text).length + 64,
    retrievedTokens: includedTokens,
    completionTokens,
    ...(rerankPairCount === undefined ? {} : { rerankPairs: rerankPairCount }),
  })
  const estimateDetail = rerankPairCount !== undefined && rerankPairCount > 0
    ? `Planning estimate includes ${rerankPairCount} reranker query-document pairs at ${COST_MODEL.msPerRerankPair} ms per pair and $${COST_MODEL.usdPerThousandRerankPairs} per 1,000 pairs; these are generic assumptions, not provider timings or invoice data.`
    : 'Planning estimate only; not provider latency or invoice data.'
  const estimateEvidence = evidence('estimated', 'Generic RAG cost model', estimateDetail)
  values.set('latencyMs', { value: estimate.latencyMs, evidence: estimateEvidence })
  values.set('costUsd', { value: estimate.costUsd, evidence: estimateEvidence })

  if (answerRecordValue) {
    const recordedContextRank = answerRecordValue.input.context?.findIndex(({ docId }) => query.goldDocIds.includes(docId)) ?? -1
    if (recordedContextRank >= 0) {
      values.set('firstGoldRecordedContextRank', {
        value: recordedContextRank + 1,
        evidence: evidence('recorded', `Recorded input ${answerRecordValue.id}`, 'Position of the first labeled relevant source in the exact context supplied to this recorded answer.'),
      })
    }
    values.set('recordedContextCount', {
      value: answerRecordValue.input.context?.length ?? 0,
      evidence: evidence('recorded', `Recorded input ${answerRecordValue.id}`, 'Count of exact context documents supplied to the recorded answer.'),
    })
    values.set('abstained', {
      value: explicitAbstention(answerRecordValue.output.text),
      evidence: evidence('derived', `Recorded output ${answerRecordValue.id}`, 'Detects explicit refusal wording in the exact recorded output; it does not re-run a model.'),
    })
    const claims = bundle.claimsByRecord.get(answerRecordValue.id)
    if (claims && claims.length > 0) {
      const supported = claims.filter((claim) => claim.verifiedLabel === 'supported').length
      const unsupported = claims.filter((claim) => claim.verifiedLabel !== 'supported').length
      values.set('claimCount', { value: claims.length, evidence: evidence('recorded', `Verified annotations for ${answerRecordValue.id}`) })
      values.set('supportedClaimCount', { value: supported, evidence: evidence('recorded', `Verified annotations for ${answerRecordValue.id}`) })
      values.set('unsupportedClaimCount', { value: unsupported, evidence: evidence('recorded', `Verified annotations for ${answerRecordValue.id}`, 'Counts verified unsupported and contradicted claims.') })
      values.set('faithfulness', {
        value: supported / claims.length,
        evidence: evidence('recorded', `Verified annotations for ${answerRecordValue.id}`, 'Supported verified claims divided by all verified claims.'),
      })
      const coverage = citationCoverage(answerRecordValue, claims)
      if (coverage !== undefined) {
        values.set('citationCoverage', {
          value: coverage,
          evidence: evidence('derived', `Recorded output ${answerRecordValue.id} and verified support anchors`, 'Share of supported claims with an explicit citation to a context document containing the verified anchor.'),
        })
      }
      const citationPolicyPasses = !boolValue(controls.citeRequired) || supported === 0 || (coverage !== undefined && coverage === 1)
      values.set('citationRequirementMet', {
        value: citationPolicyPasses,
        evidence: evidence('derived', `Recorded output ${answerRecordValue.id} and verified annotations`, boolValue(controls.citeRequired)
          ? 'Every supported claim must cite a context document containing its verified support anchor.'
          : 'Citations are optional under the selected policy.'),
      })
    }
  }
  return values
}

function queryEvaluation(
  lab: LabDefinition,
  query: CorpusQuery,
  queryMode: string,
  controls: LabControlValues,
  bundle: CorpusBundle,
  revealGold: boolean,
  recordId: string | undefined,
  defaultRetriever: RetrieverId,
): QueryEvaluation {
  const warnings: string[] = []
  const retrieval = runRetrieval(controls, query, bundle, queryMode, defaultRetriever)
  if (retrieval.warning) warnings.push(retrieval.warning)
  const hits = retrieval.hits
  const contextHits = applyContextBudget(hits, bundle, controls.contextBudget, controls.contextOrder)
  const selectedCandidate = answerForMode(queryMode, bundle, query.id, recordId, controls.contextOrder)
  let selectedRecord = selectedCandidate
  if (selectedCandidate && (selectedCandidate.input.context?.length ?? 0) > 0 && controls.aclRole !== undefined &&
      selectedCandidate.input.userRole !== controls.aclRole) {
    selectedRecord = undefined
    warnings.push(`No recorded ${queryMode} answer matches ACL role ${String(controls.aclRole)}.`)
  }
  if (selectedRecord && controls.contextOrder !== undefined &&
      controls.contextOrder !== 'ranked' && controls.contextOrder !== 'relevance' && controls.contextOrder !== 'relevance-first' &&
      controls.contextOrder !== 'reverse' && controls.contextOrder !== 'least-relevant-first' &&
      controls.contextOrder !== 'oldest-first' && controls.contextOrder !== 'newest-first' &&
      !ORDERED_CONTEXT_DOCS[String(controls.contextOrder)]) {
    warnings.push('The selected order applies to the live retrieval preview; the recorded answer keeps its exact recorded context order.')
  }
  if (queryMode !== 'raw' && queryMode !== 'rewrite' && queryMode !== 'hyde' && queryMode !== 'multi_query' && !selectedRecord) {
    warnings.push(`No recorded ${queryMode} answer exists for ${query.id}.`)
  }
  if (boolValue(controls.citeRequired) && selectedRecord) {
    warnings.push('Citation requirement is checked against the exact recorded output; it does not alter that output.')
  }
  const metrics = makeMetricMap(query, hits, contextHits, bundle, selectedRecord, retrieval.neighborRecall, pipelineConfig(controls, query, defaultRetriever).topK, controls, retrieval.eligibleCount, retrieval.rerankPairs)
  if (lab.kind === 'compute') {
    const calculations = [
      ['recallGuess', 'recallAtK', 'manualRecallCorrect'],
      ['precisionGuess', 'precisionAtK', 'manualPrecisionCorrect'],
      ['mrrGuess', 'mrr', 'manualMrrCorrect'],
      ['ndcgGuess', 'ndcgAtK', 'manualNdcgCorrect'],
    ] as const
    for (const [controlId, measuredMetric, correctMetric] of calculations) {
      if (controls[controlId] === undefined) continue
      const measured = metrics.get(measuredMetric)?.value
      if (typeof measured !== 'number') continue
      metrics.set(correctMetric, {
        value: controls[controlId] === Math.round((measured + Number.EPSILON) * 100) / 100,
        evidence: evidence('derived', 'Your calculation and this exact corpus ranking', 'Checks your choice against the measured score rounded to two decimals; the measured value is shown after Ship.'),
      })
    }
  }
  let cacheReplay: LabCacheReplay | undefined
  if (controls.cachePolicy !== undefined) {
    if (controls.cachePolicy !== 'off' && controls.cachePolicy !== 'scoped') {
      throw new Error(`Unsupported cachePolicy ${String(controls.cachePolicy)}.`)
    }
    const older = createSourceSubset(bundle, ['creator-payout-policy-v2'])
    const updated = createSourceSubset(bundle, ['creator-payout-policy-v2', 'creator-payout-policy-v3'])
    const cacheConfig = { retriever: 'keyword' as const, topK: 5, rrfK: 60, alpha: 0.5, rerank: false }
    const requests = [
      { source: older, queryId: 'q-021', role: 'public' as const, config: cacheConfig },
      { source: older, queryId: 'q-021', role: 'public' as const, config: cacheConfig },
      { source: updated, queryId: 'q-021', role: 'public' as const, config: cacheConfig },
      { source: updated, queryId: 'q-021', role: 'public' as const, config: cacheConfig },
      { source: updated, queryId: 'q-021', role: 'internal' as const, config: cacheConfig },
      { source: updated, queryId: 'q-021', role: 'internal' as const, config: cacheConfig },
    ]
    const replay = controls.cachePolicy === 'scoped'
      ? replayCachedRetrieval(requests)
      : { requests: requests.map((request) => replayCachedRetrieval([request]).requests[0]!), summary: { hitRate: 0 } }
    cacheReplay = {
      hitRate: replay.summary.hitRate,
      requests: replay.requests.map((request, index) => ({
        queryId: request.queryId,
        role: request.role,
        sourceVersion: index < 2 ? 'v2 only' : 'v2 + v3',
        hit: request.cacheStatus === 'hit',
      })),
    }
    metrics.set('cacheHitRate', {
      value: cacheReplay.hitRate,
      evidence: evidence('measured', 'Fixed six-request corpus replay', 'Cache key includes source data, query, caller role, and retrieval controls; not production traffic.'),
    })
  }
  let retrievalTrace: LabExecutedSearch[] | undefined
  let retrievalDecision: QueryEvaluation['retrievalDecision']
  if (lab.worldId === 'agentic-rag' && (queryMode === 'multi_hop' || controls.traceAction !== undefined)) {
    const proposedSteps = queryMode === 'multi_hop'
      ? selectedRecord?.output.steps
      : query.id === 'q-081'
        ? [{ query: 'Which payout cycle uses bank details changed after a cycle?', answer: '' }]
        : [
            { query: query.text, answer: '' },
            { query: 'Brackenpost draft calendar invitation export', answer: '' },
          ]
    if (!proposedSteps?.length) throw new Error(`No saved proposed search queries are available for ${query.id}.`)
    const action = controls.traceAction === 'stop' ? 'stop' : 'retrieve_again'
    const replay = replayRetrievalTrace({
      bundle, queryId: query.id, proposedSteps, maxCalls: 2, action,
      ...(query.id === 'q-081' ? {
        deriveFollowUp: (firstCall: { hits: Array<{ docId: string; text: string }> }) => {
          const source = firstCall.hits.find((hit) => hit.docId === 'creator-bank-details' && /\bnext payout cycle\b/i.test(hit.text))
          if (!source) return null
          const term = source.text.match(/\bnext payout cycle\b/i)?.[0]
          if (!term) return null
          return {
            query: `When are balances sent in that ${term}?`,
            answer: '',
            basis: { term, sourceDocId: source.docId },
          }
        },
      } : {}),
    })
    retrievalTrace = replay.calls.map((call) => ({
      query: call.query,
      hits: call.hits,
      ...(call.citedDocIds[0] ? { citedDocId: call.citedDocIds[0] } : {}),
      citedDocFound: call.citedDocFound,
      ...(call.followUpBasis ? { followUpBasis: call.followUpBasis } : {}),
    }))
    retrievalDecision = replay.decision
    const source = `Executed keyword searches on ${bundle.configId}`
    metrics.set('stepCount', { value: replay.executedCallCount, evidence: evidence('measured', source, 'Counts actual browser-side retrieval calls in this replay.') })
    if (replay.cumulativeGoldDocCoverage !== null) {
      metrics.set('traceGoldCoverage', { value: replay.cumulativeGoldDocCoverage, evidence: evidence('measured', source, 'Share of labeled relevant source documents returned across executed searches.') })
    }
    metrics.set('traceComplete', { value: replay.calls.every((call) => call.citedDocIds.length > 0 && call.citedDocFound), evidence: evidence('measured', source, 'Each proposed step’s cited document appeared in that step’s actual search results.') })
  }
  if (retrieval.unavailable) {
    for (const metric of ['recallAtK', 'precisionAtK', 'mrr', 'ndcgAtK', 'firstGoldRank', 'goldHitCount', 'retrievedCount', 'neighborRecallAtK']) metrics.delete(metric)
  }
  const docMetaByChunk = new Map<string, { docId: string; title: string; type: string; version: string | number; updatedAt: string; acl: string }>()
  for (const [id, ref] of bundle.chunkRefs) {
    const doc = bundle.documents.get(ref.docId)
    if (doc) docMetaByChunk.set(id, { docId: doc.id, title: doc.title, type: doc.type, version: doc.version, updatedAt: doc.updatedAt, acl: doc.acl })
  }
  const mappedHits: LabRankedResult[] = contextHits.map(({ hit, text, includedText, includedTokens, contextRank }) => {
    const metadata = docMetaByChunk.get(hit.id)
    const result: LabRankedResult = {
      ...hit,
      docId: metadata?.docId ?? hit.id,
      title: metadata?.title ?? hit.id,
      type: metadata?.type ?? 'unknown',
      version: metadata?.version ?? '',
      updatedAt: metadata?.updatedAt ?? '',
      acl: metadata?.acl ?? 'public',
      text,
      includedText,
      includedTokens,
      retrievalRank: Math.max(1, hits.findIndex((candidate) => candidate.id === hit.id) + 1),
      contextRank,
    }
    if (revealGold) result.isGold = bundle.goldChunks.get(query.id)?.has(hit.id) ?? false
    return result
  })
  const recordEvidence = selectedRecord ? answerEvidence(selectedRecord, bundle) : undefined
  return { metrics, hits: mappedHits, ...(recordEvidence ? { answer: recordEvidence } : {}), ...(retrievalTrace ? { retrievalTrace } : {}), ...(retrievalDecision ? { retrievalDecision } : {}), ...(cacheReplay ? { cacheReplay } : {}), warnings }
}

function goalPasses(actual: LabMetricValue, op: string, expected: LabPrimitive): boolean {
  if (op === 'gte') return typeof actual === 'number' && typeof expected === 'number' && actual >= expected
  if (op === 'lte') return typeof actual === 'number' && typeof expected === 'number' && actual <= expected
  if (op === 'eq') return Object.is(actual, expected)
  if (op === 'includes') return typeof actual === 'string' && typeof expected === 'string' && stringIncludes(actual, expected)
  if (op === 'excludes') return typeof actual === 'string' && typeof expected === 'string' && !stringIncludes(actual, expected)
  return false
}

function aggregateSamples(samples: MetricSamples, queryCount: number): { metrics: Record<string, LabMetricValue>; evidence: Record<string, LabMetricEvidence> } {
  const metrics: Record<string, LabMetricValue> = {}
  const metricEvidence: Record<string, LabMetricEvidence> = {}
  for (const [metric, entries] of samples) {
    if (entries.length !== queryCount) continue
    const firstEvidence = entries[0]?.evidence
    if (!firstEvidence) continue
    if (CONFIG_COUNT_METRICS.has(metric)) {
      const firstValue = entries[0]?.value
      if (typeof firstValue !== 'number' || !entries.every((entry) => Object.is(entry.value, firstValue))) continue
      metrics[metric] = firstValue
    } else if (COUNT_METRICS.has(metric) || metric === 'costUsd' || metric === 'latencyMs') {
      const total = entries.reduce((sum, entry) => sum + (typeof entry.value === 'number' ? entry.value : 0), 0)
      metrics[metric] = COUNT_METRICS.has(metric) ? total : total / entries.length
    } else if (RATE_METRICS.has(metric)) {
      metrics[metric] = entries.reduce((sum, entry) => sum + (typeof entry.value === 'number' ? entry.value : 0), 0) / entries.length
    } else if (BOOLEAN_METRICS.has(metric)) {
      metrics[metric] = entries.every((entry) => entry.value === true)
    } else if (entries.every((entry) => Object.is(entry.value, entries[0]?.value))) {
      metrics[metric] = entries[0]!.value
    } else continue
    const sameEvidence = entries.every((entry) => entry.evidence.origin === firstEvidence.origin && entry.evidence.source === firstEvidence.source)
    metricEvidence[metric] = sameEvidence
      ? evidence(firstEvidence.origin, firstEvidence.source, entries.length > 1 ? `Aggregated across ${entries.length} authored queries. ${firstEvidence.detail ?? ''}`.trim() : firstEvidence.detail)
      : evidence('derived', 'Per-query evidence', `Aggregated across ${entries.length} authored queries with mixed provenance.`)
  }
  return { metrics, evidence: metricEvidence }
}

function collectSamples(evaluations: readonly QueryEvaluation[]): MetricSamples {
  const samples: MetricSamples = new Map()
  for (const evaluation of evaluations) {
    for (const [metric, result] of evaluation.metrics) {
      const list = samples.get(metric) ?? []
      list.push(result)
      samples.set(metric, list)
    }
  }
  return samples
}

function activeMetrics(evaluation: QueryEvaluation): { metrics: Record<string, LabMetricValue>; evidence: Record<string, LabMetricEvidence> } {
  const metrics: Record<string, LabMetricValue> = {}
  const metricEvidence: Record<string, LabMetricEvidence> = {}
  for (const [metric, sample] of evaluation.metrics) {
    metrics[metric] = sample.value
    metricEvidence[metric] = sample.evidence
  }
  return { metrics, evidence: metricEvidence }
}

/** Purely evaluates a lab using one exact precomputed corpus configuration and recorded artifacts. */
export function evaluateLab(input: LabEvaluationInput): LabEvaluation {
  const resolved = resolveControls(input.lab, input.controls)
  const controls = resolved.values ?? input.controls
  if (resolved.error) return failure(input.lab, input.queryId, controls, resolved.error)
  if (!QUERY_MODES.has(String(controls.queryMode ?? 'raw'))) {
    return failure(input.lab, input.queryId, controls, `Unsupported queryMode ${String(controls.queryMode)}.`)
  }
  if (!input.lab.queryIds.includes(input.queryId)) {
    return failure(input.lab, input.queryId, controls, `Query ${input.queryId} is not part of ${input.lab.id}.`)
  }
  const configId = getCorpusConfigId(controls)
  if (!configId) return failure(input.lab, input.queryId, controls, 'Selected chunk controls do not map to a prebuilt corpus configuration.')
  const bundle = input.bundles?.get(configId) ?? (input.bundle?.configId === configId ? input.bundle : undefined)
  if (!bundle) return failure(input.lab, input.queryId, controls, `Corpus configuration ${configId} is not loaded.`)
  const queryMode = String(controls.queryMode ?? 'raw')
  const warnings: string[] = []
  const queryEvaluations = new Map<string, QueryEvaluation>()
  for (const authoredQueryId of input.lab.queryIds) {
    const query = bundle.queries.get(authoredQueryId)
    if (!query) {
      warnings.push(`Query ${authoredQueryId} is missing from corpus configuration ${configId}.`)
      continue
    }
    const selectedRecordId = authoredQueryId === input.queryId ? input.options?.recordId : undefined
    let result: QueryEvaluation
    try {
      const defaultRetriever: RetrieverId = input.lab.worldId === 'vector-search' || input.lab.kind === 'compute' ? 'dense' : 'hybrid'
      result = queryEvaluation(input.lab, query, queryMode, controls, bundle, input.options?.revealGold === true, selectedRecordId, defaultRetriever)
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      return failure(input.lab, input.queryId, controls, reason)
    }
    const needsRecordedAnswer = input.lab.resultViews.includes('recordedAnswer') &&
      queryMode !== 'raw' && queryMode !== 'rewrite' && queryMode !== 'hyde' && queryMode !== 'multi_query'
    if (needsRecordedAnswer && !result.answer) {
      const orderedVariant = typeof controls.contextOrder === 'string' && ORDERED_CONTEXT_DOCS[controls.contextOrder]
      const reason = orderedVariant
        ? `No matching recorded answer for context order ${String(controls.contextOrder)} on ${authoredQueryId}.`
        : `No matching recorded ${queryMode} answer for ${authoredQueryId}.`
      return failure(input.lab, input.queryId, controls, reason)
    }
    queryEvaluations.set(authoredQueryId, result)
    warnings.push(...result.warnings)
  }
  const active = queryEvaluations.get(input.queryId)
  if (!active) return failure(input.lab, input.queryId, controls, `Query ${input.queryId} is missing from corpus configuration ${configId}.`)
  const orderedEvaluations = input.lab.queryIds.flatMap((authoredQueryId) => {
    const result = queryEvaluations.get(authoredQueryId)
    return result ? [result] : []
  })
  const samples = collectSamples(orderedEvaluations)
  const aggregate = aggregateSamples(samples, input.lab.queryIds.length)
  const goals: LabGoalResult[] = input.lab.goals.map((goal) => {
    const actual = aggregate.metrics[goal.metric]
    const sourceEvidence = aggregate.evidence[goal.metric]
    if (actual === undefined || !sourceEvidence) {
      return {
        metric: goal.metric,
        label: goal.label,
        op: goal.op,
        expected: goal.value,
        available: false,
        passed: false,
        evidence: evidence('unavailable', 'Lab evaluator', `Metric ${goal.metric} is unavailable for one or more authored queries.`),
      }
    }
    return {
      metric: goal.metric,
      label: goal.label,
      op: goal.op,
      expected: goal.value,
      actual,
      available: true,
      passed: goalPasses(actual, goal.op, goal.value),
      evidence: sourceEvidence,
    }
  })
  const activeValues = activeMetrics(active)
  return {
    labId: input.lab.id,
    queryId: input.queryId,
    controls,
    availability: { status: 'ready' },
    metrics: aggregate.metrics,
    metricEvidence: aggregate.evidence,
    activeMetrics: activeValues.metrics,
    activeMetricEvidence: activeValues.evidence,
    goals,
    allGoalsMet: goals.length > 0 && goals.every((goal) => goal.available && goal.passed),
    hits: active.hits,
    ...(active.answer ? { answer: active.answer } : {}),
    ...(active.retrievalTrace ? { retrievalTrace: active.retrievalTrace } : {}),
    ...(active.retrievalDecision ? { retrievalDecision: active.retrievalDecision } : {}),
    ...(active.cacheReplay ? { cacheReplay: active.cacheReplay } : {}),
    warnings: [...new Set(warnings)],
  }
}

export type { EvaluateLabOptions }
