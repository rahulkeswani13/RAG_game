import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { selectUsableVariantOutputs } from '../../src/game/data/recordedVariants.ts'
import { env, pipeline } from '@huggingface/transformers'
import {
  deduplicateByText,
  packQuantizedVectors,
  reconstructChunkText,
  validateVectorIndexShape,
  type ChunkDescriptor,
  type CorpusDocument,
  type CorpusQuery,
  type PackedVectors,
  type VectorIndexEntry,
  type VectorSource,
} from './shared.ts'

export const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2'
export const MAX_EMBEDDING_BYTES = 1_500_000
const OUTPUT_DIR = resolve('public/data')
const RECORDS_PATH = resolve('corpus/recorded-answers.json')
const CACHE_DIR = resolve('corpus/.cache/embeddings')
const BATCH_SIZE = 24
const CACHE_READ_BATCH_SIZE = 128
const EMBEDDING_DIMENSION = 384

interface DocumentsFile {
  schemaVersion: 1
  documents: CorpusDocument[]
}

interface ChunksFile {
  schemaVersion: 1
  chunks: ChunkDescriptor[]
}

export type RecordedVariantTask = 'rewrite' | 'hyde' | 'multi_query'

export interface RecordedProvenance {
  provider: string
  model: string
  date: string
  promptTemplateId: string
  temperature: number
  attempt?: string
}

interface RecordedOutput {
  text: string
  items?: string[]
  steps?: Array<{ query: string; answer: string }>
}

export interface RecordedAnswer {
  id: string
  task: string
  queryId: string
  output: RecordedOutput
  provenance: RecordedProvenance
}

interface RecordedAnswersFile {
  schemaVersion: 1
  records: RecordedAnswer[]
}

export interface RecordedVariantOutput {
  itemIndex: number
  text: string
}

export interface RecordedVariant {
  recordId: string
  task: RecordedVariantTask
  queryId: string
  outputs: RecordedVariantOutput[]
  provenance: RecordedProvenance
}

export interface RecordedVariantsFile {
  schemaVersion: 1
  variants: RecordedVariant[]
}

function variantOutputsFor(record: RecordedAnswer): RecordedVariantOutput[] {
  const texts = record.task === 'multi_query'
    ? record.output.items ?? []
    : [record.output.text, ...(record.output.items ?? []), ...(record.output.steps ?? []).flatMap((step) => [step.query, step.answer])]
  return selectUsableVariantOutputs({
    task: record.task,
    outputs: texts.map((text, itemIndex) => ({ itemIndex, text })),
  })
}

interface TextSource extends Omit<VectorSource, 'vector'> {
  text: string
}

export interface EmbeddingBuildResult {
  model: string
  dimension: number
  vectorCount: number
  embeddingBytes: number
  recordsSha256?: string
  index: VectorIndexEntry[]
}

interface VectorIndexFile {
  schemaVersion: 1
  model: string
  dimension: number
  encoding: 'int8-symmetric-per-vector-max-abs'
  binaryFile: 'vectors.i8.bin'
  vectorCount: number
  vectors: VectorIndexEntry[]
}

interface EmbeddingVectorsResult {
  packed: PackedVectors
  references: VectorIndexEntry[]
}

async function readJson<T>(path: string): Promise<T> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T
  } catch (error) {
    throw new Error(`Could not read ${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export function parseRecordedAnswers(parsed: unknown, queryIds: ReadonlySet<string>, path = 'corpus/recorded-answers.json'): RecordedAnswersFile {
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error(`${path} must be an object`)
  const root = parsed as Record<string, unknown>
  if (root.schemaVersion !== 1 || !Array.isArray(root.records)) throw new Error(`${path} must have schemaVersion 1 and a records array`)
  const seenIds = new Set<string>()
  const records: RecordedAnswer[] = []
  for (const [index, value] of root.records.entries()) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${path} record ${index} must be an object`)
    const record = value as Record<string, unknown>
    const id = nonEmptyString(record.id, `${path} record ${index}.id`)
    const task = nonEmptyString(record.task, `${path} record ${index}.task`)
    const queryId = nonEmptyString(record.queryId, `${path} record ${index}.queryId`)
    if (seenIds.has(id)) throw new Error(`${path} contains duplicate record id ${id}`)
    if (!queryIds.has(queryId)) throw new Error(`${path} record ${id} references unknown query ${queryId}`)
    seenIds.add(id)
    if (typeof record.output !== 'object' || record.output === null || Array.isArray(record.output)) {
      throw new Error(`${path} record ${id}.output must be an object`)
    }
    const output = record.output as Record<string, unknown>
    const text = recordedText(output.text, `${path} record ${id}.output.text`)
    const items = optionalStringArray(output.items, `${path} record ${id}.output.items`)
    const steps = optionalSteps(output.steps, `${path} record ${id}.output.steps`)
    const provenance = parseProvenance(record.provenance, `${path} record ${id}.provenance`)
    records.push({ id, task, queryId, output: { text, ...(items ? { items } : {}), ...(steps ? { steps } : {}) }, provenance })
  }
  return { schemaVersion: 1, records }
}

