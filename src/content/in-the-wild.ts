/** Claims and links checked against this immutable X source snapshot on 2026-09-26. */
export const X_SOURCE = {
  repo: 'xai-org/x-algorithm',
  sha: '4c5cfe8f07f1c76d4f04277e803f20e6039f5191',
  checkedAt: '2026-09-26',
  license: 'Apache License 2.0',
  attribution: 'Source: xai-org/x-algorithm, Apache License 2.0.',
  disclaimer: 'Not affiliated with or endorsed by X Corp.',
} as const

const SOURCE_BASE = `https://github.com/${X_SOURCE.repo}/blob/${X_SOURCE.sha}`

export function xSourceUrl(repoPath: string, line?: number): string {
  if (!/^[a-zA-Z0-9_./-]+$/.test(repoPath) || repoPath.startsWith('/') || repoPath.includes('..')) {
    throw new Error(`Invalid X source path: ${repoPath}`)
  }
  if (line !== undefined && (!Number.isInteger(line) || line < 1)) {
    throw new Error(`Invalid X source line: ${line}`)
  }
  return `${SOURCE_BASE}/${repoPath}${line === undefined ? '' : `#L${line}`}`
}

export interface InTheWildCallout {
  id: string
  worldId: string
  depth: number
  title: string
  body: string
  repoPath: string
  sourceLine?: number
  sha: string
  ragMapping: string
  sourceUrl: string
}

function callout(input: Omit<InTheWildCallout, 'sha' | 'sourceUrl'>): InTheWildCallout {
  return { ...input, sha: X_SOURCE.sha, sourceUrl: xSourceUrl(input.repoPath, input.sourceLine) }
}

export const IN_THE_WILD_CALLOUTS: readonly InTheWildCallout[] = [
  callout({
    id: 'x-embeddings', worldId: 'embeddings', depth: 2,
    title: 'X: viewer and post vectors',
    body: 'Phoenix retrieval represents a viewer and posts as vectors, then finds nearby posts. This maps to query and document embeddings in RAG.',
    repoPath: 'README.md', sourceLine: 221, ragMapping: 'Embedding similarity retrieves candidates.',
  }),
  callout({
    id: 'x-vector-index', worldId: 'vector-search', depth: 5,
    title: 'X: a changing vector index',
    body: 'Phoenix searches nearby post vectors. Its index receives updates as post events arrive. A RAG vector index likewise needs a way to add new source material.',
    repoPath: 'README.md', sourceLine: 227, ragMapping: 'Vector indexes serve nearest-neighbor search.',
  }),
  callout({
    id: 'x-source-merge', worldId: 'hybrid-rrf', depth: 1,
    title: 'X: combine candidate sources',
    body: 'X gathers followed posts and discovered posts, then removes duplicates. The merge resembles hybrid retrieval, although these are different source types.',
    repoPath: 'README.md', sourceLine: 82, ragMapping: 'Multiple candidate streams merge before ranking.',
  }),
  callout({
    id: 'x-reranking', worldId: 'reranking', depth: 2,
    title: 'X: score each candidate',
    body: 'Phoenix scores a post with viewer context while keeping candidates separate during inference. Like RAG reranking, a later stage scores retrieved candidates.',
    repoPath: 'README.md', sourceLine: 371, ragMapping: 'A later model scores retrieved candidates.',
  }),
  callout({
    id: 'x-evaluation', worldId: 'eval-metrics', depth: 3,
    title: 'X: the objective changes the score',
    body: 'X combines predicted viewer actions using published weights. RAG measures evidence and answer support instead, so its evaluation target differs.',
    repoPath: 'xai-value-model/scoring.rs', ragMapping: 'A metric is meaningful only for its objective.',
  }),
  callout({
    id: 'x-diversity', worldId: 'context-eng', depth: 5,
    title: 'X: reduce repetition',
    body: 'VMRanker uses a determinantal point process (DPP) to favor variety among selected posts. It has a similar purpose to MMR when selecting context.',
    repoPath: 'vm-ranker/scoring/dpp_model.rs', ragMapping: 'Diversity can reduce near-duplicate context.',
  }),
  callout({
    id: 'x-eligibility', worldId: 'production', depth: 3,
    title: 'X: filter before scoring',
    body: 'X applies age and subscription-access filters before scoring. A RAG service likewise checks freshness and caller access before ranking evidence.',
    repoPath: 'README.md', sourceLine: 98, ragMapping: 'Eligibility filters precede ranking.',
  }),
]

