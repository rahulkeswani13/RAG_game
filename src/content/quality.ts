/**
 * Pure content-quality checks. Callers decide which rates are errors.
 * No filesystem access.
 */

export const XP_LADDER = {
  1: 10,
  2: 18,
  3: 26,
  4: 36,
  5: 50,
} as const

export type XpDepth = keyof typeof XP_LADDER

export interface XpCheckedItem {
  depth: XpDepth
  xpBase: number
  id?: string
}

export const BANNED_DISTRACTORS = [
  'colorful',
  'colors',
  'boring',
  'midnight',
  'odd days',
  'emoji',
  'font',
  'louder',
  'vibes',
  'pray',
  'print every',
  'delete the',
  'twice so',
] as const

const BANNED_PATTERNS: readonly { phrase: string; pattern: RegExp }[] = BANNED_DISTRACTORS.map((phrase) => ({
  phrase,
  pattern: new RegExp(`(?:^|[^A-Za-z0-9])${phrase.split(/\s+/).map(escapeRegExp).join('\\s+')}(?=$|[^A-Za-z0-9])`, 'i'),
}))

const ABSOLUTE_WORD = /\b(?:always|never)\b/i

const STAND_INS = [
  'first grab',
  'writer',
  'meaning point',
  'pair-score',
  'joint reader',
  'smoother',
  'seats',
  'pack',
  'tray',
  'the ask',
] as const

/** Copy-only scanner: callers pass learner-facing prose, never ids or visual keys. */
export function standInHits(text: string, worldOrder: number): string[] {
  const terms: readonly string[] = worldOrder >= 2 ? [...STAND_INS, 'page'] : STAND_INS
  return terms.filter((term) => {
    const phrase = term === 'page' ? 'pages?' : term.split(/\s+/).map(escapeRegExp).join('\\s+')
    const pattern = new RegExp(`\\b${phrase}\\b`, 'i')
    return pattern.test(text)
  })
}

export function xpBaseForDepth(depth: XpDepth): number {
  return XP_LADDER[depth]
}

/** Ids when present, otherwise the item index. */
export function xpBaseMismatch(items: readonly XpCheckedItem[]): (string | number)[] {
  const mismatches: (string | number)[] = []
  for (let index = 0; index < items.length; index++) {
    const item = items[index]!
    if (item.xpBase !== xpBaseForDepth(item.depth)) mismatches.push(item.id ?? index)
  }
  return mismatches
}

/**
 * Fraction of mcq and scenario items whose correct option text is strictly
 * longer than every wrong option. Other formats are ignored. Returns 0 when
 * none of the items qualify.
 */
export function longestCorrectRate(items: readonly unknown[]): number {
  let eligible = 0
  let longest = 0
  for (const item of items) {
    const pair = correctAndWrongs(item)
    if (pair === null) continue
    eligible += 1
    if (pair.wrongs.every((wrong) => pair.correct.length > wrong.length)) longest += 1
  }
  if (eligible === 0) return 0
  return longest / eligible
}

export function bannedDistractorHits(text: string): string[] {
  const hits: string[] = []
  for (const { phrase, pattern } of BANNED_PATTERNS) {
    if (pattern.test(text)) hits.push(phrase)
  }
  return hits
}

/** True when `correct` is outside 0.6–1.5 times the mean wrong-option length. */
export function lengthWarning(correct: string, wrongs: readonly string[]): boolean {
  if (wrongs.length === 0) return false
  let total = 0
  for (const wrong of wrongs) total += wrong.length
  const average = total / wrongs.length
  return correct.length < 0.6 * average || correct.length > 1.5 * average
}

export function absoluteWordWarning(wrongText: string): boolean {
  return ABSOLUTE_WORD.test(wrongText)
}

interface OptionPair {
  correct: string
  wrongs: string[]
}

function correctAndWrongs(item: unknown): OptionPair | null {
  if (!isRecord(item)) return null
  if (item.kind === 'scenario') return scenarioPair(item)
  if (item.format === 'mcq') return mcqPair(item)
  return null
}

function mcqPair(item: Record<string, unknown>): OptionPair | null {
  if (!Array.isArray(item.choices) || typeof item.answerIndex !== 'number' || !Number.isInteger(item.answerIndex)) {
    return null
  }
  const choices: string[] = []
  for (const choice of item.choices) {
    if (typeof choice !== 'string') return null
    choices.push(choice)
  }
  if (item.answerIndex < 0 || item.answerIndex >= choices.length) return null
  const correct = choices[item.answerIndex]
  if (correct === undefined) return null
  const wrongs = choices.filter((_, index) => index !== item.answerIndex)
  if (wrongs.length === 0) return null
  return { correct, wrongs }
}

function scenarioPair(item: Record<string, unknown>): OptionPair | null {
  if (!Array.isArray(item.options)) return null
  const options: { label: string; best: boolean }[] = []
  for (const option of item.options) {
    if (!isRecord(option) || typeof option.label !== 'string') return null
    options.push({ label: option.label, best: option.best === true })
  }
  const best = options.filter((option) => option.best)
  if (best.length !== 1) return null
  const correct = best[0]!.label
  const wrongs = options.filter((option) => !option.best).map((option) => option.label)
  if (wrongs.length === 0) return null
  return { correct, wrongs }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
