import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { rename } from 'node:fs/promises'
import { env, pipeline } from '@huggingface/transformers'
import {
  DATA_CONFIGS,
  reconstructChunkText,
  validateVectorIndexShape,
  type ChunkDescriptor,
  type CorpusDocument,
  type CorpusQuery,
} from './shared.ts'
import { rankRerankCandidates, type CandidateDocument } from './candidates.ts'

export const RERANK_MODEL = 'Xenova/ms-marco-MiniLM-L-6-v2'
const OUTPUT_DIR = resolve('public/data')
const CACHE_PATH = resolve('corpus/.cache/rerank/cross-encoder-v1.json')
const RERANK_CANDIDATE_LIMIT = 50
const MODEL_BATCH_SIZE = 16

interface DocumentsFile {
  schemaVersion: 1
  documents: CorpusDocument[]
}

interface ChunksFile {
  schemaVersion: 1
  chunks: ChunkDescriptor[]
}

interface VectorIndexEntry {
  id: string
  kind: string
  configId?: string
  queryId?: string
  offset: number
  scale: number
}

interface VectorIndexFile {
  schemaVersion: 1
  model: string
  dimension: number
  encoding: 'int8-symmetric-per-vector-max-abs'
  binaryFile: string
  vectorCount: number
  vectors: VectorIndexEntry[]
}

interface CandidatePair {
  queryText: string
  chunkId: string
  chunkText: string
  chunkIndex: number
}

export interface RerankBuildResult {
  model: string
  candidateCount: number
  bytes: number
  scoreBytes: number
  queryIds: string[]
  configIds: string[]
}

interface RerankFile {
  schemaVersion: 1
  model: string
  candidatePolicy: 'per-query-config: weighted-RRF(.5) over all visible BM25/dense ranks, cap50'
  scoreFile: 'rerank.f32.bin'
  scoreEncoding: 'float32-le'
  queryIds: string[]
  configIds: string[]
  chunkIds: string[]
  candidateChunkIndexesByQueryConfig: number[][]
}

