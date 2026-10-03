import { readFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { z } from 'zod'
import { lessons } from '../src/content/lessons'
import { LABS, TEACHING_POINTS, getTeachingAllowance, getTeachingPoint } from '../src/content/labs'
import type { LabDefinition, LabPrimitive, TeachingPoint } from '../src/content/labs/types'
import { createCorpusStore, type CorpusBundle } from '../src/game/data/corpusStore'
import { CORPUS_CONFIG_IDS, evaluateLab, getCorpusConfigId } from '../src/game/engine/labs'
import type { LabControlValues, LabEvaluation } from '../src/game/engine/labs/types'
import { getLabExercise, evaluateLabExercise, enumerateExerciseResponses, type LabExercise, type LabExerciseResponses } from '../src/game/engine/labs/exercises'
import { assessPracticeSubmission } from '../src/game/engine/labs/practice-submission'
import type { LabInvestigationCase } from '../src/game/engine/labs/investigations'
import { buildIntroDemo, canContinueIntroDemo, type IntroDemoStepId } from '../src/game/engine/labs/intro-demo'
import { checkFeedReachability, type FeedCorpus, type FeedEmbeddingBundle, type FeedViewer } from '../src/game/engine/feed'
import { unpackFeedEmbeddings } from '../src/game/engine/feed/binary'

const feedPostSchema = z.object({
  id: z.string().min(1),
  authorId: z.string().min(1),
  text: z.string().min(1),
  topic: z.string().min(1),
  createdAt: z.string().datetime(),
  subscriberOnly: z.boolean(),
})
const feedAccountSchema = z.object({
  id: z.string().min(1),
  handle: z.string().min(1),
  displayName: z.string().min(1),
  topics: z.array(z.string()),
})
const feedViewerSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  profileText: z.string(),
  interests: z.array(z.string()),
  follows: z.array(z.string()),
  engagedPostIds: z.array(z.string()),
  engagedAuthorIds: z.array(z.string()),
  subscriber: z.boolean(),
  goals: z.array(z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    metric: z.enum(['topicCount', 'followedShare', 'subscriberOnlyCount']),
    operator: z.enum(['gte', 'lte']),
    target: z.number().finite(),
  })),
})
const feedEmbeddingSchema = z.discriminatedUnion('encoding', [
  z.object({
    schemaVersion: z.literal(2),
    encoding: z.literal('float32-le'),
    binaryFile: z.literal('embeddings.f32.bin'),
    model: z.string().min(1),
    revision: z.string().min(1),
    dimension: z.number().int().positive(),
    normalization: z.literal('mean-l2'),
    postIds: z.array(z.string().min(1)),
    viewerIds: z.array(z.string().min(1)),
    byteLength: z.number().int().positive(),
  }),
  z.object({
    schemaVersion: z.literal(3),
    encoding: z.literal('float16-le'),
    binaryFile: z.literal('embeddings.f16.bin'),
    model: z.string().min(1),
    revision: z.string().min(1),
    dimension: z.number().int().positive(),
    normalization: z.literal('mean-l2'),
    postIds: z.array(z.string().min(1)),
    viewerIds: z.array(z.string().min(1)),
    byteLength: z.number().int().positive(),
  }),
])

export interface FeedLabBundle {
  corpus: FeedCorpus
  embeddings: FeedEmbeddingBundle
  viewers: FeedViewer[]
  asOf: string
}

async function readFeedJson(name: string): Promise<unknown> {
  return JSON.parse(await readFile(resolve('public/data/feed', name), 'utf8')) as unknown
}

/** Load the exact published feed artifacts used by the browser lab. */
export async function loadFeedLabBundle(): Promise<FeedLabBundle> {
  const [postsFile, accountsFile, viewersFile, embeddingsFile] = await Promise.all([
    readFeedJson('posts.json'),
    readFeedJson('accounts.json'),
    readFeedJson('viewers.json'),
    readFeedJson('embeddings.json'),
  ])
  const posts = z.object({ schemaVersion: z.literal(1), posts: z.array(feedPostSchema) }).parse(postsFile).posts
  const accounts = z.object({ schemaVersion: z.literal(1), accounts: z.array(feedAccountSchema) }).parse(accountsFile).accounts
  const viewerData = z.object({
    schemaVersion: z.literal(1),
    asOf: z.string().datetime(),
    viewers: z.array(feedViewerSchema).min(1),
  }).parse(viewersFile)
  const metadata = feedEmbeddingSchema.parse(embeddingsFile)
  const embeddingBytes = await readFile(resolve('public/data/feed', metadata.binaryFile))
  if (metadata.postIds.length !== posts.length || metadata.postIds.some((id, index) => id !== posts[index]?.id)) {
    throw new Error('Feed post vectors do not match the fictional posts')
  }
  if (metadata.viewerIds.length !== viewerData.viewers.length || metadata.viewerIds.some((id, index) => id !== viewerData.viewers[index]?.id)) {
    throw new Error('Feed viewer vectors do not match the fictional viewers')
  }
  const embeddings = unpackFeedEmbeddings(metadata, embeddingBytes)
  return { corpus: { posts, accounts }, viewers: viewerData.viewers, embeddings, asOf: viewerData.asOf }
}