async function readRecordedAnswers(path: string, queryIds: ReadonlySet<string>): Promise<RecordedAnswersFile> {
  let parsed: unknown
  try {
    parsed = JSON.parse(await readFile(path, 'utf8')) as unknown
  } catch (error) {
    throw new Error(`Could not parse ${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
  return parseRecordedAnswers(parsed, queryIds, path)
}

function parseProvenance(value: unknown, field: string): RecordedProvenance {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${field} must be an object`)
  const provenance = value as Record<string, unknown>
  const temperature = provenance.temperature
  if (typeof temperature !== 'number' || !Number.isFinite(temperature)) throw new Error(`${field}.temperature must be a finite number`)
  const attempt = provenance.attempt
  if (attempt !== undefined && (typeof attempt !== 'string' || !attempt.trim())) throw new Error(`${field}.attempt must be a non-empty string`)
  return {
    provider: nonEmptyString(provenance.provider, `${field}.provider`),
    model: nonEmptyString(provenance.model, `${field}.model`),
    date: nonEmptyString(provenance.date, `${field}.date`),
    promptTemplateId: nonEmptyString(provenance.promptTemplateId, `${field}.promptTemplateId`),
    temperature,
    ...(attempt === undefined ? {} : { attempt: attempt.trim() }),
  }
}

/** Build the browser-readable record text table consumed alongside recorded vectors. */
export function buildRecordedVariants(records: readonly RecordedAnswer[]): RecordedVariantsFile {
  const variants: RecordedVariant[] = []
  for (const record of records) {
    if (record.task !== 'rewrite' && record.task !== 'hyde' && record.task !== 'multi_query') continue
    const outputs = variantOutputsFor(record)
    variants.push({
      recordId: record.id,
      task: record.task,
      queryId: record.queryId,
      outputs,
      provenance: record.provenance,
    })
  }
  return { schemaVersion: 1, variants }
}

function nonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} must be a non-empty string`)
  return value.trim()
}

function recordedText(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} must be a non-empty string`)
  return value
}

function optionalStringArray(value: unknown, field: string): string[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string' && item.trim().length > 0)) {
    throw new Error(`${field} must contain only non-empty strings`)
  }
  return value.map((item) => String(item))
}

function optionalSteps(value: unknown, field: string): Array<{ query: string; answer: string }> | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) throw new Error(`${field} must be an array`)
  return value.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) throw new Error(`${field}[${index}] must be an object`)
    const step = item as Record<string, unknown>
    return {
      query: recordedText(step.query, `${field}[${index}].query`),
      answer: recordedText(step.answer, `${field}[${index}].answer`),
    }
  })
}

function sourceTexts(
  chunks: readonly ChunkDescriptor[],
  documents: readonly CorpusDocument[],
  queries: readonly CorpusQuery[],
  recorded: RecordedAnswersFile,
): TextSource[] {
  const docsById = new Map(documents.map((document) => [document.id, document]))
  const sources: TextSource[] = []
  for (const chunk of chunks) {
    const document = docsById.get(chunk.docId)
    if (!document) throw new Error(`Chunk ${chunk.id} references unknown document ${chunk.docId}`)
    sources.push({
      id: chunk.id,
      kind: 'chunk',
      configId: chunk.configId,
      text: reconstructChunkText(document, chunk),
    })
  }
  for (const query of queries) sources.push({ id: query.id, kind: 'query', queryId: query.id, text: query.text })
  const records = [...recorded.records].sort((left, right) => left.id.localeCompare(right.id))
  for (const record of records) {
    if (record.task !== 'rewrite' && record.task !== 'hyde' && record.task !== 'multi_query') continue
    const kind = record.task
    const outputs = variantOutputsFor(record)
    for (const { itemIndex, text } of outputs) {
      sources.push({
        id: `record:${record.id}:${itemIndex}`,
        kind,
        queryId: record.queryId,
        recordId: record.id,
        itemIndex,
        text,
      })
    }
  }
  const ids = new Set<string>()
  for (const source of sources) {
    if (ids.has(source.id)) throw new Error(`Duplicate embedding source id: ${source.id}`)
    ids.add(source.id)
  }
  return sources
}

function embeddingCachePath(text: string, cacheDir: string): string {
  const key = createHash('sha256').update(`${EMBEDDING_MODEL}\0mean-normalized-fp32\0${text}`).digest('hex')
  return resolve(cacheDir, `${key}.f32.bin`)
}

