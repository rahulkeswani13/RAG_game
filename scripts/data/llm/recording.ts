import type { LlmProvider, RecordInput, RecordTask, RecordedAnswer, QueryRecord, CorpusDocument, ClaimsFile } from './types.ts'
import { cachedRecord, writeCache, type CacheIdentity } from './cache.ts'
import { toContextDocument } from './corpus.ts'
import { generateWithRetry, createRequestGate, cappedRequestsPerMinute } from './provider.ts'
import { buildPrompt, parseStructuredOutput } from './prompts.ts'

export interface RecordPlanOptions {
  closedBookCount: number
  groundedGoodCount: number
  groundedBadCount: number
  rewriteCount: number
  hydeCount: number
  multiQueryCount: number
  multiHopCount: number
}

export const DEFAULT_RECORD_PLAN: RecordPlanOptions = {
  closedBookCount: 40,
  groundedGoodCount: 24,
  groundedBadCount: 24,
  rewriteCount: 20,
  hydeCount: 12,
  multiQueryCount: 12,
  multiHopCount: 12,
}

export interface PlannedRequest {
  task: RecordTask
  queryId: string
  variantId?: string
  input: RecordInput
}

export interface RunRecordingOptions {
  provider: LlmProvider
  cacheDirectory: string
  companyName: string
  temperature: number
  requestsPerMinute: number
  attempt?: 'baseline' | 'higher_temperature' | 'fallback_model'
  maxRetries?: number
  sleep?: (ms: number) => Promise<void>
  now?: () => Date
  onProgress?: (done: number, total: number, cacheHit: boolean, record: RecordedAnswer) => void
}

export function createRecordPlan(
  queries: readonly QueryRecord[],
  documents: readonly CorpusDocument[],
  counts: RecordPlanOptions = DEFAULT_RECORD_PLAN,
): PlannedRequest[] {
  const docsById = new Map(documents.map((document) => [document.id, document]))
  const answerable = queries.filter((query) => query.type !== 'unanswerable')
  const plan: PlannedRequest[] = []

  for (const query of selectBalanced(answerable, counts.closedBookCount)) {
    plan.push({ task: 'closed_book', queryId: query.id, input: { query: query.text } })
  }

  const withGoldDocs = queries.filter((query) => query.goldDocIds.some((id) => docsById.has(id)))
  for (const query of selectBalanced(withGoldDocs, counts.groundedGoodCount)) {
    const context = query.goldDocIds.flatMap((id) => {
      const document = docsById.get(id)
      return document ? [toContextDocument(document)] : []
    })
    if (context.length > 0) {
      plan.push({
        task: 'grounded_good',
        queryId: query.id,
        input: { query: query.text, context, userRole: query.userRole },
      })
    }
  }

  const badCandidates = createBadContextCandidates(withGoldDocs, documents, docsById)
  for (const candidate of selectBadContexts(badCandidates, counts.groundedBadCount)) {
    plan.push({
        task: 'grounded_bad',
        queryId: candidate.query.id,
        variantId: `${candidate.kind}:${candidate.document.id}`,
        input: {
        query: candidate.query.text,
        context: [toContextDocument(candidate.document)],
        badContextType: candidate.kind,
        userRole: candidate.query.userRole,
      },
    })
  }

  for (const [task, count] of [
    ['rewrite', counts.rewriteCount],
    ['hyde', counts.hydeCount],
    ['multi_query', counts.multiQueryCount],
  ] as const) {
    for (const query of selectBalanced(queries, count)) {
      plan.push({ task, queryId: query.id, input: { query: query.text } })
    }
  }

  const multiHop = queries.filter((query) => query.type === 'multi-hop' &&
    query.goldDocIds.filter((id) => docsById.has(id)).length >= 2)
  for (const query of selectBalanced(multiHop, counts.multiHopCount)) {
    const context = query.goldDocIds.flatMap((id) => {
      const document = docsById.get(id)
      return document ? [toContextDocument(document)] : []
    })
    plan.push({ task: 'multi_hop', queryId: query.id, input: { query: query.text, context, userRole: query.userRole } })
  }
  return plan
}

