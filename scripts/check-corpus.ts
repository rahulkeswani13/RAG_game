import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createCorpusStore, type CorpusBundle, type CorpusQuery } from '../src/game/data/corpusStore.ts'
import { ndcgAtK, recallAtK } from '../src/game/engine/retrieval/metrics.ts'
import { runPipeline } from '../src/game/engine/retrieval/pipeline.ts'
import type { PipelineConfig, RetrieverId } from '../src/game/engine/retrieval/types.ts'

interface Trap { id: string; description: string; docIds: string[]; queryIds?: string[] }

export interface CorpusTruthReport {
  exactCodes: { count: number; keywordRecallAt5: number; denseRecallAt5: number }
  semanticParaphrases: { count: number; keywordRecallAt5: number; denseRecallAt5: number }
  chunkBoundary: { count: number; recoveredQueries: number; noOverlapRecallAt5: number; overlapRecallAt5: number }
  rerank: { count: number; retrievedNdcgAt5: number; rerankedNdcgAt5: number }
  rerankHardCases: { count: number; retrievedNdcgAt5: number; rerankedNdcgAt5: number; queries: { id: string; retrievedNdcgAt5: number; rerankedNdcgAt5: number }[] }
  restrictedAcl: { count: number; publicRestrictedHits: number }
}

function mean(values: readonly number[]): number {
  if (values.length === 0) return 0
  return values.reduce((total, value) => total + value, 0) / values.length
}

function trapQueries(traps: readonly Trap[], id: string, bundle: CorpusBundle): CorpusQuery[] {
  const trap = traps.find((entry) => entry.id === id)
  if (!trap || !Array.isArray(trap.queryIds) || trap.queryIds.length === 0) throw new Error(`Missing corpus trap queries for ${id}`)
  return trap.queryIds.map((queryId) => {
    const query = bundle.queries.get(queryId)
    if (!query) throw new Error(`Trap ${id} references missing query ${queryId}`)
    return query
  })
}

function config(query: CorpusQuery, retriever: RetrieverId, rerank: boolean): PipelineConfig {
  return { retriever, topK: rerank ? 50 : 5, rrfK: 60, alpha: 0.5, rerank, role: query.userRole }
}

function rankedRelevanceIds(bundle: CorpusBundle, query: CorpusQuery, retriever: RetrieverId, rerank = false): string[] {
  const relevantChunks = bundle.goldChunks.get(query.id) ?? new Set<string>()
  const result = runPipeline(config(query, retriever, rerank), query.id, bundle.data)
  return result.hits.map(({ id }) => {
    if (!relevantChunks.has(id)) return id
    return bundle.chunkRefs.get(id)?.docId ?? id
  })
}

function recall(bundle: CorpusBundle, query: CorpusQuery, retriever: RetrieverId): number {
  return recallAtK(rankedRelevanceIds(bundle, query, retriever), new Set(query.goldDocIds), 5)
}

function ndcg(bundle: CorpusBundle, query: CorpusQuery, rerank: boolean): number {
  return ndcgAtK(rankedRelevanceIds(bundle, query, 'hybrid', rerank), new Set(query.goldDocIds), 5)
}

/** Resolve retrieved chunk IDs to their source documents before checking ACL. */
export function countRestrictedDocumentHits(
  hitIds: readonly string[],
  restrictedDocIds: ReadonlySet<string>,
  chunkDocIds: ReadonlyMap<string, string>,
): number {
  return hitIds.reduce((count, chunkId) => {
    const docId = chunkDocIds.get(chunkId)
    if (!docId) throw new Error(`Retrieved chunk ${chunkId} has no source document`)
    return count + Number(restrictedDocIds.has(docId))
  }, 0)
}

async function generatedStore() {
  return createCorpusStore({
    baseUrl: '/data',
    fetcher: async (url) => {
      const file = url.split('/').at(-1) ?? ''
      try {
        const contents = await readFile(resolve('public/data', file))
        return new Response(new Uint8Array(contents))
      } catch {
        return new Response('missing', { status: 404 })
      }
    },
  })
}