async function readCachedEmbedding(path: string): Promise<Float32Array | undefined> {
  try {
    const bytes = await readFile(path)
    if (bytes.byteLength !== EMBEDDING_DIMENSION * 4) return undefined
    const vector = new Float32Array(EMBEDDING_DIMENSION)
    for (let index = 0; index < vector.length; index += 1) {
      const value = bytes.readFloatLE(index * 4)
      if (!Number.isFinite(value)) return undefined
      vector[index] = value
    }
    return vector
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') return undefined
    throw error
  }
}

async function writeCachedEmbedding(path: string, vector: ArrayLike<number>): Promise<void> {
  if (vector.length !== EMBEDDING_DIMENSION) throw new Error(`Embedding model must return ${EMBEDDING_DIMENSION} dimensions`)
  const bytes = Buffer.allocUnsafe(EMBEDDING_DIMENSION * 4)
  for (let index = 0; index < EMBEDDING_DIMENSION; index += 1) {
    const value = vector[index]
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Embedding model returned a non-finite value')
    bytes.writeFloatLE(value, index * 4)
  }
  await writeFile(path, bytes)
}

function referenceForSource(source: TextSource, offset: number, scale: number): VectorIndexEntry {
  return {
    id: source.id,
    kind: source.kind,
    ...(source.configId ? { configId: source.configId } : {}),
    ...(source.queryId ? { queryId: source.queryId } : {}),
    ...(source.recordId ? { recordId: source.recordId } : {}),
    ...(source.itemIndex !== undefined ? { itemIndex: source.itemIndex } : {}),
    offset,
    scale,
  }
}

async function embedAll(sources: readonly TextSource[], cacheDir: string): Promise<EmbeddingVectorsResult> {
  if (sources.length === 0) throw new Error('No chunks, queries, or recorded variants were available to embed')
  const { uniqueSources } = deduplicateByText(sources)
  await mkdir(cacheDir, { recursive: true })
  const vectorsByText = new Map<string, Float32Array>()
  const missing: TextSource[] = []
  for (let start = 0; start < uniqueSources.length; start += CACHE_READ_BATCH_SIZE) {
    const batch = uniqueSources.slice(start, start + CACHE_READ_BATCH_SIZE)
    const cacheResults = await Promise.all(batch.map(async (source) => ({
      source,
      vector: await readCachedEmbedding(embeddingCachePath(source.text, cacheDir)),
    })))
    for (const result of cacheResults) {
      if (result.vector) vectorsByText.set(result.source.text, result.vector)
      else missing.push(result.source)
    }
  }
  console.log(`Embedding cache: ${vectorsByText.size} cached, ${missing.length} to embed (${sources.length} refs / ${uniqueSources.length} unique texts).`)

  if (missing.length > 0) {
    env.cacheDir = process.env.RAG_DATA_CACHE ?? resolve(tmpdir(), 'rag-quest-hf-cache')
    let lastProgress = -10
    const embedder = await pipeline('feature-extraction', EMBEDDING_MODEL, {
      dtype: 'fp32',
      progress_callback: (info) => {
        if (info.status === 'progress_total') {
          const progress = Math.floor(info.progress)
          if (progress - lastProgress >= 10 || progress === 100) {
            lastProgress = progress
            console.log(`Downloading ${EMBEDDING_MODEL}: ${progress}%`)
          }
        }
      },
    })
    try {
      for (let start = 0; start < missing.length; start += BATCH_SIZE) {
        const batch = missing.slice(start, start + BATCH_SIZE)
        const output = await embedder(batch.map(({ text }) => text), { pooling: 'mean', normalize: true })
        let vectors: number[][]
        try {
          vectors = output.tolist() as unknown as number[][]
        } finally {
          output.dispose()
        }
        if (vectors.length !== batch.length) throw new Error('Embedding model returned an unexpected batch size')
        for (const [index, vector] of vectors.entries()) {
          const source = batch[index]
          if (!source) throw new Error(`Embedding source missing at batch offset ${index}`)
          if (vector.length !== EMBEDDING_DIMENSION) throw new Error(`Embedding model returned ${vector.length} dimensions, expected ${EMBEDDING_DIMENSION}`)
          const values = Float32Array.from(vector)
          vectorsByText.set(source.text, values)
          await writeCachedEmbedding(embeddingCachePath(source.text, cacheDir), values)
        }
        process.stdout.write(`Embedded ${Math.min(start + BATCH_SIZE, missing.length)}/${missing.length} uncached texts\n`)
      }
    } finally {
      await embedder.dispose()
    }
  }

  const uniqueVectors: VectorSource[] = uniqueSources.map((source) => {
    const vector = vectorsByText.get(source.text)
    if (!vector) throw new Error(`Embedding cache missed source ${source.id}`)
    return {
      id: source.id,
      kind: source.kind,
      ...(source.configId ? { configId: source.configId } : {}),
      ...(source.queryId ? { queryId: source.queryId } : {}),
      ...(source.recordId ? { recordId: source.recordId } : {}),
      ...(source.itemIndex !== undefined ? { itemIndex: source.itemIndex } : {}),
      vector,
    }
  })
  const packed = packQuantizedVectors(uniqueVectors)
  const uniqueRefsByText = new Map<string, VectorIndexEntry>()
  for (const [index, source] of uniqueSources.entries()) {
    const packedRef = packed.vectors[index]
    if (!packedRef) throw new Error(`Packed vector reference missing for ${source.id}`)
    uniqueRefsByText.set(source.text, packedRef)
  }
  const references = sources.map((source) => {
    const packedRef = uniqueRefsByText.get(source.text)
    if (!packedRef) throw new Error(`Packed vector missing for source ${source.id}`)
    return referenceForSource(source, packedRef.offset, packedRef.scale)
  })
  return { packed, references }
}

