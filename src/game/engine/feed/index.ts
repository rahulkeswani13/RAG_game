import type {
  FeedControls,
  FeedCorpus,
  FeedEmbeddingBundle,
  FeedFilterReason,
  FeedGoal,
  FeedGoalResult,
  FeedMetricValues,
  FeedPost,
  FeedRemovedCandidate,
  FeedResult,
  FeedRunInput,
  FeedScoredPost,
  FeedSignals,
  FeedSource,
  FeedSourceCandidate,
  FeedViewer,
} from './types'

export type {
  FeedAccount,
  FeedControls,
  FeedCorpus,
  FeedEmbeddingBundle,
  FeedFilterReason,
  FeedGoal,
  FeedGoalMetric,
  FeedGoalResult,
  FeedMetricValues,
  FeedPost,
  FeedRemovedCandidate,
  FeedResult,
  FeedRunInput,
  FeedScoredPost,
  FeedSignals,
  FeedSource,
  FeedSourceCandidate,
  FeedViewer,
  FeedWeights,
} from './types'

export interface FeedControlOptions {
  sourceMix: readonly number[]
  ageWindowHours: readonly number[]
  weights: {
    topic: readonly number[]
    recency: readonly number[]
    authorAffinity: readonly number[]
  }
  diversity: readonly boolean[]
  lambda: readonly number[]
  k: readonly number[]
}

/** Coarse finite grid used by the build-time reachability checker. */
export const FEED_CONTROL_OPTIONS: FeedControlOptions = {
  sourceMix: [0.25, 0.5, 0.75],
  ageWindowHours: [72, 168],
  weights: {
    topic: [0.25, 0.75],
    recency: [0.25, 0.75],
    authorAffinity: [0.25, 0.75],
  },
  diversity: [false, true],
  lambda: [0.2, 0.8],
  k: [10, 15],
}

export const DEFAULT_FEED_CONTROLS: FeedControls = {
  sourceMix: 0.25,
  ageWindowHours: 72,
  weights: { topic: 0.25, recency: 0.25, authorAffinity: 0.25 },
  diversity: false,
  lambda: 0.2,
  k: 10,
}

const SOURCE_CANDIDATE_BUDGET = 80
const METRICS_PRECISION = 1e-9

function assertFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) throw new Error(`Feed ${name} must be a finite number`)
}

function validateControls(controls: FeedControls): void {
  assertFinite('source mix', controls.sourceMix)
  if (controls.sourceMix < 0 || controls.sourceMix > 1) throw new Error('Feed source mix must be between 0 and 1')
  assertFinite('age window', controls.ageWindowHours)
  if (controls.ageWindowHours <= 0) throw new Error('Feed age window must be greater than 0 hours')
  for (const [name, weight] of Object.entries(controls.weights)) {
    assertFinite(`${name} weight`, weight)
    if (weight < 0) throw new Error(`Feed ${name} weight cannot be negative`)
  }
  assertFinite('MMR lambda', controls.lambda)
  if (controls.lambda < 0 || controls.lambda > 1) throw new Error('Feed MMR lambda must be between 0 and 1')
  if (!Number.isInteger(controls.k) || controls.k <= 0) throw new Error('Feed top-k must be a positive integer')
}

function validateCorpus(corpus: FeedCorpus): Map<string, FeedPost> {
  const accounts = new Set<string>()
  for (const account of corpus.accounts) {
    if (accounts.has(account.id)) throw new Error(`Feed corpus contains duplicate account id ${account.id}`)
    accounts.add(account.id)
  }
  const posts = new Map<string, FeedPost>()
  for (const post of corpus.posts) {
    if (posts.has(post.id)) throw new Error(`Feed corpus contains duplicate post id ${post.id}`)
    if (!accounts.has(post.authorId)) throw new Error(`Feed post ${post.id} references missing account ${post.authorId}`)
    if (!Number.isFinite(Date.parse(post.createdAt))) throw new Error(`Feed post ${post.id} has an invalid createdAt timestamp`)
    posts.set(post.id, post)
  }
  return posts
}

