import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { env, pipeline } from '@huggingface/transformers'
import type { FeedAccount, FeedEmbeddingBundle, FeedPost, FeedViewer } from '../../src/game/engine/feed/types.ts'
import { packFeedEmbeddings } from '../../src/game/engine/feed/binary.ts'

const MODEL = 'Xenova/all-MiniLM-L6-v2'
const MODEL_REVISION = '751bff37182d3f1213fa05d7196b954e230abad9'
const MODEL_URL = `https://huggingface.co/${MODEL}/tree/${MODEL_REVISION}`
const AS_OF = '2026-09-26T12:00:00.000Z'
const BATCH_SIZE = 24
const OUTPUT_DIR = resolve('corpus/feed')
const DIMENSION = 384

interface TopicDefinition {
  id: string
  ideas: readonly string[]
  contexts: readonly string[]
}

const TOPICS: readonly TopicDefinition[] = [
  {
    id: 'search',
    ideas: [
      'Candidate recall sets the ceiling for a later reranker.',
      'A search result is a candidate until someone checks what it contains.',
      'Hybrid retrieval combines exact term matches with semantic similarity.',
      'A query can miss useful records when its wording differs from the source.',
      'Searching a fresh index matters when new records arrive throughout the day.',
      'A reranker can reorder retrieved records but cannot recover an omitted one.',
      'The top result should match the user intent, not only repeat the query terms.',
      'A useful retrieval trace records the query, candidates, and final order.',
      'Testing paraphrases helps expose a search system that relies on exact wording.',
      'A good search page makes the source of each result easy to inspect.',
    ],
    contexts: [
      'I compare the candidate pool with saved queries before changing the scorer.',
      'This makes missed candidates visible before they reach a later stage.',
      'The example uses a fixed synthetic feed and does not predict a real platform.',
      'I keep the test small enough that another engineer can reproduce it.',
    ],
  },
  {
    id: 'systems',
    ideas: [
      'A latency budget should identify which stage consumed the time.',
      'A cache hit is useful only when its key still describes the current request.',
      'A retry policy needs a limit so a temporary failure does not become a traffic spike.',
      'Queue depth can reveal overload before a service starts returning errors.',
      'A system that is fast on average can still be slow for the people at the tail.',
      'Backpressure lets an upstream service slow down before a queue grows without bound.',
      'A dependency timeout should fit inside the total request deadline.',
      'A fallback is safer when its changed behavior is visible in logs and metrics.',
      'A load test should resemble the shape of real requests, not only their average size.',
      'A service boundary is easier to operate when one team owns the failure signal.',
    ],
    contexts: [
      'I measure the whole request and each major stage separately.',
      'That gives the next person evidence for where to make a change.',
      'The tradeoff is visible in this small fictional dataset.',
      'A single total can hide the stage that needs attention.',
    ],
  },
  {
    id: 'data-science',
    ideas: [
      'A metric needs a clear denominator before two teams can compare it.',
      'A high average can hide a small group with a much worse outcome.',
      'A holdout set estimates behavior on examples that did not tune the system.',
      'A good experiment changes one factor and records the rest of the setup.',
      'A confidence interval communicates uncertainty around an estimate.',
      'A metric can improve while the user experience gets worse if the objective is incomplete.',
      'A balanced sample can expose a model that works mainly for common cases.',
      'A change in measurement can look like a change in the system itself.',
      'Averages and percentiles answer different questions about a distribution.',
      'An offline score is evidence about a dataset, not proof of a live outcome.',
    ],
    contexts: [
      'I save the dataset version and calculation beside the result.',
      'The estimate should be read with its sample size and uncertainty.',
      'A synthetic exercise can teach the calculation without claiming a field result.',
      'I check who is missing from the aggregate before calling the result good.',
    ],
  },
  {
    id: 'accessibility',
    ideas: [
      'Keyboard access is part of the interaction design, not a final polish pass.',
      'Visible focus helps people keep track of where keyboard input will go.',
      'A color cue needs another signal for people who cannot distinguish that color.',
      'Motion should have a reduced-motion path that preserves the same information.',
      'A button label should describe the action before someone activates it.',
      'A touch target needs enough area to work reliably on a small screen.',
      'A form error should identify the field and explain how to correct it.',
      'Screen-reader order should follow the meaning of the page, not its visual columns.',
      'An accessible empty state explains what happened and what the person can do next.',
      'Testing with a keyboard catches interactions that a mouse-only review misses.',
    ],
    contexts: [
      'I verify the interaction without relying on a pointer or color alone.',
      'The next step should remain clear when visual motion is disabled.',
      'A short manual check catches problems that a screenshot will not show.',
      'The behavior matters as much as the appearance.',
    ],
  },
  {
    id: 'climate-data',
    ideas: [
      'A sensor reading needs a timestamp and location to carry useful context.',
      'A missing measurement is different from a measured value of zero.',
      'A station move can create a break in a long-running temperature record.',
      'A forecast should be labelled with the run that produced it.',
      'A changing baseline can alter how a trend appears on a chart.',
      'A map can make sparse coverage look more complete than it is.',
      'A unit conversion should preserve the original measurement for audit.',
      'A seasonal comparison needs to use comparable periods.',
      'A model output should include its assumptions beside the result.',
      'A data source should describe how often it updates and what it leaves out.',
    ],
    contexts: [
      'I include the source and date so a later review can trace the value.',
      'A clear legend helps readers distinguish absence from a low measurement.',
      'The example is fictional and demonstrates a data-handling choice.',
      'A number without its collection context is easy to overinterpret.',
    ],
  },
  {
    id: 'open-source',
    ideas: [
      'A pinned dependency version makes a build easier to reproduce.',
      'A license file tells users what permissions and conditions apply.',
      'A source link should point to the version that supports the explanation.',
      'A small patch is easier to review when its scope is stated clearly.',
      'A changelog helps downstream users understand a release.',
      'A contribution guide should explain how to run the project checks.',
      'A dependency update deserves a review of its transitive changes.',
      'A notice should remain with code when its license requires one.',
      'An issue report is more useful when it includes a reproducible case.',
      'A project can be open source without being affiliated with every user of it.',
    ],
    contexts: [
      'I preserve the exact source revision alongside the claim.',
      'This keeps the reuse conditions visible to the next maintainer.',
      'The exercise data are original and do not come from the linked project.',
      'Reviewers can verify the scope from a short, stable reference.',
    ],
  },
  {
    id: 'privacy',
    ideas: [
      'A system should collect only the data needed for the feature it provides.',
      'A retention period should match a stated operational need.',
      'A permission check belongs before private content reaches a result list.',
      'A privacy notice should describe the data flow in plain language.',
      'An identifier can be sensitive even when it does not contain a person’s name.',
      'A deletion request needs to cover copies held by dependent services.',
      'A log should avoid storing secret values that make debugging convenient.',
      'An access decision should be testable against roles and resource ownership.',
      'A useful audit trail records the decision without collecting unrelated content.',
      'A product should make its data controls easy to find before they are needed.',
    ],
    contexts: [
      'I check eligibility before ranking so an ineligible item cannot leak downstream.',
      'The rule should be clear enough to test with a small fixture.',
      'This synthetic example contains no real user posts or account histories.',
      'A safe default is easier to maintain when it is enforced in one place.',
    ],
  },
  {
    id: 'product-design',
    ideas: [
      'A useful explanation tells someone why a result appeared.',
      'A control should show the effect it changes in the result beside it.',
      'A default should be useful before anyone tunes an advanced setting.',
      'A clear empty state helps someone recover when a filter removes every result.',
      'A comparison is easier to understand when one value changes at a time.',
      'A good label describes what a setting does rather than how it is implemented.',
      'A success message should name the change that actually occurred.',
      'A small preview can make an unfamiliar ranking decision easier to inspect.',
      'A settings screen should remember what the current values mean.',
      'A product should not imply that a simulated result guarantees a real outcome.',
    ],
    contexts: [
      'I put the reason next to the item instead of hiding it in a legend.',
      'A direct comparison makes cause and effect easier to follow.',
      'The prototype uses fictional records and bounded controls.',
      'I keep the first action legible before adding expert detail.',
    ],
  },
  {
    id: 'machine-learning',
    ideas: [
      'A model score is an estimate that should be checked against its intended use.',
      'Training and serving need compatible preprocessing.',
      'A model card records what the model was built to do and where it may fail.',
      'A probability estimate is not the same as an observed event count.',
      'A drift check compares current inputs with the conditions used for evaluation.',
      'A similarity score can find related text without proving that it is relevant.',
      'A ranking model needs examples that represent the candidates it will see.',
      'A feature can correlate with an outcome without causing it.',
      'A model update can change outputs even when the interface stays the same.',
      'A reproducible inference records the model version and preprocessing steps.',
    ],
    contexts: [
      'I label the score as an estimate and preserve the model provenance.',
      'The test asks what the score can support, not what it guarantees.',
      'The vectors in this exercise are precomputed with one pinned model revision.',
      'A small example is useful for learning the mechanic, not forecasting behavior.',
    ],
  },
  {
    id: 'documentation',
    ideas: [
      'A runbook should put the first safe action near the top.',
      'An example is more useful when its version matches the documented interface.',
      'A warning should explain the condition that triggers it.',
      'A migration guide should name the behavior that changes for existing users.',
      'A technical term should be paired with a plain-language explanation at first use.',
      'A source note should make it possible to verify a factual claim.',
      'A troubleshooting page should separate symptoms from likely causes.',
      'A diagram should omit stages that its audience has not met yet.',
      'A short heading helps someone scan for the section they need.',
      'An example should say whether its values are measured, estimated, or illustrative.',
    ],
    contexts: [
      'I write the assumption beside the example so it stays visible when copied.',
      'A reader should be able to verify the source without guessing which version applies.',
      'The wording should be clear to someone who is new to the system.',
      'The page distinguishes a teaching example from measured product behavior.',
    ],
  },
]

