import type { ContentItem, QuizItem, WorldFile } from '../../content/schema'

/** Boss battles only drill recall formats the interviewer can grade instantly. */
export function isBossGradeable(item: ContentItem): boolean {
  return item.kind === 'quiz' && (item.format === 'mcq' || item.format === 'multi')
}

/**
 * Deterministic LCG sample of boss questions from a world's cleared-depth pool.
 * Mirrors the original BossFight sampler but filters to gradeable formats so
 * the fight can never present an unanswerable question.
 */
export function sampleBossQuiz(world: WorldFile, maxDepth: number, seed: number): QuizItem[] {
  const pool: QuizItem[] = []
  for (let d = 1; d <= Math.max(2, Math.min(5, maxDepth)); d++) {
    pool.push(...world.items.filter((it): it is QuizItem => it.kind === 'quiz' && it.depth === d && isBossGradeable(it)))
  }
  const out: QuizItem[] = []
  const used = new Set<number>()
  let s = seed >>> 0
  while (out.length < Math.min(10, pool.length)) {
    s = (s * 1664525 + 1013904223) >>> 0
    const i = s % pool.length
    if (used.has(i)) continue
    used.add(i)
    out.push(pool[i])
  }
  return out
}

type Gradeable = Pick<QuizItem, 'format'> & Partial<Pick<Extract<QuizItem, { format: 'mcq' }>, 'answerIndex'> & Pick<Extract<QuizItem, { format: 'multi' }>, 'answerIndices'>>

/** Single source of truth for grading boss responses across formats. */
export function isResponseCorrect(item: Gradeable, response: unknown): boolean {
  if (item.format === 'mcq') {
    return response === item.answerIndex
  }
  if (item.format === 'multi') {
    const want = [...new Set(item.answerIndices ?? [])].sort()
    const got = Array.isArray(response) ? [...new Set(response.filter((n): n is number => typeof n === 'number'))].sort() : null
    if (!got || want.length !== got.length) return false
    return want.every((v, i) => v === got[i])
  }
  return false
}