function validateEmbeddings(embeddings: FeedEmbeddingBundle, corpus: FeedCorpus, viewer: FeedViewer): void {
  if (embeddings.schemaVersion !== 1) throw new Error('Feed embedding bundle has an unsupported schema version')
  if (embeddings.model.trim().length === 0) throw new Error('Feed embedding model must be named')
  if (embeddings.revision.trim().length === 0) throw new Error('Feed embedding revision must be named')
  if (!Number.isInteger(embeddings.dimension) || embeddings.dimension <= 0) {
    throw new Error('Feed embedding dimension must be a positive integer')
  }
  if (embeddings.normalization !== 'mean-l2') throw new Error('Feed embeddings must use mean pooling with L2 normalization')

  const validateVector = (id: string, vector: ArrayLike<number> | undefined, kind: string): void => {
    if (!vector) throw new Error(`Feed embedding bundle is missing vector for ${kind} ${id}`)
    if (vector.length !== embeddings.dimension) {
      throw new Error(`Feed ${kind} ${id} has dimension ${vector.length}; expected ${embeddings.dimension}`)
    }
    for (let index = 0; index < vector.length; index += 1) {
      if (!Number.isFinite(vector[index])) throw new Error(`Feed ${kind} ${id} vector contains a non-finite value`)
    }
  }

  validateVector(viewer.id, embeddings.viewerVectors[viewer.id], 'viewer')
  for (const post of corpus.posts) validateVector(post.id, embeddings.postVectors[post.id], 'post')
}

function cosineSimilarity(left: ArrayLike<number>, right: ArrayLike<number>): number {
  let dot = 0
  let leftMagnitude = 0
  let rightMagnitude = 0
  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index] ?? 0
    const rightValue = right[index] ?? 0
    dot += leftValue * rightValue
    leftMagnitude += leftValue * leftValue
    rightMagnitude += rightValue * rightValue
  }
  if (leftMagnitude === 0 || rightMagnitude === 0) return 0
  return dot / Math.sqrt(leftMagnitude * rightMagnitude)
}

function sourceCandidates(input: FeedRunInput, posts: ReadonlyMap<string, FeedPost>): FeedSourceCandidate[] {
  const { corpus, embeddings, viewer, controls } = input
  const followedLimit = Math.round(SOURCE_CANDIDATE_BUDGET * controls.sourceMix)
  const nearestLimit = SOURCE_CANDIDATE_BUDGET - followedLimit
  const accounts = new Map(corpus.accounts.map((account) => [account.id, account]))
  const selected = new Map<string, { sources: Set<FeedSource>; nearestSimilarity?: number }>()

  const followed = corpus.posts
    .filter(({ authorId }) => viewer.follows.includes(authorId))
    .map((post, index) => ({ post, index, createdAt: Date.parse(post.createdAt) }))
    .sort((left, right) => right.createdAt - left.createdAt || left.index - right.index)
    .slice(0, followedLimit)
  for (const { post } of followed) selected.set(post.id, { sources: new Set(['followed-recency']) })

  const viewerVector = embeddings.viewerVectors[viewer.id]!
  const nearest = corpus.posts
    .map((post, index) => ({
      post,
      index,
      similarity: cosineSimilarity(viewerVector, embeddings.postVectors[post.id]!),
    }))
    .sort((left, right) => right.similarity - left.similarity || left.index - right.index)
    .slice(0, nearestLimit)
  for (const { post, similarity } of nearest) {
    const candidate = selected.get(post.id) ?? { sources: new Set<FeedSource>() }
    candidate.sources.add('embedding-nearest')
    candidate.nearestSimilarity = similarity
    selected.set(post.id, candidate)
  }

  return [...selected.entries()].flatMap(([id, candidate]) => {
    const post = posts.get(id)
    if (!post) return []
    const account = accounts.get(post.authorId)
    if (!account) throw new Error(`Feed post ${post.id} references missing account ${post.authorId}`)
    return [{
      post,
      account,
      sources: (['followed-recency', 'embedding-nearest'] as const).filter((source) => candidate.sources.has(source)),
      ...(candidate.nearestSimilarity === undefined ? {} : { nearestSimilarity: candidate.nearestSimilarity }),
    }]
  })
}