const VIEWER_SPECS = [
  {
    id: 'search-engineer',
    label: 'Search engineer',
    profileText: 'I work on search systems, distributed systems, open-source software, and machine learning. I follow engineers who explain retrieval tradeoffs and practical system design.',
    interests: ['search', 'systems', 'open-source', 'machine-learning'],
    topicIndexes: [0, 1, 5, 8],
    subscriber: false,
  },
  {
    id: 'data-analyst',
    label: 'Data analyst',
    profileText: 'I analyze data science results and climate data. I follow people who explain measurement, documentation, machine learning, and how to interpret uncertainty.',
    interests: ['data-science', 'climate-data', 'machine-learning', 'documentation'],
    topicIndexes: [2, 4, 8, 9],
    subscriber: false,
  },
  {
    id: 'accessibility-lead',
    label: 'Accessibility lead',
    profileText: 'I work on accessibility, product design, privacy, and open-source software. I follow people who make interfaces usable and explain the choices behind them.',
    interests: ['accessibility', 'product-design', 'privacy', 'open-source'],
    topicIndexes: [3, 6, 7, 5],
    subscriber: true,
  },
] as const

function accountId(index: number): string {
  return `account-${String(index + 1).padStart(3, '0')}`
}

function postId(index: number): string {
  return `post-${String(index + 1).padStart(3, '0')}`
}

