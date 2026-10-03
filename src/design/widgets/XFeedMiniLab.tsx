import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { unpackFeedEmbeddings } from '../../game/engine/feed/binary'
import { ReportLink } from '../ReportLink'
import { useProgress } from '../../game/state/progress'
import {
  DEFAULT_FEED_CONTROLS,
  FEED_CONTROL_OPTIONS,
  evaluateFeedGoals,
  runFeed,
  type FeedAccount,
  type FeedControls,
  type FeedEmbeddingBundle,
  type FeedPost,
  type FeedResult,
  type FeedViewer,
} from '../../game/engine/feed'

const postSchema = z.object({
  id: z.string().min(1),
  authorId: z.string().min(1),
  text: z.string().min(1),
  topic: z.string().min(1),
  createdAt: z.string().refine((value) => Number.isFinite(Date.parse(value))),
  subscriberOnly: z.boolean(),
})

const accountSchema = z.object({
  id: z.string().min(1),
  handle: z.string().min(1),
  displayName: z.string().min(1),
  topics: z.array(z.string()),
})

const goalSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  metric: z.enum(['topicCount', 'followedShare', 'subscriberOnlyCount']),
  operator: z.enum(['gte', 'lte']),
  target: z.number().finite(),
})

const viewerSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  profileText: z.string(),
  interests: z.array(z.string()),
  follows: z.array(z.string()),
  engagedPostIds: z.array(z.string()),
  engagedAuthorIds: z.array(z.string()),
  subscriber: z.boolean(),
  goals: z.array(goalSchema),
})

const embeddingSchema = z.discriminatedUnion('encoding', [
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

const postsFileSchema = z.object({ schemaVersion: z.literal(1), posts: z.array(postSchema) })
const accountsFileSchema = z.object({ schemaVersion: z.literal(1), accounts: z.array(accountSchema) })
const viewersFileSchema = z.object({
  schemaVersion: z.literal(1),
  asOf: z.string().refine((value) => Number.isFinite(Date.parse(value))),
  viewers: z.array(viewerSchema).min(1),
})

interface FeedBundle {
  posts: FeedPost[]
  accounts: FeedAccount[]
  viewers: FeedViewer[]
  embeddings: FeedEmbeddingBundle
  asOf: string
}

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/feed/${path}.json`)
  if (!response.ok) throw new Error(`Could not load ${path}.json (${response.status})`)
  const data: unknown = await response.json()
  return data
}

async function fetchBuffer(filename: string): Promise<ArrayBuffer> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/feed/${filename}`)
  if (!response.ok) throw new Error(`Could not load ${filename} (${response.status})`)
  return response.arrayBuffer()
}

async function loadFeedBundle(): Promise<FeedBundle> {
  const [postsFile, accountsFile, viewersFile, embeddingsFile] = await Promise.all([
    fetchJson('posts'),
    fetchJson('accounts'),
    fetchJson('viewers'),
    fetchJson('embeddings'),
  ])

  const posts = postsFileSchema.parse(postsFile).posts
  const accounts = accountsFileSchema.parse(accountsFile).accounts
  const viewerData = viewersFileSchema.parse(viewersFile)
  const metadata = embeddingSchema.parse(embeddingsFile)
  const embeddingBytes = await fetchBuffer(metadata.binaryFile)
  if (metadata.postIds.length !== posts.length || metadata.postIds.some((id, index) => id !== posts[index]?.id)) {
    throw new Error('Feed post vectors do not match the fictional posts')
  }
  if (metadata.viewerIds.length !== viewerData.viewers.length || metadata.viewerIds.some((id, index) => id !== viewerData.viewers[index]?.id)) {
    throw new Error('Feed viewer vectors do not match the fictional viewers')
  }
  const embeddings = unpackFeedEmbeddings(metadata, embeddingBytes)

  return { posts, accounts, viewers: viewerData.viewers, embeddings, asOf: viewerData.asOf }
}

function asErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The feed data could not be read.'
}

function percent(value: number): string {
  return `${Math.round(value * 100)}%`
}

function metricText(metric: string, value: number): string {
  return metric === 'followedShare' ? percent(value) : String(value)
}

function sourceLabel(source: string): string {
  return source === 'followed-recency' ? 'Followed-account source' : 'Vector-nearest source'
}

function ChoiceControl({
  label,
  name,
  value,
  options,
  optionLabel,
  onChange,
  disabled = false,
}: {
  label: string
  name: string
  value: number
  options: readonly number[]
  optionLabel: (value: number) => string
  onChange: (value: number) => void
  disabled?: boolean
}) {
  return (
    <fieldset disabled={disabled} className={`min-w-0 border-t border-line py-3 ${disabled ? 'opacity-60' : ''}`}>
      <legend className="font-ui text-sm text-mid">{label}</legend>
      <div className={`mt-2 grid gap-1.5 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map((option) => (
          <label
            key={option}
            className={`relative grid min-h-11 min-w-0 cursor-pointer place-items-center rounded-sm border px-2 py-2 text-center font-code text-xs tabular-nums focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-retrieval ${value === option
              ? 'border-retrieval bg-retrieval/10 font-bold text-hi'
              : 'border-line text-mid hover:border-retrieval'} ${disabled ? 'cursor-not-allowed' : ''}`}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
            <span className="pointer-events-none">{optionLabel(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-line py-2.5">
      <dt className="font-code text-[10px] uppercase tracking-widest text-mid">{label}</dt>
      <dd className="mt-1 font-display text-xl font-bold tabular-nums text-hi">{value}</dd>
    </div>
  )
}

function formatControl(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

export function XFeedMiniLab() {
  const xFeedShipped = useProgress((state) => state.xFeedShipped)
  const recordXFeedShip = useProgress((state) => state.recordXFeedShip)
  const [bundle, setBundle] = useState<FeedBundle | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [viewerId, setViewerId] = useState('')
  const [controls, setControls] = useState<FeedControls>(() => ({
    ...DEFAULT_FEED_CONTROLS,
    weights: { ...DEFAULT_FEED_CONTROLS.weights },
  }))
  const [shipped, setShipped] = useState(false)

  useEffect(() => {
    let active = true
    loadFeedBundle().then((loaded) => {
      if (!active) return
      setBundle(loaded)
      setViewerId((current) => current || loaded.viewers[0]?.id || '')
      setLoading(false)
    }).catch((error: unknown) => {
      if (!active) return
      setBundle(null)
      setLoadError(asErrorMessage(error))
      setLoading(false)
    })
    return () => { active = false }
  }, [retryKey])

  const viewer = bundle?.viewers.find((entry) => entry.id === viewerId) ?? bundle?.viewers[0]
  const computed = useMemo((): { result: FeedResult; error: '' } | { result: null; error: string } => {
    if (!bundle || !viewer) return { result: null, error: '' }
    try {
      const result = runFeed({
        corpus: { posts: bundle.posts, accounts: bundle.accounts },
        embeddings: bundle.embeddings,
        viewer,
        controls,
        asOf: bundle.asOf,
      })
      return { result, error: '' }
    } catch (error) {
      return { result: null, error: asErrorMessage(error) }
    }
  }, [bundle, controls, viewer])

  const goalResults = useMemo(
    () => computed.result && viewer ? evaluateFeedGoals(computed.result, viewer.goals) : [],
    [computed.result, viewer],
  )
  const allGoalsMet = goalResults.length > 0 && goalResults.every((goal) => goal.passed)
  const accessSafe = !computed.result || !viewer || viewer.subscriber || computed.result.topPosts.every(({ post }) => !post.subscriberOnly)

  function updateControl<K extends keyof FeedControls>(key: K, value: FeedControls[K]) {
    setShipped(false)
    setControls((current) => ({ ...current, [key]: value }))
  }

  function updateWeight(key: keyof FeedControls['weights'], value: number) {
    const nextWeights = { ...controls.weights, [key]: value }
    if (Object.values(nextWeights).every((weight) => weight === 0)) return
    setShipped(false)
    setControls((current) => ({ ...current, weights: { ...current.weights, [key]: value } }))
  }

  const sourceMixOptions = FEED_CONTROL_OPTIONS.sourceMix
  const ageOptions = FEED_CONTROL_OPTIONS.ageWindowHours
  const topicOptions = FEED_CONTROL_OPTIONS.weights.topic
  const recencyOptions = FEED_CONTROL_OPTIONS.weights.recency
  const affinityOptions = FEED_CONTROL_OPTIONS.weights.authorAffinity
  const lambdaOptions = FEED_CONTROL_OPTIONS.lambda
  const kOptions = FEED_CONTROL_OPTIONS.k

  return (
    <section aria-labelledby="feed-lab-title" className="border-t border-line pt-8 sm:pt-10">
      <h2 id="feed-lab-title" className="max-w-3xl font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
        Tune a synthetic mini-feed
      </h2>
      <p className="mt-3 max-w-3xl font-ui text-sm leading-relaxed text-mid sm:text-base">
        These are fictional posts and viewers. The lab runs real vector arithmetic over precomputed model embeddings, then applies a simplified scorer; it does not reproduce X&apos;s live ranking.
      </p>
      <p className="mt-2 max-w-3xl font-ui text-xs leading-relaxed text-mid">
        Topic match, recency, and author affinity stand in for predicted actions in this exercise. They are synthetic signals, separate from the published-weight calculation above.
      </p>

      {loading && (
        <p role="status" className="mt-5 border-y border-line py-4 font-code text-xs text-mid">Loading fictional feed data…</p>
      )}

      {!loading && loadError && (
        <div role="alert" className="mt-5 border-y border-danger/50 py-4">
          <p className="font-ui text-sm font-semibold text-hi">The feed data could not be loaded.</p>
          <p className="mt-1 font-ui text-xs leading-relaxed text-mid">Check the connection to the local app and try again.</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true)
              setLoadError('')
              setRetryKey((value) => value + 1)
            }}
            className="press mt-2 inline-flex min-h-11 items-center rounded-sm border border-line px-3 font-code text-xs font-bold text-retrieval hover:border-retrieval focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
          >
            Retry loading feed
          </button>
        </div>
      )}

      {!loading && !loadError && bundle && viewer && (
        <div className="mt-5">
          <div className="grid gap-6 lg:grid-cols-[minmax(15rem,0.72fr)_minmax(0,1.4fr)] lg:items-start">
            <div className="min-w-0">
              <label className="grid gap-1.5">
                <span className="font-code text-xs font-bold uppercase tracking-widest text-mid">Viewer persona</span>
                <select
                  aria-label="Viewer persona"
                  value={viewer.id}
                  onChange={(event) => {
                    setViewerId(event.currentTarget.value)
                    setShipped(false)
                  }}
                  className="min-h-11 w-full rounded-sm border border-line bg-raised px-3 font-ui text-sm text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
                >
                  {bundle.viewers.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                </select>
              </label>
              <p className="mt-2 font-ui text-sm leading-relaxed text-mid">{viewer.profileText}</p>
              <p className={`mt-2 font-code text-xs ${xFeedShipped.includes(viewer.id) ? 'text-evalmint' : 'text-mid'}`}>
                {xFeedShipped.includes(viewer.id) ? `${viewer.label} completed` : `${viewer.label} not completed yet`}
              </p>

              <div className="mt-5 border-t border-line pt-3">
                <h3 className="font-code text-xs font-bold uppercase tracking-widest text-hi">Sources and filters</h3>
                <p className="mt-1 font-ui text-xs leading-relaxed text-mid">Split an 80-slot candidate budget between followed posts and vector-nearest posts. Duplicates merge before age, seen, and access filters run.</p>
                <ChoiceControl
                  label="Followed-account source mix"
                  name="x-feed-source-mix"
                  value={controls.sourceMix}
                  options={sourceMixOptions}
                  optionLabel={(value) => `${percent(value)} followed`}
                  onChange={(value) => updateControl('sourceMix', value)}
                />
                <ChoiceControl
                  label="Maximum post age"
                  name="x-feed-age"
                  value={controls.ageWindowHours}
                  options={ageOptions}
                  optionLabel={(value) => `${value} hours`}
                  onChange={(value) => updateControl('ageWindowHours', value)}
                />
              </div>

              <div className="mt-4 border-t border-line pt-3">
                <h3 className="font-code text-xs font-bold uppercase tracking-widest text-hi">Simplified scoring weights</h3>
                <p className="mt-1 font-ui text-xs leading-relaxed text-mid">Each signal is normalized before the weighted average.</p>
                <ChoiceControl
                  label="Topic match"
                  name="x-feed-topic-weight"
                  value={controls.weights.topic}
                  options={topicOptions}
                  optionLabel={formatControl}
                  onChange={(value) => updateWeight('topic', value)}
                />
                <ChoiceControl
                  label="Recency"
                  name="x-feed-recency-weight"
                  value={controls.weights.recency}
                  options={recencyOptions}
                  optionLabel={formatControl}
                  onChange={(value) => updateWeight('recency', value)}
                />
                <ChoiceControl
                  label="Author affinity"
                  name="x-feed-author-affinity"
                  value={controls.weights.authorAffinity}
                  options={affinityOptions}
                  optionLabel={formatControl}
                  onChange={(value) => updateWeight('authorAffinity', value)}
                />
              </div>

              <div className="mt-4 border-t border-line pt-3">
                <h3 className="font-code text-xs font-bold uppercase tracking-widest text-hi">Selection</h3>
                <label className="flex min-h-11 items-center justify-between gap-3 border-t border-line py-2 font-ui text-sm text-mid">
                  <span>Use diversity reranking (MMR)</span>
                  <input
                    type="checkbox"
                    aria-label="Use diversity reranking"
                    checked={controls.diversity}
                    onChange={(event) => updateControl('diversity', event.currentTarget.checked)}
                    className="h-6 w-6 shrink-0 accent-[var(--rq-evalmint)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
                  />
                </label>
                <p className="font-ui text-xs leading-relaxed text-mid">MMR is a simpler diversity method than the DPP described in the source architecture.</p>
                <ChoiceControl
                  label="MMR relevance weight"
                  name="x-feed-mmr-lambda"
                  value={controls.lambda}
                  options={lambdaOptions}
                  optionLabel={(value) => `${Math.round(value * 100)}% relevance`}
                  onChange={(value) => updateControl('lambda', value)}
                  disabled={!controls.diversity}
                />
                <ChoiceControl
                  label="Posts to select (top-k)"
                  name="x-feed-top-k"
                  value={controls.k}
                  options={kOptions}
                  optionLabel={(value) => `${value} posts`}
                  onChange={(value) => updateControl('k', value)}
                />
              </div>
            </div>

            <div className="min-w-0">
              {computed.error && (
                <div role="alert" className="border-y border-danger/50 py-4">
                  <p className="font-ui text-sm font-semibold text-hi">This configuration could not run.</p>
                  <p className="mt-1 font-ui text-xs leading-relaxed text-mid">Adjust the controls and try again. {computed.error}</p>
                </div>
              )}
              {computed.result && (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                    <h3 className="font-display text-xl font-bold">Selected posts</h3>
                    <span className="font-code text-[10px] uppercase tracking-widest text-mid">Synthetic snapshot · {new Date(bundle.asOf).toLocaleDateString()}</span>
                  </div>
                  <dl className="mt-1 grid grid-cols-3 gap-x-4">
                    <Metric label="Topics" value={String(computed.result.metrics.topicCount)} />
                    <Metric label="From followed accounts" value={percent(computed.result.metrics.followedShare)} />
                    <Metric label="Subscriber-only" value={String(computed.result.metrics.subscriberOnlyCount)} />
                  </dl>
                  <dl className="mt-1 grid grid-cols-3 gap-x-4">
                    <Metric label="Too old" value={String(computed.result.filterCounts['age-window'])} />
                    <Metric label="Already seen" value={String(computed.result.filterCounts.seen)} />
                    <Metric label="Access filtered" value={String(computed.result.filterCounts['subscriber-access'])} />
                  </dl>

                  <div className="mt-4">
                    <h4 className="font-code text-xs font-bold uppercase tracking-widest text-hi">Goals for this viewer</h4>
                    <ul aria-label="Viewer goals" className="mt-2 divide-y divide-line border-y border-line">
                      {goalResults.map((goal) => (
                        <li key={goal.id} className="flex min-h-11 items-center justify-between gap-3 py-2">
                          <span className="font-ui text-sm leading-snug text-hi">{goal.label}</span>
                          <span className={`shrink-0 font-code text-xs tabular-nums ${goal.passed ? 'text-evalmint' : 'text-mid'}`}>
                            {goal.passed ? 'Met' : 'Not met'} · {metricText(goal.metric, goal.actual)} / {metricText(goal.metric, goal.target)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {viewer.subscriber || (
                      <p className={`mt-2 font-code text-[10px] ${accessSafe ? 'text-evalmint' : 'text-danger'}`}>
                        {accessSafe ? 'Access rule holds: no subscriber-only posts appear for this viewer.' : 'Access rule failed: a subscriber-only post appeared for this viewer.'}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={!allGoalsMet || !accessSafe}
                      onClick={() => {
                        recordXFeedShip(viewer.id)
                        setShipped(true)
                      }}
                      className="press mt-3 inline-flex min-h-11 items-center rounded-sm border border-evalmint px-3 font-code text-xs font-bold text-evalmint transition-colors hover:bg-evalmint/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-evalmint disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Ship this configuration
                    </button>
                    <p aria-live="polite" className="mt-1 min-h-5 font-ui text-xs text-evalmint">
                      {shipped ? `Saved. ${viewer.label} is marked complete on this device.` : ''}
                    </p>
                  </div>

                  <ol aria-label={`Top ${computed.result.topPosts.length} synthetic posts`} className="mt-5 divide-y divide-line border-y border-line">
                    {computed.result.topPosts.map((candidate, index) => (
                      <li key={candidate.post.id} className="py-3">
                        <article>
                          <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="font-code text-xs font-bold tabular-nums text-retrieval">{String(index + 1).padStart(2, '0')}</span>
                            <span className="font-ui text-sm font-semibold text-hi">{candidate.account.displayName}</span>
                            <span className="font-code text-[10px] text-mid">{candidate.account.handle}</span>
                            <span className="ml-auto font-code text-[10px] tabular-nums text-mid">score {candidate.score.toFixed(3)}</span>
                          </header>
                          <p className="mt-2 font-ui text-sm leading-relaxed text-hi">{candidate.post.text}</p>
                          <footer className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-code text-[10px] text-mid">
                            <span>{candidate.post.topic}</span>
                            {candidate.sources.map((source) => <span key={source}>{sourceLabel(source)}</span>)}
                            {candidate.mmrScore !== undefined && <span>MMR selection {candidate.mmrScore.toFixed(3)}</span>}
                            {candidate.post.subscriberOnly && <span className="text-generation">Subscriber-only</span>}
                          </footer>
                        </article>
                      </li>
                    ))}
                    {computed.result.topPosts.length === 0 && (
                      <li className="py-4 font-ui text-sm text-mid">No posts passed the current source and eligibility settings. Widen the age window or change the source mix.</li>
                    )}
                  </ol>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <ReportLink id="x-feed.lab" worldId="x-feed" depth="case-study" />
    </section>
  )
}
