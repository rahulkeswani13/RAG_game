import { describe, expect, it } from 'vitest'
import { MISCONCEPTION_IDS, MISCONCEPTIONS, isMisconception } from '../src/content/misconceptions'
import { standInHits } from '../src/content/quality'
import {
  BANNED_DISTRACTORS,
  XP_LADDER,
  absoluteWordWarning,
  bannedDistractorHits,
  lengthWarning,
  longestCorrectRate,
  xpBaseForDepth,
  xpBaseMismatch,
} from '../src/content/quality'

const REQUIRED_MISCONCEPTIONS = [
  'more-context-better',
  'rerank-adds-recall',
  'topk-fixes-faithfulness',
  'bigger-llm-fixes-retrieval',
  'dense-matches-exact-codes',
  'retrain-for-fresh-facts',
  'cite-hyde-probe',
  'overlap-always-helps',
  'cosine-equals-relevance',
  'judge-without-position-check',
  'acl-after-generation',
  'cache-ignores-acl',
] as const

describe('misconceptions', () => {
  it('publishes a controlled set of unique kebab-case tags with one-sentence descriptions', () => {
    expect(MISCONCEPTIONS.length).toBeGreaterThanOrEqual(35)
    expect(MISCONCEPTIONS.length).toBeLessThanOrEqual(50)
    expect(MISCONCEPTION_IDS).toEqual(MISCONCEPTIONS.map((entry) => entry.id))
    const seen = new Set<string>()
    for (const entry of MISCONCEPTIONS) {
      expect(entry.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      expect(seen.has(entry.id)).toBe(false)
      seen.add(entry.id)
      expect(entry.description[0]).toMatch(/[A-Z]/)
      expect(entry.description.endsWith('.')).toBe(true)
      expect(entry.description.slice(0, -1).includes('.')).toBe(false)
    }
  })

  it('recognizes the controlled ids and rejects unknown ones', () => {
    for (const id of REQUIRED_MISCONCEPTIONS) expect(isMisconception(id)).toBe(true)
    expect(isMisconception('not-a-real-tag')).toBe(false)
    expect(isMisconception('')).toBe(false)
  })
})

describe('longestCorrectRate', () => {
  it('returns the rate for a world-style mix and ignores other formats', () => {
    const items = [
      { kind: 'quiz', format: 'mcq', choices: ['no', 'this correct option is clearly longest', 'nope'], answerIndex: 1 },
      { kind: 'quiz', format: 'mcq', choices: ['equal length a', 'equal length b', 'equal length c'], answerIndex: 0 },
      {
        kind: 'scenario',
        options: [
          { label: 'bad', best: false },
          { label: 'also bad', best: false },
          { label: 'the grounded fix is the long one', best: true },
        ],
      },
      { kind: 'quiz', format: 'ordering', steps: ['ingest', 'embed', 'retrieve'] },
      { kind: 'quiz', format: 'multi', choices: ['a', 'bbb', 'cc'], answerIndices: [1, 2] },
      { kind: 'quiz', format: 'mcq', choices: ['short right', 'a much longer wrong option', 'z'], answerIndex: 0 },
      {
        kind: 'scenario',
        options: [
          { label: 'look up the page before answering the customer', best: true },
          { label: 'guess', best: false },
          { label: 'stall', best: false },
        ],
      },
      { kind: 'scenario', options: [{ label: 'both marked', best: true }, { label: 'also marked', best: true }] },
    ]

    const rate = longestCorrectRate(items)
    expect(rate).toBeCloseTo(0.6)
    expect(rate).toBeGreaterThan(0.4)
  })

  it('does not treat equal length as strictly longest and returns 0 when nothing qualifies', () => {
    expect(
      longestCorrectRate([
        { format: 'mcq', choices: ['same', 'same', 'same'], answerIndex: 2 },
        { format: 'numeric', answer: 3 },
      ]),
    ).toBe(0)
    expect(longestCorrectRate([])).toBe(0)
  })
})

describe('bannedDistractorHits', () => {
  it('matches the wordlist as case-insensitive phrases', () => {
    expect(bannedDistractorHits('Use a Colorful font at midnight')).toEqual(['colorful', 'midnight', 'font'])
    expect(bannedDistractorHits('ODD DAYS and please PRINT EVERY row')).toEqual(['odd days', 'print every'])
    expect(bannedDistractorHits('Do not delete the index twice so it sticks')).toEqual(['delete the', 'twice so'])
    expect(bannedDistractorHits('The vibes are louder, so I pray.')).toEqual(['louder', 'vibes', 'pray'])
    expect(bannedDistractorHits('boring colors and an emoji')).toEqual(['colors', 'boring', 'emoji'])
  })

  it('does not match fragments inside other words', () => {
    expect(bannedDistractorHits('spray the fonts on odd dayside')).toEqual([])
    expect(bannedDistractorHits('discolors the colorful banner')).toEqual(['colorful'])
    expect(bannedDistractorHits('')).toEqual([])
    expect(BANNED_DISTRACTORS).toHaveLength(13)
  })
})

describe('xp ladder', () => {
  it('maps depth to 10/18/26/36/50', () => {
    expect(xpBaseForDepth(1)).toBe(10)
    expect(xpBaseForDepth(2)).toBe(18)
    expect(xpBaseForDepth(3)).toBe(26)
    expect(xpBaseForDepth(4)).toBe(36)
    expect(xpBaseForDepth(5)).toBe(50)
    expect(XP_LADDER).toEqual({ 1: 10, 2: 18, 3: 26, 4: 36, 5: 50 })
  })

  it('reports ids or indexes that miss the ladder', () => {
    expect(
      xpBaseMismatch([
        { id: 'ok', depth: 1, xpBase: 10 },
        { id: 'production-d5', depth: 5, xpBase: 12 },
        { depth: 2, xpBase: 18 },
        { depth: 4, xpBase: 30 },
      ]),
    ).toEqual(['production-d5', 3])
    expect(xpBaseMismatch([{ depth: 1, xpBase: 12 }])).toEqual([0])
  })
})

describe('lengthWarning', () => {
  it('flags a correct option outside 0.6–1.5 times the average wrong length', () => {
    expect(lengthWarning('1234567890', ['1234567890', '1234567890'])).toBe(false)
    expect(lengthWarning('123456', ['1234567890', '1234567890'])).toBe(false)
    expect(lengthWarning('12345', ['1234567890', '1234567890'])).toBe(true)
    expect(lengthWarning('123456789012345', ['1234567890', '1234567890'])).toBe(false)
    expect(lengthWarning('1234567890123456', ['1234567890', '1234567890'])).toBe(true)
    expect(lengthWarning('anything', [])).toBe(false)
  })
})

describe('absoluteWordWarning', () => {
  it('flags always and never only as whole words', () => {
    expect(absoluteWordWarning('This always fails closed.')).toBe(true)
    expect(absoluteWordWarning('NEVER cache a restricted answer.')).toBe(true)
    expect(absoluteWordWarning('whenever the index updates')).toBe(false)
    expect(absoluteWordWarning('nevertheless the chunk stays')).toBe(false)
    expect(absoluteWordWarning('almost there')).toBe(false)
  })
})

describe('standInHits', () => {
  it('finds invented stand-ins in learner-facing prose', () => {
    expect(standInHits('The writer puts a meaning point in the tray.', 3)).toEqual(['writer', 'meaning point', 'tray'])
    expect(standInHits('Use first-stage retrieval and an embedding vector.', 3)).toEqual([])
  })

  it('allows page in World 1 but requires document or chunk once World 2 teaches chunks', () => {
    expect(standInHits('Open the page.', 1)).toEqual([])
    expect(standInHits('Open the page.', 2)).toEqual(['page'])
    expect(standInHits('Open the page.', 3)).toEqual(['page'])
    expect(standInHits('Review the pages.', 3)).toEqual(['page'])
    expect(standInHits('Open the package.', 3)).toEqual([])
  })
})
