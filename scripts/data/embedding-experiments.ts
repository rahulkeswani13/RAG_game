import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createCorpusStore, type CorpusBundle, type CorpusQuery } from '../../src/game/data/corpusStore.ts'
import {
  EMBEDDING_EXPERIMENT_SOURCE_DIMENSION,
  evaluateEmbeddingExperiment,
  type EmbeddingExperimentVariant,
} from '../../src/game/engine/labs/embedding-experiments.ts'
import type { DenseVectorInput } from '../../src/game/engine/retrieval/types.ts'

const CONFIG_ID = 'tokens-512-o0'
const TOP_K = 5
const VARIANTS = [
  'aligned-384',
  'query-permuted-384',
  'projected-128',
  'projected-64',
] as const satisfies readonly EmbeddingExperimentVariant[]

interface ManifestFile {
  schemaVersion: number
  embeddingModel: string
  files: Record<string, string>
}

interface VectorIndexFile {
  schemaVersion: number
  dimension: number
  vectors: Array<{ id: string; offset: number; scale: number; kind: string; configId?: string }>
}

interface VariantQueryResult {
  goldHitCount: number
  recallAt5: number
  firstGoldRank: number | null
  top5ChunkIds: string[]
}

interface QueryResult {
  queryId: string
  queryType: CorpusQuery['type']
  answerable: boolean
  goldChunkCount: number
  variants: Record<EmbeddingExperimentVariant, VariantQueryResult>
}

interface VariantAggregate {
  queryCount: number
  answerableQueryCount: number
  coveredAnswerableQueryCount: number
  totalGoldChunks: number
  retrievedGoldChunksAt5: number
  meanAnswerableRecallAt5: number
  microGoldCoverageAt5: number
}

interface EmbeddingExperimentManifest {
  schemaVersion: 1
  provenance: {
    kind: 'controlled-vector-space-and-dimension-experiment'
    corpusConfigId: string
    embeddingModel: string
    sourceDimension: number
    topK: number
    sourceHash: string
    sourceFiles: Record<string, string>
    vectorDecoding: string
    sourceNormalization: string
    coordinateMismatch: string
    randomProjection: string
    noGenerativeModel: true
  }
  corpus: {
    indexedChunkCount: number
    queryVectorCount: number
    totalVectorCount: number
    queryTypeCounts: Record<string, number>
  }
  variants: Array<{
    id: EmbeddingExperimentVariant
    label: string
    dimension: number
    indexAndQueryTransform: string
    storage: {
      indexedChunkCoordinateBytes: number
      queryCoordinateBytes: number
      totalCoordinateBytes: number
      percentFewerCoordinateBytesThan384: number
      note: string
    }
  }>
  aggregate: Record<EmbeddingExperimentVariant, VariantAggregate>
  byQueryType: Record<string, Record<EmbeddingExperimentVariant, VariantAggregate>>
  queries: QueryResult[]
  contrastCases: Array<{
    queryId: string
    comparison: string
    selectionRule: string
    recallAt5Delta: number
  }>
}

function sha256(value: Uint8Array | string): string {
  return createHash('sha256').update(value).digest('hex')
}

function vectorIdentity(vector: DenseVectorInput | undefined): unknown {
  if (vector === undefined) return null
  if ('values' in vector && 'scale' in vector) {
    return { scale: vector.scale, values: Array.from(vector.values) }
  }
  return { values: Array.from(vector) }
}

function sourceIdentity(bundle: CorpusBundle): string {
  const documents = [...bundle.data.documents]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((document) => [document.id, document.acl, document.text, vectorIdentity(document.vector)])
  const queries = [...bundle.queries.values()]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((query) => [
      query.id,
      query.type,
      query.text,
      query.userRole,
      [...(bundle.goldChunks.get(query.id) ?? new Set<string>())].sort((left, right) => left.localeCompare(right)),
      vectorIdentity(query.vector),
    ])
  return JSON.stringify({ configId: bundle.configId, documents, queries })
}

