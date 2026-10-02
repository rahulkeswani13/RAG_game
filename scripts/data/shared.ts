import { createHash } from 'node:crypto'
import { chunkText } from '../../src/game/engine/chunking.ts'
import { quantize } from '../../src/game/engine/retrieval/dense.ts'
import type { RankedHit } from '../../src/game/engine/retrieval/types.ts'
import { weightedRrf } from '../../src/game/engine/retrieval/fuse.ts'

export const DATA_CONFIGS = [
  { id: 'tokens-128-o0', sizeTokens: 128, overlapTokens: 0, headingAware: false },
  { id: 'tokens-128-o20', sizeTokens: 128, overlapTokens: 26, headingAware: false },
  { id: 'tokens-256-o0', sizeTokens: 256, overlapTokens: 0, headingAware: false },
  { id: 'tokens-256-o20', sizeTokens: 256, overlapTokens: 51, headingAware: false },
  { id: 'tokens-512-o0', sizeTokens: 512, overlapTokens: 0, headingAware: false },
  { id: 'tokens-512-o20', sizeTokens: 512, overlapTokens: 102, headingAware: false },
  { id: 'tokens-1024-o0', sizeTokens: 1024, overlapTokens: 0, headingAware: false },
  { id: 'tokens-1024-o20', sizeTokens: 1024, overlapTokens: 205, headingAware: false },
  { id: 'heading-aware', sizeTokens: 512, overlapTokens: 0, headingAware: true },
] as const

export type ChunkConfig = (typeof DATA_CONFIGS)[number]
export type AclRole = 'public' | 'internal' | 'restricted'
export type CorpusDocType = 'api' | 'policy' | 'runbook' | 'pricing' | 'changelog' | 'ticket' | 'faq' | 'restricted' | 'postmortem'
export type CorpusQueryType = 'keyword' | 'semantic' | 'multi-hop' | 'unanswerable' | 'acl'

export interface CorpusDocument {
  id: string
  title: string
  type: CorpusDocType
  version: string
  updatedAt: string
  acl: AclRole
  supersedes?: string
  text: string
}

export interface CorpusQuery {
  id: string
  text: string
  type: CorpusQueryType
  userRole: AclRole
  goldDocIds: string[]
  goldAnchors: string[]
}

export interface ChunkDescriptor {
  id: string
  docId: string
  configId: string
  ordinal: number
  startToken: number
  endToken: number
  heading?: string
}

export interface VectorSource {
  id: string
  kind: 'chunk' | 'query' | 'rewrite' | 'hyde' | 'multi_query'
  vector: ArrayLike<number>
  configId?: string
  queryId?: string
  recordId?: string
  itemIndex?: number
}

export type VectorIndexEntry = Omit<VectorSource, 'vector'> & { offset: number; scale: number }

export interface PackedVectors {
  dimension: number
  bytes: Uint8Array
  vectors: VectorIndexEntry[]
}

export interface VectorReferenceShape {
  id: string
  offset: number
  scale: number
}

export interface DeduplicatedTextSources<T extends { text: string }> {
  uniqueSources: T[]
  sourceToUniqueIndex: number[]
}

function fail(message: string): never {
  throw new Error(message)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) return fail(`Expected non-empty string for ${field}`)
  return value.trim()
}

function readYamlScalar(rawValue: string, field: string): string {
  const value = rawValue.trim()
  if (value.startsWith('"')) {
    try {
      const decoded: unknown = JSON.parse(value)
      if (typeof decoded !== 'string') return fail(`Expected a string YAML scalar for ${field}`)
      return decoded
    } catch {
      return fail(`Invalid quoted YAML scalar for ${field}`)
    }
  }
  if (value.startsWith("'")) {
    if (!value.endsWith("'") || value.length < 2) return fail(`Invalid quoted YAML scalar for ${field}`)
    return value.slice(1, -1).replaceAll("''", "'")
  }
  return value
}