/** Embed all config-specific chunks and query variants, then quantize to a compact int8 matrix. */
export async function runEmbeddingBuild(options: { inputDir?: string; outputDir?: string; recordsPath?: string; cacheDir?: string } = {}): Promise<EmbeddingBuildResult> {
  const inputDir = options.inputDir ?? options.outputDir ?? OUTPUT_DIR
  const outputDir = options.outputDir ?? OUTPUT_DIR
  const recordsPath = options.recordsPath ?? RECORDS_PATH
  const cacheDir = options.cacheDir ?? CACHE_DIR
  const documentsFile = await readJson<DocumentsFile>(resolve(inputDir, 'documents.json'))
  const chunksFile = await readJson<ChunksFile>(resolve(inputDir, 'chunks.json'))
  const queries = await readJson<CorpusQuery[]>(resolve(inputDir, 'queries.json'))
  if (documentsFile.schemaVersion !== 1 || chunksFile.schemaVersion !== 1) throw new Error('Chunk artifacts must use schemaVersion 1')
  const queryIds = new Set(queries.map(({ id }) => id))
  const recorded = await readRecordedAnswers(recordsPath, queryIds)
  if (!recorded.records.some(({ task }) => task === 'rewrite')
    || !recorded.records.some(({ task }) => task === 'hyde')
    || !recorded.records.some(({ task }) => task === 'multi_query')) {
    throw new Error(`${recordsPath} must include at least one rewrite, HyDE, and multi_query record`)
  }
  const sources = sourceTexts(chunksFile.chunks, documentsFile.documents, queries, recorded)
  const { packed, references } = await embedAll(sources, cacheDir)
  validateVectorIndexShape(packed.dimension, packed.vectors.length, packed.bytes.byteLength, references)
  const indexFile: VectorIndexFile = {
    schemaVersion: 1,
    model: EMBEDDING_MODEL,
    dimension: packed.dimension,
    encoding: 'int8-symmetric-per-vector-max-abs',
    binaryFile: 'vectors.i8.bin',
    vectorCount: packed.vectors.length,
    vectors: references,
  }
  const indexBytes = Buffer.byteLength(`${JSON.stringify(indexFile, null, 2)}\n`, 'utf8')
  const embeddingBytes = indexBytes + packed.bytes.byteLength
  if (embeddingBytes > MAX_EMBEDDING_BYTES) {
    throw new Error(`Embedding artifacts use ${embeddingBytes} bytes; maximum is ${MAX_EMBEDDING_BYTES}`)
  }
  await mkdir(outputDir, { recursive: true })
  const recordedVariants = buildRecordedVariants(recorded.records)
  await Promise.all([
    writeFile(resolve(outputDir, 'vectors.i8.bin'), packed.bytes),
    writeFile(resolve(outputDir, 'vectors.index.json'), `${JSON.stringify(indexFile, null, 2)}\n`, 'utf8'),
    writeFile(resolve(outputDir, 'recorded-variants.json'), `${JSON.stringify(recordedVariants, null, 2)}\n`, 'utf8'),
  ])
  const result: EmbeddingBuildResult = {
    model: EMBEDDING_MODEL,
    dimension: packed.dimension,
    vectorCount: packed.vectors.length,
    embeddingBytes,
    index: references,
    recordsSha256: await sha256(await readFile(recordsPath)),
  }
  console.log(`Wrote ${result.vectorCount} ${result.dimension}-dimensional vectors (${embeddingBytes} bytes).`)
  return result
}

async function sha256(contents: Uint8Array): Promise<string> {
  return createHash('sha256').update(contents).digest('hex')
}

const entryUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (entryUrl === import.meta.url) {
  runEmbeddingBuild().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
