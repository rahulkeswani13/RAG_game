import { readFile, mkdir, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { z } from 'zod'
import { checkFeedReachability } from '../../src/game/engine/feed/index.ts'
import { packFeedEmbeddings, unpackFeedEmbeddings } from '../../src/game/engine/feed/binary.ts'
import type {
  FeedAccount,
  FeedCorpus,
  FeedPost,
  FeedViewer,
} from '../../src/game/engine/feed/types.ts'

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
const sourceEmbeddingMetadataSchema = z.object({
  schemaVersion: z.literal(2),
  encoding: z.literal('float32-le'),
  model: z.string().min(1),
  revision: z.string().min(1),
  dimension: z.number().int().positive(),
  normalization: z.literal('mean-l2'),
  postIds: z.array(z.string().min(1)).min(1),
  viewerIds: z.array(z.string().min(1)).min(1),
  byteLength: z.number().int().positive(),
})
const runtimeEmbeddingMetadataSchema = z.discriminatedUnion('encoding', [
  z.object({
    schemaVersion: z.literal(2),
    encoding: z.literal('float32-le'),
    binaryFile: z.literal('embeddings.f32.bin'),
    model: z.string().min(1),
    revision: z.string().min(1),
    dimension: z.number().int().positive(),
    normalization: z.literal('mean-l2'),
    postIds: z.array(z.string().min(1)).min(1),
    viewerIds: z.array(z.string().min(1)).min(1),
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
    postIds: z.array(z.string().min(1)).min(1),
    viewerIds: z.array(z.string().min(1)).min(1),
    byteLength: z.number().int().positive(),
  }),
])

export interface FeedCopyReport {
  vectorCount: number
  dimension: number
  sourceByteLength: number
  runtimeByteLength: number
  maxAbsoluteCoordinateError: number
  reachableViewerCount: number
}

export async function copyFeedArtifacts(options: {
  sourceDir?: string
  destinationDir?: string
} = {}): Promise<FeedCopyReport> {
  const source = options.sourceDir ?? resolve('corpus/feed')
  const destination = options.destinationDir ?? resolve('public/data/feed')
  const [postsFile, accountsFile, viewersFile, metadataFile, sourceBytes] = await Promise.all([
    readFile(resolve(source, 'posts.json'), 'utf8'),
    readFile(resolve(source, 'accounts.json'), 'utf8'),
    readFile(resolve(source, 'viewers.json'), 'utf8'),
    readFile(resolve(source, 'embeddings.json'), 'utf8'),
    readFile(resolve(source, 'embeddings.f32.bin')),
  ])

  const postsData = z.object({ schemaVersion: z.literal(1), posts: z.array(feedPostSchema) }).parse(JSON.parse(postsFile) as unknown)
  const accountsData = z.object({ schemaVersion: z.literal(1), accounts: z.array(feedAccountSchema) }).parse(JSON.parse(accountsFile) as unknown)
  const viewersData = z.object({
    schemaVersion: z.literal(1),
    asOf: z.string().datetime(),
    viewers: z.array(feedViewerSchema).min(1),
  }).parse(JSON.parse(viewersFile) as unknown)
  const sourceMetadata = sourceEmbeddingMetadataSchema.parse(JSON.parse(metadataFile) as unknown)
  const sourceEmbeddings = unpackFeedEmbeddings(sourceMetadata, sourceBytes)

  if (sourceMetadata.postIds.length !== postsData.posts.length
    || sourceMetadata.postIds.some((id, index) => id !== postsData.posts[index]?.id)) {
    throw new Error('Feed post vectors do not match the fictional posts')
  }
  if (sourceMetadata.viewerIds.length !== viewersData.viewers.length
    || sourceMetadata.viewerIds.some((id, index) => id !== viewersData.viewers[index]?.id)) {
    throw new Error('Feed viewer vectors do not match the fictional viewers')
  }

  const packed = packFeedEmbeddings(sourceEmbeddings, sourceMetadata.postIds, sourceMetadata.viewerIds)
  const corpus: FeedCorpus = {
    posts: postsData.posts satisfies FeedPost[],
    accounts: accountsData.accounts satisfies FeedAccount[],
  }
  const viewers = viewersData.viewers satisfies FeedViewer[]
  await mkdir(destination, { recursive: true })
  await Promise.all([
    writeFile(resolve(destination, 'posts.json'), JSON.stringify(postsData), 'utf8'),
    writeFile(resolve(destination, 'accounts.json'), JSON.stringify(accountsData), 'utf8'),
    writeFile(resolve(destination, 'viewers.json'), JSON.stringify(viewersData), 'utf8'),
    writeFile(resolve(destination, packed.metadata.binaryFile), packed.bytes),
  ])
  await writeFile(resolve(destination, 'embeddings.json'), JSON.stringify(packed.metadata), 'utf8')
  await rm(resolve(destination, 'embeddings.f32.bin'), { force: true })

  const runtimeMetadata = runtimeEmbeddingMetadataSchema.parse(
    JSON.parse(await readFile(resolve(destination, 'embeddings.json'), 'utf8')) as unknown,
  )
  const runtimeBytes = await readFile(resolve(destination, runtimeMetadata.binaryFile))
  const runtimeEmbeddings = unpackFeedEmbeddings(runtimeMetadata, runtimeBytes)
  const reachability = checkFeedReachability(corpus, runtimeEmbeddings, viewers, viewersData.asOf)
  if (reachability.issues.length > 0) {
    const detail = reachability.issues.map(({ viewerId, message }) => `${viewerId}: ${message}`).join('; ')
    throw new Error(`Published Float16 feed vectors failed reachability: ${detail}`)
  }

  let maxAbsoluteCoordinateError = 0
  const compareVectors = (ids: readonly string[], sourceVectors: Readonly<Record<string, ArrayLike<number>>>, runtimeVectors: Readonly<Record<string, ArrayLike<number>>>): void => {
    for (const id of ids) {
      const sourceVector = sourceVectors[id]
      const runtimeVector = runtimeVectors[id]
      if (!sourceVector || !runtimeVector || sourceVector.length !== runtimeVector.length) {
        throw new Error(`Float16 feed vector ${id} does not match its Float32 source`)
      }
      for (let index = 0; index < sourceVector.length; index += 1) {
        maxAbsoluteCoordinateError = Math.max(maxAbsoluteCoordinateError, Math.abs(sourceVector[index]! - runtimeVector[index]!))
      }
    }
  }
  compareVectors(sourceMetadata.postIds, sourceEmbeddings.postVectors, runtimeEmbeddings.postVectors)
  compareVectors(sourceMetadata.viewerIds, sourceEmbeddings.viewerVectors, runtimeEmbeddings.viewerVectors)

  return {
    vectorCount: sourceMetadata.postIds.length + sourceMetadata.viewerIds.length,
    dimension: sourceMetadata.dimension,
    sourceByteLength: sourceMetadata.byteLength,
    runtimeByteLength: runtimeMetadata.byteLength,
    maxAbsoluteCoordinateError,
    reachableViewerCount: viewers.length,
  }
}

async function main(): Promise<void> {
  const report = await copyFeedArtifacts()
  console.log(
    `Published ${report.vectorCount} ${report.dimension}-D feed vectors as float16: ${report.sourceByteLength} → ${report.runtimeByteLength} bytes; max coordinate error ${report.maxAbsoluteCoordinateError}; all ${report.reachableViewerCount} personas pass reachability.`,
  )
}

const entryUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (entryUrl === import.meta.url) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
