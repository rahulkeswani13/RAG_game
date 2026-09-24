import { describe, expect, it } from 'vitest'
import { bm25Score, rankBm25, tokenize } from '../../src/game/engine/retrieval/bm25'
import { FIXTURE_DOCUMENTS } from '../../src/game/engine/retrieval/fixture'

const PARAMS = { k1: 1.2, b: 0.75 }

describe('tokenize', () => {
  it('keeps an all-caps-or-digit code as one token and lowercases it', () => {
    expect(tokenize('ERR-2041')).toEqual(['err-2041'])
    expect(tokenize('(ERR-2041);')).toEqual(['err-2041'])
    expect(tokenize('See HTTP-404-B.')).toEqual(['see', 'http-404-b'])
    expect(tokenize('Hello, WORLD! ERR-2041.')).toEqual(['hello', 'world', 'err-2041'])
  })

  it('splits ordinary hyphens, whitespace, and punctuation', () => {
    expect(tokenize('foo-bar')).toEqual(['foo', 'bar'])
    expect(tokenize('well-known error')).toEqual(['well', 'known', 'error'])
    expect(tokenize('top 5 results')).toEqual(['top', '5', 'results'])
    expect(tokenize("don't stop")).toEqual(['don', 't', 'stop'])
    expect(tokenize('... ---')).toEqual([])
    expect(tokenize('')).toEqual([])
  })
})

describe('rankBm25', () => {
  const docs = [
    { id: 'code', text: 'Gateway returns ERR-2041 when the shard is full.' },
    { id: 'word', text: 'An error occurred. The error code was not recorded. See error logs.' },
  ]

  it('ranks ERR-2041 above a document that only has the word error', () => {
    const ranked = rankBm25(docs, 'ERR-2041', PARAMS)
    expect(ranked.map((hit) => hit.id)).toEqual(['code', 'word'])
    expect(ranked[0]?.score).toBeGreaterThan(0)
    expect(ranked[1]?.score).toBe(0)
    expect(bm25Score(docs[0]!, 'ERR-2041', docs, PARAMS)).toBeCloseTo(ranked[0]!.score, 8)
  })

  it('does not treat the code token as the word error', () => {
    const ranked = rankBm25(docs, 'error', PARAMS)
    expect(ranked[0]?.id).toBe('word')
    expect(ranked.find((hit) => hit.id === 'code')?.score).toBe(0)
  })

  it('matches the hand-computed Okapi BM25 scores', () => {
    // N = 3, lengths 2, 2, 1, avgdl = 5/3, df(cat) = 2
    // idf = ln(1 + (3 - 2 + 0.5) / (2 + 0.5)) = ln(1.6)
    // k1 = 1.2, b = 0.75
    // doc "cat cat": f = 2, dl/avgdl = 1.2, score ≈ 0.6118390439885316
    // doc "cat dog": f = 1, score ≈ 0.43445713627757077
    const corpus = [
      { id: 'repeat', text: 'cat cat' },
      { id: 'mix', text: 'cat dog' },
      { id: 'other', text: 'dog' },
    ]
    const ranked = rankBm25(corpus, 'cat', PARAMS)
    expect(ranked.map((hit) => hit.id)).toEqual(['repeat', 'mix', 'other'])
    expect(ranked[0]?.score).toBeCloseTo(0.6118390439885316, 8)
    expect(ranked[1]?.score).toBeCloseTo(0.43445713627757077, 8)
    expect(ranked[2]?.score).toBe(0)
  })

  it('uses k1 1.2 and b 0.75 by default and drops the length penalty when b is 0', () => {
    const corpus = [
      { id: 'short', text: 'cat' },
      { id: 'long', text: 'cat filler filler filler filler' },
    ]
    const defaults = rankBm25(corpus, 'cat')
    const explicit = rankBm25(corpus, 'cat', PARAMS)
    expect(defaults[0]?.score).toBeCloseTo(explicit[0]!.score, 8)
    const flat = rankBm25(corpus, 'cat', { k1: 1.2, b: 0 })
    expect(flat[0]?.score).toBeCloseTo(flat[1]!.score, 8)
    const penalised = rankBm25(corpus, 'cat', PARAMS)
    const short = penalised.find((hit) => hit.id === 'short')
    const long = penalised.find((hit) => hit.id === 'long')
    expect(short!.score).toBeGreaterThan(long!.score)
  })

  it('counts each distinct query term once and keeps input order on ties', () => {
    const corpus = [
      { id: 'a', text: 'cat' },
      { id: 'b', text: 'cat' },
    ]
    expect(bm25Score(corpus[0]!, 'cat cat', corpus, PARAMS)).toBeCloseTo(
      bm25Score(corpus[0]!, 'cat', corpus, PARAMS),
      8,
    )
    expect(rankBm25(corpus, '   ', PARAMS).map((hit) => hit.id)).toEqual(['a', 'b'])
    expect(rankBm25([], 'cat', PARAMS)).toEqual([])
  })

  it('outranks the plain error page on the five-document fixture', () => {
    const ranked = rankBm25(FIXTURE_DOCUMENTS, 'ERR-2041', PARAMS)
    const codeAt = ranked.findIndex((hit) => hit.id === 'runbook-err')
    const wordAt = ranked.findIndex((hit) => hit.id === 'faq-error')
    expect(codeAt).toBeGreaterThanOrEqual(0)
    expect(codeAt).toBeLessThan(wordAt)
    expect(ranked[codeAt]?.score).toBeGreaterThan(0)
    expect(ranked[wordAt]?.score).toBe(0)
  })
})
