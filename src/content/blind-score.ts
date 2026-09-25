import type { ContentItem } from './schema'
import { pipelineOrder } from './schema'
import { isCorrect, type Response } from '../game/engine/scoring'
import { seededOrder } from '../game/engine/shuffle'

/** Scores the displayed numbers from an answer-key-free review export. */
export function scoreBlindResponse(item: ContentItem, answer: unknown): boolean | null {
  const shown = (count: number, suffix = '') => seededOrder(count, `${item.id}:blind${suffix}`)
  const originalIndex = (value: unknown, order: number[]): number | null => {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > order.length) return null
    return order[value - 1] ?? null
  }
  const originalIndices = (value: unknown, order: number[]): number[] | null => {
    if (!Array.isArray(value) || !value.every((entry) => typeof entry === 'number')) return null
    const indices = value.map((entry) => originalIndex(entry, order))
    return indices.some((index) => index === null) ? null : indices as number[]
  }

  if (item.kind === 'scenario') {
    const index = originalIndex(answer, shown(item.options.length))
    return index !== null && item.options[index]?.best === true
  }
  let response: Response | null = null
  switch (item.format) {
    case 'mcq':
      response = originalIndex(answer, shown(item.choices.length))
      break
    case 'multi':
      response = originalIndices(answer, shown(item.choices.length))
      break
    case 'ordering':
      response = originalIndices(answer, shown(item.steps.length))
      break
    case 'matching': {
      const leftOrder = shown(item.pairs.length, '-left')
      const rightOrder = shown(item.pairs.length, '-right')
      const matched = originalIndices(answer, rightOrder)
      if (matched?.length === item.pairs.length) {
        response = Object.fromEntries(leftOrder.map((leftIndex, position) => [leftIndex, matched[position]!]))
      }
      break
    }
    case 'numeric':
      response = typeof answer === 'number' ? answer : null
      break
    case 'buckets': {
      const chipOrder = shown(item.chips.length)
      if (Array.isArray(answer) && answer.length === item.chips.length && answer.every((value) =>
        typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= item.buckets.length)) {
        response = Object.fromEntries(chipOrder.map((chipIndex, position) => [chipIndex, answer[position] - 1]))
      }
      break
    }
    case 'cloze':
      response = originalIndices(answer, shown(item.options.length))
      break
    case 'stages': {
      const stages = pipelineOrder(item)
      const indices = originalIndices(answer, shown(stages.length))
      return indices?.length === stages.length && indices.every((index, position) => stages[index] === stages[position]) || false
    }
    case 'hunt':
      response = originalIndex(answer, shown(item.claims.length))
      break
    case 'judge':
      response = answer === 'A' || answer === 'B' ? answer : null
      break
    case 'querylab':
      response = typeof answer === 'string' ? answer : null
      break
    case 'scatter': {
      const chipOrder = shown(item.chips.length)
      if (Array.isArray(answer) && answer.length === item.chips.length && answer.every((point) =>
        Array.isArray(point) && point.length === 2 && point.every((coordinate) =>
          typeof coordinate === 'number' && Number.isInteger(coordinate)))) {
        response = Object.fromEntries(chipOrder.map((chipIndex, position) => [chipIndex, {
          gx: answer[position][0], gy: answer[position][1],
        }]))
      }
      break
    }
  }
  return response !== null && isCorrect(item, response)
}
