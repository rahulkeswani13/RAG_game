import type { CorpusBundle, CorpusQuery } from '../../data/corpusStore'
import { runPipelineDetailed } from '../retrieval/pipeline'
import type {
  AclRole,
  DenseVectorInput,
  DetailedRankedHit,
  DocScores,
  PipelineConfig,
  PipelineData,
  RerankTable,
} from '../retrieval/types'

export interface SourceDocumentVersion {
  id: string
  title: string
  type: string
  version: string | number
  updatedAt: string
  acl: AclRole
  supersedes?: string
}

export interface CorpusSourceVersion {
  configId: string
  fingerprint: string
  documents: readonly SourceDocumentVersion[]
}

export interface SourceSubsetProvenance {
  kind: 'constructed-source-subset'
  note: string
}

/** Retrieval-only projection of an exact corpus bundle and selected source documents. */
export interface CorpusSourceSubset {
  configId: string
  data: PipelineData
  queries: ReadonlyMap<string, CorpusQuery>
  goldChunks: ReadonlyMap<string, ReadonlySet<string>>
  chunkRefs: CorpusBundle['chunkRefs']
  documents: readonly SourceDocumentVersion[]
  sourceVersion: CorpusSourceVersion
  indexedChunkCount: number
  provenance: SourceSubsetProvenance
}

export interface SourceSubsetHit extends DetailedRankedHit {
  docId: string
  title: string
  type: string
  version: string | number
  updatedAt: string
  acl: AclRole
  retrievalRank: number
  isGold: boolean
}

export interface SourceSubsetRetrieval {
  queryId: string
  queryText: string
  sourceVersion: CorpusSourceVersion
  hits: readonly SourceSubsetHit[]
  goldHitCount: number
  firstGoldRank: number | null
  provenance: SourceSubsetProvenance
}

export type RetrievalControls = Omit<PipelineConfig, 'role'>

export interface CachedRetrievalRequest {
  source: CorpusSourceSubset
  queryId: string
  role: AclRole
  config: RetrievalControls
}

export interface CachedRetrievalRequestResult extends SourceSubsetRetrieval {
  role: AclRole
  cacheStatus: 'hit' | 'miss'
}

export interface RetrievalReplay {
  requests: readonly CachedRetrievalRequestResult[]
  summary: {
    requestCount: number
    hitCount: number
    missCount: number
    hitRate: number
  }
  provenance: {
    kind: 'fixed-corpus-request-replay'
    note: string
  }
}

function vectorValues(vector: DenseVectorInput | undefined): readonly number[] | null {
  if (vector === undefined) return null
  if ('values' in vector) return Array.from(vector.values)
  return Array.from(vector)
}

function vectorScale(vector: DenseVectorInput | undefined): number | null {
  if (vector === undefined || !('values' in vector)) return null
  return vector.scale
}

function scoreEntries(scores: DocScores): readonly (readonly [string, number])[] {
  const entries = scores instanceof Map ? [...scores.entries()] : Object.entries(scores)
  return entries.sort(([left], [right]) => left.localeCompare(right))
}

function rerankEntries(scores: RerankTable | undefined): readonly unknown[] {
  if (!scores) return []
  const queries = scores instanceof Map ? [...scores.entries()] : Object.entries(scores)
  return queries
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([queryId, docs]) => [queryId, scoreEntries(docs)])
}

function fnv1a(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function sourceSignature(
  configId: string,
  documents: readonly SourceDocumentVersion[],
  data: PipelineData,
  chunkRefs: CorpusBundle['chunkRefs'],
  goldChunks: ReadonlyMap<string, ReadonlySet<string>>,
): string {
  const indexedDocuments = [...data.documents]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((document) => [
      document.id,
      document.acl,
      document.text,
      vectorScale(document.vector),
      vectorValues(document.vector),
    ])
  return JSON.stringify({
    configId,
    documents: [...documents]
      .sort((left, right) => left.id.localeCompare(right.id))
      .map(({ id, title, type, version, updatedAt, acl, supersedes }) => [id, title, type, version, updatedAt, acl, supersedes ?? null]),
    indexedDocuments,
    chunkRefs: [...chunkRefs]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, ref]) => [id, ref.docId, ref.configId, ref.ordinal, ref.startToken, ref.endToken, ref.heading ?? null]),
    goldChunks: [...goldChunks]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([queryId, chunkIds]) => [queryId, [...chunkIds].sort((left, right) => left.localeCompare(right))]),
    rerankScores: rerankEntries(data.rerankScores),
  })
}

function publicVersion(document: CorpusBundle['documents'] extends ReadonlyMap<string, infer D> ? D : never): SourceDocumentVersion {
  return {
    id: document.id,
    title: document.title,
    type: document.type,
    version: document.version,
    updatedAt: document.updatedAt,
    acl: document.acl,
    ...(document.supersedes === undefined ? {} : { supersedes: document.supersedes }),
  }
}

/**
 * Builds a retrieval-only subset from indexed chunks that already exist in a
 * loaded corpus bundle. It does not reconstruct or claim a historical index.
 */
