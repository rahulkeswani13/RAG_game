import type { LabDefinition } from '../../../content/labs/types'
import type { CorpusBundle } from '../../data/corpusStore'
import type { LabEvaluation } from './types'
import { reviewRecordedRelease } from './release-review'
import { canSee, filterByAcl } from '../retrieval/acl'
import { rankBm25 } from '../retrieval/bm25'
import { rankDense } from '../retrieval/dense'
import { weightedRrf } from '../retrieval/fuse'
import { getEvidencePracticeExercise } from './intro-practice'
import { getIntroRecordPracticeExercise } from './intro-record-practice'

export type LabExerciseValue = string | number | boolean

export interface LabExerciseOption {
  value: LabExerciseValue
  label: string
  /** Exact chunk/document order for order controls that directly rearrange context. */
  contextOrderIds?: readonly string[]
}

export interface LabExerciseTask {
  id: string
  prompt: string
  options: readonly LabExerciseOption[]
  acceptedValues: readonly LabExerciseValue[]
  /** Post-response rationale, or legacy artifact text; introductory rationales stay short. */
  evidence?: string
  /** Exact artifact quotations, displayed separately from a short authored rationale. */
  evidenceQuotes?: readonly string[]
  /** Feedback shown after an incorrect checked decision; it must not name the accepted choice. */
  wrongFeedback?: string
  /** Current exact order shown by the context preview. */
  contextOrderIds?: readonly string[]
}

export interface LabExercise {
  kind: LabDefinition['kind']
  /** False when the required corpus artifacts cannot support a real task. */
  ready: boolean
  tasks: readonly LabExerciseTask[]
  /** Exact passages or recorded inputs shown before the learner submits a decision. */
  excerptSources?: readonly { id: string; title: string; text: string; fullText: string; provenance: string }[]
  comparison?: {
    recordId: string
    query: string
    response: string
    sources: readonly { docId: string; title: string; text: string }[]
  }
  rankComparison?: {
    title: string
    keywordRank?: number
    vectorRank?: number
    fusedRank?: number
    keptCount: number
  }
}

export type LabExerciseResponses = Readonly<Record<string, LabExerciseValue>>
export type LabExerciseFeedbackStatus = 'unanswered' | 'invalid' | 'correct' | 'incorrect'

export interface LabExerciseTaskFeedback {
  taskId: string
  status: LabExerciseFeedbackStatus
  correct: boolean
}

export interface LabExerciseResult {
  /** True only when every task has a selected, authored option. */
  ready: boolean
  allCorrect: boolean
  feedback: readonly LabExerciseTaskFeedback[]
}

const MAX_EXERCISE_GRID = 1_000

/** Grade only explicit finite choices; omitted answers never inherit a content default. */
export function evaluateLabExercise(
  exercise: LabExercise,
  responses: Readonly<Record<string, LabExerciseValue>>,
): LabExerciseResult {
  if (!exercise.ready || exercise.tasks.length === 0) return { ready: false, allCorrect: false, feedback: [] }

  const feedback = exercise.tasks.map((task): LabExerciseTaskFeedback => {
    const selected = responses[task.id]
    if (selected === undefined) return { taskId: task.id, status: 'unanswered', correct: false }
    if (!task.options.some((option) => Object.is(option.value, selected))) {
      return { taskId: task.id, status: 'invalid', correct: false }
    }
    const correct = task.acceptedValues.some((value) => Object.is(value, selected))
    return { taskId: task.id, status: correct ? 'correct' : 'incorrect', correct }
  })
  const ready = feedback.every((item) => item.status === 'correct' || item.status === 'incorrect')
  return { ready, allCorrect: ready && feedback.every((item) => item.correct), feedback }
}

