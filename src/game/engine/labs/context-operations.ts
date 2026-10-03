import type { CorpusBundle, CorpusQuery } from '../../data/corpusStore'
import { runPipelineDetailed } from '../retrieval/pipeline'
import type { PipelineConfig } from '../retrieval/types'
import { retainContextTokens } from './context-text'

export interface ConversationTurn {
  role: 'user'
  text: string
}

export type HistoryBasis = 'prior-entity' | 'wrong-entity' | 'none'

export interface HistoryRewriteHit {
  rank: number
  chunkId: string
  docId: string
  title: string
  score: number
  text: string
  matchedGoldAnchors: string[]
}

export interface HistoryRewriteCandidate {
  id: 'preserve-payout' | 'wrong-password-reset' | 'unresolved'
  label: string
  searchInput: string
  historyBasis: HistoryBasis
  pipeline: PipelineConfig
  hits: HistoryRewriteHit[]
}

export interface HistoryRewriteCase {
  ready: boolean
  queryId: 'q-027'
  history: ConversationTurn[]
  provenance: {
    kind: 'constructed-history-rewrite'
    note: string
    pipeline: 'keyword BM25 over the selected corpus chunks; no vector or model call'
  }
  pipeline: PipelineConfig
  candidates: HistoryRewriteCandidate[]
  reason?: string
}

export type ContextDedupPolicy = 'retain-repeats' | 'collapse-exact-chunk-ids'

export interface ConstructedPassage {
  chunkId: string
  docId: string
  title: string
  retrievalRank: number
  copyIndex: number
  repeatCount: number
  text: string
  tokenCount: number
  goldAnchors: string[]
}

export interface IncludedPassage extends ConstructedPassage {
  includedTokens: number
  includedText: string
  survivingGoldAnchors: string[]
}

export interface ContextDedupRun {
  policy: ContextDedupPolicy
  budgetTokens: number
  inputPassages: ConstructedPassage[]
  duplicateCopiesRemoved: number
  includedPassages: IncludedPassage[]
  survivingGoldAnchors: string[]
}

export interface ContextDedupScenario {
  id: 'repeats-before-needed-source' | 'needed-source-before-repeats'
  label: string
  description: string
  budgetTokens: number
  repeatedChunkId: string
  neededChunkId: string
  sourceIds: string[]
  runs: Record<ContextDedupPolicy, ContextDedupRun>
}

export interface ContextDedupCase {
  ready: boolean
  queryId: 'q-025'
  provenance: {
    kind: 'constructed-context-assembly'
    note: string
    retrieval: 'actual hybrid pipeline results from the selected corpus configuration'
    tokenization: 'whitespace-separated tokens, matching the lab context budget counter'
  }
  retrievalConfig?: PipelineConfig
  retrievedSources: Array<Pick<ConstructedPassage, 'chunkId' | 'docId' | 'title' | 'retrievalRank' | 'text' | 'tokenCount' | 'goldAnchors'>>
  scenarios: ContextDedupScenario[]
  reason?: string
}

const HISTORY: ConversationTurn[] = [
  { role: 'user', text: 'What day does Brackenpost send creator payout transfers?' },
  { role: 'user', text: 'When does it arrive?' },
]

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

function tokenize(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean)
}

function unavailableHistory(reason: string): HistoryRewriteCase {
  return {
    ready: false,
    queryId: 'q-027',
    history: HISTORY.map((turn) => ({ ...turn })),
    provenance: {
      kind: 'constructed-history-rewrite',
      note: 'The conversation and candidate rewrites are constructed for this exercise, not a recorded model rewrite.',
      pipeline: 'keyword BM25 over the selected corpus chunks; no vector or model call',
    },
    pipeline: { retriever: 'keyword', topK: 5, rerank: false, rrfK: 60, alpha: 0.5, role: 'public' },
    candidates: [],
    reason,
  }
}

/**
 * Constructs a short history case and runs every candidate input through the
 * real keyword retriever. The candidate wording is authored, not attributed to
 * a recorded rewrite or model generation.
 */