interface RerankCache {
  schemaVersion: 1
  model: string
  scores: Record<string, number>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function readJson<T>(path: string): Promise<T> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T
  } catch (error) {
    throw new Error(`Could not read ${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function vectorBytes(
  binary: Uint8Array,
  entry: VectorIndexEntry,
  dimension: number,
): { values: Int8Array; scale: number } {
  if (!Number.isFinite(entry.scale) || entry.scale <= 0) throw new Error(`Invalid vector scale for ${entry.id}`)
  if (!Number.isInteger(entry.offset) || entry.offset < 0 || entry.offset + dimension > binary.byteLength) {
    throw new Error(`Invalid vector byte offset for ${entry.id}`)
  }
  const values = new Int8Array(binary.buffer, binary.byteOffset + entry.offset, dimension)
  return { values, scale: entry.scale }
}

function sameVectorWidth(index: VectorIndexFile, binary: Uint8Array): void {
  if (index.schemaVersion !== 1 || index.encoding !== 'int8-symmetric-per-vector-max-abs') {
    throw new Error('Vector index has an unsupported schema or encoding')
  }
  validateVectorIndexShape(index.dimension, index.vectorCount, binary.byteLength, index.vectors)
}

function queryVector(
  index: VectorIndexFile,
  binary: Uint8Array,
  queryId: string,
  queryVectors: ReadonlyMap<string, VectorIndexEntry>,
): { values: Int8Array; scale: number } {
  const entry = queryVectors.get(queryId)
  if (!entry) throw new Error(`No query embedding for ${queryId}`)
  return vectorBytes(binary, entry, index.dimension)
}

function documentVector(
  index: VectorIndexFile,
  binary: Uint8Array,
  chunkId: string,
  chunkVectors: ReadonlyMap<string, VectorIndexEntry>,
): { values: Int8Array; scale: number } | undefined {
  const entry = chunkVectors.get(chunkId)
  return entry ? vectorBytes(binary, entry, index.dimension) : undefined
}

function candidatePairs(
  queries: readonly CorpusQuery[],
  chunks: readonly ChunkDescriptor[],
  documents: readonly CorpusDocument[],
  vectorIndex: VectorIndexFile,
  vectorData: Uint8Array,
): { pairsByRow: CandidatePair[][]; chunkIds: string[]; candidateCount: number } {
  const docsById = new Map(documents.map((document) => [document.id, document]))
  const chunksByConfig = new Map<string, ChunkDescriptor[]>()
  for (const config of DATA_CONFIGS) chunksByConfig.set(config.id, [])
  const chunkTexts = new Map<string, string>()
  const chunkIndexById = new Map<string, number>()
  chunks.forEach((chunk, index) => chunkIndexById.set(chunk.id, index))
  const queryVectors = new Map(vectorIndex.vectors.filter((vector) => vector.kind === 'query').map((vector) => [vector.id, vector]))
  const chunkVectors = new Map(vectorIndex.vectors.filter((vector) => vector.kind === 'chunk').map((vector) => [vector.id, vector]))
  for (const chunk of chunks) {
    const document = docsById.get(chunk.docId)
    if (!document) throw new Error(`Chunk ${chunk.id} references unknown document ${chunk.docId}`)
    const configChunks = chunksByConfig.get(chunk.configId)
    if (!configChunks) throw new Error(`Chunk ${chunk.id} references unknown config ${chunk.configId}`)
    configChunks.push(chunk)
    chunkTexts.set(chunk.id, reconstructChunkText(document, chunk))
  }

  const chunkIds = chunks.map(({ id }) => id)
  const pairsByRow: CandidatePair[][] = []
  let candidateCount = 0
  for (const query of queries) {
    const queryEmbedding = queryVector(vectorIndex, vectorData, query.id, queryVectors)
    for (const config of DATA_CONFIGS) {
      const configChunks = chunksByConfig.get(config.id) ?? []
      const allDocuments: CandidateDocument[] = configChunks.map((chunk) => {
        const document = docsById.get(chunk.docId)
        const text = chunkTexts.get(chunk.id)
        if (!document || text === undefined) throw new Error(`Could not build retrieval document for ${chunk.id}`)
        const vector = documentVector(vectorIndex, vectorData, chunk.id, chunkVectors)
        return { id: chunk.id, text, acl: document.acl, ...(vector ? { vector } : {}) }
      })
      const candidates = rankRerankCandidates(allDocuments, query.text, queryEmbedding, query.userRole, {
        sourceLimit: allDocuments.length,
        candidateLimit: RERANK_CANDIDATE_LIMIT,
      })
      const pairs = candidates.flatMap(({ id }) => {
        const index = chunkIndexById.get(id)
        const text = chunkTexts.get(id)
        if (index === undefined || text === undefined) return []
        return [{ queryText: query.text, chunkId: id, chunkText: text, chunkIndex: index }]
      })
      candidateCount += pairs.length
      pairsByRow.push(pairs)
    }
  }
  return { pairsByRow, chunkIds, candidateCount }
}

function readLogitRows(output: unknown, expectedCount: number): number[] {
  if (!isRecord(output) || !isRecord(output.logits)) throw new Error('Cross-encoder did not return logits')
  const logits = output.logits
  if (typeof logits.tolist !== 'function') throw new Error('Cross-encoder logits do not support tolist()')
  const rawRows: unknown = Reflect.apply(logits.tolist, logits, [])
  if (!Array.isArray(rawRows) || rawRows.length !== expectedCount) throw new Error('Cross-encoder returned an unexpected batch size')
  const scores: number[] = []
  for (const [index, rawRow] of rawRows.entries()) {
    const row = Array.isArray(rawRow) ? rawRow : [rawRow]
    const score = row[0]
    if (typeof score !== 'number' || !Number.isFinite(score)) throw new Error(`Cross-encoder returned an invalid score at batch offset ${index}`)
    scores.push(score)
  }
  if (typeof logits.dispose === 'function') {
    const disposed: unknown = Reflect.apply(logits.dispose, logits, [])
    if (disposed instanceof Promise) void disposed.catch(() => undefined)
  }
  return scores
}

function pairCacheKey(pair: CandidatePair): string {
  return createHash('sha256').update(`${RERANK_MODEL}\0fp32\0${pair.queryText}\0${pair.chunkText}`).digest('hex')
}

async function readScoreCache(path: string): Promise<Map<string, number>> {
  try {
    const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
    if (!isRecord(parsed) || parsed.schemaVersion !== 1 || parsed.model !== RERANK_MODEL || !isRecord(parsed.scores)) return new Map()
    const entries = Object.entries(parsed.scores).filter((entry): entry is [string, number] =>
      typeof entry[1] === 'number' && Number.isFinite(entry[1]),
    )
    return new Map(entries)
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') return new Map()
    if (error instanceof SyntaxError) return new Map()
    throw error
  }
}

async function writeScoreCache(path: string, scores: ReadonlyMap<string, number>): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  const file: RerankCache = {
    schemaVersion: 1,
    model: RERANK_MODEL,
    scores: Object.fromEntries([...scores.entries()].sort(([left], [right]) => left.localeCompare(right))),
  }
  const temporaryPath = `${path}.${process.pid}.tmp`
  await writeFile(temporaryPath, `${JSON.stringify(file)}\n`, 'utf8')
  await rename(temporaryPath, path)
}

async function scoreCandidates(
  pairsByRow: readonly CandidatePair[][],
  cachePath: string,
): Promise<{ candidateIndexes: number[][]; scores: Float32Array }> {
  const allPairs = pairsByRow.flat()
  if (allPairs.length === 0) return { candidateIndexes: pairsByRow.map(() => []), scores: new Float32Array() }
  const pairByKey = new Map<string, CandidatePair>()
  const keysByRow = pairsByRow.map((pairs) => pairs.map((pair) => {
    const key = pairCacheKey(pair)
    if (!pairByKey.has(key)) pairByKey.set(key, pair)
    return key
  }))
  const scoreByKey = await readScoreCache(cachePath)
  const missing = [...pairByKey.entries()].filter(([key]) => !scoreByKey.has(key))
  console.log(`Cross-encoder cache: ${pairByKey.size - missing.length} cached, ${missing.length} to score.`)
  if (missing.length > 0) {
    env.cacheDir = process.env.RAG_DATA_CACHE ?? resolve(tmpdir(), 'rag-quest-hf-cache')
    let lastProgress = -10
    const scorer = await pipeline('text-classification', RERANK_MODEL, {
      dtype: 'fp32',
      progress_callback: (info) => {
        if (info.status === 'progress_total') {
          const progress = Math.floor(info.progress)
          if (progress - lastProgress >= 10 || progress === 100) {
            lastProgress = progress
            console.log(`Downloading ${RERANK_MODEL}: ${progress}%`)
          }
        }
      },
    })
    try {
      let batchesSinceSave = 0
      for (let start = 0; start < missing.length; start += MODEL_BATCH_SIZE) {
        const batch = missing.slice(start, start + MODEL_BATCH_SIZE)
        const queries = batch.map(([, pair]) => pair.queryText)
        const passages = batch.map(([, pair]) => pair.chunkText)
        const encoded = scorer.tokenizer(queries, {
          text_pair: passages,
          padding: true,
          truncation: true,
        })
        const output: unknown = await scorer.model(encoded)
        const scores = readLogitRows(output, batch.length)
        for (const [index, [key]] of batch.entries()) {
          const score = scores[index]
          if (score === undefined) throw new Error(`Cross-encoder returned no score for ${key}`)
          scoreByKey.set(key, score)
        }
        process.stdout.write(`Reranked ${Math.min(start + MODEL_BATCH_SIZE, missing.length)}/${missing.length} uncached pairs\n`)
        batchesSinceSave += 1
        if (batchesSinceSave >= 32) {
          await writeScoreCache(cachePath, scoreByKey)
          batchesSinceSave = 0
        }
      }
    } finally {
      await scorer.dispose()
    }
    await writeScoreCache(cachePath, scoreByKey)
  }

  const scoreRows = keysByRow.map((keys, rowIndex) => keys.map((key, index) => {
    const pair = pairsByRow[rowIndex]?.[index]
    const score = scoreByKey.get(key)
    if (!pair || score === undefined) throw new Error(`Cross-encoder cache missed score ${key}`)
    return { chunkIndex: pair.chunkIndex, score }
  }))
  return {
    candidateIndexes: scoreRows.map((row) => row.map(({ chunkIndex }) => chunkIndex)),
    scores: Float32Array.from(scoreRows.flatMap((row) => row.map(({ score }) => score))),
  }
}

/** Score up to 50 ACL-visible keyword/dense union candidates per query/config. */
export async function runRerankBuild(options: { inputDir?: string; outputDir?: string; cachePath?: string } = {}): Promise<RerankBuildResult> {
  const inputDir = options.inputDir ?? options.outputDir ?? OUTPUT_DIR
  const outputDir = options.outputDir ?? OUTPUT_DIR
  const cachePath = options.cachePath ?? CACHE_PATH
  const documentsFile = await readJson<DocumentsFile>(resolve(inputDir, 'documents.json'))
  const chunksFile = await readJson<ChunksFile>(resolve(inputDir, 'chunks.json'))
  const queries = await readJson<CorpusQuery[]>(resolve(inputDir, 'queries.json'))
  const vectorIndex = await readJson<VectorIndexFile>(resolve(inputDir, 'vectors.index.json'))
  const vectorData = await readFile(resolve(inputDir, vectorIndex.binaryFile))
  sameVectorWidth(vectorIndex, vectorData)
  if (documentsFile.schemaVersion !== 1 || chunksFile.schemaVersion !== 1) throw new Error('Chunk artifacts must use schemaVersion 1')

  const built = candidatePairs(queries, chunksFile.chunks, documentsFile.documents, vectorIndex, vectorData)
  const scored = await scoreCandidates(built.pairsByRow, cachePath)
  const file: RerankFile = {
    schemaVersion: 1,
    model: RERANK_MODEL,
    candidatePolicy: 'per-query-config: weighted-RRF(.5) over all visible BM25/dense ranks, cap50',
    scoreFile: 'rerank.f32.bin',
    scoreEncoding: 'float32-le',
    queryIds: queries.map(({ id }) => id),
    configIds: DATA_CONFIGS.map(({ id }) => id),
    chunkIds: built.chunkIds,
    candidateChunkIndexesByQueryConfig: scored.candidateIndexes,
  }
  const serialized = `${JSON.stringify(file)}\n`
  await mkdir(outputDir, { recursive: true })
  const binary = Buffer.allocUnsafe(scored.scores.length * Float32Array.BYTES_PER_ELEMENT)
  for (let index = 0; index < scored.scores.length; index += 1) {
    binary.writeFloatLE(scored.scores[index] ?? 0, index * Float32Array.BYTES_PER_ELEMENT)
  }
  await Promise.all([
    writeFile(resolve(outputDir, 'rerank.json'), serialized, 'utf8'),
    writeFile(resolve(outputDir, 'rerank.f32.bin'), binary),
  ])
  const result = {
    model: RERANK_MODEL,
    candidateCount: built.candidateCount,
    bytes: Buffer.byteLength(serialized, 'utf8'),
    scoreBytes: binary.byteLength,
    queryIds: file.queryIds,
    configIds: file.configIds,
  }
  console.log(`Wrote ${result.candidateCount} cross-encoder scores (${result.bytes + result.scoreBytes} bytes).`)
  return result
}

const entryUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (entryUrl === import.meta.url) {
  runRerankBuild().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