/** Confirm each persona has a reachable, non-default goal set over the published control grid. */
export function checkFeedLabBundle(bundle: FeedLabBundle): Array<{ viewerId: string; message: string }> {
  return checkFeedReachability(bundle.corpus, bundle.embeddings, bundle.viewers, bundle.asOf).issues
}

export interface ReachabilityGoalObservation {
  metric: string
  available: boolean
  passed: boolean
}

export interface ReachabilityObservation {
  controls: LabControlValues
  goals: readonly ReachabilityGoalObservation[]
  allGoalsMet: boolean
  /** Projection of fields rendered by this lab's declared views and goal chips. */
  visibleSignature: string
}

export interface LabCheckIssue {
  labId?: string
  message: string
}

function valueKey(value: LabPrimitive): string {
  return `${typeof value}:${String(value)}`
}

export const MAX_CONTROL_GRID = 1_000
export const MAX_EXERCISE_RESPONSES_PER_QUERY = 1_000

const EXPECTED_INTRO_ACTIVITY_MODES: Readonly<Record<string, NonNullable<LabDefinition['activityMode']>>> = {
  'rag-basics.d1.lab': 'guidedDemo',
  'rag-basics.d2.lab': 'evidencePractice',
  'chunking.d1.lab': 'evidencePractice',
  'embeddings.d1.lab': 'evidencePractice',
  'embeddings.d2.lab': 'evidencePractice',
  'vector-search.d1.lab': 'evidencePractice',
  'reranking.d1.lab': 'guidedDemo',
  'reranking.d2.lab': 'evidencePractice',
  'context-eng.d1.lab': 'evidencePractice',
  'production.d2.lab': 'evidencePractice',
}

export function introActivityModeIssues(labs: readonly LabDefinition[]): LabCheckIssue[] {
  const issues: LabCheckIssue[] = []
  const firstById = new Map<string, LabDefinition>()
  for (const lab of labs) if (!firstById.has(lab.id)) firstById.set(lab.id, lab)
  for (const [id, expected] of Object.entries(EXPECTED_INTRO_ACTIVITY_MODES)) {
    const lab = firstById.get(id)
    if (!lab) issues.push({ labId: id, message: `expected introductory activity mode ${expected} is missing` })
    else if (lab.activityMode !== expected) issues.push({ labId: id, message: `activityMode must be ${expected}` })
  }
  for (const lab of labs) {
    if (lab.activityMode !== undefined && !(lab.id in EXPECTED_INTRO_ACTIVITY_MODES)) {
      issues.push({ labId: lab.id, message: `unexpected introductory activity mode ${lab.activityMode}` })
    }
  }
  return issues
}

export function controlGridCardinality(lab: LabDefinition): number {
  return lab.controls.reduce((size, control) => size * control.options.length, 1)
}

/** Enumerate finite authored controls, rejecting grids above the checker bound. */
export function enumerateControlGrid(lab: LabDefinition): LabControlValues[] {
  const count = controlGridCardinality(lab)
  if (!Number.isSafeInteger(count) || count > MAX_CONTROL_GRID) {
    throw new Error(`control grid has ${count} combinations; the limit is ${MAX_CONTROL_GRID}`)
  }
  let combinations: Record<string, LabPrimitive>[] = [{}]
  for (const control of lab.controls) {
    combinations = combinations.flatMap((combination) => control.options.map((option) => ({
      ...combination,
      [control.id]: option.value,
    })))
  }
  return combinations
}

function isDefault(lab: LabDefinition, controls: LabControlValues): boolean {
  return lab.controls.every(({ id }) => Object.is(controls[id], lab.defaults[id]))
}

function otherControlKey(lab: LabDefinition, controls: LabControlValues, omittedId: string): string {
  return lab.controls
    .filter(({ id }) => id !== omittedId)
    .map(({ id }) => `${id}=${valueKey(controls[id] as LabPrimitive)}`)
    .join('|')
}

/** Pure check over evaluator outcomes; defaults must fail and all goals must pass together. */
export function analyzeLabReachability(
  lab: LabDefinition,
  observations: readonly ReachabilityObservation[],
): string[] {
  const issues: string[] = []
  const defaults = observations.find(({ controls }) => isDefault(lab, controls))
  if (!defaults) {
    issues.push('the authored default configuration was not evaluated')
  } else {
    for (const [index, goal] of lab.goals.entries()) {
      const observed = defaults.goals[index]
      if (!observed) issues.push(`default result is missing goal ${goal.metric}`)
    }
    if (defaults.allGoalsMet) issues.push('default configuration already passes every requirement')
  }

  if (!observations.some(({ allGoalsMet }) => allGoalsMet)) {
    issues.push('no finite control configuration passes every authored goal')
  }
  for (const [index, goal] of lab.goals.entries()) {
    const reachable = observations.some(({ goals }) => goals[index]?.metric === goal.metric && goals[index]?.available && goals[index]?.passed)
    if (!reachable) issues.push(`goal ${goal.metric}${goal.scope ? ` (${goal.scope})` : ''} never passes in the finite control grid`)
  }

  for (const control of lab.controls) {
    const byOtherControls = new Map<string, Map<string, Set<string>>>()
    for (const observation of observations) {
      const groupKey = otherControlKey(lab, observation.controls, control.id)
      const optionKey = valueKey(observation.controls[control.id] as LabPrimitive)
      const byOption = byOtherControls.get(groupKey) ?? new Map<string, Set<string>>()
      const signatures = byOption.get(optionKey) ?? new Set<string>()
      signatures.add(observation.visibleSignature)
      byOption.set(optionKey, signatures)
      byOtherControls.set(groupKey, byOption)
    }
    const observable = [...byOtherControls.values()].some((byOption) => {
      const signatures = new Set([...byOption.values()].flatMap((set) => [...set]))
      return signatures.size > 1
    })
    if (!observable) issues.push(`control ${control.id} has no observable effect on the authored query`)
  }
  return issues
}

