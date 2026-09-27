export type FeedSource = 'followed-recency' | 'embedding-nearest'
export type FeedGoalMetric = 'topicCount' | 'followedShare' | 'subscriberOnlyCount'

export interface FeedPost {
  id: string
  authorId: string
  text: string
  topic: string
  createdAt: string
  subscriberOnly: boolean
}

export interface FeedAccount {
  id: string
  handle: string
  displayName: string
  topics: string[]
}

export interface FeedGoal {
  id: string
  label: string
  metric: FeedGoalMetric
  operator: 'gte' | 'lte'
  target: number
}

export interface FeedViewer {
  id: string
  label: string
  profileText: string
  interests: string[]
  follows: string[]
  engagedPostIds: string[]
  engagedAuthorIds: string[]
  subscriber: boolean
  goals: FeedGoal[]
}

export interface FeedCorpus {
  posts: readonly FeedPost[]
  accounts: readonly FeedAccount[]
}

/** Precomputed vectors; the browser engine never loads or runs an embedding model. */
export interface FeedEmbeddingBundle {
  schemaVersion: 1
  model: string
  revision: string
  dimension: number
  normalization: 'mean-l2'
  viewerVectors: Readonly<Record<string, ArrayLike<number>>>
  postVectors: Readonly<Record<string, ArrayLike<number>>>
}

export interface FeedWeights {
  topic: number
  recency: number
  authorAffinity: number
}

export interface FeedControls {
  /** Fraction of the fixed 80-candidate source budget allocated to followed accounts. */
  sourceMix: number
  ageWindowHours: number
  weights: FeedWeights
  diversity: boolean
  /** MMR relevance weight, from 0 (diversity only) to 1 (relevance only). */
  lambda: number
  k: number
}

export interface FeedSignals {
  topic: number
  recency: number
  authorAffinity: number
}

export interface FeedSourceCandidate {
  post: FeedPost
  account: FeedAccount
  sources: FeedSource[]
  nearestSimilarity?: number
}

export type FeedFilterReason = 'age-window' | 'seen' | 'subscriber-access'

export interface FeedRemovedCandidate extends FeedSourceCandidate {
  reason: FeedFilterReason
}

export interface FeedScoredPost extends FeedSourceCandidate {
  signals: FeedSignals
  /** Weighted mean of the three simple synthetic signals, in [0, 1]. */
  score: number
  /** MMR selection value; present only when diversity reranking is enabled. */
  mmrScore?: number
}

export interface FeedMetricValues {
  topicCount: number
  topicCounts: Readonly<Record<string, number>>
  followedShare: number
  subscriberOnlyCount: number
  topK: number
}

export interface FeedGoalResult {
  id: string
  label: string
  metric: FeedGoalMetric
  target: number
  actual: number
  passed: boolean
}

export interface FeedResult {
  sourceCandidates: FeedSourceCandidate[]
  removed: FeedRemovedCandidate[]
  /** Eligible posts sorted by the weighted synthetic score before diversity reranking. */
  eligible: FeedScoredPost[]
  /** Final top-k in visible order, including MMR order when enabled. */
  ranked: FeedScoredPost[]
  topPosts: FeedScoredPost[]
  filterCounts: Record<FeedFilterReason, number>
  metrics: FeedMetricValues
}

export interface FeedRunInput {
  corpus: FeedCorpus
  embeddings: FeedEmbeddingBundle
  viewer: FeedViewer
  controls: FeedControls
  asOf: string
}