/** Enumerate each task's blank state and every authored choice for reachability checks. */
export function enumerateExerciseResponses(exercise: LabExercise): LabExerciseResponses[] {
  if (!exercise.ready || exercise.tasks.length === 0) return [{}]
  const gridSize = exercise.tasks.reduce((size, task) => size * (task.options.length + 1), 1)
  if (!Number.isSafeInteger(gridSize) || gridSize > MAX_EXERCISE_GRID) {
    throw new Error(`Exercise response grid has ${gridSize} states; the limit is ${MAX_EXERCISE_GRID}.`)
  }
  return exercise.tasks.reduce<LabExerciseResponses[]>((states, task) => {
    const choices: Array<LabExerciseValue | undefined> = [undefined, ...task.options.map(({ value }) => value)]
    return states.flatMap((state) => choices.map((value) => value === undefined
      ? state
      : { ...state, [task.id]: value }))
  }, [{}])
}

const CLAIM_LABEL_OPTIONS: readonly LabExerciseOption[] = [
  { value: 'supported', label: 'Supported by the supplied passage' },
  { value: 'unsupported', label: 'No supplied passage supports it' },
  { value: 'contradicted', label: 'The supplied passage conflicts with it' },
]

const NO_ANCHOR = '__no_anchor__'
const NOT_RETRIEVED = '__not_retrieved__'

function unready(kind: LabDefinition['kind']): LabExercise {
  return { kind, ready: false, tasks: [] }
}

function isSubstantiveClaim(claim: string): boolean {
  const text = claim.trim()
  const suppliedDocumentMetaClaim = /^(?:the\s+)?(?:supplied|provided|given|attached|retrieved|available)\s+(?:document|source|text|context|passage|evidence|information)\s+(?:does\s+not|doesn't|did\s+not|didn't|contains?\s+no|lacks|has\s+no|states?\s+no|mentions?\s+no)\b/i
  const assistantAccessClaim = /\b(?:i|we|the assistant|this model)\s+(?:do\s+not|don't|cannot|can't|can\s+not|have\s+no|don't\s+know|do\s+not\s+know|cannot\s+access|can't\s+access)\b/i
  return text.length > 0 && !suppliedDocumentMetaClaim.test(text) && !assistantAccessClaim.test(text)
}

function claimExercise(evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const answer = evaluation.answer
  if (!answer) return unready('claimHunt')
  const recorded = bundle.recordedAnswers.get(answer.recordId)
  if (!recorded) return unready('claimHunt')
  const context = recorded.input.context
  const claims = answer.claims.filter((claim) => isSubstantiveClaim(claim.claim))
  if (claims.length === 0) {
    if (evaluation.activeMetrics.abstained !== true) return unready('claimHunt')
    return {
      kind: 'claimHunt',
      ready: true,
      tasks: [{
        id: 'claim-response-stance',
        prompt: 'Does this exact recorded response provide the requested fact or explicitly decline to answer?',
        options: [
          { value: 'answers', label: 'Provides the requested fact' },
          { value: 'declines', label: 'Explicitly declines to answer' },
        ],
        acceptedValues: ['declines'],
        evidence: answer.text,
      }],
    }
  }

  const first = claims[0]
  const distinctLabel = claims.find((claim) => claim.verifiedLabel !== first?.verifiedLabel)
  const selectedClaims = [first, distinctLabel ?? claims.find((claim) => claim.id !== first?.id)]
    .filter((claim): claim is NonNullable<typeof first> => claim !== undefined)
  const tasks: LabExerciseTask[] = []
  for (const [index, claim] of selectedClaims.entries()) {
    const claimNumber = index + 1
    tasks.push({
      id: `claim-${claimNumber}-label`,
      prompt: `Claim: “${claim.claim}” Which label matches its recorded source check?`,
      options: CLAIM_LABEL_OPTIONS,
      acceptedValues: [claim.verifiedLabel],
    })
    if (context !== undefined) {
      const contextSources = context.filter(({ docId }, sourceIndex) => context.findIndex((source) => source.docId === docId) === sourceIndex)
      const anchorSourceIds = claim.supportAnchor === null
        ? []
        : contextSources.filter(({ text }) => text.includes(claim.supportAnchor ?? '')).map(({ docId }) => docId)
      const boundedContextSources = [
        ...contextSources.filter(({ docId }) => anchorSourceIds.includes(docId)),
        ...contextSources.filter(({ docId }) => !anchorSourceIds.includes(docId)),
      ].slice(0, 3)
      const options: LabExerciseOption[] = boundedContextSources.map(({ docId, title }) => ({
        value: docId,
        label: `Supplied passage · ${title}`,
      }))
      options.push({ value: NO_ANCHOR, label: 'No supplied passage contains this anchor' })
      tasks.push({
        id: `claim-${claimNumber}-source`,
        prompt: `For claim “${claim.claim}”, which supplied passage contains its recorded source anchor?`,
        options,
        acceptedValues: anchorSourceIds.length > 0 ? anchorSourceIds : [NO_ANCHOR],
        ...(claim.supportAnchor === null ? {} : { evidence: claim.supportAnchor }),
      })
    }
  }
  return tasks.length > 0 ? { kind: 'claimHunt', ready: true, tasks } : unready('claimHunt')
}

