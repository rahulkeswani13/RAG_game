import { createStore, type StoreApi } from 'zustand/vanilla'
import type {
  AclRole,
  PipelineData,
  PipelineQuery,
  QuantizedVector,
  RetrievalDocument,
} from '../engine/retrieval/types'

type Fetcher = (url: string) => Promise<Response>

interface CorpusDocument {
  id: string
  title: string
  type: string
  version: string | number
  updatedAt: string
  acl: AclRole
  supersedes?: string
  text: string
}

interface ChunkRef {
  id: string
  docId: string
  configId: string
  ordinal: number
  startToken: number
  endToken: number
  heading?: string
}

export interface CorpusQuery extends PipelineQuery {
  type: 'keyword' | 'semantic' | 'multi-hop' | 'unanswerable' | 'acl'
  userRole: AclRole
  goldDocIds: string[]
  goldAnchors: string[]
}

interface Manifest {
  schemaVersion: number
  configs: string[]
  files: {
    documents: string
    chunks: string
    queries: string
    vectors: string
    vectorIndex: string
    rerank: string
    rerankScores: string
    recordedVariants: string
    recordedAnswers?: string
    claims?: string
  }
}

interface DocumentsFile { schemaVersion: number; documents: CorpusDocument[] }
interface ChunksFile { schemaVersion: number; chunks: ChunkRef[] }
interface VectorRef {
  id: string
  kind: 'chunk' | 'query' | 'rewrite' | 'hyde' | 'multi_query'
  offset: number
  scale: number
  configId?: string
}
interface VectorIndexFile { schemaVersion: number; dimension: number; vectors: VectorRef[] }
interface RerankFile {
  schemaVersion: number
  queryIds: string[]
  configIds: string[]
  chunkIds: string[]
  candidateChunkIndexesByQueryConfig: number[][]
  scoreFile: string
  scoreEncoding: 'float32-le'
}

export interface RecordedVariant {
  recordId: string
  task: 'rewrite' | 'hyde' | 'multi_query'
  queryId: string
  outputs: Array<{ itemIndex: number; text: string }>
  provenance: {
    provider: string
    model: string
    date: string
    promptTemplateId: string
    temperature: number
    attempt?: string
  }
}

interface RecordedVariantsFile { schemaVersion: number; variants: RecordedVariant[] }

export interface RecordedAnswer {
  id: string
  task: string
  queryId: string
  input: {
    query: string
    context?: Array<{ docId: string; title: string; text: string; version?: string; updatedAt?: string; acl?: AclRole }>
    userRole?: AclRole
    [field: string]: unknown
  }
  output: { text: string; items?: string[]; steps?: Array<{ query: string; answer: string }> }
  provenance: {
    provider: string
    model: string
    date: string
    promptTemplateId: string
    temperature: number
    attempt?: string
  }
}

interface RecordedAnswersFile { schemaVersion: number; records: RecordedAnswer[] }

export type VerifiedClaimLabel = 'supported' | 'unsupported' | 'contradicted'

export interface VerifiedClaim {
  id: string
  claim: string
  verifiedLabel: VerifiedClaimLabel
  supportAnchor: string | null
  confidentUnsupported: boolean
}

export interface RecordedClaims {
  recordId: string
  task: string
  queryId: string
  claims: Array<VerifiedClaim & { verificationStatus: string }>
}

interface ClaimsFile { schemaVersion: number; generatedAt: string; records: RecordedClaims[] }

export interface CorpusBundle {
  configId: string
  data: PipelineData
  queries: ReadonlyMap<string, CorpusQuery>
  goldChunks: ReadonlyMap<string, ReadonlySet<string>>
  documents: ReadonlyMap<string, CorpusDocument>
  chunkRefs: ReadonlyMap<string, ChunkRef>
  recordedVariants: ReadonlyMap<string, RecordedVariant>
  variantVectors: ReadonlyMap<string, QuantizedVector>
  recordedAnswers: ReadonlyMap<string, RecordedAnswer>
  claimsByRecord: ReadonlyMap<string, readonly VerifiedClaim[]>
}

export interface CorpusState {
  status: 'idle' | 'loading' | 'ready' | 'error'
  configId: string | null
  bundle: CorpusBundle | null
  error: string | null
  load(configId: string): Promise<CorpusBundle>
}

function checkedJson<T>(value: unknown, name: string): T {
  if (value === null || typeof value !== 'object') throw new Error(`${name} is invalid`)
  return value as T
}

function words(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean)
}

