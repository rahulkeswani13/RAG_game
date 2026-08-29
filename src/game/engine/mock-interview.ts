import { worlds } from '../../content'
import type { QuizItem } from '../../content/schema'
import { hashString, lcgNext } from './hash'

export const INTERVIEW_FORMATS = ['mcq', 'multi', 'ordering', 'matching'] as const
export type InterviewFormat = (typeof INTERVIEW_FORMATS)[number]
export type InterviewMode = 'practice' | 'screen'

export interface InterviewStep {
  itemId: string
  depth: 2 | 3 | 4 | 5
}

export interface InterviewPlan {
  steps: InterviewStep[]
}

/** Depth ladder: starts gentle, escalates while you hold. */
const LADDER: (2 | 3 | 4 | 5)[] = [2, 3, 3, 4, 4, 5]

const FORMAT_SET: ReadonlySet<string> = new Set(INTERVIEW_FORMATS)

function isInterviewQuiz(i: { kind: string; format?: string; depth: number }): i is QuizItem {
  return i.kind === 'quiz' && i.depth >= 2 && i.depth <= 5 && typeof i.format === 'string' && FORMAT_SET.has(i.format)
}

/**
 * Day-seeded mock interview across all worlds.
 * - 15 questions, depth follows the ladder (capped at 5).
 * - World weights favor weakness: weight = 1 + unclearedDepths.
 * - No immediate world repeats; falls back a depth when a world lacks it.
 * - Pool is mcq | multi | ordering | matching only.
 * Deterministic per (mode, dayKey, nodes).
 */
export function buildInterview(
  dayKeyStr: string,
  nodes: Record<string, { depthsCleared: number[] }>,
  mode: InterviewMode = 'practice',
): InterviewPlan {
  const clearedOf = (worldId: string): number => nodes[`${worldId}-core`]?.depthsCleared.length ?? 0

  const worldInfos = worlds.map((w) => ({
    id: w.world.id,
    weight: 1 + (5 - clearedOf(w.world.id)),
    pools: new Map<number, string[]>(
      [2, 3, 4, 5].map((d) => [
        d,
        w.items.filter(isInterviewQuiz).filter((i) => i.depth === d).map((i) => i.id),
      ]),
    ),
  }))

  let seed = lcgNext(hashString(`interview:${mode}:${dayKeyStr}`))

  const pickWorld = (excludeId: string | null): (typeof worldInfos)[number] => {
    const pool = worldInfos.filter((w) => w.id !== excludeId)
    const total = pool.reduce((acc, w) => acc + w.weight, 0)
    seed = lcgNext(seed)
    let roll = seed % total
    for (const w of pool) {
      if (roll < w.weight) return w
      roll -= w.weight
    }
    return pool[pool.length - 1]
  }

  const usedIds = new Set<string>()
  const takeItem = (w: ReturnType<typeof pickWorld>, depth: number): { id: string; depth: 2 | 3 | 4 | 5 } | null => {
    for (let d = depth; d >= 2; d--) {
      const pool = (w.pools.get(d) ?? []).filter((id) => !usedIds.has(id))
      if (pool.length > 0) {
        seed = lcgNext(seed)
        const id = pool[seed % pool.length]
        usedIds.add(id)
        return { id, depth: d as 2 | 3 | 4 | 5 }
      }
    }
    const fallback = (w.pools.get(depth) ?? []).filter((id) => !usedIds.has(id))
    if (fallback.length > 0) {
      seed = lcgNext(seed)
      const id = fallback[seed % fallback.length]
      usedIds.add(id)
      return { id, depth: depth as 2 | 3 | 4 | 5 }
    }
    return null
  }

  const steps: InterviewStep[] = []
  let lastWorldId: string | null = null
  for (let i = 0; i < 15; i++) {
    const targetDepth = LADDER[i % LADDER.length]
    let step: { id: string; depth: 2 | 3 | 4 | 5 } | null = null
    let exclude = lastWorldId
    for (let attempt = 0; attempt < 4 && !step; attempt++) {
      const w = pickWorld(exclude)
      step = takeItem(w, targetDepth)
      if (!step) exclude = w.id
    }
    if (!step) break
    lastWorldId = step.id.split('.')[0]
    steps.push({ itemId: step.id, depth: step.depth })
  }
  return { steps }
}

/** World with the most misses. Ties go to the first world that hit that count. */
export function weakestWorld(worldIds: string[], results: boolean[]): string | null {
  const missesByWorld = new Map<string, number>()
  worldIds.forEach((w, i) => {
    if (results[i] === false) missesByWorld.set(w, (missesByWorld.get(w) ?? 0) + 1)
  })
  let weakest: { w: string; n: number } | null = null
  for (const [w, n] of missesByWorld) {
    if (!weakest || n > weakest.n) weakest = { w, n }
  }
  return weakest?.w ?? null
}