/** Exhaust finite learner choices independently of system defaults. */
export function analyzeExerciseReachability(exercise: LabExercise): {
  issues: string[]; responseCount: number; passingResponses: LabExerciseResponses[]
} {
  if (!exercise.ready) return { issues: [], responseCount: 1, passingResponses: [] }
  const issues: string[] = []
  if (exercise.tasks.length === 0) issues.push('ready exercise contains no tasks')
  for (const task of exercise.tasks) {
    if (task.acceptedValues.some((value) => !task.options.some((option) => Object.is(value, option.value)))) issues.push(`exercise task ${task.id} accepts an unauthored option`)
    if (task.options.length < 2) issues.push(`exercise task ${task.id} has fewer than two choices`)
    if (task.options.every((option) => task.acceptedValues.some((value) => Object.is(value, option.value)))) issues.push(`exercise task ${task.id} has no incorrect authored choice`)
  }
  try {
    const responses = enumerateExerciseResponses(exercise)
    if (responses.length > MAX_EXERCISE_RESPONSES_PER_QUERY) {
      issues.push(`exercise response grid has ${responses.length} states; the per-query limit is ${MAX_EXERCISE_RESPONSES_PER_QUERY}`)
      return { issues, responseCount: responses.length, passingResponses: [] }
    }
    if (evaluateLabExercise(exercise, {}).allCorrect) issues.push('blank exercise responses already pass')
    const passingResponses = responses.filter((response) => evaluateLabExercise(exercise, response).allCorrect)
    if (passingResponses.length === 0) issues.push('no finite response satisfies the exercise')
    return { issues, responseCount: responses.length, passingResponses }
  } catch (error) {
    issues.push(error instanceof Error ? error.message : String(error))
    return { issues, responseCount: 0, passingResponses: [] }
  }
}

/** Check blank, wrong, right, unchecked, and stale-check states without combining query grids. */
export function analyzePracticeSubmissionReachability(cases: readonly LabInvestigationCase[]): string[] {
  const issues: string[] = []
  if (cases.length === 0) return ['practice submission has no query cases']
  if (new Set(cases.map(({ key }) => key)).size !== cases.length) return ['practice query keys must be unique']

  const currentFingerprint = 'current-practice-state'
  const queryIds = cases.map(({ queryId }) => queryId)
  const correctResponses: Record<string, LabExerciseResponses> = {}
  const wrongResponses: Array<{ key: string; queryId: string; response: LabExerciseResponses }> = []
  for (const entry of cases) {
    const finite = analyzeExerciseReachability(entry.exercise)
    if (finite.issues.length > 0) {
      issues.push(...finite.issues.map((message) => `${entry.queryId}: ${message}`))
      continue
    }
    const correct = finite.passingResponses[0]
    if (!correct) {
      issues.push(`${entry.queryId}: no correct finite practice response exists`)
      continue
    }
    correctResponses[entry.key] = correct
    const wrong = enumerateExerciseResponses(entry.exercise).find((response) => {
      const result = evaluateLabExercise(entry.exercise, response)
      return result.ready && !result.allCorrect
    })
    if (!wrong) {
      issues.push(`${entry.queryId}: no fully answered incorrect practice response exists`)
      continue
    }
    wrongResponses.push({ key: entry.key, queryId: entry.queryId, response: wrong })
  }
  if (Object.keys(correctResponses).length !== cases.length || wrongResponses.length !== cases.length) return issues

  const blank = assessPracticeSubmission(cases, {}, null, currentFingerprint)
  if (blank.canCheck || blank.checked || blank.canShip || blank.answeredQueryIds.length > 0) {
    issues.push('blank practice responses can be checked or shipped')
  }

  const unchecked = assessPracticeSubmission(cases, correctResponses, null, currentFingerprint)
  if (!unchecked.canCheck || unchecked.checked || unchecked.canShip || unchecked.completedQueryIds.length > 0) {
    issues.push('correct practice responses can ship without a current explicit check')
  }

  const stale = assessPracticeSubmission(cases, correctResponses, 'stale-practice-state', currentFingerprint)
  if (!stale.canCheck || stale.checked || stale.canShip || stale.completedQueryIds.length > 0) {
    issues.push('a stale practice check can ship after answers change')
  }

  const checkedCorrect = assessPracticeSubmission(cases, correctResponses, currentFingerprint, currentFingerprint)
  if (!checkedCorrect.canCheck || !checkedCorrect.checked || !checkedCorrect.canShip ||
      checkedCorrect.answeredQueryIds.length !== cases.length || checkedCorrect.completedQueryIds.length !== cases.length) {
    issues.push('a current explicit check of all correct practice responses cannot ship')
  }

  for (const wrong of wrongResponses) {
    const mixed = { ...correctResponses, [wrong.key]: wrong.response }
    const checkedWrong = assessPracticeSubmission(cases, mixed, currentFingerprint, currentFingerprint)
    const expectedCompleted = queryIds.filter((queryId) => queryId !== wrong.queryId)
    if (!checkedWrong.canCheck || !checkedWrong.checked || checkedWrong.canShip ||
        checkedWrong.completedQueryIds.length !== expectedCompleted.length ||
        checkedWrong.completedQueryIds.some((queryId) => !expectedCompleted.includes(queryId))) {
      issues.push(`${wrong.queryId}: a checked incorrect response can ship or receives completion credit`)
    }
  }
  return issues
}