function filterCandidates(
  candidates: readonly FeedSourceCandidate[],
  viewer: FeedViewer,
  ageWindowHours: number,
  nowMs: number,
): { eligible: FeedSourceCandidate[]; removed: FeedRemovedCandidate[]; filterCounts: Record<FeedFilterReason, number> } {
  const seenPosts = new Set(viewer.engagedPostIds)
  const eligible: FeedSourceCandidate[] = []
  const removed: FeedRemovedCandidate[] = []
  const filterCounts: Record<FeedFilterReason, number> = { 'age-window': 0, seen: 0, 'subscriber-access': 0 }
  const maxAgeMs = ageWindowHours * 60 * 60 * 1000

  for (const candidate of candidates) {
    const ageMs = Math.max(0, nowMs - Date.parse(candidate.post.createdAt))
    let reason: FeedFilterReason | undefined
    if (ageMs > maxAgeMs) reason = 'age-window'
    else if (seenPosts.has(candidate.post.id)) reason = 'seen'
    else if (candidate.post.subscriberOnly && !viewer.subscriber) reason = 'subscriber-access'

    if (reason) {
      filterCounts[reason] += 1
      removed.push({ ...candidate, reason })
    } else {
      eligible.push(candidate)
    }
  }
  return { eligible, removed, filterCounts }
}

function scoreCandidate(
  candidate: FeedSourceCandidate,
  viewer: FeedViewer,
  controls: FeedControls,
  nowMs: number,
): FeedScoredPost {
  const maxAgeMs = controls.ageWindowHours * 60 * 60 * 1000
  const ageMs = Math.max(0, nowMs - Date.parse(candidate.post.createdAt))
  const interests = new Set(viewer.interests.map((interest) => interest.toLocaleLowerCase()))
  const signals: FeedSignals = {
    topic: interests.has(candidate.post.topic.toLocaleLowerCase()) ? 1 : 0,
    recency: Math.max(0, 1 - ageMs / maxAgeMs),
    authorAffinity: viewer.engagedAuthorIds.includes(candidate.post.authorId)
      ? 1
      : viewer.follows.includes(candidate.post.authorId) ? 0.6 : 0,
  }
  const totalWeight = controls.weights.topic + controls.weights.recency + controls.weights.authorAffinity
  const score = totalWeight === 0
    ? 0
    : (signals.topic * controls.weights.topic
      + signals.recency * controls.weights.recency
      + signals.authorAffinity * controls.weights.authorAffinity) / totalWeight
  return { ...candidate, signals, score }
}

function metricsFor(posts: readonly FeedScoredPost[], viewer: FeedViewer): FeedMetricValues {
  const topicCounts: Record<string, number> = {}
  let followed = 0
  let subscriberOnlyCount = 0
  for (const { post } of posts) {
    topicCounts[post.topic] = (topicCounts[post.topic] ?? 0) + 1
    if (viewer.follows.includes(post.authorId)) followed += 1
    if (post.subscriberOnly) subscriberOnlyCount += 1
  }
  return {
    topicCount: Object.keys(topicCounts).length,
    topicCounts,
    followedShare: posts.length === 0 ? 0 : followed / posts.length,
    subscriberOnlyCount,
    topK: posts.length,
  }
}

function applyMmr(
  candidates: readonly FeedScoredPost[],
  embeddings: FeedEmbeddingBundle,
  lambda: number,
  k: number,
): FeedScoredPost[] {
  const remaining = [...candidates]
  const selected: FeedScoredPost[] = []
  while (remaining.length > 0 && selected.length < k) {
    let bestIndex = 0
    let bestMmr = Number.NEGATIVE_INFINITY
    for (let index = 0; index < remaining.length; index += 1) {
      const candidate = remaining[index]!
      const vector = embeddings.postVectors[candidate.post.id]!
      const redundancy = selected.reduce((maximum, picked) => Math.max(
        maximum,
        cosineSimilarity(vector, embeddings.postVectors[picked.post.id]!),
      ), 0)
      const mmrScore = lambda * candidate.score - (1 - lambda) * redundancy
      if (mmrScore > bestMmr + METRICS_PRECISION) {
        bestIndex = index
        bestMmr = mmrScore
      }
    }
    const [next] = remaining.splice(bestIndex, 1)
    if (!next) break
    selected.push({ ...next, mmrScore: bestMmr })
  }
  return selected
}

