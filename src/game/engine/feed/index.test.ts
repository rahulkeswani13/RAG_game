import { describe, expect, it } from 'vitest'
import { evaluateFeedGoals, runFeed, type FeedControls, type FeedCorpus, type FeedEmbeddingBundle, type FeedViewer } from './index'

const viewer: FeedViewer = {
  id: 'viewer-a',
  label: 'A test viewer',
  profileText: 'Posts about retrieval and system design.',
  interests: ['retrieval', 'systems'],
  follows: ['account-a'],
  engagedPostIds: ['post-seen'],
  engagedAuthorIds: ['account-a'],
  subscriber: false,
  goals: [],
}

const corpus: FeedCorpus = {
  accounts: [
    { id: 'account-a', handle: '@a', displayName: 'A', topics: ['retrieval'] },
    { id: 'account-b', handle: '@b', displayName: 'B', topics: ['systems'] },
  ],
  posts: [
    { id: 'post-followed', authorId: 'account-a', text: 'A retrieval post.', topic: 'retrieval', createdAt: '2026-09-26T11:00:00.000Z', subscriberOnly: false },
    { id: 'post-near', authorId: 'account-b', text: 'A systems post.', topic: 'systems', createdAt: '2026-09-26T10:00:00.000Z', subscriberOnly: false },
    { id: 'post-seen', authorId: 'account-a', text: 'Already read.', topic: 'retrieval', createdAt: '2026-09-26T09:00:00.000Z', subscriberOnly: false },
    { id: 'post-paid', authorId: 'account-b', text: 'Subscriber post.', topic: 'systems', createdAt: '2026-09-26T08:00:00.000Z', subscriberOnly: true },
    { id: 'post-old', authorId: 'account-b', text: 'Old post.', topic: 'systems', createdAt: '2026-09-20T08:00:00.000Z', subscriberOnly: false },
  ],
}

const embeddings: FeedEmbeddingBundle = {
  schemaVersion: 1,
  model: 'test-fixture',
  revision: 'unit-test-only',
  dimension: 2,
  normalization: 'mean-l2',
  viewerVectors: { 'viewer-a': [1, 0] },
  postVectors: {
    'post-followed': [1, 0],
    'post-near': [1, 0],
    'post-seen': [1, 0],
    'post-paid': [0.8, 0.2],
    'post-old': [0, 1],
  },
}

const controls: FeedControls = {
  sourceMix: 0.5,
  ageWindowHours: 72,
  weights: { topic: 1, recency: 0, authorAffinity: 0 },
  diversity: false,
  lambda: 1,
  k: 10,
}

describe('synthetic feed engine', () => {
  it('merges followed-recency and embedding-nearest sources, deduplicates, then applies age, seen, and access filters', () => {
    const result = runFeed({ corpus, embeddings, viewer, controls, asOf: '2026-09-26T12:00:00.000Z' })

    expect(result.sourceCandidates.find(({ post }) => post.id === 'post-followed')?.sources).toEqual(['followed-recency', 'embedding-nearest'])
    expect(result.topPosts.map(({ post }) => post.id)).toEqual(expect.arrayContaining(['post-followed', 'post-near']))
    expect(result.removed.map(({ post, reason }) => [post.id, reason])).toEqual(expect.arrayContaining([
      ['post-seen', 'seen'],
      ['post-paid', 'subscriber-access'],
      ['post-old', 'age-window'],
    ]))
    expect(result.topPosts.some(({ post }) => post.subscriberOnly)).toBe(false)
  })

  it('calculates a documented normalized weighted score from topic match, recency, and author affinity', () => {
    const result = runFeed({
      corpus,
      embeddings,
      viewer,
      controls: { ...controls, weights: { topic: 2, recency: 1, authorAffinity: 1 } },
      asOf: '2026-09-26T12:00:00.000Z',
    })
    const followed = result.topPosts.find(({ post }) => post.id === 'post-followed')

    expect(followed?.signals).toEqual({ topic: 1, recency: 71 / 72, authorAffinity: 1 })
    expect(followed?.score).toBeCloseTo((2 * 1 + 1 * (71 / 72) + 1 * 1) / 4)
  })

  it('uses MMR to trade some relevance for vector diversity before top-k', () => {
    const variedCorpus: FeedCorpus = {
      ...corpus,
      posts: [
        { ...corpus.posts[0]!, id: 'high-1', topic: 'retrieval' },
        { ...corpus.posts[0]!, id: 'high-2', topic: 'retrieval' },
        { ...corpus.posts[0]!, id: 'lower-3', authorId: 'account-b', topic: 'systems' },
      ],
    }
    const variedEmbeddings: FeedEmbeddingBundle = {
      ...embeddings,
      postVectors: { 'high-1': [1, 0], 'high-2': [0.99, 0.01], 'lower-3': [0, 1] },
    }
    const run = (lambda: number) => runFeed({
      corpus: variedCorpus,
      embeddings: variedEmbeddings,
      viewer,
      controls: { ...controls, k: 2, lambda, diversity: true },
      asOf: '2026-09-26T12:00:00.000Z',
    })

    expect(run(1).topPosts.map(({ post }) => post.id)).toEqual(['high-1', 'high-2'])
    expect(run(0.2).topPosts.map(({ post }) => post.id)).toContain('lower-3')
  })

  it('requires complete, finite vectors with matching dimensions and model metadata', () => {
    expect(() => runFeed({
      corpus,
      viewer,
      controls,
      asOf: '2026-09-26T12:00:00.000Z',
      embeddings: { ...embeddings, postVectors: { 'post-followed': [1, 0] } },
    })).toThrow(/missing vector/i)
    expect(() => runFeed({
      corpus,
      viewer,
      controls,
      asOf: '2026-09-26T12:00:00.000Z',
      embeddings: { ...embeddings, postVectors: { ...embeddings.postVectors, 'post-followed': [1, 0, 0] } },
    })).toThrow(/dimension/i)
    expect(() => runFeed({
      corpus,
      viewer,
      controls,
      asOf: '2026-09-26T12:00:00.000Z',
      embeddings: { ...embeddings, model: '' },
    })).toThrow(/model/i)
  })

  it('evaluates goal thresholds against the visible top-k feed', () => {
    const result = runFeed({ corpus, embeddings, viewer, controls, asOf: '2026-09-26T12:00:00.000Z' })
    const goals = [
      { id: 'topics', label: 'At least two topics', metric: 'topicCount' as const, operator: 'gte' as const, target: 2 },
      { id: 'followed', label: 'At least 50% followed', metric: 'followedShare' as const, operator: 'gte' as const, target: 0.5 },
    ]

    expect(evaluateFeedGoals(result, goals)).toEqual([
      { id: 'topics', label: 'At least two topics', metric: 'topicCount', target: 2, actual: 2, passed: true },
      { id: 'followed', label: 'At least 50% followed', metric: 'followedShare', target: 0.5, actual: 0.5, passed: true },
    ])
  })
})