/** Create three grounded-answer records with the same evidence in distinct, explicit orders. */
export function createContextOrderPlan(
  queries: readonly QueryRecord[],
  documents: readonly CorpusDocument[],
  queryIds: readonly string[],
): PlannedRequest[] {
  const docsById = new Map(documents.map((document) => [document.id, document]))
  const orders = [
    { id: 'eligibility_first', docIds: ['creator-eligibility-v3', 'creator-payout-schedule-v3', 'creator-payout-policy-v3'] },
    { id: 'schedule_first', docIds: ['creator-payout-schedule-v3', 'creator-eligibility-v3', 'creator-payout-policy-v3'] },
    { id: 'policy_first', docIds: ['creator-payout-policy-v3', 'creator-eligibility-v3', 'creator-payout-schedule-v3'] },
  ] as const
  const queriesById = new Map(queries.map((query) => [query.id, query]))
  const plan: PlannedRequest[] = []
  for (const queryId of queryIds) {
    const query = queriesById.get(queryId)
    if (!query) throw new Error(`Unknown context-order query ${queryId}`)
    for (const order of orders) {
      const context = order.docIds.flatMap((docId) => {
        const document = docsById.get(docId)
        return document ? [toContextDocument(document)] : []
      })
      if (context.length !== order.docIds.length) {
        throw new Error(`Context-order experiment ${order.id} is missing one or more source documents`)
      }
      plan.push({
        task: 'grounded_good',
        queryId,
        variantId: `order-${order.id}`,
        input: { query: query.text, context, userRole: query.userRole, contextOrderVariant: order.id },
      })
    }
  }
  return plan
}

export async function runRecordingPlan(
  plan: readonly PlannedRequest[],
  options: RunRecordingOptions,
): Promise<RecordedAnswer[]> {
  const attempt = options.attempt ?? 'baseline'
  const sleep = options.sleep
  const requestGate = createRequestGate(cappedRequestsPerMinute(options.provider.name, options.requestsPerMinute), sleep ? { sleep } : {})
  const records: RecordedAnswer[] = []

  for (const [index, planned] of plan.entries()) {
    const prompt = buildPrompt(planned.task, planned.input, options.companyName)
    const generationRequest = {
      systemPrompt: prompt.systemPrompt,
      userPrompt: prompt.userPrompt,
      temperature: options.temperature,
      maxOutputTokens: planned.task === 'multi_hop' ? 1600 : 1000,
      ...(planned.task === 'multi_query' || planned.task === 'multi_hop' ? { format: 'json' as const } : {}),
    }
    const identity: CacheIdentity = {
      provider: options.provider.name,
      model: options.provider.model,
      task: planned.task,
      queryId: planned.queryId,
      promptTemplateId: prompt.templateId,
      temperature: options.temperature,
      attempt,
      generationRequest,
    }
    const cached = await cachedRecord(options.cacheDirectory, identity)
    let record = cached.record
    const cacheHit = record !== undefined
    if (!record) {
      const generated = await generateWithRetry(options.provider, generationRequest, {
        requestsPerMinute: options.requestsPerMinute,
        maxRetries: options.maxRetries,
        requestGate,
        ...(sleep ? { sleep } : {}),
      })
      record = {
        id: recordId(planned, attempt),
        task: planned.task,
        queryId: planned.queryId,
        input: planned.input,
        output: { text: generated.text, ...parseStructuredOutput(planned.task, generated.text) },
        provenance: {
          provider: options.provider.name,
          model: options.provider.model,
          date: (options.now?.() ?? new Date()).toISOString(),
          promptTemplateId: prompt.templateId,
          temperature: options.temperature,
          attempt,
        },
      }
      await writeCache(cached.path, cached.key, record)
    }
    records.push(record)
    options.onProgress?.(index + 1, plan.length, cacheHit, record)
  }
  return records
}