function sourceOption(docId: string, bundle: CorpusBundle): LabExerciseOption {
  const document = bundle.documents.get(docId)
  return { value: docId, label: document ? `${document.title} · ${docId}` : `Returned source · ${docId}` }
}

function uniqueSources(docIds: readonly string[], bundle: CorpusBundle): LabExerciseOption[] {
  return [...new Set(docIds)].map((docId) => sourceOption(docId, bundle))
}

function traceExercise(evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  if (evaluation.labId === 'production.d3.lab') {
    const query = bundle.queries.get(evaluation.queryId)
    const source = query?.goldDocIds[0] ? bundle.documents.get(query.goldDocIds[0]) : undefined
    if (!source) return unready('trace')
    const sourceReturned = evaluation.hits.some(hit => hit.docId === source.id)
    const options: LabExerciseOption[] = [
      { value: 'allow', label: 'Allow it into the answer context' },
      { value: 'exclude', label: 'Exclude it before generation' },
      { value: 'model-decides', label: 'Pass it through and ask the model to decide' },
    ]
    return { kind: 'trace', ready: true, tasks: [
      ...(['public', 'restricted'] as const).map(role => ({
        id: `acl-${role}-boundary`,
        prompt: `The source “${source.title}” is labeled ${source.acl}. For an authenticated ${role} caller, may it reach the answer context?`,
        options,
        acceptedValues: [canSee(role, source.acl) ? 'allow' : 'exclude'],
        evidence: `Source access label: ${source.acl}; authenticated caller: ${role}. The local ACL filter ${canSee(role, source.acl) ? 'permits' : 'excludes'} this source before generation. Finding an answer does not authorize changing the caller’s role.`,
      })),
      {
        id: 'acl-returned-source',
        prompt: 'Under the currently simulated caller role, is that source actually present in the returned results?',
        options: [{ value: 'present', label: 'Present in the returned results' }, { value: 'absent', label: 'Absent from the returned results' }],
        acceptedValues: [sourceReturned ? 'present' : 'absent'],
        evidence: `The selected ${String(evaluation.controls.aclRole)} caller’s result list ${sourceReturned ? 'contains' : 'does not contain'} “${source.title}”. This checks returned source identifiers, not a generated answer.`,
      },
    ] }
  }
  const dedup = evaluation.contextDedup
  if (dedup) {
    if (!dedup.case.ready) return unready('trace')
    const anchor = dedup.case.retrievedSources.flatMap(source => source.goldAnchors)[0]
    if (!anchor) return unready('trace')
    const normalize = (text: string): string => text.trim().replace(/\s+/g, ' ')
    const matching = dedup.run.includedPassages.filter(passage => normalize(passage.includedText).includes(normalize(anchor)))
    const uniquePassages = dedup.run.includedPassages.filter((passage, index, passages) => passages.findIndex(candidate => candidate.chunkId === passage.chunkId) === index)
    const retained = dedup.scenario.runs['retain-repeats'].survivingGoldAnchors.includes(anchor)
    const collapsed = dedup.scenario.runs['collapse-exact-chunk-ids'].survivingGoldAnchors.includes(anchor)
    return {
      kind: 'trace', ready: true,
      tasks: [
        {
          id: 'context-retained-anchor',
          prompt: `Which included passage preserves this full source text? “${anchor}”`,
          options: [
            ...uniquePassages.map(passage => ({ value: passage.chunkId, label: passage.title })),
            { value: NOT_RETRIEVED, label: 'No included passage preserves the full source text' },
          ],
          acceptedValues: matching.length > 0 ? [...new Set(matching.map(passage => passage.chunkId))] : [NOT_RETRIEVED],
          evidence: anchor,
        },
        {
          id: 'context-dedup-effect',
          prompt: 'For this same passage arrangement and budget, how does collapsing repeated chunk IDs change whether that source text survives?',
          options: [
            { value: 'recovers', label: 'Recovers source text that repeated copies crowded out' },
            { value: 'unchanged', label: 'Leaves source-text survival unchanged' },
            { value: 'loses', label: 'Removes source text that survived with repeated copies' },
          ],
          acceptedValues: [retained === collapsed ? 'unchanged' : collapsed ? 'recovers' : 'loses'],
          evidence: `Same ${dedup.scenario.budgetTokens}-token allowance and arrangement: keeping repeats ${retained ? 'preserves' : 'loses'} the anchor; collapsing exact chunk IDs ${collapsed ? 'preserves' : 'loses'} it. This comparison does not measure generated answers or MMR.`,
        },
      ],
    }
  }
  const calls = evaluation.retrievalTrace ?? []
  const tasks: LabExerciseTask[] = []
  const dependentCallIndex = calls.findIndex((call) => call.followUpBasis !== undefined)
  if (dependentCallIndex >= 0) {
    const call = calls[dependentCallIndex]
    const priorCall = calls[dependentCallIndex - 1]
    const basis = call?.followUpBasis
    if (call && priorCall && basis) {
      const returnedDocIds = priorCall.hits.map(({ docId }) => docId)
      const options = uniqueSources(returnedDocIds, bundle)
      options.push({ value: NOT_RETRIEVED, label: 'No returned source contains this fact' })
      const basisWasReturned = returnedDocIds.includes(basis.sourceDocId)
      const basisHit = priorCall.hits.find(({ docId }) => docId === basis.sourceDocId)
      tasks.push({
        id: 'trace-followup-source',
        prompt: `The follow-up query used “${basis.term}”. Which source from the preceding search supplies that fact?`,
        options,
        acceptedValues: [basisWasReturned ? basis.sourceDocId : NOT_RETRIEVED],
        ...(basisHit ? { evidence: basisHit.text } : {}),
      })
    }
  }

  for (const [index, call] of calls.entries()) {
    if (!call.citedDocId) continue
    const returnedDocIds = call.hits.map(({ docId }) => docId)
    const options = uniqueSources(returnedDocIds, bundle)
    options.push({ value: NOT_RETRIEVED, label: 'The cited source is absent from these results' })
    const citationWasReturned = returnedDocIds.includes(call.citedDocId)
    tasks.push({
      id: `trace-call-${index + 1}-citation`,
      prompt: `Search step ${index + 1}: which returned source matches its recorded citation?`,
      options,
      acceptedValues: [citationWasReturned ? call.citedDocId : NOT_RETRIEVED],
    })
  }

  const query = bundle.queries.get(evaluation.queryId)
  if (calls.length > 0 && tasks.length === 0 && query?.goldDocIds.length === 0) {
    const returnedDocIds = calls.flatMap((call) => call.hits.map(({ docId }) => docId))
    const options = uniqueSources(returnedDocIds, bundle)
    options.push({ value: NOT_RETRIEVED, label: 'No source is labeled in the answer set' })
    tasks.push({
      id: 'trace-labeled-source',
      prompt: 'Which source does the corpus label as answering this question?',
      options,
      acceptedValues: [NOT_RETRIEVED],
      evidence: `The authored gold set for ${query.id} has no answer-source document.`,
    })
  }
  if (tasks.length > 0) {
    if (evaluation.labId === 'agentic-rag.d5.lab') {
      const claimAudit = claimExercise(evaluation, bundle)
      const claimPair = claimAudit.tasks.slice(0, 2)
      if (!claimAudit.ready || claimPair[0]?.id !== 'claim-1-label' || claimPair[1]?.id !== 'claim-1-source') {
        return unready('trace')
      }
      tasks.push(...claimPair)
    }
    return { kind: 'trace', ready: true, tasks }
  }
  if (evaluation.retrievalDecision?.action === 'stop' && (query?.goldDocIds.length ?? 0) > 0) return unready('trace')

  const claimAudit = claimExercise(evaluation, bundle)
  if (claimAudit.ready) return { ...claimAudit, kind: 'trace' }

  if (!query || query.goldAnchors.length === 0 || evaluation.hits.length === 0) return unready('trace')
  const goldChunks = bundle.goldChunks.get(query.id)
  if (!goldChunks) return unready('trace')
  const resultOptions: LabExerciseOption[] = evaluation.hits.map((hit) => ({
    value: hit.id,
    label: `Result ${hit.retrievalRank} · ${hit.title}`,
  }))
  resultOptions.push({ value: NOT_RETRIEVED, label: 'No matching passage was returned' })
  const resultTasks: LabExerciseTask[] = []
  for (const [index, docId] of query.goldDocIds.slice(0, 2).entries()) {
    const anchor = query.goldAnchors[index]
    if (!anchor) return unready('trace')
    const matchingChunkIds = [...goldChunks].filter((chunkId) => bundle.chunkRefs.get(chunkId)?.docId === docId)
    if (matchingChunkIds.length === 0) return unready('trace')
    const returnedMatchingChunks = evaluation.hits
      .filter(({ id }) => matchingChunkIds.includes(id))
      .map(({ id }) => id)
    resultTasks.push({
      id: `trace-result-source-${index + 1}`,
      prompt: `Which returned passage contains this source text? “${anchor}”`,
      options: resultOptions,
      acceptedValues: returnedMatchingChunks.length > 0 ? returnedMatchingChunks : [NOT_RETRIEVED],
      evidence: anchor,
    })
  }
  if (evaluation.labId === 'vector-search.d2.lab') {
    const eligible = evaluation.activeMetrics.eligibleCount
    if (typeof eligible !== 'number') return unready('trace')
    resultTasks.push({
      id: 'trace-flat-work',
      prompt: `The flat scan returned ${evaluation.hits.length} passages from ${eligible} eligible vectors. Which vectors did it compare with the query?`,
      options: [
        { value: 'kept-results', label: 'Only the vectors in the returned list' },
        { value: 'all-vectors', label: 'Every eligible vector, before keeping results' },
        { value: 'indexed-shortcut', label: 'Only the nearest cluster or graph links' },
      ],
      acceptedValues: ['all-vectors'],
      evidence: `The exact dense scan compares all ${eligible} eligible vectors before keeping ${evaluation.hits.length} results. Changing the kept count does not create an index shortcut.`,
    })
  }
  if (evaluation.labId === 'reranking.d4.lab') {
    const relevantHits = evaluation.hits.filter(({ id }) => goldChunks.has(id))
    const before = relevantHits.length > 0 ? Math.min(...relevantHits.map(({ retrievalRank }) => retrievalRank)) : undefined
    const afterIndex = evaluation.hits.findIndex(({ id }) => goldChunks.has(id))
    const after = afterIndex >= 0 ? afterIndex + 1 : undefined
    const impact = before === undefined || after === undefined ? 'absent' : after < before ? 'up' : after > before ? 'down' : 'same'
    resultTasks.push({
      id: 'trace-rank-impact',
      prompt: 'Compared with the first search order, what happened to the first passage containing the needed source text?',
      options: [
        { value: 'up', label: 'Moved nearer the first result' },
        { value: 'same', label: 'Stayed at the same position' },
        { value: 'down', label: 'Moved farther from the first result' },
        { value: 'absent', label: 'No matching passage is in this candidate set' },
      ],
      acceptedValues: [impact],
      evidence: before === undefined || after === undefined
        ? 'No returned candidate contains the labeled source text. Reordering cannot add a missing candidate.'
        : `First needed passage: position ${before} in the first search order; position ${after} after the second pass. This is one query, not a general guarantee.`,
    })
  }
  return resultTasks.length > 0 ? { kind: 'trace', ready: true, tasks: resultTasks } : unready('trace')
}