function authoredAccounts(): FeedAccount[] {
  return Array.from({ length: 60 }, (_, index) => {
    const topic = TOPICS[Math.floor(index / 6)]!
    const number = String(index + 1).padStart(2, '0')
    return {
      id: accountId(index),
      handle: `@signal_${number}`,
      displayName: `Signal Account ${number}`,
      topics: [topic.id],
    }
  })
}

function authoredPosts(accounts: readonly FeedAccount[]): FeedPost[] {
  const posts: FeedPost[] = []
  let sequence = 0
  for (const [topicIndex, topic] of TOPICS.entries()) {
    let topicPost = 0
    for (let accountOffset = 0; accountOffset < 6; accountOffset += 1) {
      const authorIndex = topicIndex * 6 + accountOffset
      const count = authorIndex < 40 ? 7 : 6
      for (let authorPost = 0; authorPost < count; authorPost += 1) {
        const idea = topic.ideas[topicPost % topic.ideas.length]!
        const context = topic.contexts[Math.floor(topicPost / topic.ideas.length) % topic.contexts.length]!
        const hourAge = sequence % 3 === 0
          ? 168 + ((sequence * 71) % 552)
          : (sequence * 37) % 168
        const createdAt = new Date(Date.parse(AS_OF) - hourAge * 60 * 60 * 1000).toISOString()
        posts.push({
          id: postId(sequence),
          authorId: accounts[authorIndex]!.id,
          text: `${idea} ${context}`,
          topic: topic.id,
          createdAt,
          subscriberOnly: sequence % 5 === 0,
        })
        sequence += 1
        topicPost += 1
      }
    }
  }
  return posts
}

function authoredViewers(posts: readonly FeedPost[]): FeedViewer[] {
  return VIEWER_SPECS.map((spec) => {
    const follows = spec.topicIndexes.flatMap((topicIndex) => {
      const firstAccount = topicIndex * 6
      return [accountId(firstAccount), accountId(firstAccount + 1)]
    })
    const recentFollowedPosts = posts
      .filter(({ authorId }) => follows.includes(authorId))
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    const engagedPostIds = recentFollowedPosts.filter((_, index) => index % 3 === 0).slice(0, 8).map(({ id }) => id)
    const engagedAuthorIds = follows.filter((_, index) => index % 2 === 0).slice(0, 4)
    const goals = [
      { id: 'topic-variety', label: `Show at least ${spec.id === 'search-engineer' ? 4 : 5} topics in the selected posts`, metric: 'topicCount' as const, operator: 'gte' as const, target: spec.id === 'search-engineer' ? 4 : 5 },
      spec.id === 'search-engineer'
        ? { id: 'followed-share', label: 'At least 70% of selected posts come from followed accounts', metric: 'followedShare' as const, operator: 'gte' as const, target: 0.7 }
        : { id: 'followed-share', label: `No more than ${spec.id === 'data-analyst' ? 70 : 80}% of selected posts come from followed accounts`, metric: 'followedShare' as const, operator: 'lte' as const, target: spec.id === 'data-analyst' ? 0.7 : 0.8 },
      ...(spec.subscriber ? [{ id: 'member-posts', label: 'Include at least 3 eligible subscriber posts', metric: 'subscriberOnlyCount' as const, operator: 'gte' as const, target: 3 }] : []),
    ]
    return {
      id: spec.id,
      label: spec.label,
      profileText: spec.profileText,
      interests: [...spec.interests],
      follows,
      engagedPostIds,
      engagedAuthorIds,
      subscriber: spec.subscriber,
      goals,
    }
  })
}