export function getInTheWildCallout(worldId: string, depth: number): InTheWildCallout | undefined {
  return IN_THE_WILD_CALLOUTS.find((entry) => entry.worldId === worldId && entry.depth === depth)
}

export interface PublishedWeight {
  id: string
  label: string
  weight: number
  repoPath: string
  sourceLine: number
  url: string
}

const WEIGHT_PATH = 'home-mixer/params/param.rs'
function publishedWeight(id: string, label: string, weight: number, sourceLine: number): PublishedWeight {
  return { id, label, weight, repoPath: WEIGHT_PATH, sourceLine, url: xSourceUrl(WEIGHT_PATH, sourceLine) }
}

/** Published defaults, not live values or raw action-count multipliers. */
export const PUBLISHED_WEIGHTS: readonly PublishedWeight[] = [
  publishedWeight('favorite', 'Like', 0.5, 285),
  publishedWeight('retweet', 'Repost', 1, 299),
  publishedWeight('share', 'Share', 2, 321),
  publishedWeight('reply', 'Reply', 5, 286),
  publishedWeight('quote', 'Quote', 5, 335),
  publishedWeight('shareViaDm', 'Share by DM', 5, 326),
  publishedWeight('followAuthor', 'Follow author', 4, 352),
  publishedWeight('shareViaCopyLink', 'Copy-link share', 20, 332),
  publishedWeight('notInterested', 'Not interested', -43.2, 376),
  publishedWeight('blockAuthor', 'Block author', -31.2, 382),
  publishedWeight('muteAuthor', 'Mute author', -58.8, 388),
  publishedWeight('report', 'Report', -234, 390),
]

export function validateInTheWildCallouts(
  callouts: readonly InTheWildCallout[],
  taughtLessons: readonly { worldId: string; depth: number }[],
): string[] {
  const issues: string[] = []
  const ids = new Set<string>()
  const placements = new Set<string>()
  for (const entry of callouts) {
    if (ids.has(entry.id)) issues.push(`${entry.id}: duplicate callout id`)
    ids.add(entry.id)
    const placement = `${entry.worldId}.d${entry.depth}`
    if (placements.has(placement)) issues.push(`${placement}: duplicate callout placement`)
    placements.add(placement)
    if (!/^[0-9a-f]{40}$/.test(entry.sha) || entry.sha !== X_SOURCE.sha) issues.push(`${entry.id}: invalid or unpinned commit SHA`)
    if (!taughtLessons.some((lesson) => lesson.worldId === entry.worldId && lesson.depth === entry.depth)) issues.push(`${entry.id}: missing taught lesson`)
    const validPath = /^[a-zA-Z0-9_./-]+$/.test(entry.repoPath) && !entry.repoPath.startsWith('/') && !entry.repoPath.includes('..')
    if (!validPath) issues.push(`${entry.id}: unsafe repository path`)
    const validLine = entry.sourceLine === undefined || (Number.isInteger(entry.sourceLine) && entry.sourceLine > 0)
    if (!validLine) issues.push(`${entry.id}: invalid source line`)
    if (entry.body.length > 200) issues.push(`${entry.id}: body exceeds 200 characters`)
    if (!entry.body.trim() || !entry.title.trim() || !entry.ragMapping.trim()) issues.push(`${entry.id}: empty copy`)
    if (validPath && validLine && entry.sourceUrl !== xSourceUrl(entry.repoPath, entry.sourceLine)) {
      issues.push(`${entry.id}: source URL does not match pinned path`)
    }
  }
  return issues
}
