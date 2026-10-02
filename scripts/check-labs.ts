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
const feedEmbeddingSchema = z.object({
  schemaVersion: z.literal(2),
  encoding: z.literal('float32-le'),
  model: z.string().min(1),
  revision: z.string().min(1),
  dimension: z.number().int().positive(),
  normalization: z.literal('mean-l2'),
  postIds: z.array(z.string().min(1)),
  viewerIds: z.array(z.string().min(1)),
  byteLength: z.number().int().positive(),
})

export interface FeedLabBundle {
  corpus: FeedCorpus
  embeddings: FeedEmbeddingBundle
  viewers: FeedViewer[]
  asOf: string
}

async function readFeedJson(name: string): Promise<unknown> {
  return JSON.parse(await readFile(resolve('corpus/feed', name), 'utf8')) as unknown
}

/** Load the exact authored feed artifacts used by the browser lab. */
export async function loadFeedLabBundle(): Promise<FeedLabBundle> {
  const [postsFile, accountsFile, viewersFile, embeddingsFile, embeddingBytes] = await Promise.all([
    readFeedJson('posts.json'),
    readFeedJson('accounts.json'),
    readFeedJson('viewers.json'),
    readFeedJson('embeddings.json'),
    readFile(resolve('corpus/feed/embeddings.f32.bin')),
  ])
  const posts = z.object({ schemaVersion: z.literal(1), posts: z.array(feedPostSchema) }).parse(postsFile).posts
  const accounts = z.object({ schemaVersion: z.literal(1), accounts: z.array(feedAccountSchema) }).parse(accountsFile).accounts
  const viewerData = z.object({
    schemaVersion: z.literal(1),
    asOf: z.string().datetime(),
    viewers: z.array(feedViewerSchema).min(1),
  }).parse(viewersFile)
  const metadata = feedEmbeddingSchema.parse(embeddingsFile)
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

/** Enumerate only the finite options authored on a single lab. */
export function enumerateControlGrid(lab: LabDefinition): LabControlValues[] {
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
    for (const goal of lab.goals) {
      const observed = defaults.goals.find((candidate) => candidate.metric === goal.metric)
      if (!observed) issues.push(`default result is missing goal ${goal.metric}`)
      else if (observed.passed) issues.push(`default goal ${goal.metric} already passes`)
    }
  }

  if (!observations.some(({ allGoalsMet }) => allGoalsMet)) {
    issues.push('no finite control configuration passes every authored goal')
  }
  for (const goal of lab.goals) {
    const reachable = observations.some(({ goals }) => goals.some((candidate) => candidate.metric === goal.metric && candidate.available && candidate.passed))
    if (!reachable) issues.push(`goal ${goal.metric} never passes in the finite control grid`)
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

function scoreProjection(lab: LabDefinition, result: LabEvaluation): unknown[] {
  return result.hits.map((hit) => lab.scoreColumns.map((column) => [column, hit[column as keyof typeof hit] ?? null]))
}

/** Include only fields the authored lab declares, so hidden evaluator fields cannot justify a no-op control. */
export function visibleLabSignature(lab: LabDefinition, result: LabEvaluation): string {
  const signature: Record<string, unknown> = {
    goals: result.goals.map(({ metric, available, actual, passed }) => [metric, available, actual ?? null, passed]),
  }
  if (lab.resultViews.includes('rankedDocuments')) {
    signature.ranked = result.hits.map((hit) => [hit.id, hit.docId, hit.includedTokens, hit.includedText, hit.retrievalRank, hit.contextRank])
    signature.scores = scoreProjection(lab, result)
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
    signature.ivf = result.hits.map((hit) => [hit.id, hit.score, hit.meaningScore])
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
        const found = [...bundle.chunkRefs.values()].some((ref) => {
          if (ref.docId !== docId) return false
          const chunk = bundle.data.documents.find(({ id }) => id === ref.id)
          return anchor !== undefined && (chunk?.text.includes(anchor) ?? false)
        })
        if (!found) issues.push({ labId: lab.id, message: `query ${queryId} is missing its gold anchor for answerable document ${docId} in ${configId}` })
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

function evaluationIssues(
  lab: LabDefinition,
  bundles: ReadonlyMap<string, CorpusBundle>,
): LabCheckIssue[] {
  const grid = enumerateControlGrid(lab)
  if (grid.length > 1_000) return [{ labId: lab.id, message: `control grid has ${grid.length} combinations; keep each lab under 1,000` }]
  const fallback = bundles.get('tokens-512-o0') ?? bundles.values().next().value as CorpusBundle | undefined
  if (!fallback) return [{ labId: lab.id, message: 'no real corpus bundles are loaded' }]
  const observations: ReachabilityObservation[] = []
  for (const controls of grid) {
    const configId = getCorpusConfigId(controls, CORPUS_CONFIG_IDS)
    const bundle = configId ? bundles.get(configId) : undefined
    if (!bundle) {
      observations.push({ controls, goals: [], allGoalsMet: false, visibleSignature: 'unavailable-corpus' })
      continue
    }
    const result = evaluateLab({ lab, controls, queryId: lab.queryIds[0] ?? '', bundle, bundles })
    if (result.availability.status !== 'ready') {
      return [{ labId: lab.id, message: `${JSON.stringify(controls)} is unavailable: ${result.availability.reason ?? 'unknown evaluator error'}` }]
    }
    for (const warning of result.warnings) {
      if (/no recorded (?:answer|variant)|no rerank scores|unavailable/i.test(warning)) {
        return [{ labId: lab.id, message: `${JSON.stringify(controls)} uses unavailable data: ${warning}` }]
      }
    }
    if (controls.rerank === true) {
      const requestedDepth = typeof controls.rerankDepth === 'number' ? Math.max(1, Math.floor(controls.rerankDepth)) : result.hits.length
      const expectedScoredCandidates = Math.min(requestedDepth, result.hits.length)
      const scoredCandidates = result.hits.filter((hit) => typeof hit.rerankScore === 'number').length
      if (scoredCandidates < expectedScoredCandidates) {
        return [{ labId: lab.id, message: `${JSON.stringify(controls)} enables reranking but only ${scoredCandidates} of ${expectedScoredCandidates} candidates have real rerank scores` }]
      }
    }
    for (const goalResult of result.goals) {
      const goal = lab.goals.find(({ metric }) => metric === goalResult.metric)
      if (goalResult.available && goal && goalResult.evidence.origin !== goal.evidence) {
        return [{ labId: lab.id, message: `goal ${goal.metric} declares ${goal.evidence} evidence but evaluator reports ${goalResult.evidence.origin}` }]
      }
    }
    observations.push({
      controls,
      goals: result.goals.map(({ metric, available, passed }) => ({ metric, available, passed })),
      allGoalsMet: result.allGoalsMet,
      visibleSignature: visibleLabSignature(lab, result),
    })
  }
  return analyzeLabReachability(lab, observations).map((message) => ({ labId: lab.id, message }))
}

/** Validate coverage, teaching gates, real artifacts, and finite-grid reachability. */
export function checkLabs(labs: readonly LabDefinition[], bundles: ReadonlyMap<string, CorpusBundle>): LabCheckIssue[] {
  const issues = teachPointIssues(TEACHING_POINTS)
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
    issues.push(...teachingIssues(lab), ...corpusIssues(lab, bundles), ...recordingIssues(lab, bundles), ...evaluationIssues(lab, bundles))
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