export interface QueryExerciseObservation {
  queryId: string
  exercise: LabExercise | null
  /** Whether this query has a finite response that also passes all Ship gates. */
  canShip?: boolean
}

export interface QueryExerciseReachability {
  issues: string[]
  responseCountsByQuery: Record<string, number>
  allQueriesReady: boolean
  allQueriesCanShip: boolean
}

const REQUIRED_EXERCISE_KINDS = new Set<LabDefinition['kind']>(['claimHunt', 'trace', 'rewrite', 'order'])

/**
 * Validate each query's finite learner response grid independently. Responses
 * are stored per query, so this deliberately avoids a Cartesian product across
 * query tabs while still requiring every query to have a Ship-capable answer.
 */
export function analyzeQueryExerciseReachability(
  lab: Pick<LabDefinition, 'id' | 'kind' | 'queryIds' | 'activityMode'>,
  observations: readonly QueryExerciseObservation[],
): QueryExerciseReachability {
  const issues: string[] = []
  const responseCountsByQuery: Record<string, number> = {}
  let allQueriesReady = true
  let allQueriesCanShip = true
  const byQuery = new Map(observations.map((observation) => [observation.queryId, observation]))

  for (const queryId of lab.queryIds) {
    const observation = byQuery.get(queryId)
    if (!observation) {
      issues.push(`${queryId}: learner exercise was not evaluated`)
      responseCountsByQuery[queryId] = 0
      allQueriesReady = false
      allQueriesCanShip = false
      continue
    }
    if (!observation.exercise) {
      responseCountsByQuery[queryId] = 0
      if (REQUIRED_EXERCISE_KINDS.has(lab.kind) || lab.activityMode === 'evidencePractice') {
        issues.push(`${queryId}: learner exercise is unavailable`)
        allQueriesReady = false
      }
      if (observation.canShip === false) allQueriesCanShip = false
      continue
    }
    if (!observation.exercise.ready) {
      issues.push(`${queryId}: learner exercise is not ready`)
      responseCountsByQuery[queryId] = 0
      allQueriesReady = false
      allQueriesCanShip = false
      continue
    }

    const finite = analyzeExerciseReachability(observation.exercise)
    responseCountsByQuery[queryId] = finite.responseCount
    if (finite.issues.length > 0) {
      issues.push(...finite.issues.map((message) => `${queryId}: ${message}`))
      allQueriesReady = false
      allQueriesCanShip = false
    }
    const canShip = observation.canShip ?? finite.passingResponses.length > 0
    if (!canShip) allQueriesCanShip = false
  }

  return { issues, responseCountsByQuery, allQueriesReady, allQueriesCanShip }
}

function scoreProjection(lab: LabDefinition, result: LabEvaluation): unknown[] {
  return result.hits.map((hit) => lab.scoreColumns.map((column) => [column, hit[column as keyof typeof hit] ?? null]))
}

/** Include only fields the authored lab declares, so hidden evaluator fields cannot justify a no-op control. */
export function visibleLabSignature(lab: LabDefinition, result: LabEvaluation): string {
  const signature: Record<string, unknown> = {
    goals: result.goals.map(({ metric, scope, available, actual, passed }) => [metric, scope, available, actual ?? null, passed]),
  }
  if (lab.queryIds.length > 1) {
    signature.queries = result.queries.map((query) => [query.queryId,
      query.goals.map(({ metric, available, actual, passed }) => [metric, available, actual ?? null, passed]),
    ])
  }
  if (lab.resultViews.includes('rankedDocuments')) {
    signature.ranked = result.hits.map((hit) => [hit.id, hit.docId, hit.includedTokens, hit.includedText, hit.retrievalRank, hit.contextRank])
    signature.scores = scoreProjection(lab, result)
  }
  if (result.historyRewrite) {
    signature.history = [result.historyRewrite.case.history, result.historyRewrite.candidate.searchInput]
  }
  if (result.contextDedup) {
    signature.dedup = [result.contextDedup.run.duplicateCopiesRemoved,
      result.contextDedup.run.includedPassages.map((passage) => [passage.chunkId, passage.copyIndex, passage.includedText])]
  }
  if (lab.resultViews.includes('contextOrder')) {
    signature.order = result.hits.map((hit) => [hit.id, hit.retrievalRank, hit.contextRank])
  }
  if (lab.resultViews.includes('recordedAnswer')) {
    signature.answer = result.answer ? [result.answer.recordId, result.answer.text, result.answer.contextDocIds] : null
  }
  if (lab.resultViews.includes('claimLabels')) {
    signature.claims = result.answer?.claims.map((claim) => [claim.id, claim.verifiedLabel, claim.supportAnchor]) ?? null
  }
  if (lab.resultViews.includes('retrievalTrace')) {
    signature.trace = result.retrievalTrace?.map((call) => [call.query, call.hits.map((hit) => [hit.chunkId, hit.docId, hit.score]), call.citedDocId ?? null, call.citedDocFound]) ?? null
    signature.traceDecision = result.retrievalDecision ?? null
  }
  if (lab.resultViews.includes('cacheReplay')) {
    signature.cache = result.cacheReplay?.requests.map((request) => [request.queryId, request.role, request.sourceVersion, request.hit]) ?? null
  }
  if (lab.resultViews.includes('ivfSearch')) {
    signature.ivf = [result.hits.map((hit) => [hit.id, hit.score, hit.meaningScore]), result.ivfSearch ?? null]
  }
  return JSON.stringify(signature)
}