function fusionTraceExercise(evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const primary = traceExercise(evaluation, bundle)
  const query = bundle.queries.get(evaluation.queryId)
  const gold = bundle.goldChunks.get(evaluation.queryId)
  if (!primary.ready || !query?.vector || !gold?.size) return unready('trace')
  const documents = filterByAcl(bundle.data.documents, query.userRole)
  const keyword = rankBm25(documents, query.text, { k1: 1.2, b: 0.75 })
  const vector = rankDense(documents.flatMap(document => document.vector ? [{ id: document.id, vector: document.vector }] : []), query.vector)
  const position = (list: readonly { id: string }[], id: string): number | undefined => {
    const index = list.findIndex(hit => hit.id === id)
    return index >= 0 ? index + 1 : undefined
  }
  const target = [...gold].sort((left, right) => (position(vector, left) ?? Infinity) - (position(vector, right) ?? Infinity))[0]
  const docId = target ? bundle.chunkRefs.get(target)?.docId : undefined
  const source = docId ? bundle.documents.get(docId) : undefined
  if (!target || !source) return unready('trace')
  const fused = weightedRrf(keyword, vector, Number(evaluation.controls.alpha ?? 0.5), Number(evaluation.controls.rrfK ?? 60))
  const keywordRank = position(keyword, target)
  const vectorRank = position(vector, target)
  const fusedRank = position(fused, target)
  const keptCount = evaluation.hits.length
  const description = keywordRank === undefined || vectorRank === undefined ? 'component-absent'
    : fusedRank !== undefined && fusedRank <= keptCount ? 'both-returned' : 'fused-cut'
  return { ...primary, rankComparison: { title: source.title, keywordRank, vectorRank, fusedRank, keptCount },
    tasks: [...primary.tasks, {
      id: 'trace-fusion-position',
      prompt: 'Which description matches the needed passage across the component rankings and the fused cut?',
      options: [
        { value: 'both-returned', label: 'Present in both component rankings and inside the fused cut' },
        { value: 'fused-cut', label: 'Present in both component rankings but below the fused cut' },
        { value: 'component-absent', label: 'Absent from at least one component ranking' },
      ],
      acceptedValues: [description],
      evidence: `Needed passage: keyword position ${keywordRank ?? 'absent'}, vector position ${vectorRank ?? 'absent'}, fused position ${fusedRank ?? 'absent'}; ${keptCount} results kept. These are actual local rankings, not relevance probabilities.`,
    }],
  }
}

