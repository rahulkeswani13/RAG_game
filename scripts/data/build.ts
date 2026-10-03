import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DATA_CONFIGS } from './shared.ts'
import { runChunkBuild } from './chunk.ts'
import { EMBEDDING_MODEL, MAX_EMBEDDING_BYTES, runEmbeddingBuild } from './embed.ts'
import { RERANK_MODEL, runRerankBuild } from './rerank.ts'
import { parseRuntimeLabArtifacts } from './lab-artifacts.ts'
import { copyFeedArtifacts } from './copy-feed.ts'

const OUTPUT_DIR = resolve('public/data')
const MAX_SHIPPED_BYTES = 3_000_000

interface DataManifest {
  schemaVersion: 1
  chunker: 'chunkText-whitespace-v1'
  embeddingModel: string
  rerankerModel: string
  files: {
    documents: 'documents.json'
    chunks: 'chunks.json'
    queries: 'queries.json'
    vectors: 'vectors.i8.bin'
    vectorIndex: 'vectors.index.json'
    rerank: 'rerank.json'
    rerankScores: 'rerank.f32.bin'
    recordedVariants: 'recorded-variants.json'
    recordedAnswers: 'recorded-answers.json'
    claims: 'claims.json'
  }
  configs: string[]
  sourceSha256: { documents: string; queries: string; recordedAnswers?: string; claims?: string }
  byteSizes: { embeddings: number; shipped: number }
}

async function listFilesRecursively(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) files.push(...await listFilesRecursively(path))
    else if (entry.isFile()) files.push(path)
  }
  return files.sort((left, right) => left.localeCompare(right))
}

async function fileBytes(path: string): Promise<number> {
  return (await stat(path)).size
}

async function totalArtifactBytes(outputDir: string): Promise<number> {
  const files = await listFilesRecursively(outputDir)
  let total = 0
  for (const file of files) {
    if (file === resolve(outputDir, 'manifest.json')) continue
    total += await fileBytes(file)
  }
  return total
}

/** Runtime JSON is transported over HTTP; source corpus JSON remains pretty-printed. */
async function compactRuntimeJson(outputDir: string): Promise<void> {
  const files = await listFilesRecursively(outputDir)
  for (const file of files) {
    if (!file.endsWith('.json') || file === resolve(outputDir, 'manifest.json')) continue
    const parsed: unknown = JSON.parse(await readFile(file, 'utf8'))
    await writeFile(file, JSON.stringify(parsed), 'utf8')
  }
}