function normalizeAnchor(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

function vectorsById(index: VectorIndexFile, binary: ArrayBuffer): Map<string, QuantizedVector> {
  if (!Number.isInteger(index.dimension) || index.dimension <= 0) throw new Error('Vector dimension is invalid')
  const vectors = new Map<string, QuantizedVector>()
  for (const ref of index.vectors) {
    if (!Number.isInteger(ref.offset) || ref.offset < 0 || ref.offset + index.dimension > binary.byteLength) {
      throw new Error(`Vector offset is invalid for ${ref.id}`)
    }
    if (!Number.isFinite(ref.scale) || ref.scale <= 0) throw new Error(`Vector scale is invalid for ${ref.id}`)
    if (vectors.has(ref.id)) throw new Error(`Duplicate vector ${ref.id}`)
    vectors.set(ref.id, { values: new Int8Array(binary, ref.offset, index.dimension), scale: ref.scale })
  }
  return vectors
}

function rerankScores(file: RerankFile, binary: ArrayBuffer, configId: string): Record<string, Record<string, number>> {
  const configIndex = file.configIds.indexOf(configId)
  if (configIndex < 0) throw new Error(`No rerank scores for ${configId}`)
  if (file.scoreEncoding !== 'float32-le') throw new Error('Unsupported rerank score encoding')
  const rows = file.candidateChunkIndexesByQueryConfig
  if (rows.length !== file.queryIds.length * file.configIds.length) throw new Error('Rerank row count is invalid')
  const expectedScores = rows.reduce((count, row) => count + row.length, 0)
  if (binary.byteLength !== expectedScores * 4) throw new Error('Rerank score binary length is invalid')
  const view = new DataView(binary)
  const table: Record<string, Record<string, number>> = {}
  let scoreOffset = 0
  for (const [queryIndex, queryId] of file.queryIds.entries()) {
    const scores: Record<string, number> = {}
    for (const rowConfigIndex of file.configIds.keys()) {
      const row = rows[queryIndex * file.configIds.length + rowConfigIndex] ?? []
      for (const chunkIndex of row) {
        const chunkId = file.chunkIds[chunkIndex]
        if (!chunkId) throw new Error(`Invalid rerank chunk index ${chunkIndex}`)
        const score = view.getFloat32(scoreOffset * 4, true)
        if (!Number.isFinite(score)) throw new Error(`Invalid rerank score for ${chunkId}`)
        if (rowConfigIndex === configIndex) scores[chunkId] = score
        scoreOffset += 1
      }
    }
    table[queryId] = scores
  }
  return table
}

function assemble(
  configId: string,
  documentsFile: DocumentsFile,
  chunksFile: ChunksFile,
  queryDefs: CorpusQuery[],
  vectorIndex: VectorIndexFile,
  binary: ArrayBuffer,
  rerankFile: RerankFile,
  rerankBinary: ArrayBuffer,
  variantsFile: RecordedVariantsFile,
  answersFile: RecordedAnswersFile,
  claimsFile: ClaimsFile,
): CorpusBundle {
  const documents = new Map(documentsFile.documents.map((doc) => [doc.id, doc]))
  const vectors = vectorsById(vectorIndex, binary)
  const chunkRefs = new Map<string, ChunkRef>()
  const chunks: RetrievalDocument[] = []
  const chunkDocIds = new Map<string, string>()
  for (const ref of chunksFile.chunks) {
    if (ref.configId !== configId) continue
    const doc = documents.get(ref.docId)
    if (!doc) throw new Error(`Chunk ${ref.id} references missing document ${ref.docId}`)
    const tokens = words(doc.text)
    if (!Number.isInteger(ref.startToken) || !Number.isInteger(ref.endToken) || ref.startToken < 0 || ref.endToken > tokens.length || ref.endToken <= ref.startToken) {
      throw new Error(`Chunk ${ref.id} has an invalid token span`)
    }
    if (chunkRefs.has(ref.id)) throw new Error(`Duplicate chunk ${ref.id}`)
    chunkRefs.set(ref.id, ref)
    chunkDocIds.set(ref.id, ref.docId)
    const vector = vectors.get(ref.id)
    if (!vector) throw new Error(`Missing embedding for chunk ${ref.id}`)
    chunks.push({ id: ref.id, text: tokens.slice(ref.startToken, ref.endToken).join(' '), acl: doc.acl, vector })
  }
  if (chunks.length === 0) throw new Error(`No chunks for ${configId}`)

  const queries = new Map<string, CorpusQuery>()
  const goldChunks = new Map<string, ReadonlySet<string>>()
  for (const definition of queryDefs) {
    if (definition.goldDocIds.length !== definition.goldAnchors.length) throw new Error(`Query ${definition.id} has mismatched gold anchors`)
    if (queries.has(definition.id)) throw new Error(`Duplicate query ${definition.id}`)
    const vector = vectors.get(definition.id)
    if (!vector) throw new Error(`Missing embedding for query ${definition.id}`)
    queries.set(definition.id, { ...definition, vector })
    const gold = new Set<string>()
    for (const [index, docId] of definition.goldDocIds.entries()) {
      const anchor = normalizeAnchor(definition.goldAnchors[index] ?? '')
      for (const chunk of chunks) {
        if (chunkDocIds.get(chunk.id) === docId && chunk.text.includes(anchor)) gold.add(chunk.id)
      }
    }
    goldChunks.set(definition.id, gold)
  }

  const recordedVariants = new Map<string, RecordedVariant>()
  const variantVectors = new Map<string, QuantizedVector>()
  for (const variant of variantsFile.variants) {
    if (recordedVariants.has(variant.recordId)) throw new Error(`Duplicate recorded variant ${variant.recordId}`)
    if (!queries.has(variant.queryId)) throw new Error(`Recorded variant ${variant.recordId} has unknown query ${variant.queryId}`)
    recordedVariants.set(variant.recordId, variant)
    for (const output of variant.outputs) {
      const id = `record:${variant.recordId}:${output.itemIndex}`
      const vector = vectors.get(id)
      if (!vector) throw new Error(`Missing embedding for recorded variant ${id}`)
      variantVectors.set(id, vector)
    }
  }

  const recordedAnswers = new Map<string, RecordedAnswer>()
  for (const answer of answersFile.records) {
    if (recordedAnswers.has(answer.id)) throw new Error(`Duplicate recorded answer ${answer.id}`)
    if (!queries.has(answer.queryId)) throw new Error(`Recorded answer ${answer.id} has unknown query ${answer.queryId}`)
    if (!answer.input || typeof answer.input.query !== 'string' || !answer.output || typeof answer.output.text !== 'string') {
      throw new Error(`Recorded answer ${answer.id} is invalid`)
    }
    recordedAnswers.set(answer.id, answer)
  }

  const claimsByRecord = new Map<string, readonly VerifiedClaim[]>()
  for (const record of claimsFile.records) {
    const answer = recordedAnswers.get(record.recordId)
    if (!answer) throw new Error(`Claims record ${record.recordId} has no recorded answer`)
    if (answer.queryId !== record.queryId || answer.task !== record.task) {
      throw new Error(`Claims record ${record.recordId} does not match its recorded answer`)
    }
    if (claimsByRecord.has(record.recordId)) throw new Error(`Duplicate claims record ${record.recordId}`)
    const verifiedClaims = record.claims.map((claim) => {
      if (claim.verificationStatus !== 'verified') throw new Error(`Claim ${claim.id} is not verified`)
      if (claim.verifiedLabel !== 'supported' && claim.verifiedLabel !== 'unsupported' && claim.verifiedLabel !== 'contradicted') {
        throw new Error(`Claim ${claim.id} has an invalid verified label`)
      }
      return {
        id: claim.id,
        claim: claim.claim,
        verifiedLabel: claim.verifiedLabel,
        supportAnchor: claim.supportAnchor,
        confidentUnsupported: claim.confidentUnsupported,
      }
    })
    claimsByRecord.set(record.recordId, verifiedClaims)
  }

  return {
    configId,
    data: { documents: chunks, queries, rerankScores: rerankScores(rerankFile, rerankBinary, configId) },
    queries,
    goldChunks,
    documents,
    chunkRefs,
    recordedVariants,
    variantVectors,
    recordedAnswers,
    claimsByRecord,
  }
}

/** Fetches the precomputed corpus only on first load. State is observable by the later lab UI. */
export function createCorpusStore(options: { fetcher?: Fetcher; baseUrl?: string } = {}): StoreApi<CorpusState> {
  const fetcher = options.fetcher ?? ((url: string) => fetch(url))
  const baseUrl = (options.baseUrl ?? '/data').replace(/\/$/, '')
  const path = (file: string) => `${baseUrl}/${file}`
  const readJson = async <T>(file: string): Promise<T> => {
    const response = await fetcher(path(file))
    if (!response.ok) throw new Error(`Could not load ${file}: HTTP ${response.status}`)
    return checkedJson<T>(await response.json(), file)
  }
  const readBinary = async (file: string): Promise<ArrayBuffer> => {
    const response = await fetcher(path(file))
    if (!response.ok) throw new Error(`Could not load ${file}: HTTP ${response.status}`)
    return response.arrayBuffer()
  }
  const inFlight = new Map<string, Promise<CorpusBundle>>()
  const bundles = new Map<string, CorpusBundle>()
  let artifactPromise: Promise<{
    manifest: Manifest
    documents: DocumentsFile
    chunks: ChunksFile
    queries: CorpusQuery[]
    vectorIndex: VectorIndexFile
    binary: ArrayBuffer
    rerank: RerankFile
    rerankBinary: ArrayBuffer
    variants: RecordedVariantsFile
    answers: RecordedAnswersFile
    claims: ClaimsFile
  }> | null = null

  const artifacts = () => {
    artifactPromise ??= (async () => {
      const manifest = await readJson<Manifest>('manifest.json')
      if (manifest.schemaVersion !== 1) throw new Error('Unsupported corpus manifest version')
      const files = manifest.files
      const [documents, chunks, queries, vectorIndex, binary, rerank, rerankBinary, variants, answers, claims] = await Promise.all([
        readJson<DocumentsFile>(files.documents),
        readJson<ChunksFile>(files.chunks),
        readJson<CorpusQuery[]>(files.queries),
        readJson<VectorIndexFile>(files.vectorIndex),
        readBinary(files.vectors),
        readJson<RerankFile>(files.rerank),
        readBinary(files.rerankScores),
        readJson<RecordedVariantsFile>(files.recordedVariants),
        files.recordedAnswers
          ? readJson<RecordedAnswersFile>(files.recordedAnswers)
          : Promise.resolve<RecordedAnswersFile>({ schemaVersion: 1, records: [] }),
        files.claims
          ? readJson<ClaimsFile>(files.claims)
          : Promise.resolve<ClaimsFile>({ schemaVersion: 1, generatedAt: '', records: [] }),
      ])
      for (const artifact of [documents, chunks, vectorIndex, rerank, variants, answers, claims]) {
        if (artifact.schemaVersion !== 1) throw new Error('Unsupported corpus artifact version')
      }
      if (!Array.isArray(queries)) throw new Error('Corpus queries are invalid')
      if (!Array.isArray(variants.variants)) throw new Error('Recorded variants are invalid')
      if (!Array.isArray(answers.records)) throw new Error('Recorded answers are invalid')
      if (!Array.isArray(claims.records)) throw new Error('Verified claims are invalid')
      if (rerank.scoreFile !== files.rerankScores) throw new Error('Rerank score file does not match manifest')
      return { manifest, documents, chunks, queries, vectorIndex, binary, rerank, rerankBinary, variants, answers, claims }
    })().catch((error: unknown) => {
      artifactPromise = null
      throw error
    })
    return artifactPromise
  }

  return createStore<CorpusState>((set, get) => ({
    status: 'idle',
    configId: null,
    bundle: null,
    error: null,
    load(configId) {
      const cached = bundles.get(configId)
      if (cached) {
        set({ status: 'ready', configId, bundle: cached, error: null })
        return Promise.resolve(cached)
      }
      const current = get()
      if (current.status === 'ready' && current.configId === configId && current.bundle) return Promise.resolve(current.bundle)
      const existing = inFlight.get(configId)
      if (existing) return existing
      set({ status: 'loading', configId, bundle: null, error: null })
      const loading = (async () => {
        const { manifest, documents, chunks, queries, vectorIndex, binary, rerank, rerankBinary, variants, answers, claims } = await artifacts()
        if (!manifest.configs.includes(configId)) throw new Error(`Unknown corpus config ${configId}`)
        const bundle = assemble(configId, documents, chunks, queries, vectorIndex, binary, rerank, rerankBinary, variants, answers, claims)
        bundles.set(configId, bundle)
        return bundle
      })()
      const tracked = loading.then(
        (bundle) => {
          if (get().configId === configId) set({ status: 'ready', bundle, error: null })
          return bundle
        },
        (error: unknown) => {
          const message = error instanceof Error ? error.message : String(error)
          if (get().configId === configId) set({ status: 'error', bundle: null, error: message })
          throw error
        },
      ).finally(() => inFlight.delete(configId))
      inFlight.set(configId, tracked)
      return tracked
    },
  }))
}

export const corpusStore = createCorpusStore()