export function buildHistoryRewriteCase(bundle: CorpusBundle): HistoryRewriteCase {
  const query = bundle.queries.get('q-027')
  if (!query) return unavailableHistory('The selected corpus has no q-027 query and verified source anchors.')

  const candidates: Array<Omit<HistoryRewriteCandidate, 'hits' | 'pipeline'>> = [
    {
      id: 'preserve-payout',
      label: 'Carry forward the payout entity',
      searchInput: 'When does the Brackenpost creator payout transfer arrive?',
      historyBasis: 'prior-entity',
    },
    {
      id: 'wrong-password-reset',
      label: 'Substitute a different entity',
      searchInput: 'When does the password-reset link arrive?',
      historyBasis: 'wrong-entity',
    },
    {
      id: 'unresolved',
      label: 'Search with the unresolved follow-up',
      searchInput: 'When does it arrive?',
      historyBasis: 'none',
    },
  ]
  const config: PipelineConfig = {
    retriever: 'keyword',
    topK: 5,
    rerank: false,
    rrfK: 60,
    alpha: 0.5,
    role: query.userRole,
  }
  const goldAnchors = query.goldAnchors.map(normalize)
  const results = candidates.map((candidate) => {
    const result = runPipelineDetailed(config, { id: `constructed:${candidate.id}`, text: candidate.searchInput }, bundle.data)
    return {
      ...candidate,
      pipeline: config,
      hits: result.hits.flatMap((hit) => {
        const chunk = bundle.data.documents.find((document) => document.id === hit.id)
        const ref = bundle.chunkRefs.get(hit.id)
        const docId = ref?.docId
        const document = docId === undefined ? undefined : bundle.documents.get(docId)
        if (!chunk || !docId || !document) return []
        return [{
          rank: hit.retrievalRank ?? 0,
          chunkId: hit.id,
          docId,
          title: document.title,
          score: hit.score,
          text: chunk.text,
          matchedGoldAnchors: goldAnchors.filter((anchor) => normalize(chunk.text).includes(anchor)),
        }]
      }),
    }
  })
  const resolved = results.find(({ id }) => id === 'preserve-payout')
  const wrongEntity = results.find(({ id }) => id === 'wrong-password-reset')
  const unresolved = results.find(({ id }) => id === 'unresolved')
  const contrastIsPresent = (resolved?.hits.some(({ matchedGoldAnchors: anchors }) => anchors.length > 0) ?? false) &&
    (wrongEntity?.hits.every(({ matchedGoldAnchors: anchors }) => anchors.length === 0) ?? false) &&
    (unresolved?.hits.every(({ matchedGoldAnchors: anchors }) => anchors.length === 0) ?? false)
  const ready = results.every(({ hits }) => hits.length > 0) && contrastIsPresent

  return {
    ready,
    queryId: 'q-027',
    history: HISTORY.map((turn) => ({ ...turn })),
    provenance: {
      kind: 'constructed-history-rewrite',
      note: 'The conversation and candidate rewrites are constructed for this exercise, not a recorded model rewrite.',
      pipeline: 'keyword BM25 over the selected corpus chunks; no vector or model call',
    },
    pipeline: config,
    candidates: results,
    ...(!ready ? { reason: results.some(({ hits }) => hits.length === 0)
      ? 'The selected corpus did not return inspectable keyword hits for every candidate.'
      : 'The actual keyword hits no longer show the required supported-versus-miss contrast.' } : {}),
  }
}

function sourcePassage(
  bundle: CorpusBundle,
  query: CorpusQuery,
  chunkId: string,
  retrievalRank: number,
): ConstructedPassage | undefined {
  const chunk = bundle.data.documents.find((document) => document.id === chunkId)
  const docId = bundle.chunkRefs.get(chunkId)?.docId
  const source = docId === undefined ? undefined : bundle.documents.get(docId)
  if (!chunk || !docId || !source) return undefined
  const text = chunk.text
  const goldAnchors = query.goldAnchors.map(normalize).filter((anchor) => normalize(text).includes(anchor))
  return {
    chunkId,
    docId,
    title: source.title,
    retrievalRank,
    copyIndex: 1,
    repeatCount: 1,
    text,
    tokenCount: tokenize(text).length,
    goldAnchors,
  }
}