function renderManifest(manifest: DataManifest): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(manifest, null, 2)}\n`)
}

/** Run chunking, embeddings, reranking, and the deterministic manifest budget gate. */
export async function runDataBuild(options: { outputDir?: string } = {}): Promise<DataManifest> {
  const outputDir = options.outputDir ?? OUTPUT_DIR
  const feedReport = await copyFeedArtifacts({ destinationDir: resolve(outputDir, 'feed') })
  const chunkResult = await runChunkBuild({ outputDir })
  const embeddingResult = await runEmbeddingBuild({ inputDir: outputDir, outputDir })
  await runRerankBuild({ inputDir: outputDir, outputDir })

  const recordedAnswersBytes = await readFile(resolve('corpus/recorded-answers.json'))
  const claimsBytes = await readFile(resolve('corpus/claims.json'))
  const labArtifacts = parseRuntimeLabArtifacts(
    JSON.parse(recordedAnswersBytes.toString('utf8')) as unknown,
    JSON.parse(claimsBytes.toString('utf8')) as unknown,
  )
  await Promise.all([
    writeFile(resolve(outputDir, 'recorded-answers.json'), `${JSON.stringify(labArtifacts.answers, null, 2)}\n`, 'utf8'),
    writeFile(resolve(outputDir, 'claims.json'), `${JSON.stringify(labArtifacts.claims, null, 2)}\n`, 'utf8'),
  ])

  const rawEmbeddingBytes = await fileBytes(resolve(outputDir, 'vectors.i8.bin'))
    + await fileBytes(resolve(outputDir, 'vectors.index.json'))
  if (rawEmbeddingBytes !== embeddingResult.embeddingBytes) {
    throw new Error(`Embedding build reported ${embeddingResult.embeddingBytes} bytes but wrote ${rawEmbeddingBytes}`)
  }
  await compactRuntimeJson(outputDir)

  const embeddingBytes = await fileBytes(resolve(outputDir, 'vectors.i8.bin'))
    + await fileBytes(resolve(outputDir, 'vectors.index.json'))
  if (embeddingBytes > MAX_EMBEDDING_BYTES) {
    throw new Error(`Embedding artifacts use ${embeddingBytes} bytes; maximum is ${MAX_EMBEDDING_BYTES}`)
  }
  const manifestBase: DataManifest = {
    schemaVersion: 1,
    chunker: 'chunkText-whitespace-v1',
    embeddingModel: EMBEDDING_MODEL,
    rerankerModel: RERANK_MODEL,
    files: {
      documents: 'documents.json',
      chunks: 'chunks.json',
      queries: 'queries.json',
      vectors: 'vectors.i8.bin',
      vectorIndex: 'vectors.index.json',
      rerank: 'rerank.json',
      rerankScores: 'rerank.f32.bin',
      recordedVariants: 'recorded-variants.json',
      recordedAnswers: 'recorded-answers.json',
      claims: 'claims.json',
    },
    configs: DATA_CONFIGS.map(({ id }) => id),
    sourceSha256: {
      ...chunkResult.sourceSha256,
      ...(embeddingResult.recordsSha256 ? { recordedAnswers: embeddingResult.recordsSha256 } : {}),
      claims: createHash('sha256').update(claimsBytes).digest('hex'),
    },
    byteSizes: { embeddings: embeddingBytes, shipped: 0 },
  }

  const otherArtifactBytes = await totalArtifactBytes(outputDir)
  let shippedBytes = otherArtifactBytes
  let manifestBytes = renderManifest({ ...manifestBase, byteSizes: { embeddings: embeddingBytes, shipped: shippedBytes } })
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const nextSize = otherArtifactBytes + manifestBytes.byteLength
    if (nextSize === shippedBytes) break
    shippedBytes = nextSize
    manifestBytes = renderManifest({ ...manifestBase, byteSizes: { embeddings: embeddingBytes, shipped: shippedBytes } })
  }
  if (shippedBytes > MAX_SHIPPED_BYTES) {
    throw new Error(`Shipped data uses ${shippedBytes} bytes; maximum is ${MAX_SHIPPED_BYTES}`)
  }
  const manifest: DataManifest = { ...manifestBase, byteSizes: { embeddings: embeddingBytes, shipped: shippedBytes } }
  manifestBytes = renderManifest(manifest)
  if (manifestBytes.byteLength + otherArtifactBytes !== shippedBytes) {
    throw new Error('Could not stabilize the manifest byte count')
  }
  await writeFile(resolve(outputDir, 'manifest.json'), manifestBytes)

  let measured = 0
  for (const path of await listFilesRecursively(outputDir)) measured += await fileBytes(path)
  if (measured !== shippedBytes) throw new Error(`Measured public/data size ${measured} does not match manifest ${shippedBytes}`)
  if (measured > MAX_SHIPPED_BYTES) throw new Error(`Shipped data uses ${measured} bytes; maximum is ${MAX_SHIPPED_BYTES}`)
  console.log(`data:build wrote ${relative(process.cwd(), outputDir)}: embeddings ${embeddingBytes} bytes, feed float16 ${feedReport.runtimeByteLength} bytes, total ${measured} bytes.`)
  return manifest
}

const entryUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (entryUrl === import.meta.url) {
  runDataBuild().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
