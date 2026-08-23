import type { QuizItem } from '../../content/schema'

export type Response = number | number[] | Record<string | number, number>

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
  }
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