function assembledPassages(
  sources: readonly ConstructedPassage[],
  repeatedChunkId: string,
  neededChunkId: string,
  order: 'repeated-first' | 'needed-first',
): ConstructedPassage[] {
  const byId = new Map(sources.map((source) => [source.chunkId, source]))
  const repeated = byId.get(repeatedChunkId)
  const needed = byId.get(neededChunkId)
  if (!repeated || !needed) return []
  const base = sources.filter((source) => source.chunkId !== repeatedChunkId && source.chunkId !== neededChunkId)
  const repeatedCopies = [1, 2].map((copyIndex) => ({ ...repeated, copyIndex, repeatCount: 2 }))
  return order === 'repeated-first'
    ? [...repeatedCopies, needed, ...base]
    : [needed, ...repeatedCopies, ...base]
}

function applyPolicyAndBudget(
  passages: readonly ConstructedPassage[],
  budgetTokens: number,
  policy: ContextDedupPolicy,
): ContextDedupRun {
  const seen = new Set<string>()
  const kept = passages.filter((passage) => {
    if (policy === 'retain-repeats') return true
    if (seen.has(passage.chunkId)) return false
    seen.add(passage.chunkId)
    return true
  })
  let remaining = budgetTokens
  const includedPassages = kept.map((passage) => {
    const { includedTokens, includedText } = retainContextTokens(passage.text, remaining)
    remaining = Math.max(0, remaining - includedTokens)
    const survivingGoldAnchors = passage.goldAnchors.filter((anchor) => normalize(includedText).includes(anchor))
    return { ...passage, includedTokens, includedText, survivingGoldAnchors }
  })
  return {
    policy,
    budgetTokens,
    inputPassages: passages.map((passage) => ({ ...passage })),
    duplicateCopiesRemoved: passages.length - kept.length,
    includedPassages,
    survivingGoldAnchors: [...new Set(includedPassages.flatMap((passage) => passage.survivingGoldAnchors))],
  }
}

/**
 * Builds two constructed assemblies from real top-five hybrid retrieval hits.
 * The measured operation is exact chunk-ID deduplication plus whitespace-token
 * truncation; neither generated-answer behavior nor MMR is simulated.
 */
