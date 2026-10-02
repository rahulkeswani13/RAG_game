import type { RankedHit, TextDoc } from './types'

export interface Bm25Options {
  k1?: number
  b?: number
}

/** Okapi BM25 defaults used by the keyword retriever. */
export const DEFAULT_BM25 = { k1: 1.2, b: 0.75 } as const

/**
 * Lowercase tokens split on whitespace and punctuation.
 * A code of all-caps letters and digits, such as ERR-2041, stays one token.
 * The hyphen inside that code is not a break. foo-bar still splits.
 */
const CODE_OR_WORD = /[A-Z0-9]+(?:-[A-Z0-9]+)+|[A-Za-z0-9]+/g

export function tokenize(text: string): string[] {
  const pattern = new RegExp(CODE_OR_WORD.source, 'g')
  const tokens: string[] = []
  for (const match of text.matchAll(pattern)) {
    tokens.push(match[0].toLowerCase())
  }
  return tokens
}

function termFreq(tokens: readonly string[]): Map<string, number> {
  const freq = new Map<string, number>()
  for (const token of tokens) freq.set(token, (freq.get(token) ?? 0) + 1)
  return freq
}

function uniqueTerms(tokens: readonly string[]): string[] {
  const seen = new Set<string>()
  const terms: string[] = []
  for (const token of tokens) {
    if (seen.has(token)) continue
    seen.add(token)
    terms.push(token)
  }
  return terms
}

function resolveBm25(options?: Bm25Options): { k1: number; b: number } {
  return {
    k1: options?.k1 ?? DEFAULT_BM25.k1,
    b: options?.b ?? DEFAULT_BM25.b,
  }
}

interface CorpusStats {
  docCount: number
  avgDocLen: number
  docFreq: Map<string, number>
}

function corpusStats(docs: readonly TextDoc[]): CorpusStats {
  const docFreq = new Map<string, number>()
  let totalLen = 0
  for (const doc of docs) {
    const freq = termFreq(tokenize(doc.text))
    totalLen += [...freq.values()].reduce((sum, count) => sum + count, 0)
    for (const term of freq.keys()) docFreq.set(term, (docFreq.get(term) ?? 0) + 1)
  }
  return {
    docCount: docs.length,
    avgDocLen: docs.length === 0 ? 0 : totalLen / docs.length,
    docFreq,
  }
}

/**
 * BM25 of one document. IDF is ln(1 + (N - df + 0.5) / (df + 0.5)).
 * Each distinct query term contributes once. Document length is the token count.
 */
export function bm25Score(
  doc: TextDoc,
  query: string,
  docs: readonly TextDoc[],
  options?: Bm25Options,
): number {
  const stats = corpusStats(docs)
  const freq = termFreq(tokenize(doc.text))
  const docLen = [...freq.values()].reduce((sum, count) => sum + count, 0)
  return scoreTerms(freq, docLen, uniqueTerms(tokenize(query)), stats, resolveBm25(options))
}

function scoreTerms(
  freq: ReadonlyMap<string, number>,
  docLen: number,
  queryTerms: readonly string[],
  stats: CorpusStats,
  params: { k1: number; b: number },
): number {
  if (stats.docCount === 0 || queryTerms.length === 0) return 0
  const ratio = stats.avgDocLen === 0 ? 0 : docLen / stats.avgDocLen
  const norm = 1 - params.b + params.b * ratio
  let score = 0
  for (const term of queryTerms) {
    const df = stats.docFreq.get(term) ?? 0
    const tf = freq.get(term) ?? 0
    if (df === 0 || tf === 0) continue
    const idf = Math.log(1 + (stats.docCount - df + 0.5) / (df + 0.5))
    const denom = tf + params.k1 * norm
    if (denom === 0) continue
    score += idf * ((tf * (params.k1 + 1)) / denom)
  }
  return score
}

/** Rank every document by BM25, highest score first. Ties keep input order. */
export function rankBm25(
  docs: readonly TextDoc[],
  query: string,
  options?: Bm25Options,
): RankedHit[] {
  const params = resolveBm25(options)
  const stats = corpusStats(docs)
  const queryTerms = uniqueTerms(tokenize(query))
  const hits = docs.map((doc, index) => {
    const freq = termFreq(tokenize(doc.text))
    const docLen = [...freq.values()].reduce((sum, count) => sum + count, 0)
    return { id: doc.id, score: scoreTerms(freq, docLen, queryTerms, stats, params), index }
  })
  hits.sort((left, right) => right.score - left.score || left.index - right.index)
  return hits.map(({ id, score }) => ({ id, score }))
}