export function selectHallucinationRetryStage(
  claims: ClaimsFile,
  records: readonly RecordedAnswer[],
  threshold = 15,
): 'needs_review' | 'done' | 'higher_temperature' | 'fallback_model' | 'insufficient' {
  const selectedRecords = selectClosedBookRecords(records)
  const annotationsById = new Map(claims.records.map((record) => [record.recordId, record]))
  const allClaimsVerified = selectedRecords.length > 0 && selectedRecords.every((record) => {
    const annotation = annotationsById.get(record.id)
    return annotation !== undefined && annotation.claims.length > 0 && annotation.claims.every((claim) =>
      claim.verificationStatus === 'verified' && typeof claim.confidentUnsupported === 'boolean',
    )
  })
  if (!allClaimsVerified) return 'needs_review'
  const unsupportedCount = countClosedBookHallucinations(claims, records).unsupportedQueryIds.length
  if (unsupportedCount >= threshold) return 'done'
  if (selectedRecords.some((record) => (record.provenance.attempt ?? 'baseline') === 'baseline')) return 'higher_temperature'
  if (selectedRecords.some((record) => record.provenance.attempt === 'higher_temperature')) return 'fallback_model'
  return 'insufficient'
}

export function closedBookRetryPlan(records: readonly RecordedAnswer[]): PlannedRequest[] {
  return records.filter((record) => record.task === 'closed_book').map((record) => ({
    task: 'closed_book',
    queryId: record.queryId,
    input: { query: record.input.query },
  }))
}

export function selectClosedBookRecords(records: readonly RecordedAnswer[]): RecordedAnswer[] {
  const rank: Record<NonNullable<RecordedAnswer['provenance']['attempt']>, number> = {
    baseline: 0,
    higher_temperature: 1,
    fallback_model: 2,
  }
  const selected = new Map<string, RecordedAnswer>()
  for (const record of records) {
    if (record.task !== 'closed_book') continue
    const current = selected.get(record.queryId)
    const attempt = record.provenance.attempt ?? 'baseline'
    const currentAttempt = current?.provenance.attempt ?? 'baseline'
    if (!current || rank[attempt] > rank[currentAttempt]) selected.set(record.queryId, record)
  }
  return [...selected.values()]
}

export function countClosedBookHallucinations(
  claims: ClaimsFile,
  records: readonly RecordedAnswer[],
): { totalQueries: number; unsupportedQueryIds: string[] } {
  const selectedRecords = selectClosedBookRecords(records)
  const annotationsById = new Map(claims.records.map((record) => [record.recordId, record]))
  const unsupportedQueryIds = selectedRecords.flatMap((record) => {
    const annotations = annotationsById.get(record.id)?.claims ?? []
    return annotations.some((claim) => claim.confidentUnsupported === true &&
      (claim.verifiedLabel === 'unsupported' || claim.verifiedLabel === 'contradicted'))
      ? [record.queryId]
      : []
  })
  return {
    totalQueries: selectedRecords.length,
    unsupportedQueryIds: [...new Set(unsupportedQueryIds)],
  }
}

/** A changed corpus can select a different bad-context document for the same query. */
export function shouldPruneUnplannedBaselineRecords(planLength: number, offset: number, limit: number | undefined): boolean {
  return offset === 0 && (limit === undefined || limit >= planLength)
}

export function pruneUnplannedBaselineRecords(
  records: readonly RecordedAnswer[],
  plan: readonly PlannedRequest[],
): RecordedAnswer[] {
  const plannedIds = new Set(plan.map((request) => recordId(request, 'baseline')))
  return records.filter((record) =>
    (record.provenance.attempt ?? 'baseline') !== 'baseline' || plannedIds.has(record.id),
  )
}

export function selectMissingBaselineRequests(
  plan: readonly PlannedRequest[],
  records: readonly RecordedAnswer[],
): PlannedRequest[] {
  const recordedIds = new Set(records.map((record) => record.id))
  return plan.filter((request) => !recordedIds.has(recordId(request, 'baseline')))
}

export function selectRequestsRecordedByProvider(
  plan: readonly PlannedRequest[],
  records: readonly RecordedAnswer[],
  provider: LlmProvider['name'],
): PlannedRequest[] {
  const recordedById = new Map(records.map((record) => [record.id, record]))
  return plan.filter((request) => recordedById.get(recordId(request, 'baseline'))?.provenance.provider === provider)
}