/** Run two synthetic candidate sources, eligibility filters, simple weighted scoring, optional MMR, and top-k. */
export function runFeed(input: FeedRunInput): FeedResult {
  validateControls(input.controls)
  const posts = validateCorpus(input.corpus)
  validateEmbeddings(input.embeddings, input.corpus, input.viewer)
  const nowMs = Date.parse(input.asOf)
  if (!Number.isFinite(nowMs)) throw new Error('Feed corpus as-of timestamp must be valid')

  const candidates = sourceCandidates(input, posts)
  const filtered = filterCandidates(candidates, input.viewer, input.controls.ageWindowHours, nowMs)
  const eligible = filtered.eligible
    .map((candidate) => scoreCandidate(candidate, input.viewer, input.controls, nowMs))
    .sort((left, right) => right.score - left.score || left.post.id.localeCompare(right.post.id))
  const ranked = input.controls.diversity
    ? applyMmr(eligible, input.embeddings, input.controls.lambda, input.controls.k)
    : eligible.slice(0, input.controls.k)
  const topPosts = ranked

  return {
    sourceCandidates: candidates,
    removed: filtered.removed,
    eligible,
    ranked,
    topPosts,
    filterCounts: filtered.filterCounts,
    metrics: metricsFor(topPosts, input.viewer),
  }
}

function metricValue(metrics: FeedMetricValues, metric: FeedGoal['metric']): number {
  return metrics[metric]
}

/** Evaluate authored goal-chip thresholds on the actual visible top-k feed. */
export function evaluateFeedGoals(result: FeedResult, goals: readonly FeedGoal[]): FeedGoalResult[] {
  return goals.map((goal) => {
    const actual = metricValue(result.metrics, goal.metric)
    const passed = goal.operator === 'gte'
      ? actual + METRICS_PRECISION >= goal.target
      : actual - METRICS_PRECISION <= goal.target
    return { id: goal.id, label: goal.label, metric: goal.metric, target: goal.target, actual, passed }
  })
}

export function enumerateFeedControlGrid(options: FeedControlOptions = FEED_CONTROL_OPTIONS): FeedControls[] {
  const configurations: FeedControls[] = []
  for (const sourceMix of options.sourceMix) {
    for (const ageWindowHours of options.ageWindowHours) {
      for (const topic of options.weights.topic) {
        for (const recency of options.weights.recency) {
          for (const authorAffinity of options.weights.authorAffinity) {
            for (const diversity of options.diversity) {
              for (const lambda of options.lambda) {
                for (const k of options.k) {
                  configurations.push({
                    sourceMix,
                    ageWindowHours,
                    weights: { topic, recency, authorAffinity },
                    diversity,
                    lambda,
                    k,
                  })
                }
              }
            }
          }
        }
      }
    }
  }
  return configurations
}

export interface FeedReachabilityObservation {
  controls: FeedControls
  goals: readonly FeedGoalResult[]
  allGoalsMet: boolean
  visibleSignature: string
  subscriberAccessSafe: boolean
}

function controlOptionKey(value: number | boolean): string {
  return `${typeof value}:${String(value)}`
}

function controlsMatch(left: FeedControls, right: FeedControls): boolean {
  return left.sourceMix === right.sourceMix
    && left.ageWindowHours === right.ageWindowHours
    && left.weights.topic === right.weights.topic
    && left.weights.recency === right.weights.recency
    && left.weights.authorAffinity === right.weights.authorAffinity
    && left.diversity === right.diversity
    && left.lambda === right.lambda
    && left.k === right.k
}

function controlValues(controls: FeedControls): Readonly<Record<string, number | boolean>> {
  return {
    sourceMix: controls.sourceMix,
    ageWindowHours: controls.ageWindowHours,
    topicWeight: controls.weights.topic,
    recencyWeight: controls.weights.recency,
    authorAffinityWeight: controls.weights.authorAffinity,
    diversity: controls.diversity,
    lambda: controls.lambda,
    k: controls.k,
  }
}