async function loadBundle(): Promise<{ bundle: CorpusBundle; manifest: ManifestFile; vectorIndex: VectorIndexFile }> {
  const manifest = JSON.parse(await readFile(resolve('public/data/manifest.json'), 'utf8')) as ManifestFile
  const vectorIndex = JSON.parse(
    await readFile(resolve('public/data', manifest.files.vectorIndex ?? 'vectors.index.json'), 'utf8'),
  ) as VectorIndexFile
  const fetcher = async (url: string): Promise<Response> => {
    const filename = basename(url)
    try {
      return new Response(new Uint8Array(await readFile(resolve('public/data', filename))))
    } catch {
      return new Response('missing', { status: 404 })
    }
  }
  const store = createCorpusStore({ fetcher })
  const bundle = await store.getState().load(CONFIG_ID)
  if (vectorIndex.dimension !== EMBEDDING_EXPERIMENT_SOURCE_DIMENSION) {
    throw new Error(`Expected ${EMBEDDING_EXPERIMENT_SOURCE_DIMENSION}-D source vectors, found ${vectorIndex.dimension}-D.`)
  }
  if (bundle.queries.size !== 120) throw new Error(`Expected all 120 corpus queries, found ${bundle.queries.size}.`)
  return { bundle, manifest, vectorIndex }
}

async function sourceFileHashes(manifest: ManifestFile): Promise<Record<string, string>> {
  const filenames = [
    'manifest.json',
    manifest.files.documents,
    manifest.files.chunks,
    manifest.files.queries,
    manifest.files.vectors,
    manifest.files.vectorIndex,
  ].filter((filename): filename is string => typeof filename === 'string')
  const hashes: Record<string, string> = {}
  for (const filename of [...new Set(filenames)].sort((left, right) => left.localeCompare(right))) {
    hashes[filename] = sha256(await readFile(resolve('public/data', filename)))
  }
  return hashes
}

function aggregate(rows: readonly QueryResult[]): Record<EmbeddingExperimentVariant, VariantAggregate> {
  const output = {} as Record<EmbeddingExperimentVariant, VariantAggregate>
  for (const variant of VARIANTS) {
    const answerable = rows.filter((row) => row.answerable)
    const totalGoldChunks = answerable.reduce((sum, row) => sum + row.goldChunkCount, 0)
    const retrievedGoldChunksAt5 = answerable.reduce((sum, row) => sum + row.variants[variant].goldHitCount, 0)
    output[variant] = {
      queryCount: rows.length,
      answerableQueryCount: answerable.length,
      coveredAnswerableQueryCount: answerable.filter((row) => row.variants[variant].goldHitCount > 0).length,
      totalGoldChunks,
      retrievedGoldChunksAt5,
      meanAnswerableRecallAt5: answerable.length === 0
        ? 0
        : answerable.reduce((sum, row) => sum + row.variants[variant].recallAt5, 0) / answerable.length,
      microGoldCoverageAt5: totalGoldChunks === 0 ? 0 : retrievedGoldChunksAt5 / totalGoldChunks,
    }
  }
  return output
}

function groupedAggregates(rows: readonly QueryResult[]): Record<string, Record<EmbeddingExperimentVariant, VariantAggregate>> {
  const groups = new Map<string, QueryResult[]>()
  for (const row of rows) {
    const group = groups.get(row.queryType) ?? []
    group.push(row)
    groups.set(row.queryType, group)
  }
  return Object.fromEntries([...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, group]) => [type, aggregate(group)]))
}

function contrastCases(rows: readonly QueryResult[]): EmbeddingExperimentManifest['contrastCases'] {
  const answerable = rows.filter((row) => row.answerable)
  const cases: EmbeddingExperimentManifest['contrastCases'] = []
  const comparisons = [
    {
      field: 'query-permuted-384' as const,
      comparison: 'query-permuted-384 minus aligned-384',
      largestLossRule: 'Minimum Recall@5 change across all answerable queries.',
      counterexampleRule: 'Among queries with positive aligned Recall@5 and no loss, choose the largest change; otherwise choose the maximum over all answerable queries.',
    },
    {
      field: 'projected-128' as const,
      comparison: 'projected-128 minus aligned-384',
      largestLossRule: 'Minimum Recall@5 change across all answerable queries.',
      counterexampleRule: 'Among queries with positive aligned Recall@5 and no loss, choose the largest change; otherwise choose the maximum over all answerable queries.',
    },
    {
      field: 'projected-64' as const,
      comparison: 'projected-64 minus aligned-384',
      largestLossRule: 'Minimum Recall@5 change across all answerable queries.',
      counterexampleRule: 'Among queries with positive aligned Recall@5 and no loss, choose the largest change; otherwise choose the maximum over all answerable queries.',
    },
  ]
  for (const comparison of comparisons) {
    const ranked = answerable.map((row) => ({
      row,
      delta: row.variants[comparison.field].recallAt5 - row.variants['aligned-384'].recallAt5,
    }))
    const ordered = [...ranked].sort((left, right) =>
      left.delta - right.delta || left.row.queryId.localeCompare(right.row.queryId),
    )
    const largestLoss = ordered[0]
    const positiveNoLoss = ranked.filter(({ row, delta }) => row.variants['aligned-384'].recallAt5 > 0 && delta >= 0)
    const counterexamplePool = positiveNoLoss.length > 0 ? positiveNoLoss : ranked
    const counterexample = [...counterexamplePool].sort((left, right) =>
      right.delta - left.delta || left.row.queryId.localeCompare(right.row.queryId),
    )[0]
    if (!largestLoss || !counterexample) continue
    cases.push({
      queryId: largestLoss.row.queryId,
      comparison: comparison.comparison,
      selectionRule: comparison.largestLossRule,
      recallAt5Delta: largestLoss.delta,
    })
    cases.push({
      queryId: counterexample.row.queryId,
      comparison: comparison.comparison,
      selectionRule: comparison.counterexampleRule,
      recallAt5Delta: counterexample.delta,
    })
  }
  return cases
}