function rewriteExercise(evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const query = bundle.queries.get(evaluation.queryId)
  const goldChunks = bundle.goldChunks.get(evaluation.queryId)
  if (!query || !goldChunks || evaluation.hits.length === 0) return unready('rewrite')
  const options: LabExerciseOption[] = evaluation.hits.map((hit) => ({
    value: hit.id,
    label: `Result ${hit.retrievalRank} · ${hit.title}`,
  }))
  options.push({ value: NOT_RETRIEVED, label: 'No matching passage was returned' })
  const tasks: LabExerciseTask[] = []
  for (const [index, docId] of query.goldDocIds.slice(0, 2).entries()) {
    const anchor = query.goldAnchors[index]
    if (!anchor) return unready('rewrite')
    const sourceChunkIds = [...goldChunks].filter((chunkId) => bundle.chunkRefs.get(chunkId)?.docId === docId)
    if (sourceChunkIds.length === 0) return unready('rewrite')
    const returnedSourceIds = evaluation.hits
      .filter(({ id }) => sourceChunkIds.includes(id))
      .map(({ id }) => id)
    tasks.push({
      id: `rewrite-source-${index + 1}`,
      prompt: `Which returned passage contains this labeled source text? “${anchor}”`,
      options,
      acceptedValues: returnedSourceIds.length > 0 ? returnedSourceIds : [NOT_RETRIEVED],
      evidence: anchor,
    })
  }
  return tasks.length > 0 ? { kind: 'rewrite', ready: true, tasks } : unready('rewrite')
}

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]]
  const output: T[][] = []
  for (const [index, item] of items.entries()) {
    const rest = [...items.slice(0, index), ...items.slice(index + 1)]
    for (const suffix of permutations(rest)) output.push([item, ...suffix])
  }
  return output
}

