import { pipelineOrder, type QuizItem, type ScatterItem, type QueryLabItem } from '../../content/schema'

export type Response = number | number[] | string | Record<string | number, number | { gx: number; gy: number }>

export function queryLabTermHit(item: Pick<QueryLabItem, 'goldAlternates'>, term: string, query: string): boolean {
  const normalized = query.toLowerCase()
  return [term, ...(item.goldAlternates?.[term] ?? [])].some((variant) => normalized.includes(variant.toLowerCase()))
}

export function queryLabCoverage(item: Pick<QueryLabItem, 'goldTerms' | 'goldAlternates'>, query: string): number {
  return item.goldTerms.filter((term) => queryLabTermHit(item, term, query)).length
}

export function isCorrect(item: QuizItem, response: Response): boolean {
  switch (item.format) {
    case 'mcq':
      return response === item.answerIndex
    case 'multi': {
      if (!Array.isArray(response)) return false
      const want = [...item.answerIndices].sort((a, b) => a - b)
      const got = [...response].sort((a, b) => a - b)
      return want.length === got.length && want.every((v, i) => v === got[i])
    }
    case 'ordering': {
      if (!Array.isArray(response)) return false
      return item.correctOrder.every((v, i) => v === response[i])
    }
    case 'matching': {
      if (typeof response !== 'object' || response === null || Array.isArray(response)) return false
      const map = response as Record<string | number, number>
      return item.pairs.every((_, i) => map[i] === i)
    }
    case 'numeric': {
      if (typeof response !== 'number' || !Number.isFinite(response)) return false
      const tol = item.tolerance ?? 0
      return Math.abs(response - item.answer) <= tol + 1e-9
    }
    case 'buckets': {
      if (typeof response !== 'object' || response === null || Array.isArray(response)) return false
      const map = response as Record<string | number, number>
      return item.chips.every((c, i) => map[i] === c.to)
    }
    case 'cloze': {
      if (!Array.isArray(response)) return false
      return item.answers.every((a, i) => response[i] === a)
    }
    case 'stages': {
      if (!Array.isArray(response)) return false
      const want = pipelineOrder(item)
      const got: unknown[] = response
      return want.length === got.length && want.every((s, i) => got[i] === s)
    }
    case 'hunt': {
      return typeof response === 'number' && Number.isInteger(response) && response === item.badIndex
    }
    case 'judge': {
      return response === item.better
    }
    case 'querylab': {
      if (typeof response !== 'string') return false
      const q = response.toLowerCase()
      if (q.trim().length < 3) return false
      if (item.antiTerms?.some((t) => q.includes(t.toLowerCase()))) return false
      const covered = queryLabCoverage(item, q)
      return covered >= item.minCoverage
    }
    case 'scatter': {
      return scatterPairScore(item, response) === 1
    }
  }
}

function asMap(response: Response): Record<string | number, unknown> | null {
  if (typeof response !== 'object' || response === null || Array.isArray(response)) return null
  return response as Record<string | number, unknown>
}

function ratio(hits: number, total: number): number {
  if (total <= 0) return 0
  return hits / total
}

/** The grid has no fixed origin or axes; score the intended concept clusters. */
export function scatterPairScore(item: ScatterItem, response: Response): number {
  const map = asMap(response)
  if (!map) return 0
  const point = (index: number): { gx: number; gy: number } | null => {
    const value = map[index]
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
    const placed = value as { gx?: unknown; gy?: unknown }
    return typeof placed.gx === 'number' && Number.isInteger(placed.gx) &&
      typeof placed.gy === 'number' && Number.isInteger(placed.gy)
      ? { gx: placed.gx, gy: placed.gy } : null
  }
  const nearRadius = Math.max(1, item.tolerance + 1)
  const distance = (a: { gx: number; gy: number }, b: { gx: number; gy: number }) =>
    Math.max(Math.abs(a.gx - b.gx), Math.abs(a.gy - b.gy))
  let pairs = 0
  let matches = 0
  for (let first = 0; first < item.chips.length; first++) {
    for (let second = first + 1; second < item.chips.length; second++) {
      pairs++
      const expectedNear = distance(item.chips[first]!, item.chips[second]!) <= nearRadius
      const placedFirst = point(first)
      const placedSecond = point(second)
      if (placedFirst && placedSecond && (distance(placedFirst, placedSecond) <= nearRadius) === expectedNear) matches++
    }
  }
  return ratio(matches, pairs)
}

/** Partial credit 0..1. Binary formats stay 0 or 1 (same as isCorrect). */
export function grade(item: QuizItem, response: Response): number {
  switch (item.format) {
    case 'mcq':
    case 'multi':
    case 'numeric':
    case 'stages':
    case 'hunt':
    case 'judge':
      return isCorrect(item, response) ? 1 : 0
    case 'matching': {
      const map = asMap(response)
      if (!map) return 0
      const hits = item.pairs.filter((_, i) => map[i] === i).length
      return ratio(hits, item.pairs.length)
    }
    case 'ordering': {
      if (!Array.isArray(response)) return 0
      const hits = item.correctOrder.filter((v, i) => v === response[i]).length
      return ratio(hits, item.correctOrder.length)
    }
    case 'cloze': {
      if (!Array.isArray(response)) return 0
      const hits = item.answers.filter((a, i) => response[i] === a).length
      return ratio(hits, item.answers.length)
    }
    case 'buckets': {
      const map = asMap(response)
      if (!map) return 0
      const hits = item.chips.filter((c, i) => map[i] === c.to).length
      return ratio(hits, item.chips.length)
    }
    case 'scatter': {
      return scatterPairScore(item, response)
    }
    case 'querylab': {
      if (typeof response !== 'string') return 0
      const q = response.toLowerCase()
      if (q.trim().length < 3) return 0
      if (item.antiTerms?.some((t) => q.includes(t.toLowerCase()))) return 0
      const covered = queryLabCoverage(item, q)
      return ratio(covered, item.goldTerms.length)
    }
  }
}

const PASS_BAR = 0.8

/** Combo / SRS / full xpBase. Querylab uses minCoverage even when grade < 0.8. */
export function passed(item: QuizItem, response: Response): boolean {
  if (item.format === 'querylab') return isCorrect(item, response)
  return grade(item, response) >= PASS_BAR
}

export interface ComboState {
  streak: number
}

export function comboMultiplier(c: ComboState): 1 | 2 | 3 {
  if (c.streak >= 6) return 3
  if (c.streak >= 3) return 2
  return 1
}

export function advanceCombo(c: ComboState, correct: boolean): ComboState {
  return correct ? { streak: c.streak + 1 } : { streak: 0 }
}

export function comboXp(baseXp: number, multiplier: 1 | 2 | 3): number {
  return Math.round(baseXp * multiplier)
}

/** Advance combo first, then award comboXp on the new streak (0 XP if wrong). */
export function applyCombo(
  c: ComboState,
  correct: boolean,
  baseXp: number,
): { combo: ComboState; xp: number } {
  const combo = advanceCombo(c, correct)
  return { combo, xp: correct ? comboXp(baseXp, comboMultiplier(combo)) : 0 }
}