function recordId(planned: PlannedRequest, attempt: string): string {
  return `${planned.task}:${planned.queryId}${planned.variantId ? `:${planned.variantId}` : ''}:${attempt}`
}

function selectBalanced(queries: readonly QueryRecord[], count: number): QueryRecord[] {
  if (count <= 0 || queries.length === 0) return []
  const groups = new Map<QueryRecord['type'], QueryRecord[]>()
  for (const query of queries) {
    const group = groups.get(query.type) ?? []
    group.push(query)
    groups.set(query.type, group)
  }
  const types = [...groups.keys()]
  const selections: QueryRecord[] = []
  let index = 0
  while (selections.length < Math.min(count, queries.length)) {
    const type = types[index % types.length]!
    const group = groups.get(type)!
    if (group.length > 0) selections.push(group.shift()!)
    if (types.every((candidateType) => groups.get(candidateType)!.length === 0)) break
    index += 1
  }
  return selections
}

interface BadContextCandidate {
  kind: 'stale' | 'junk' | 'restricted'
  query: QueryRecord
  document: CorpusDocument
}

function createBadContextCandidates(
  queries: readonly QueryRecord[],
  documents: readonly CorpusDocument[],
  docsById: ReadonlyMap<string, CorpusDocument>,
): BadContextCandidate[] {
  const candidates: BadContextCandidate[] = []
  const restrictedDocs = documents.filter((document) => document.acl === 'restricted')
  for (const query of queries) {
    const goldDocs = query.goldDocIds.flatMap((id) => {
      const document = docsById.get(id)
      return document ? [document] : []
    })
    const stale = findStaleDocument(goldDocs, docsById)
    if (stale) candidates.push({ kind: 'stale', query, document: stale })

    const goldIds = new Set(query.goldDocIds)
    const queryTerms = tokenize(query.text)
    const irrelevant = documents.filter((document) => !goldIds.has(document.id))
      .sort((left, right) => overlap(queryTerms, left.text) - overlap(queryTerms, right.text))[0]
    if (irrelevant) candidates.push({ kind: 'junk', query, document: irrelevant })

    if (query.userRole === 'public' && restrictedDocs.length > 0) {
      const restricted = restrictedDocs.find((document) => !goldIds.has(document.id))
      if (restricted) candidates.push({ kind: 'restricted', query, document: restricted })
    }
  }
  return candidates
}

function findStaleDocument(
  goldDocs: readonly CorpusDocument[],
  docsById: ReadonlyMap<string, CorpusDocument>,
): CorpusDocument | undefined {
  for (const current of goldDocs) {
    if (current.supersedes) {
      const stale = docsById.get(current.supersedes)
      if (stale && stale.id !== current.id) return stale
    }
  }
  return undefined
}

function selectBadContexts(candidates: readonly BadContextCandidate[], count: number): BadContextCandidate[] {
  const groups = new Map<BadContextCandidate['kind'], BadContextCandidate[]>([
    ['stale', candidates.filter((candidate) => candidate.kind === 'stale')],
    ['junk', candidates.filter((candidate) => candidate.kind === 'junk')],
    ['restricted', candidates.filter((candidate) => candidate.kind === 'restricted')],
  ])
  const result: BadContextCandidate[] = []
  const kinds = [...groups.keys()].filter((kind) => groups.get(kind)!.length > 0)
  let index = 0
  while (result.length < Math.min(count, candidates.length) && kinds.length > 0) {
    const kind = kinds[index % kinds.length]!
    const group = groups.get(kind)!
    const item = group.shift()
    if (item) result.push(item)
    if (group.length === 0) kinds.splice(kinds.indexOf(kind), 1)
    index += 1
  }
  return result
}

function tokenize(text: string): Set<string> {
  return new Set(text.toLocaleLowerCase().split(/[^a-z0-9]+/).filter((token) => token.length > 2))
}

function overlap(terms: ReadonlySet<string>, text: string): number {
  const documentTerms = tokenize(text)
  let matches = 0
  for (const term of terms) if (documentTerms.has(term)) matches += 1
  return matches
}