function goalPassesNumber(value: number, goal: LabDefinition['goals'][number]): boolean {
  if (typeof goal.value !== 'number') return false
  if (goal.op === 'gte') return value >= goal.value
  if (goal.op === 'lte') return value <= goal.value
  if (goal.op === 'eq') return value === goal.value
  return false
}

function liveOrderExercise(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const hits = [...evaluation.hits].sort((left, right) => left.retrievalRank - right.retrievalRank || left.id.localeCompare(right.id))
  const gold = bundle.goldChunks.get(evaluation.queryId)
  if (!gold || hits.length === 0 || hits.length > 5) return unready('order')
  const rankGoals = lab.goals.filter((goal) => goal.metric === 'firstGoldContextRank')
  const optionOrders = permutations(hits.map(({ id }) => id))
  const options = optionOrders.map((order, index): LabExerciseOption => ({
    value: JSON.stringify(order),
    label: `Passage order ${index + 1}`,
    contextOrderIds: order,
  }))
  const acceptedValues = optionOrders
    .filter((order) => {
      const firstGoldIndex = order.findIndex((id) => gold.has(id))
      if (firstGoldIndex < 0) return false
      const rank = firstGoldIndex + 1
      return rankGoals.length === 0 || rankGoals.every((goal) => goalPassesNumber(rank, goal))
    })
    .map((order) => JSON.stringify(order))
  const task: LabExerciseTask = {
    id: 'context-order',
    prompt: rankGoals.map(({ label }) => label).join(' and ') || 'Arrange the passages to put labeled evidence as early as possible.',
    options,
    acceptedValues,
    contextOrderIds: evaluation.hits.map(({ id }) => id),
  }
  return { kind: 'order', ready: true, tasks: [task] }
}