function teachPointIssues(points: readonly TeachingPoint[]): LabCheckIssue[] {
  const issues: LabCheckIssue[] = []
  const ids = new Set<string>()
  for (const point of points) {
    if (ids.has(point.id)) issues.push({ message: `teaching point id ${point.id} is duplicated` })
    ids.add(point.id)
    const lesson = lessons.find(({ worldId, depth }) => worldId === point.worldId && depth === point.depth)
    const panel = lesson?.panels[point.panelIndex]
    if (!panel) {
      issues.push({ message: `teaching point ${point.id} does not resolve to a teach panel` })
      continue
    }
    const body = panel.body.toLocaleLowerCase()
    if (!body.includes(point.term.toLocaleLowerCase())) issues.push({ message: `teaching point ${point.id} term is absent from its panel` })
    if (!body.includes(point.gloss.toLocaleLowerCase())) issues.push({ message: `teaching point ${point.id} gloss is absent from its panel` })
  }
  return issues
}

function capabilitiesForTerms(termIds: readonly string[]): {
  controls: Set<string>
  metrics: Set<string>
  scoreColumns: Set<string>
  resultViews: Set<string>
} {
  const points = termIds.flatMap((id) => {
    const point = getTeachingPoint(id)
    return point ? [point] : []
  })
  return {
    controls: new Set(points.flatMap((point) => point.controls ?? [])),
    metrics: new Set(points.flatMap((point) => point.metrics ?? [])),
    scoreColumns: new Set(points.flatMap((point) => point.scoreColumns ?? [])),
    resultViews: new Set(points.flatMap((point) => point.resultViews ?? [])),
  }
}

function teachingIssues(lab: LabDefinition): LabCheckIssue[] {
  const issues: LabCheckIssue[] = []
  const allowance = getTeachingAllowance(lab.worldId, lab.depth)
  const terms = new Set(lab.taughtTerms)
  const declared = capabilitiesForTerms(lab.taughtTerms)
  for (const termId of lab.taughtTerms) {
    const point = getTeachingPoint(termId)
    if (!point) {
      issues.push({ labId: lab.id, message: `taughtTerms references unknown teaching point ${termId}` })
      continue
    }
    if (point.worldId !== lab.worldId || point.depth > lab.depth) {
      issues.push({ labId: lab.id, message: `teaching point ${termId} is not taught by this world and depth` })
    }
  }
  for (const control of lab.controls) {
    if (!allowance.controls.includes(control.id)) issues.push({ labId: lab.id, message: `control ${control.id} appears before its teach panel` })
    if (!declared.controls.has(control.id)) issues.push({ labId: lab.id, message: `taughtTerms omits the teaching point for control ${control.id}` })
  }
  for (const goal of lab.goals) {
    if (!allowance.metrics.includes(goal.metric)) issues.push({ labId: lab.id, message: `metric ${goal.metric} appears before its teach panel` })
    if (!declared.metrics.has(goal.metric)) issues.push({ labId: lab.id, message: `taughtTerms omits the teaching point for metric ${goal.metric}` })
  }
  for (const column of lab.scoreColumns) {
    if (!allowance.scoreColumns.includes(column)) issues.push({ labId: lab.id, message: `score column ${column} appears before its teach panel` })
    if (!declared.scoreColumns.has(column)) issues.push({ labId: lab.id, message: `taughtTerms omits the teaching point for score column ${column}` })
  }
  for (const view of lab.resultViews) {
    if (!allowance.resultViews.includes(view)) issues.push({ labId: lab.id, message: `result view ${view} appears before its teach panel` })
    if (!declared.resultViews.has(view)) issues.push({ labId: lab.id, message: `taughtTerms omits the teaching point for result view ${view}` })
  }
  for (const text of [...lab.hints, ...lab.reveals]) {
    for (const termId of text.taughtTerms) {
      if (!terms.has(termId)) issues.push({ labId: lab.id, message: `hint or reveal uses ${termId} without declaring it in taughtTerms` })
      const point = getTeachingPoint(termId)
      if (!point || point.worldId !== lab.worldId || point.depth > lab.depth) {
        issues.push({ labId: lab.id, message: `hint or reveal uses untaught concept ${termId}` })
      }
    }
  }
  return issues
}