export function buildContextDedupCase(bundle: CorpusBundle): ContextDedupCase {
  const query = bundle.queries.get('q-025')
  const unavailable = (reason: string): ContextDedupCase => ({
    ready: false,
    queryId: 'q-025',
    provenance: {
      kind: 'constructed-context-assembly',
      note: 'Passage order and repeats are constructed for this exercise; this is not a generated answer effect or an MMR result.',
      retrieval: 'actual hybrid pipeline results from the selected corpus configuration',
      tokenization: 'whitespace-separated tokens, matching the lab context budget counter',
    },
    retrievedSources: [],
    scenarios: [],
    reason,
  })
  if (!query) return unavailable('The selected corpus has no q-025 query and verified source anchors.')

  const retrievalConfig: PipelineConfig = {
    retriever: 'hybrid',
    topK: 5,
    rerank: false,
    rrfK: 60,
    alpha: 0.5,
    role: query.userRole,
  }
  const retrieval = runPipelineDetailed(retrievalConfig, query, bundle.data)
  const sources = retrieval.hits.flatMap((hit) => {
    const passage = sourcePassage(bundle, query, hit.id, hit.retrievalRank ?? 0)
    return passage ? [passage] : []
  })
  const distractor = sources
    .filter((source) => source.goldAnchors.length === 0 && source.tokenCount > 0)
    .sort((left, right) => right.tokenCount - left.tokenCount || left.retrievalRank - right.retrievalRank)[0]
  const needed = sources.find((source) => source.goldAnchors.length > 0)
  if (!distractor || !needed) return unavailable('The selected corpus did not retrieve both a non-gold passage and a gold-anchor passage.')

  const anchor = needed.goldAnchors.find((candidate) => normalize(needed.text).includes(candidate))
  if (!anchor) return unavailable('The retrieved gold passage does not contain a complete verified anchor.')
  const sourceTokens = tokenize(needed.text)
  const anchorStart = sourceTokens.findIndex((_, index) => sourceTokens.slice(index).join(' ').startsWith(anchor))
  if (anchorStart < 0) return unavailable('The retrieved gold passage does not contain a complete verified anchor.')
  const budgetTokens = distractor.tokenCount + anchorStart + tokenize(anchor).length
  if (budgetTokens <= distractor.tokenCount || budgetTokens > distractor.tokenCount * 2) {
    return unavailable('The verified anchor cannot be isolated in the fixed budget after one duplicate distractor.')
  }

  const scenarios: ContextDedupScenario[] = (['repeated-first', 'needed-first'] as const).map((order) => {
    const id = order === 'repeated-first' ? 'repeats-before-needed-source' : 'needed-source-before-repeats'
    const inputPassages = assembledPassages(sources, distractor.chunkId, needed.chunkId, order)
    const label = order === 'repeated-first' ? 'Repeated passage consumes space before the needed source' : 'Needed source arrives before the repeated passage'
    return {
      id,
      label,
      description: order === 'repeated-first'
        ? 'Two copies of one actual distractor precede an actual retrieved gold passage. Collapsing the identical chunk ID leaves enough of the fixed budget for its verified anchor.'
        : 'The same actual gold passage precedes the duplicate. Its anchor already fits, so deduplication has no benefit in this ordering.',
      budgetTokens,
      repeatedChunkId: distractor.chunkId,
      neededChunkId: needed.chunkId,
      sourceIds: sources.map(({ chunkId }) => chunkId),
      runs: {
        'retain-repeats': applyPolicyAndBudget(inputPassages, budgetTokens, 'retain-repeats'),
        'collapse-exact-chunk-ids': applyPolicyAndBudget(inputPassages, budgetTokens, 'collapse-exact-chunk-ids'),
      },
    }
  })
  const positive = scenarios[0]
  const counterexample = scenarios[1]
  const positiveRetained = positive?.runs['retain-repeats'].survivingGoldAnchors ?? []
  const positiveCollapsed = positive?.runs['collapse-exact-chunk-ids'].survivingGoldAnchors ?? []
  const counterexampleRetained = counterexample?.runs['retain-repeats'].survivingGoldAnchors ?? []
  const counterexampleCollapsed = counterexample?.runs['collapse-exact-chunk-ids'].survivingGoldAnchors ?? []
  const contrastIsPresent = positiveRetained.length === 0 && positiveCollapsed.includes(anchor) &&
    counterexampleRetained.includes(anchor) && counterexampleCollapsed.includes(anchor)

  return {
    ready: scenarios.every((scenario) => scenario.runs['retain-repeats'].inputPassages.length > 0) && contrastIsPresent,
    queryId: 'q-025',
    provenance: {
      kind: 'constructed-context-assembly',
      note: 'Passage order and repeats are constructed for this exercise; this is not a generated answer effect or an MMR result.',
      retrieval: 'actual hybrid pipeline results from the selected corpus configuration',
      tokenization: 'whitespace-separated tokens, matching the lab context budget counter',
    },
    retrievalConfig,
    retrievedSources: sources.map(({ chunkId, docId, title, retrievalRank, text, tokenCount, goldAnchors }) => ({ chunkId, docId, title, retrievalRank, text, tokenCount, goldAnchors })),
    scenarios,
    ...(!contrastIsPresent ? { reason: 'The current retrieved passages do not reproduce both the deduplication contrast and its order-based counterexample.' } : {}),
  }
}