/** Analyze the shipped embeddings and rerank scores, not a hand-picked fixture. */
export async function evaluateCorpusTruths(): Promise<CorpusTruthReport> {
  const traps = JSON.parse(await readFile(resolve('corpus/traps.json'), 'utf8')) as Trap[]
  if (!Array.isArray(traps)) throw new Error('corpus/traps.json must be an array')
  const store = await generatedStore()
  const standard = await store.getState().load('tokens-512-o0')
  const noOverlap = await store.getState().load('tokens-128-o0')
  const overlap = await store.getState().load('tokens-128-o20')

  const codes = trapQueries(traps, 'exact-codes', standard)
  const paraphrases = trapQueries(traps, 'semantic-paraphrase', standard)
  const boundary = trapQueries(traps, 'chunk-boundary', noOverlap)
  const rerankCohort = [...standard.queries.values()].filter((query) =>
    query.goldDocIds.length > 0 && (standard.goldChunks.get(query.id)?.size ?? 0) > 0,
  )
  const rerankHardCases = trapQueries(traps, 'rerank', standard).map((query) => ({
    id: query.id,
    retrievedNdcgAt5: ndcg(standard, query, false),
    rerankedNdcgAt5: ndcg(standard, query, true),
  }))
  const acl = trapQueries(traps, 'restricted-acl', standard)

  const restrictedDocIds = new Set([...standard.documents.values()].filter((doc) => doc.acl === 'restricted').map((doc) => doc.id))
  const chunkDocIds = new Map([...standard.chunkRefs].map(([chunkId, ref]) => [chunkId, ref.docId]))
  let publicRestrictedHits = 0
  for (const query of acl) {
    const result = runPipeline({ ...config(query, 'hybrid', false), role: 'public', topK: standard.data.documents.length }, query.id, standard.data)
    publicRestrictedHits += countRestrictedDocumentHits(result.hits.map(({ id }) => id), restrictedDocIds, chunkDocIds)
  }

  return {
    exactCodes: {
      count: codes.length,
      keywordRecallAt5: mean(codes.map((query) => recall(standard, query, 'keyword'))),
      denseRecallAt5: mean(codes.map((query) => recall(standard, query, 'dense'))),
    },
    semanticParaphrases: {
      count: paraphrases.length,
      keywordRecallAt5: mean(paraphrases.map((query) => recall(standard, query, 'keyword'))),
      denseRecallAt5: mean(paraphrases.map((query) => recall(standard, query, 'dense'))),
    },
    chunkBoundary: {
      count: boundary.length,
      recoveredQueries: boundary.filter((query) =>
        (noOverlap.goldChunks.get(query.id)?.size ?? 0) === 0 && (overlap.goldChunks.get(query.id)?.size ?? 0) > 0,
      ).length,
      noOverlapRecallAt5: mean(boundary.map((query) => recall(noOverlap, query, 'keyword'))),
      overlapRecallAt5: mean(boundary.map((query) => recall(overlap, query, 'keyword'))),
    },
    rerank: {
      count: rerankCohort.length,
      retrievedNdcgAt5: mean(rerankCohort.map((query) => ndcg(standard, query, false))),
      rerankedNdcgAt5: mean(rerankCohort.map((query) => ndcg(standard, query, true))),
    },
    rerankHardCases: {
      count: rerankHardCases.length,
      retrievedNdcgAt5: mean(rerankHardCases.map((query) => query.retrievedNdcgAt5)),
      rerankedNdcgAt5: mean(rerankHardCases.map((query) => query.rerankedNdcgAt5)),
      queries: rerankHardCases,
    },
    restrictedAcl: { count: acl.length, publicRestrictedHits },
  }
}