function dimensionFor(variant: EmbeddingExperimentVariant): number {
  if (variant === 'projected-128') return 128
  if (variant === 'projected-64') return 64
  return EMBEDDING_EXPERIMENT_SOURCE_DIMENSION
}

function makeStorage(bundle: CorpusBundle, variant: EmbeddingExperimentVariant) {
  const dimension = dimensionFor(variant)
  const indexedChunkCount = bundle.data.documents.length
  const queryVectorCount = bundle.queries.size
  const indexedChunkCoordinateBytes = indexedChunkCount * dimension
  const queryCoordinateBytes = queryVectorCount * dimension
  const totalCoordinateBytes = indexedChunkCoordinateBytes + queryCoordinateBytes
  const sourceCoordinateBytes = (indexedChunkCount + queryVectorCount) * EMBEDDING_EXPERIMENT_SOURCE_DIMENSION
  return {
    indexedChunkCoordinateBytes,
    queryCoordinateBytes,
    totalCoordinateBytes,
    percentFewerCoordinateBytesThan384: 100 * (1 - totalCoordinateBytes / sourceCoordinateBytes),
    note: 'Exact signed-int8 coordinate payload bytes; per-vector scale metadata and object overhead are excluded.',
  }
}

function buildManifest(
  bundle: CorpusBundle,
  embeddingModel: string,
  sourceFiles: Record<string, string>,
): EmbeddingExperimentManifest {
  const queries = [...bundle.queries.values()].sort((left, right) => left.id.localeCompare(right.id))
  const rows = queries.map((query): QueryResult => {
    const gold = bundle.goldChunks.get(query.id) ?? new Set<string>()
    const variants = {} as Record<EmbeddingExperimentVariant, VariantQueryResult>
    for (const variant of VARIANTS) {
      const result = evaluateEmbeddingExperiment({
        data: bundle.data,
        query,
        role: query.userRole,
        goldChunkIds: gold,
        variant,
        topK: TOP_K,
      })
      variants[variant] = {
        goldHitCount: result.goldHitCount,
        recallAt5: result.recallAtK,
        firstGoldRank: result.firstGoldRank,
        top5ChunkIds: result.hits.map(({ id }) => id),
      }
    }
    return {
      queryId: query.id,
      queryType: query.type,
      answerable: gold.size > 0,
      goldChunkCount: gold.size,
      variants,
    }
  })
  const sourceHash = `sha256:${sha256(sourceIdentity(bundle))}`
  const vectorCount = bundle.data.documents.length + bundle.queries.size
  const queryTypeCounts: Record<string, number> = {}
  for (const query of queries) queryTypeCounts[query.type] = (queryTypeCounts[query.type] ?? 0) + 1
  const descriptions: Record<EmbeddingExperimentVariant, string> = {
    'aligned-384': 'Use the shipped 384-D quantized query and index vectors unchanged; both sides share the source model coordinates.',
    'query-permuted-384': 'Keep every indexed vector byte-for-byte unchanged; dequantize, L2-normalize, and cyclically shift each query by 73 coordinates in the 384-D basis.',
    'projected-128': 'Apply the same deterministic 384→128 Rademacher projection to normalized query and index vectors, L2-normalize each output, then quantize to signed int8.',
    'projected-64': 'Apply the same deterministic 384→64 Rademacher projection to normalized query and index vectors, L2-normalize each output, then quantize to signed int8.',
  }
  return {
    schemaVersion: 1,
    provenance: {
      kind: 'controlled-vector-space-and-dimension-experiment',
      corpusConfigId: bundle.configId,
      embeddingModel,
      sourceDimension: EMBEDDING_EXPERIMENT_SOURCE_DIMENSION,
      topK: TOP_K,
      sourceHash,
      sourceFiles,
      vectorDecoding: 'Decode each shipped coordinate as int8 / 127 × its recorded per-vector scale before normalization or transformation.',
      sourceNormalization: 'The source embeddings were generated with mean pooling and normalize:true. The aligned-384 baseline preserves the shipped quantized vectors; transformed conditions dequantize and L2-normalize source vectors before applying the transform, then quantize outputs.',
      coordinateMismatch: 'A constructed mismatch: indexed vectors remain byte-for-byte unchanged and each query is dequantized, L2-normalized, then cyclically shifted by 73 places. It does not represent a second embedding model.',
      randomProjection: 'A dense Rademacher matrix uses seeded ±1/√d entries (seed rag-quest-controlled-projection-v1), shared across all query and index vectors; projected outputs are L2-normalized and quantized.',
      noGenerativeModel: true,
    },
    corpus: {
      indexedChunkCount: bundle.data.documents.length,
      queryVectorCount: bundle.queries.size,
      totalVectorCount: vectorCount,
      queryTypeCounts,
    },
    variants: VARIANTS.map((id) => ({
      id,
      label: id === 'aligned-384'
        ? 'Aligned source coordinates, 384-D'
        : id === 'query-permuted-384'
          ? 'Query coordinates shifted, 384-D'
          : `${dimensionFor(id)}-D shared projection`,
      dimension: dimensionFor(id),
      indexAndQueryTransform: descriptions[id],
      storage: makeStorage(bundle, id),
    })),
    aggregate: aggregate(rows),
    byQueryType: groupedAggregates(rows),
    queries: rows,
    contrastCases: contrastCases(rows),
  }
}

