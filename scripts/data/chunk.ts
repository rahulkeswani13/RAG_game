import { createHash } from 'node:crypto'
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import {
  DATA_CONFIGS,
  createChunkDescriptors,
  parseMarkdownDocument,
  validateQueries,
  type ChunkDescriptor,
  type CorpusDocument,
  type CorpusQuery,
} from './shared.ts'

const CORPUS_DOCS_DIR = resolve('corpus/docs')
const QUERIES_PATH = resolve('corpus/queries.json')
const OUTPUT_DIR = resolve('public/data')

export interface ChunkBuildResult {
  documents: CorpusDocument[]
  chunks: ChunkDescriptor[]
  queries: CorpusQuery[]
  sourceSha256: { documents: string; queries: string }
  outputDir: string
}

interface DocumentsFile {
  schemaVersion: 1
  documents: CorpusDocument[]
}

interface ChunksFile {
  schemaVersion: 1
  chunker: 'chunkText-whitespace-v1'
  configs: typeof DATA_CONFIGS[number][]
  chunks: ChunkDescriptor[]
}

async function sha256(contents: string | Uint8Array): Promise<string> {
  return createHash('sha256').update(contents).digest('hex')
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
}

function assertGoldReferences(queries: readonly CorpusQuery[], documents: readonly CorpusDocument[]): void {
  const docsById = new Map(documents.map((document) => [document.id, document]))
  for (const query of queries) {
    for (const [index, docId] of query.goldDocIds.entries()) {
      const document = docsById.get(docId)
      if (!document) throw new Error(`Query ${query.id} references missing gold document ${docId}`)
      const anchor = query.goldAnchors[index]
      if (!anchor || !document.text.includes(anchor)) {
        throw new Error(`Query ${query.id} anchor ${index + 1} is not an exact span in ${docId}`)
      }
    }
  }
}

/** Read corpus sources, build all nine compact chunk configurations, and write browser JSON. */
export async function runChunkBuild(options: { corpusDocsDir?: string; queriesPath?: string; outputDir?: string } = {}): Promise<ChunkBuildResult> {
  const corpusDocsDir = options.corpusDocsDir ?? CORPUS_DOCS_DIR
  const queriesPath = options.queriesPath ?? QUERIES_PATH
  const outputDir = options.outputDir ?? OUTPUT_DIR
  const entries = await readdir(corpusDocsDir, { withFileTypes: true })
  const markdownPaths = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.md'))
    .map((entry) => resolve(corpusDocsDir, entry.name))
    .sort((left, right) => left.localeCompare(right))
  if (markdownPaths.length === 0) throw new Error(`No markdown corpus documents found in ${corpusDocsDir}`)

  const documents: CorpusDocument[] = []
  const sourceHash = createHash('sha256')
  for (const path of markdownPaths) {
    const contents = await readFile(path, 'utf8')
    sourceHash.update(`${path.slice(corpusDocsDir.length + 1)}\0${contents}\0`)
    documents.push(parseMarkdownDocument(contents))
  }

  const rawQueries = await readFile(queriesPath, 'utf8')
  let parsedQueries: unknown
  try {
    parsedQueries = JSON.parse(rawQueries) as unknown
  } catch (error) {
    throw new Error(`Could not parse ${queriesPath}: ${error instanceof Error ? error.message : String(error)}`)
  }
  const queries = validateQueries(parsedQueries)
  assertGoldReferences(queries, documents)
  const chunks = createChunkDescriptors(documents)

  const documentsFile: DocumentsFile = { schemaVersion: 1, documents }
  const chunksFile: ChunksFile = {
    schemaVersion: 1,
    chunker: 'chunkText-whitespace-v1',
    configs: [...DATA_CONFIGS],
    chunks,
  }
  await Promise.all([
    writeJson(resolve(outputDir, 'documents.json'), documentsFile),
    writeJson(resolve(outputDir, 'chunks.json'), chunksFile),
    writeJson(resolve(outputDir, 'queries.json'), queries),
  ])

  const sourceSha256 = { documents: sourceHash.digest('hex'), queries: await sha256(rawQueries) }
  console.log(`Chunked ${documents.length} documents into ${chunks.length} spans across ${DATA_CONFIGS.length} configs.`)
  return { documents, chunks, queries, sourceSha256, outputDir }
}

const entryUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (entryUrl === import.meta.url) {
  runChunkBuild().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