/** Check default failure, individual and joint goal reachability, access safety, and visible control effects. */
export function analyzeFeedReachability(
  viewer: FeedViewer,
  observations: readonly FeedReachabilityObservation[],
): string[] {
  const issues: string[] = []
  const defaults = observations.find(({ controls }) => controlsMatch(controls, DEFAULT_FEED_CONTROLS))
  if (!defaults) {
    issues.push('the authored default feed configuration was not evaluated')
  } else {
    for (const goal of viewer.goals) {
      const observed = defaults.goals.find(({ id }) => id === goal.id)
      if (!observed) issues.push(`default result is missing goal ${goal.id}`)
      else if (observed.passed) issues.push(`default goal ${goal.id} already passes`)
    }
  }

  if (!observations.some(({ allGoalsMet }) => allGoalsMet)) issues.push('no finite control configuration passes every feed goal')
  for (const goal of viewer.goals) {
    if (!observations.some(({ goals }) => goals.some(({ id, passed }) => id === goal.id && passed))) {
      issues.push(`feed goal ${goal.id} never passes in the finite control grid`)
    }
  }
  if (observations.some(({ subscriberAccessSafe }) => !subscriberAccessSafe)) {
    issues.push('a non-subscriber feed includes subscriber-only content')
  }

  const controlKeys = Object.keys(controlValues(DEFAULT_FEED_CONTROLS))
  for (const controlKey of controlKeys) {
    const byOtherControls = new Map<string, Map<string, Set<string>>>()
    for (const observation of observations) {
      const values = controlValues(observation.controls)
      const optionKey = controlOptionKey(values[controlKey] ?? false)
      const otherKey = controlKeys
        .filter((key) => key !== controlKey)
        .map((key) => `${key}=${controlOptionKey(values[key] ?? false)}`)
        .join('|')
      const signatures = byOtherControls.get(otherKey) ?? new Map<string, Set<string>>()
      const valuesForOption = signatures.get(optionKey) ?? new Set<string>()
      valuesForOption.add(observation.visibleSignature)
      signatures.set(optionKey, valuesForOption)
      byOtherControls.set(otherKey, signatures)
    }
    const observable = [...byOtherControls.values()].some((optionsForOthers) => {
      const signatures = new Set([...optionsForOthers.values()].flatMap((values) => [...values]))
      return signatures.size > 1
    })
    if (!observable) issues.push(`feed control ${controlKey} has no observable effect on the authored viewer`)
  }
  return issues
}

/** Evaluate the complete finite grid and return auditable observations plus validation issues. */
export function checkFeedReachability(
  corpus: FeedCorpus,
  embeddings: FeedEmbeddingBundle,
  viewers: readonly FeedViewer[],
  asOf: string,
): { issues: Array<{ viewerId: string; message: string }>; observations: Map<string, FeedReachabilityObservation[]> } {
  const issues: Array<{ viewerId: string; message: string }> = []
  const observations = new Map<string, FeedReachabilityObservation[]>()
  const grid = enumerateFeedControlGrid()
  for (const viewer of viewers) {
    const viewerObservations: FeedReachabilityObservation[] = []
    for (const controls of grid) {
      const result = runFeed({ corpus, embeddings, viewer, controls, asOf })
      const goals = evaluateFeedGoals(result, viewer.goals)
      viewerObservations.push({
        controls,
        goals,
        allGoalsMet: goals.every(({ passed }) => passed),
        visibleSignature: JSON.stringify({
          topPosts: result.topPosts.map(({ post, score, mmrScore }) => [post.id, score, mmrScore ?? null]),
          metrics: result.metrics,
          filterCounts: result.filterCounts,
        }),
        subscriberAccessSafe: viewer.subscriber || result.metrics.subscriberOnlyCount === 0,
      })
    }
    observations.set(viewer.id, viewerObservations)
    issues.push(...analyzeFeedReachability(viewer, viewerObservations).map((message) => ({ viewerId: viewer.id, message })))
  }
  return { issues, observations }
}