/** Parse the deliberately small scalar-only front matter used by corpus documents. */
export function parseMarkdownDocument(markdown: string): CorpusDocument {
  const source = markdown.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (!source.startsWith('---\n')) return fail('Corpus document must start with YAML front matter')
  const end = source.indexOf('\n---\n', 4)
  if (end < 0) return fail('Corpus document front matter must end with ---')

  const metadata: Record<string, string> = {}
  const lines = source.slice(4, end).split('\n')
  for (const line of lines) {
    const match = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line)
    if (!match) return fail(`Invalid front matter line: ${line}`)
    const key = match[1]
    const rawValue = match[2]
    if (key === undefined || rawValue === undefined) return fail(`Invalid front matter line: ${line}`)
    if (Object.prototype.hasOwnProperty.call(metadata, key)) return fail(`Duplicate front matter field: ${key}`)
    metadata[key] = readYamlScalar(rawValue, key)
  }

  const id = readString(metadata.id, 'id')
  const title = readString(metadata.title, `${id}.title`)
  const type = readString(metadata.type, `${id}.type`)
  const validTypes: readonly string[] = ['api', 'policy', 'runbook', 'pricing', 'changelog', 'ticket', 'faq', 'restricted', 'postmortem']
  if (!validTypes.includes(type)) return fail(`Unsupported document type '${type}' in ${id}`)
  const version = readString(metadata.version, `${id}.version`)
  const updatedAt = readString(metadata.updatedAt, `${id}.updatedAt`)
  const acl = readString(metadata.acl, `${id}.acl`)
  if (acl !== 'public' && acl !== 'internal' && acl !== 'restricted') return fail(`Unsupported ACL role '${acl}' in ${id}`)
  const text = source.slice(end + 5).trim()
  if (!text) return fail(`Corpus document ${id} has an empty body`)

  const supersedes = metadata.supersedes
  return {
    id,
    title,
    type: type as CorpusDocType,
    version,
    updatedAt,
    acl,
    ...(supersedes === undefined || supersedes === '' ? {} : { supersedes }),
    text,
  }
}

/** Validate the corpus query file against the runtime and gold-anchor contract. */
export function validateQueries(value: unknown): CorpusQuery[] {
  if (!Array.isArray(value)) return fail('corpus/queries.json must contain a top-level array')
  const seenIds = new Set<string>()
  const queries: CorpusQuery[] = []
  for (const [index, candidate] of value.entries()) {
    if (!isRecord(candidate)) return fail(`Query at index ${index} must be an object`)
    const id = readString(candidate.id, `query[${index}].id`)
    if (seenIds.has(id)) return fail(`Duplicate query id: ${id}`)
    seenIds.add(id)
    const text = readString(candidate.text, `${id}.text`)
    const type = readString(candidate.type, `${id}.type`)
    const queryTypes: readonly string[] = ['keyword', 'semantic', 'multi-hop', 'unanswerable', 'acl']
    if (!queryTypes.includes(type)) return fail(`Unsupported query type '${type}' in ${id}`)
    const userRole = readString(candidate.userRole, `${id}.userRole`)
    if (userRole !== 'public' && userRole !== 'internal' && userRole !== 'restricted') return fail(`Unsupported role '${userRole}' in ${id}`)
    if (!Array.isArray(candidate.goldDocIds) || !candidate.goldDocIds.every((docId) => typeof docId === 'string' && docId.trim().length > 0)) {
      return fail(`Query ${id} goldDocIds must be an array of non-empty strings`)
    }
    if (!Array.isArray(candidate.goldAnchors) || !candidate.goldAnchors.every((anchor) => typeof anchor === 'string' && anchor.trim().length > 0)) {
      return fail(`Query ${id} goldAnchors must be an array of non-empty strings`)
    }
    const goldDocIds = candidate.goldDocIds.map((docId) => String(docId).trim())
    const goldAnchors = candidate.goldAnchors.map((anchor) => String(anchor).trim())
    if (goldDocIds.length !== goldAnchors.length) return fail(`Query ${id} gold anchors must align one-to-one with gold documents`)
    if (type === 'unanswerable' && (goldDocIds.length > 0 || goldAnchors.length > 0)) {
      return fail(`Unanswerable query ${id} must have empty gold arrays`)
    }
    queries.push({ id, text, type: type as CorpusQueryType, userRole, goldDocIds, goldAnchors })
  }
  if (queries.length === 0) return fail('corpus/queries.json must contain at least one query')
  return queries
}

function words(text: string): string[] {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).filter(Boolean) : []
}

/** Deduplicate exact source text while preserving a stable reference map. */
export function deduplicateByText<T extends { text: string }>(sources: readonly T[]): DeduplicatedTextSources<T> {
  const uniqueSources: T[] = []
  const sourceToUniqueIndex: number[] = []
  const indexByText = new Map<string, number>()
  for (const source of sources) {
    let index = indexByText.get(source.text)
    if (index === undefined) {
      index = uniqueSources.length
      indexByText.set(source.text, index)
      uniqueSources.push(source)
    }
    sourceToUniqueIndex.push(index)
  }
  return { uniqueSources, sourceToUniqueIndex }
}