export function truthFailures(report: CorpusTruthReport): string[] {
  const failures: string[] = []
  if (report.exactCodes.keywordRecallAt5 < 0.9) failures.push('exact-code keyword recall@5 below 0.9')
  if (report.exactCodes.denseRecallAt5 > 0.6) failures.push('exact-code dense recall@5 above 0.6')
  if (report.semanticParaphrases.denseRecallAt5 <= report.semanticParaphrases.keywordRecallAt5) failures.push('dense does not beat keyword on paraphrases')
  if (report.chunkBoundary.recoveredQueries === 0 || report.chunkBoundary.overlapRecallAt5 <= report.chunkBoundary.noOverlapRecallAt5) failures.push('overlap does not recover a boundary answer')
  if (report.rerank.rerankedNdcgAt5 <= report.rerank.retrievedNdcgAt5) failures.push('reranking does not improve nDCG@5')
  if (report.rerankHardCases.rerankedNdcgAt5 <= report.rerankHardCases.retrievedNdcgAt5) failures.push('reranking does not improve difficult-case nDCG@5')
  if (report.restrictedAcl.publicRestrictedHits !== 0) failures.push('public retrieval exposed restricted chunks')
  return failures
}

function format(report: CorpusTruthReport, failures: readonly string[]): string {
  const pct = (value: number) => `${(value * 100).toFixed(1)}%`
  const hardCaseRows = report.rerankHardCases.queries.map((query) =>
    `| ${query.id} | ${pct(query.retrievedNdcgAt5)} | ${pct(query.rerankedNdcgAt5)} |`,
  ).join('\n')
  return `# Corpus retrieval report\n\nGenerated from the shipped Phase 4 corpus and precomputed vectors. Scores use the gold passages recorded in \`corpus/queries.json\`. Runtime reranking combines normalized retrieval and cross-encoder scores equally. The aggregate covers every answerable query with an anchor-containing chunk; the seven difficult cases are also reported separately, including individual regressions.\n\n| Check | Result |\n| --- | ---: |\n| Exact codes: keyword recall@5 (${report.exactCodes.count} queries) | ${pct(report.exactCodes.keywordRecallAt5)} |\n| Exact codes: dense recall@5 | ${pct(report.exactCodes.denseRecallAt5)} |\n| Paraphrases: keyword recall@5 (${report.semanticParaphrases.count} queries) | ${pct(report.semanticParaphrases.keywordRecallAt5)} |\n| Paraphrases: dense recall@5 | ${pct(report.semanticParaphrases.denseRecallAt5)} |\n| Chunk boundary: recovered with 20% overlap (${report.chunkBoundary.count} query) | ${report.chunkBoundary.recoveredQueries} |\n| Chunk boundary: no overlap recall@5 | ${pct(report.chunkBoundary.noOverlapRecallAt5)} |\n| Chunk boundary: 20% overlap recall@5 | ${pct(report.chunkBoundary.overlapRecallAt5)} |\n| Rerank: retrieved nDCG@5 (${report.rerank.count} answerable queries) | ${pct(report.rerank.retrievedNdcgAt5)} |\n| Rerank: reranked nDCG@5 | ${pct(report.rerank.rerankedNdcgAt5)} |\n| Difficult rerank cases: retrieved nDCG@5 (${report.rerankHardCases.count} queries) | ${pct(report.rerankHardCases.retrievedNdcgAt5)} |\n| Difficult rerank cases: reranked nDCG@5 | ${pct(report.rerankHardCases.rerankedNdcgAt5)} |\n| Restricted chunks returned to public role (${report.restrictedAcl.count} queries) | ${report.restrictedAcl.publicRestrictedHits} |\n\n## Difficult rerank queries\n\n| Query | Retrieved nDCG@5 | Reranked nDCG@5 |\n| --- | ---: | ---: |\n${hardCaseRows}\n\n${failures.length === 0 ? 'All required corpus truths passed.' : `Unmet truths: ${failures.join('; ')}.`}\n`
}

const entryUrl = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (entryUrl === import.meta.url) {
  evaluateCorpusTruths().then(async (report) => {
    const failures = truthFailures(report)
    await writeFile(resolve('docs/corpus-report.md'), format(report, failures), 'utf8')
    console.log(format(report, failures))
    if (failures.length > 0) process.exitCode = 1
  }).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