async function embedTexts(texts: readonly string[]): Promise<number[][]> {
  env.cacheDir = resolve(tmpdir(), 'rag-quest-hf-cache')
  const embedder = await pipeline('feature-extraction', MODEL, {
    dtype: 'fp32',
    revision: MODEL_REVISION,
  })
  const vectors: number[][] = []
  for (let start = 0; start < texts.length; start += BATCH_SIZE) {
    const output = await embedder(texts.slice(start, start + BATCH_SIZE), { pooling: 'mean', normalize: true })
    try {
      const batch = output.tolist() as unknown as number[][]
      if (batch.length !== texts.slice(start, start + BATCH_SIZE).length) {
        throw new Error('Feed embedding model returned an unexpected batch size')
      }
      vectors.push(...batch)
    } finally {
      output.dispose()
    }
  }
  if (vectors.some((vector) => vector.length !== DIMENSION || !vector.every(Number.isFinite))) {
    throw new Error(`Feed embedding model must return finite ${DIMENSION}-dimensional vectors`)
  }
  return vectors
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

async function writeJson(filename: string, value: unknown): Promise<string> {
  const text = `${JSON.stringify(value, null, 2)}\n`
  await writeFile(resolve(OUTPUT_DIR, filename), text, 'utf8')
  return text
}

export async function buildFeedData(): Promise<void> {
  const accounts = authoredAccounts()
  const posts = authoredPosts(accounts)
  const viewers = authoredViewers(posts)
  if (accounts.length !== 60 || posts.length !== 400 || viewers.length !== 3) {
    throw new Error(`Feed data must contain 60 accounts, 400 posts, and 3 viewers; got ${accounts.length}, ${posts.length}, ${viewers.length}`)
  }

  await mkdir(OUTPUT_DIR, { recursive: true })
  const postsJson = await writeJson('posts.json', { schemaVersion: 1, posts })
  await writeJson('accounts.json', { schemaVersion: 1, accounts })
  const viewersJson = await writeJson('viewers.json', { schemaVersion: 1, asOf: AS_OF, viewers })

  const sourceTexts = [...posts.map(({ text }) => text), ...viewers.map(({ profileText }) => profileText)]
  const vectors = await embedTexts(sourceTexts)
  const postVectors = Object.fromEntries(posts.map(({ id }, index) => [id, vectors[index]!]))
  const viewerVectors = Object.fromEntries(viewers.map(({ id }, index) => [id, vectors[posts.length + index]!]))
  const bundle: FeedEmbeddingBundle = {
    schemaVersion: 1,
    model: MODEL,
    revision: MODEL_REVISION,
    dimension: DIMENSION,
    normalization: 'mean-l2',
    viewerVectors,
    postVectors,
  }
  const { metadata, bytes } = packFeedEmbeddings(bundle, posts.map(({ id }) => id), viewers.map(({ id }) => id))
  const publishedMetadata: typeof metadata & {
    attribution: string
    license: 'Apache-2.0'
    modelCard: string
    generatedAt: string
    sourceSha256: { posts: string; viewers: string }
  } = {
    ...metadata,
    attribution: 'Xenova/all-MiniLM-L6-v2; derived from sentence-transformers/all-MiniLM-L6-v2',
    license: 'Apache-2.0',
    modelCard: MODEL_URL,
    generatedAt: new Date().toISOString(),
    sourceSha256: { posts: sha256(postsJson), viewers: sha256(viewersJson) },
  }
  await writeFile(resolve(OUTPUT_DIR, 'embeddings.f32.bin'), bytes)
  await writeJson('embeddings.json', publishedMetadata)
  console.log(`Wrote ${posts.length} post vectors and ${viewers.length} viewer vectors with ${MODEL} at ${MODEL_REVISION}.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  buildFeedData().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