function corpusIssues(lab: LabDefinition, bundles: ReadonlyMap<string, CorpusBundle>): LabCheckIssue[] {
  const issues: LabCheckIssue[] = []
  if (controlGridCardinality(lab) > MAX_CONTROL_GRID) return issues
  for (const configId of new Set(enumerateControlGrid(lab).map((controls) => getCorpusConfigId(controls, CORPUS_CONFIG_IDS)))) {
    if (!configId) {
      issues.push({ labId: lab.id, message: 'a control combination does not map to a real corpus configuration' })
      continue
    }
    const bundle = bundles.get(configId)
    if (!bundle) {
      issues.push({ labId: lab.id, message: `corpus configuration ${configId} is not loaded` })
      continue
    }
    for (const queryId of lab.queryIds) {
      const query = bundle.queries.get(queryId)
      if (!query) {
        issues.push({ labId: lab.id, message: `query ${queryId} is missing from corpus configuration ${configId}` })
        continue
      }
      for (const [index, docId] of query.goldDocIds.entries()) {
        const anchor = query.goldAnchors[index]
        // A real chunk boundary can split an intact source anchor. That is a
        // teaching failure case, not a corrupt label. Reachability below still
        // requires a configuration whose returned chunks contain the evidence.
        const document = bundle.documents.get(docId)
        const found = typeof anchor === 'string' && anchor.length > 0 && document?.text.includes(anchor)
        if (!found) issues.push({ labId: lab.id, message: `query ${queryId} is missing its gold anchor in source document ${docId} in ${configId}` })
        if (![...bundle.chunkRefs.values()].some((ref) => ref.docId === docId)) {
          issues.push({ labId: lab.id, message: `answerable document ${docId} has no indexed chunks in ${configId}` })
        }
      }
    }
  }
  return issues
}

function recordingIssues(lab: LabDefinition, bundles: ReadonlyMap<string, CorpusBundle>): LabCheckIssue[] {
  const issues: LabCheckIssue[] = []
  const control = lab.controls.find(({ id }) => id === 'queryMode')
  if (!control) return issues
  const bundle = bundles.values().next().value as CorpusBundle | undefined
  if (!bundle) return [{ labId: lab.id, message: 'no corpus bundle is loaded for recorded-result validation' }]
  for (const option of control.options) {
    if (typeof option.value !== 'string') continue
    const mode = option.value
    if (mode === 'raw') continue
    for (const queryId of lab.queryIds) {
      if (mode === 'rewrite' || mode === 'hyde' || mode === 'multi_query') {
        const matching = [...bundle.recordedVariants.values()].some((record) => record.queryId === queryId && record.task === mode)
        if (!matching) issues.push({ labId: lab.id, message: `queryMode ${mode} has no recorded variant for ${queryId}` })
      } else {
        const matching = [...bundle.recordedAnswers.values()].some((record) => record.queryId === queryId && record.task === mode)
        if (!matching) issues.push({ labId: lab.id, message: `queryMode ${mode} has no recorded answer for ${queryId}` })
      }
    }
  }
  return issues
}

function responsePassesShip(
  lab: LabDefinition,
  controls: LabControlValues,
  result: LabEvaluation,
  exercise: LabExercise,
  response: LabExerciseResponses,
  bundle: CorpusBundle,
  bundles: ReadonlyMap<string, CorpusBundle>,
): boolean {
  if (lab.activityMode === 'evidencePractice') {
    const practiceCase: LabInvestigationCase = { queryId: result.queryId, key: result.queryId, exercise }
    const checked = assessPracticeSubmission(
      [practiceCase],
      { [practiceCase.key]: response },
      'checked-current-response',
      'checked-current-response',
    )
    if (!checked.canShip) return false
  }
  const ordering = exercise.tasks.find((task) => task.id === 'context-order')?.options.find((option) => option.value === response['context-order'])
  if (ordering && lab.resultViews.includes('recordedAnswer') && ordering.value !== controls.contextOrder) return false
  if (!ordering?.contextOrderIds || lab.resultViews.includes('recordedAnswer')) return result.allGoalsMet
  const reordered = evaluateLab({
    lab,
    controls,
    queryId: result.queryId,
    bundle,
    bundles,
    options: { contextOrderIds: ordering.contextOrderIds },
  })
  return reordered.availability.status === 'ready' && reordered.allGoalsMet
}