function recordedOrderExercise(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise | null {
  const orderControl = lab.controls.find(({ id }) => id === 'contextOrder')
  if (!orderControl) return null
  const records = [...bundle.recordedAnswers.values()].filter((record) =>
    record.queryId === evaluation.queryId && typeof record.input.contextOrderVariant === 'string' && (record.input.context?.length ?? 0) > 0,
  )
  if (records.length < 2) return null
  const query = bundle.queries.get(evaluation.queryId)
  if (!query) return unready('order')
  const recordedRankGoals = lab.goals.filter((goal) => goal.metric === 'firstGoldRecordedContextRank')
  const options = orderControl.options.flatMap((controlOption): LabExerciseOption[] => {
    const record = records.find(({ input }) => input.contextOrderVariant === controlOption.value)
    if (!record) return []
    const contextOrderIds = (record.input.context ?? []).map(({ docId }) => docId)
    return [{ value: controlOption.value, label: controlOption.label, contextOrderIds }]
  })
  if (options.length < 2) return null
  const acceptedValues = options
    .filter(({ contextOrderIds }) => {
      const firstGoldIndex = contextOrderIds?.findIndex((id) => query.goldDocIds.includes(id)) ?? -1
      if (firstGoldIndex < 0) return false
      const rank = firstGoldIndex + 1
      return recordedRankGoals.length === 0 || recordedRankGoals.every((goal) => goalPassesNumber(rank, goal))
    })
    .map(({ value }) => value)
  const task: LabExerciseTask = {
    id: 'context-order',
    prompt: recordedRankGoals.map(({ label }) => label).join(' and ') || 'Compare the source order in these exact recorded answer inputs.',
    options,
    acceptedValues,
    ...(evaluation.answer ? { contextOrderIds: evaluation.answer.contextDocIds } : {}),
  }
  return { kind: 'order', ready: true, tasks: [task] }
}

function orderExercise(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const recorded = recordedOrderExercise(lab, evaluation, bundle)
  return recorded ?? liveOrderExercise(lab, evaluation, bundle)
}

/** Build a data-backed finite exercise for specialized lab families. */
export function getLabExercise(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise | null {
  if ('activityMode' in lab && lab.activityMode === 'evidencePractice') {
    const recordPractice = getIntroRecordPracticeExercise(lab, evaluation, bundle)
    if (recordPractice) return recordPractice
    return getEvidencePracticeExercise(lab, evaluation, bundle)
  }
  if (lab.id === 'production.d1.lab') {
    const review = reviewRecordedRelease(bundle, `grounded_good:${evaluation.queryId}:baseline`, evaluation.answer?.recordId ?? '')
    if (!review.ready || !review.requiredAction) return unready('trace')
    return { kind: 'trace', ready: true, tasks: [{ id: 'release-action',
      prompt: 'Compare the current and proposed recorded samples. What should happen to this small trial?',
      options: [{ value: 'roll_back', label: 'Roll back the proposed path' }, { value: 'keep_canary', label: 'Keep the small trial and collect more evidence' }, { value: 'expand', label: 'Expand to every request now' }],
      acceptedValues: [review.requiredAction],
      evidence: `Current: ${review.current!.failedClaims}/${review.current!.claimCount} reviewed claims lack support. Proposed: ${review.candidate!.failedClaims}/${review.candidate!.claimCount}. ${review.provenance}`,
    }] }
  }
  if (lab.kind === 'tune' || lab.kind === 'compute') return null
  if (lab.kind === 'claimHunt') {
    const primary = claimExercise(evaluation, bundle)
    if (lab.id !== 'rag-basics.d5.lab' && lab.id !== 'faithfulness.d5.lab') return primary
    if (!primary.ready) return primary
    const comparisonId = lab.worldId === 'rag-basics' ? 'grounded_good:q-032:baseline' : 'grounded_good:q-027:baseline'
    const recorded = bundle.recordedAnswers.get(comparisonId)
    const claims = bundle.claimsByRecord.get(comparisonId)
    if (!recorded || !claims || (recorded.input.context?.length ?? 0) === 0) return unready('claimHunt')
    const comparison = claimExercise({ ...evaluation, queryId: recorded.queryId, activeMetrics: { ...evaluation.activeMetrics, abstained: false }, answer: {
      recordId: recorded.id, task: recorded.task, text: recorded.output.text, provenance: recorded.provenance,
      contextDocIds: recorded.input.context?.map(source => source.docId) ?? [], claims,
    } }, bundle)
    if (!comparison.ready) return unready('claimHunt')
    return { ...primary,
      comparison: { recordId: recorded.id, query: recorded.input.query, response: recorded.output.text,
        sources: recorded.input.context?.map(({ docId, title, text }) => ({ docId, title, text })) ?? [] },
      tasks: [...primary.tasks, ...comparison.tasks.map(task => ({ ...task, id: `comparison:${task.id}`, prompt: `Comparison case: ${task.prompt}` }))],
    }
  }
  if (lab.kind === 'trace') return lab.id === 'hybrid-rrf.d4.lab' ? fusionTraceExercise(evaluation, bundle) : traceExercise(evaluation, bundle)
  if (lab.kind === 'rewrite') return rewriteExercise(evaluation, bundle)
  if (lab.kind === 'order') return orderExercise(lab, evaluation, bundle)
  return unready(lab.kind)
}