function contentSections(text: string): Array<{ startToken: number; endToken: number; heading?: string }> {
  const lines = text.split('\n')
  const sections: Array<{ startToken: number; endToken: number; heading?: string }> = []
  let tokenOffset = 0
  let sectionStart = 0
  let heading: string | undefined
  for (const line of lines) {
    const lineWords = words(line)
    const headingMatch = /^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(line)
    if (headingMatch && tokenOffset > sectionStart) {
      sections.push({ startToken: sectionStart, endToken: tokenOffset, ...(heading ? { heading } : {}) })
      sectionStart = tokenOffset
      heading = headingMatch[1]?.trim()
    } else if (headingMatch && tokenOffset === sectionStart) {
      heading = headingMatch[1]?.trim()
    }
    tokenOffset += lineWords.length
  }
  if (tokenOffset > sectionStart) sections.push({ startToken: sectionStart, endToken: tokenOffset, ...(heading ? { heading } : {}) })
  if (sections.length === 0 && tokenOffset > 0) sections.push({ startToken: 0, endToken: tokenOffset })
  return sections
}

function groupHeadingSections(
  sections: readonly { startToken: number; endToken: number; heading?: string }[],
  maxTokens: number,
): Array<{ startToken: number; endToken: number; heading?: string }> {
  const groups: Array<{ startToken: number; endToken: number; heading?: string }> = []
  let current: { startToken: number; endToken: number; heading?: string } | undefined
  const flush = () => {
    if (current) groups.push(current)
    current = undefined
  }
  for (const section of sections) {
    const sectionSize = section.endToken - section.startToken
    if (current && current.endToken - current.startToken + sectionSize <= maxTokens) {
      current = { ...current, endToken: section.endToken }
      continue
    }
    flush()
    if (sectionSize > maxTokens) groups.push(section)
    else current = section
  }
  flush()
  return groups
}

function chunkId(docId: string, configId: string, ordinal: number, startToken: number, endToken: number): string {
  const digest = createHash('sha256').update(`${docId}\0${configId}\0${ordinal}\0${startToken}\0${endToken}`).digest('hex').slice(0, 12)
  return `c_${digest}`
}

function descriptorsForRange(
  document: CorpusDocument,
  config: ChunkConfig,
  startToken: number,
  endToken: number,
  initialOrdinal: number,
  heading?: string,
): ChunkDescriptor[] {
  const documentWords = words(document.text)
  const rangeWords = documentWords.slice(startToken, endToken)
  const rangeText = rangeWords.join(' ')
  const rendered = chunkText(rangeText, config.sizeTokens, config.overlapTokens)
  const overlap = Math.min(Math.max(0, config.overlapTokens), Math.floor(config.sizeTokens / 2))
  const step = Math.max(1, config.sizeTokens - overlap)
  const chunks: ChunkDescriptor[] = []
  let ordinal = initialOrdinal
  for (let localStart = 0; localStart < rangeWords.length; localStart += step) {
    const localEnd = Math.min(rangeWords.length, localStart + config.sizeTokens)
    if (localEnd <= localStart) break
    const chunk: ChunkDescriptor = {
      id: chunkId(document.id, config.id, ordinal, startToken + localStart, startToken + localEnd),
      docId: document.id,
      configId: config.id,
      ordinal,
      startToken: startToken + localStart,
      endToken: startToken + localEnd,
      ...(heading ? { heading } : {}),
    }
    if (reconstructChunkText(document, chunk) !== rendered[ordinal - initialOrdinal]) {
      return fail(`Chunk span does not match chunkText output for ${document.id}/${config.id}/${ordinal}`)
    }
    chunks.push(chunk)
    ordinal += 1
    if (localEnd >= rangeWords.length) break
  }
  return chunks
}

/** Produce compact, deterministic spans for the eight shared chunkText presets and one heading-aware preset. */
export function createChunkDescriptors(documents: readonly CorpusDocument[]): ChunkDescriptor[] {
  const ids = new Set<string>()
  const docIds = new Set<string>()
  const chunks: ChunkDescriptor[] = []
  for (const document of documents) {
    if (docIds.has(document.id)) return fail(`Duplicate document id: ${document.id}`)
    docIds.add(document.id)
    if (words(document.text).length === 0) return fail(`Corpus document ${document.id} has an empty body`)
    for (const config of DATA_CONFIGS) {
      let configChunks: ChunkDescriptor[]
      if (config.headingAware) {
        const sections = groupHeadingSections(contentSections(document.text), config.sizeTokens)
        configChunks = []
        for (const section of sections) {
          configChunks.push(...descriptorsForRange(
            document,
            config,
            section.startToken,
            section.endToken,
            configChunks.length,
            section.heading,
          ))
        }
      } else {
        configChunks = descriptorsForRange(document, config, 0, words(document.text).length, 0)
      }
      for (const chunk of configChunks) {
        if (ids.has(chunk.id)) return fail(`Chunk id collision: ${chunk.id}`)
        ids.add(chunk.id)
        chunks.push(chunk)
      }
    }
  }
  return chunks
}