function evaluationIssues(
  lab: LabDefinition,
  bundles: ReadonlyMap<string, CorpusBundle>,
): LabCheckIssue[] {
  const controlCount = controlGridCardinality(lab)
  if (!Number.isSafeInteger(controlCount) || controlCount > MAX_CONTROL_GRID) {
    return [{ labId: lab.id, message: `control grid has ${controlCount} combinations; keep each lab under ${MAX_CONTROL_GRID}` }]
  }
  const grid = enumerateControlGrid(lab)
  const fallback = bundles.get('tokens-512-o0') ?? bundles.values().next().value as CorpusBundle | undefined
  if (!fallback) return [{ labId: lab.id, message: 'no real corpus bundles are loaded' }]
  const observations: ReachabilityObservation[] = []
  let hasSharedShipConfiguration = false

  for (const controls of grid) {
    const configId = getCorpusConfigId(controls, CORPUS_CONFIG_IDS)
    const bundle = configId ? bundles.get(configId) : undefined
    if (!bundle) {
      observations.push({ controls, goals: [], allGoalsMet: false, visibleSignature: 'unavailable-corpus' })
      continue
    }

    const perQuery: QueryExerciseObservation[] = []
    const querySignatures: unknown[] = []
    let visibleGoals: ReachabilityGoalObservation[] = []
    for (const queryId of lab.queryIds) {
      const result = evaluateLab({ lab, controls, queryId, bundle, bundles })
      if (result.availability.status !== 'ready') {
        return [{ labId: lab.id, message: `${JSON.stringify(controls)} is unavailable for ${queryId}: ${result.availability.reason ?? 'unknown evaluator error'}` }]
      }
      for (const warning of result.warnings) {
        if (/no recorded (?:answer|variant)|no rerank scores|unavailable/i.test(warning)) {
          return [{ labId: lab.id, message: `${JSON.stringify(controls)} uses unavailable data for ${queryId}: ${warning}` }]
        }
      }
      if (controls.rerank === true) {
        const requestedDepth = typeof controls.rerankDepth === 'number' ? Math.max(1, Math.floor(controls.rerankDepth)) : result.hits.length
        const expectedScoredCandidates = Math.min(requestedDepth, result.hits.length)
        const scoredCandidates = result.hits.filter((hit) => typeof hit.rerankScore === 'number').length
        if (scoredCandidates < expectedScoredCandidates) {
          return [{ labId: lab.id, message: `${JSON.stringify(controls)} reranks ${queryId} but only ${scoredCandidates} of ${expectedScoredCandidates} candidates have real rerank scores` }]
        }
      }
      for (const [index, goalResult] of result.goals.entries()) {
        const goal = lab.goals[index]
        if (goalResult.available && goal && goalResult.evidence.origin !== goal.evidence) {
          return [{ labId: lab.id, message: `goal ${goal.metric} declares ${goal.evidence} evidence but evaluator reports ${goalResult.evidence.origin} for ${queryId}` }]
        }
      }
      if (queryId === lab.queryIds[0]) {
        visibleGoals = result.goals.map(({ metric, available, passed }) => ({ metric, available, passed }))
      }

      const exercise = getLabExercise(lab, result, bundle)
      let canShip = result.allGoalsMet
      let exerciseSignature: unknown = null
      if (exercise) {
        const finite = analyzeExerciseReachability(exercise)
        if (finite.issues.length) return finite.issues.map((message) => ({ labId: lab.id, message: `${queryId}: ${message}` }))
        canShip = finite.passingResponses.some((response) => responsePassesShip(lab, controls, result, exercise, response, bundle, bundles))
        exerciseSignature = [exercise.kind, exercise.ready, exercise.tasks.map((task) => [
          task.id, task.prompt, task.options, task.acceptedValues, task.contextOrderIds, task.evidence ?? null,
        ])]
      }
      if (!result.allGoalsMet && !exercise?.tasks.some((task) => task.id === 'context-order')) canShip = false
      perQuery.push({ queryId, exercise, canShip })
      querySignatures.push([queryId, visibleLabSignature(lab, result), exerciseSignature])
    }

    if (lab.activityMode === 'evidencePractice') {
      const practiceCases = perQuery.flatMap(({ queryId, exercise }) => exercise
        ? [{ queryId, key: queryId, exercise }]
        : [])
      const practiceIssues = analyzePracticeSubmissionReachability(practiceCases)
      if (practiceIssues.length > 0) {
        return practiceIssues.map((message) => ({ labId: lab.id, message: `${JSON.stringify(controls)}: ${message}` }))
      }
    }

    const finiteQueries = analyzeQueryExerciseReachability(lab, perQuery)
    const unusableForThisConfiguration = finiteQueries.issues.filter((message) =>
      /: learner exercise (?:is not ready|is unavailable)$/.test(message),
    )
    const invalidFiniteExercises = finiteQueries.issues.filter((message) =>
      !/: learner exercise (?:is not ready|is unavailable)$/.test(message),
    )
    if (invalidFiniteExercises.length) {
      return invalidFiniteExercises.map((message) => ({ labId: lab.id, message }))
    }
    const controlsCanShipEveryQuery = finiteQueries.allQueriesReady && finiteQueries.allQueriesCanShip
    if (controlsCanShipEveryQuery) hasSharedShipConfiguration = true
    const signature = JSON.stringify(querySignatures)
    const goals = controlsCanShipEveryQuery
      ? visibleGoals.map((goal) => ({ ...goal, available: true, passed: true }))
      : visibleGoals
    if (isDefault(lab, controls) && perQuery.some(({ exercise }) => exercise?.ready) && unusableForThisConfiguration.length === 0) {
      observations.push({ controls, goals, allGoalsMet: false, visibleSignature: signature })
    }
    observations.push({
      controls,
      goals,
      allGoalsMet: controlsCanShipEveryQuery,
      visibleSignature: signature,
    })
  }

  const issues = analyzeLabReachability(lab, observations).map((message) => ({ labId: lab.id, message }))
  if (!hasSharedShipConfiguration) {
    issues.push({ labId: lab.id, message: 'no shared control configuration has correct finite responses for every query and passes all Ship goals' })
  }
  return issues
}