export function createSourceSubset(
  bundle: CorpusBundle,
  documentIds: readonly string[],
): CorpusSourceSubset {
  const selectedIds = [...new Set(documentIds)].sort((left, right) => left.localeCompare(right))
  if (selectedIds.length === 0) throw new Error('A source subset must select at least one document.')

  const sourceDocuments = selectedIds.map((id) => {
    const document = bundle.documents.get(id)
    if (!document) throw new Error(`Unknown corpus document ${id}.`)
    return document
  })
  const selectedIdSet = new Set(selectedIds)
  const chunkRefs = new Map([...bundle.chunkRefs].filter(([, ref]) => selectedIdSet.has(ref.docId)))
  const selectedChunkIds = new Set(chunkRefs.keys())
  const indexedDocuments = bundle.data.documents.filter((document) => selectedChunkIds.has(document.id))
  if (indexedDocuments.length === 0) {
    throw new Error(`The selected corpus documents have no indexed chunks for ${bundle.configId}.`)
  }
  for (const id of selectedIds) {
    if (![...chunkRefs.values()].some((ref) => ref.docId === id)) {
      throw new Error(`Corpus document ${id} has no indexed chunks for ${bundle.configId}.`)
    }
  }

  const data: PipelineData = { ...bundle.data, documents: indexedDocuments }
  const sourceMetadata = sourceDocuments.map(publicVersion)
  const filteredGoldChunks = new Map(
    [...bundle.goldChunks].map(([queryId, goldIds]) => [
      queryId,
      new Set([...goldIds].filter((chunkId) => selectedChunkIds.has(chunkId))),
    ]),
  )
  const identity = sourceSignature(bundle.configId, sourceMetadata, data, chunkRefs, filteredGoldChunks)
  const fingerprint = `fnv1a-${fnv1a(identity)}`
  return {
    configId: bundle.configId,
    data,
    queries: bundle.queries,
    goldChunks: filteredGoldChunks,
    chunkRefs,
    documents: sourceMetadata,
    sourceVersion: { configId: bundle.configId, fingerprint, documents: sourceMetadata },
    indexedChunkCount: indexedDocuments.length,
    provenance: {
      kind: 'constructed-source-subset',
      note: 'Constructed source subset from shipped corpus artifacts; it is not an observed historical index snapshot.',
    },
  }
}

function configSignature(config: RetrievalControls): readonly unknown[] {
  return [config.retriever, config.topK, config.rerankDepth ?? null, config.rrfK, config.alpha, config.rerank]
}

function querySignature(source: CorpusSourceSubset, queryId: string): readonly unknown[] {
  const query = source.queries.get(queryId)
  if (!query) throw new Error(`Unknown corpus query ${queryId}.`)
  return [query.id, query.text, vectorScale(query.vector), vectorValues(query.vector)]
}

function runRetrieval(
  source: CorpusSourceSubset,
  queryId: string,
  role: AclRole,
  config: RetrievalControls,
): SourceSubsetRetrieval {
  const query = source.queries.get(queryId)
  if (!query) throw new Error(`Unknown corpus query ${queryId}.`)
  const result = runPipelineDetailed({ ...config, role }, query, source.data)
  const goldChunkIds = source.goldChunks.get(queryId) ?? new Set<string>()
  const hits = result.hits.map((hit, index) => {
    const ref = source.chunkRefs.get(hit.id)
    const document = ref ? source.documents.find((item) => item.id === ref.docId) : undefined
    if (!ref || !document) throw new Error(`Retrieved chunk ${hit.id} is missing its corpus source metadata.`)
    return {
      ...hit,
      docId: document.id,
      title: document.title,
      type: document.type,
      version: document.version,
      updatedAt: document.updatedAt,
      acl: document.acl,
      retrievalRank: index + 1,
      isGold: goldChunkIds.has(hit.id),
    }
  })
  const firstGold = hits.find((hit) => hit.isGold)
  return {
    queryId,
    queryText: query.text,
    sourceVersion: source.sourceVersion,
    hits,
    goldHitCount: hits.filter((hit) => hit.isGold).length,
    firstGoldRank: firstGold?.retrievalRank ?? null,
    provenance: source.provenance,
  }
}

/** Runs the actual browser retrieval pipeline against the selected source subset. */
export function retrieveSourceSubset(input: {
  source: CorpusSourceSubset
  queryId: string
  role: AclRole
  config: RetrievalControls
}): SourceSubsetRetrieval {
  return runRetrieval(input.source, input.queryId, input.role, input.config)
}

/**
 * Replays a fixed list of real corpus retrieval requests through an in-memory
 * cache. Hit rate describes this replay only; it is not production telemetry.
 */
export function replayCachedRetrieval(requests: readonly CachedRetrievalRequest[]): RetrievalReplay {
  const entriesByHash = new Map<string, Array<{ signature: string; result: SourceSubsetRetrieval }>>()
  let hitCount = 0
  let missCount = 0
  const results = requests.map((request): CachedRetrievalRequestResult => {
    const identity = sourceSignature(
      request.source.configId,
      request.source.documents,
      request.source.data,
      request.source.chunkRefs,
      request.source.goldChunks,
    )
    const signature = JSON.stringify({
      source: identity,
      query: querySignature(request.source, request.queryId),
      role: request.role,
      config: configSignature(request.config),
    })
    const hash = fnv1a(signature)
    const bucket = entriesByHash.get(hash) ?? []
    const cached = bucket.find((entry) => entry.signature === signature)
    if (cached) {
      hitCount += 1
      return { ...cached.result, role: request.role, cacheStatus: 'hit' }
    }

    missCount += 1
    const result = runRetrieval(request.source, request.queryId, request.role, request.config)
    bucket.push({ signature, result })
    entriesByHash.set(hash, bucket)
    return { ...result, role: request.role, cacheStatus: 'miss' }
  })
  const requestCount = requests.length
  return {
    requests: results,
    summary: {
      requestCount,
      hitCount,
      missCount,
      hitRate: requestCount === 0 ? 0 : hitCount / requestCount,
    },
    provenance: {
      kind: 'fixed-corpus-request-replay',
      note: 'Measured only on this constructed request replay; it is not production telemetry.',
    },
  }
}