function percent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

function renderMarkdown(manifest: EmbeddingExperimentManifest): string {
  const aggregateRows = VARIANTS.map((variant) => {
    const value = manifest.aggregate[variant]
    const storage = manifest.variants.find((entry) => entry.id === variant)?.storage
    return `| ${variant} | ${value.answerableQueryCount}/${value.queryCount} | ${percent(value.meanAnswerableRecallAt5)} | ${percent(value.microGoldCoverageAt5)} | ${storage?.indexedChunkCoordinateBytes.toLocaleString('en-US') ?? '—'} | ${storage?.queryCoordinateBytes.toLocaleString('en-US') ?? '—'} | ${storage?.totalCoordinateBytes.toLocaleString('en-US') ?? '—'} | ${storage?.percentFewerCoordinateBytesThan384.toFixed(1) ?? '—'}% |`
  }).join('\n')
  const typeRows = Object.entries(manifest.byQueryType).map(([type, variants]) =>
    `| ${type} | ${variants['aligned-384'].queryCount} | ${percent(variants['aligned-384'].meanAnswerableRecallAt5)} | ${percent(variants['projected-128'].meanAnswerableRecallAt5)} | ${percent(variants['projected-64'].meanAnswerableRecallAt5)} |`,
  ).join('\n')
  const caseRows = manifest.contrastCases.map((item) => {
    const row = manifest.queries.find(({ queryId }) => queryId === item.queryId)
    const delta = `${item.recallAt5Delta >= 0 ? '+' : ''}${percent(item.recallAt5Delta)}`
    return `| ${item.queryId} | ${item.comparison} | ${delta} | ${item.selectionRule} | ${row?.variants[item.comparison.startsWith('query-permuted') ? 'query-permuted-384' : item.comparison.startsWith('projected-128') ? 'projected-128' : 'projected-64'].top5ChunkIds.join(', ') ?? '—'} |`
  }).join('\n')
  return `# Controlled embedding-space and dimension experiments

This report measures two constructed experiments over the existing corpus bundle. It does not claim to compare two real embedding models or reproduce a trained model with fewer dimensions.

The source is ${manifest.provenance.embeddingModel} at ${manifest.provenance.sourceDimension} dimensions, using the shipped **${manifest.provenance.corpusConfigId}** index and all ${manifest.corpus.queryVectorCount} authored queries. The index has ${manifest.corpus.indexedChunkCount} chunks. All retrieval runs use the live dense-ranking function, role-based ACL filtering, top 5, and the corpus's fixed gold-chunk labels. The source fingerprint is \`${manifest.provenance.sourceHash}\`.

## Measured coverage

“Answerable” means that the shipped query has at least one gold chunk for this exact chunk configuration. Mean Recall@5 is macro-averaged over those answerable queries. Micro gold coverage pools retrieved gold chunks over all gold chunk labels. The per-query results for all 120 queries are in [embedding-experiments.json](../public/data/embedding-experiments.json).

| Condition | Answerable / all queries | Mean answerable Recall@5 | Micro gold coverage@5 | Indexed chunk int8 coordinates (bytes) | Query int8 coordinates (bytes) | Combined int8 coordinates (bytes) | Fewer coordinate bytes than 384-D |
|---|---:|---:|---:|---:|---:|---:|---:|
${aggregateRows}

| Query type | Queries | 384-D aligned Recall@5 | 128-D projected Recall@5 | 64-D projected Recall@5 |
|---|---:|---:|---:|---:|
${typeRows}

These are exact signed-int8 coordinate payload counts for this configuration. The indexed-chunk column counts only the ${manifest.corpus.indexedChunkCount} indexed vectors; the query column separately counts all ${manifest.corpus.queryVectorCount} query vectors. The runtime keeps one scale per vector separately; scale metadata and JavaScript object overhead are excluded. The browser transform caches use the same quantized-vector representation. No model timing estimate is made.

## Controlled conditions

- **Coordinate compatibility:** compare \`aligned-384\` with \`query-permuted-384\`. Both conditions use the same shipped index vectors. The second condition dequantizes and normalizes each query, then cyclically shifts its coordinate positions by 73, leaving the index basis unchanged. This is an intentionally constructed coordinate-space mismatch, not a second trained embedding model.
- **Dimension:** compare the original 384-D coordinates with deterministic 128-D and 64-D shared projections. Each projection uses a single seeded dense Rademacher matrix across queries and indexed chunks, then L2-normalizes and quantizes the outputs. This tests dimensionality reduction of the existing model vectors; it does not simulate a model trained to emit 128 or 64 dimensions.

${manifest.provenance.vectorDecoding} ${manifest.provenance.sourceNormalization} The exact transforms, seed, source file hashes, all per-query Recall@5 values, and top-five chunk IDs are recorded in the generated JSON.

## Automatically selected contrasts

Cases are chosen from all answerable queries by the minimum Recall@5 change for each condition relative to aligned 384-D. The counterexample prefers a query with positive aligned Recall@5 that retains that coverage, then chooses the largest change; if none exists, it uses the maximum among all answerable queries. Every query remains in the JSON so the selected examples do not stand in for aggregate behavior.

| Query | Comparison | Recall@5 change | Selection rule | Top-five chunks in selected condition |
|---|---|---:|---|---|
${caseRows}

## Reproduce

Run \`node --import tsx scripts/data/embedding-experiments.ts --write\` from the repository root. It reads the existing local corpus artifacts, performs no model calls, and writes the matching manifest to \`corpus/embedding-experiments.json\`, \`public/data/embedding-experiments.json\`, and this report.
`
}

export async function buildEmbeddingExperimentArtifacts(): Promise<{
  manifest: EmbeddingExperimentManifest
  markdown: string
}> {
  const { bundle, manifest: corpusManifest, vectorIndex } = await loadBundle()
  const sourceFiles = await sourceFileHashes(corpusManifest)
  const manifest = buildManifest(bundle, corpusManifest.embeddingModel, sourceFiles)
  if (vectorIndex.dimension !== manifest.provenance.sourceDimension) throw new Error('Source vector dimension changed during experiment generation.')
  return { manifest, markdown: renderMarkdown(manifest) }
}

async function main(): Promise<void> {
  const { manifest, markdown } = await buildEmbeddingExperimentArtifacts()
  if (process.argv.includes('--write')) {
    await writeFile(resolve('corpus/embedding-experiments.json'), `${JSON.stringify(manifest, null, 2)}\n`)
    await writeFile(resolve('public/data/embedding-experiments.json'), JSON.stringify(manifest))
    await writeFile(resolve('docs/embedding-experiments.md'), markdown)
    console.log(`Wrote measured embedding experiments for ${manifest.corpus.queryVectorCount} queries (${manifest.provenance.sourceHash}).`)
  } else {
    console.log(markdown)
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await main()
}