function introductoryDemoIssues(lab: LabDefinition, bundles: ReadonlyMap<string, CorpusBundle>): LabCheckIssue[] {
  if (lab.activityMode !== 'guidedDemo') return []
  const configId = getCorpusConfigId(lab.defaults, CORPUS_CONFIG_IDS)
  const bundle = configId ? bundles.get(configId) : undefined
  if (!bundle) return [{ labId: lab.id, message: `guided demo corpus ${configId ?? '(default)'} is not loaded` }]
  const demo = buildIntroDemo(lab, bundle)
  if (!demo) return [{ labId: lab.id, message: 'guided demo has no public two-step demonstration' }]
  const issues: LabCheckIssue[] = []
  if (demo.steps.length !== 2 || demo.steps[0]?.id !== 'baseline' || demo.steps[1]?.id !== 'changed') {
    issues.push({ labId: lab.id, message: 'guided demo steps must be baseline followed by changed' })
  }
  for (const step of demo.steps) {
    if (!step.ready) issues.push({ labId: lab.id, message: `${step.id} guided demo artifact is incomplete or unavailable` })
  }
  const states: readonly (readonly IntroDemoStepId[])[] = [
    [],
    ['baseline'],
    ['changed'],
    ['baseline', 'changed'],
  ]
  for (const visited of states) {
    const expected = demo.steps.every((step) => step.ready) && visited.length === 2
    if (canContinueIntroDemo(demo, visited) !== expected) {
      issues.push({ labId: lab.id, message: `guided demo completion is incorrect for visited steps ${visited.join(',') || '(none)'}` })
    }
  }
  return issues
}

/** Validate coverage, teaching gates, real artifacts, and finite-grid reachability. */
export function checkLabs(labs: readonly LabDefinition[], bundles: ReadonlyMap<string, CorpusBundle>): LabCheckIssue[] {
  const issues = [...introActivityModeIssues(labs), ...teachPointIssues(TEACHING_POINTS)]
  const lessonLevels = lessons.map(({ worldId, depth }) => `${worldId}.d${depth}`).sort()
  const labLevels = labs.map(({ worldId, depth }) => `${worldId}.d${depth}`).sort()
  for (const level of lessonLevels) {
    if (!labLevels.includes(level)) issues.push({ message: `missing lab for ${level}` })
  }
  for (const duplicate of labLevels.filter((level, index) => labLevels.indexOf(level) !== index)) {
    issues.push({ message: `multiple labs are authored for ${duplicate}` })
  }
  const ids = new Set<string>()
  for (const lab of labs) {
    if (ids.has(lab.id)) issues.push({ labId: lab.id, message: 'lab id is duplicated' })
    ids.add(lab.id)
    issues.push(...teachingIssues(lab), ...corpusIssues(lab, bundles), ...recordingIssues(lab, bundles), ...evaluationIssues(lab, bundles), ...introductoryDemoIssues(lab, bundles))
  }
  return issues
}

async function loadBundles(): Promise<Map<string, CorpusBundle>> {
  const publicManifest = JSON.parse(await readFile(resolve('public/data/manifest.json'), 'utf8')) as {
    files: Record<string, string>
  }
  const sourceFiles: Record<string, string> = {
    'recorded-answers.json': resolve('corpus/recorded-answers.json'),
    'claims.json': resolve('corpus/claims.json'),
  }
  const fetcher = async (url: string): Promise<Response> => {
    const filename = basename(url)
    if (filename === 'manifest.json') {
      const manifest = {
        ...publicManifest,
        files: {
          ...publicManifest.files,
          recordedAnswers: publicManifest.files.recordedAnswers ?? 'recorded-answers.json',
          claims: publicManifest.files.claims ?? 'claims.json',
        },
      }
      return new Response(JSON.stringify(manifest))
    }
    const sourcePath = sourceFiles[filename] ?? resolve('public/data', filename)
    return new Response(await readFile(sourcePath))
  }
  const store = createCorpusStore({ fetcher })
  const bundles = new Map<string, CorpusBundle>()
  for (const configId of CORPUS_CONFIG_IDS) bundles.set(configId, await store.getState().load(configId))
  return bundles
}

async function main(): Promise<void> {
  const bundles = await loadBundles()
  const issues = checkLabs(LABS, bundles)
  const feedBundle = await loadFeedLabBundle()
  const feedIssues = checkFeedLabBundle(feedBundle)
  issues.push(...feedIssues.map(({ viewerId, message }) => ({ labId: `x-feed/${viewerId}`, message })))
  if (issues.length > 0) {
    for (const issue of issues) console.error(`${issue.labId ? `[${issue.labId}] ` : ''}${issue.message}`)
    process.exitCode = 1
    return
  }
  console.log(`Validated ${LABS.length} labs across ${lessons.length} taught levels against ${bundles.size} real corpus configurations and ${feedBundle.viewers.length} synthetic feed personas.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