/** Recreate exactly the text passed to retrieval rankers from the compact token span. */
export function reconstructChunkText(document: CorpusDocument, chunk: ChunkDescriptor): string {
  if (chunk.docId !== document.id) return fail(`Chunk ${chunk.id} references document ${chunk.docId}, not ${document.id}`)
  const documentWords = words(document.text)
  if (chunk.startToken < 0 || chunk.endToken > documentWords.length || chunk.endToken <= chunk.startToken) {
    return fail(`Invalid token span for chunk ${chunk.id}`)
  }
  return documentWords.slice(chunk.startToken, chunk.endToken).join(' ')
}

/** Merge keyword and dense top lists using equal-weight RRF, then cap the result. */
export function buildRerankCandidates(
  keyword: readonly RankedHit[],
  dense: readonly RankedHit[],
  limit = 50,
): RankedHit[] {
  if (!Number.isFinite(limit) || limit <= 0) return []
  const capped = Math.floor(limit)
  return weightedRrf(keyword, dense, 0.5).slice(0, capped)
}

/** Pack normalized model output as signed int8 rows plus per-vector scales. */
export function packQuantizedVectors(sources: readonly VectorSource[]): PackedVectors {
  if (sources.length === 0) return { dimension: 0, bytes: new Uint8Array(), vectors: [] }
  const dimension = sources[0]?.vector.length ?? 0
  if (!Number.isInteger(dimension) || dimension <= 0) return fail('Embedding vectors must have a positive dimension')
  const seenIds = new Set<string>()
  const bytes = new Uint8Array(sources.length * dimension)
  const vectors: VectorIndexEntry[] = []
  for (const [index, source] of sources.entries()) {
    if (seenIds.has(source.id)) return fail(`Duplicate vector id: ${source.id}`)
    seenIds.add(source.id)
    if (source.vector.length !== dimension) return fail('All embedding vectors must have the same dimension')
    const finiteValues = new Float32Array(dimension)
    for (let component = 0; component < dimension; component += 1) {
      const value = source.vector[component]
      if (typeof value !== 'number' || !Number.isFinite(value)) return fail(`Vector ${source.id} contains a non-finite component`)
      finiteValues[component] = value
    }
    const quantized = quantize(finiteValues)
    bytes.set(quantized.values, index * dimension)
    const { vector: _vector, ...metadata } = source
    vectors.push({ ...metadata, offset: index * dimension, scale: quantized.scale })
  }
  return { dimension, bytes, vectors }
}

/** Validate that unique stored rows are compact and every index ref points to a valid row. */
export function validateVectorIndexShape(
  dimension: number,
  storedVectorCount: number,
  binaryBytes: number,
  references: readonly VectorReferenceShape[],
): void {
  if (!Number.isInteger(dimension) || dimension <= 0) fail('Vector dimension must be a positive integer')
  if (!Number.isInteger(storedVectorCount) || storedVectorCount <= 0) fail('Stored vector count must be a positive integer')
  if (binaryBytes !== storedVectorCount * dimension) fail('Vector binary size does not match the stored row count')
  const ids = new Set<string>()
  const rowOffsets = new Set<number>()
  for (const reference of references) {
    if (!reference.id || ids.has(reference.id)) fail(`Duplicate or empty vector reference id: ${reference.id}`)
    ids.add(reference.id)
    if (!Number.isInteger(reference.offset) || reference.offset < 0 || reference.offset % dimension !== 0 || reference.offset + dimension > binaryBytes) {
      fail(`Invalid vector byte offset for ${reference.id}`)
    }
    if (!Number.isFinite(reference.scale) || reference.scale <= 0) fail(`Invalid vector scale for ${reference.id}`)
    rowOffsets.add(reference.offset)
  }
  if (rowOffsets.size !== storedVectorCount) fail('Vector index refs do not cover every stored row')
}
