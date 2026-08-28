import { worlds } from '../../content'
import { hashString } from './hash'

export interface InterviewStep {
  itemId: string
  depth: 2 | 3 | 4 | 5
}

export interface InterviewPlan {
  steps: InterviewStep[]
}

/** Depth ladder: starts gentle, escalates while you hold. */
const LADDER: (2 | 3 | 4 | 5)[] = [2, 3, 3, 4, 4, 5]

function next(seed: number): number {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0
}

/**
 * Day-seeded mock interview across all worlds.
 * - 15 questions, depth follows the ladder (capped at 5).
 * - World weights favor weakness: weight = 1 + unclearedDepths.
 * - No immediate world repeats; falls back a depth when a world lacks it.
 * Deterministic per (dayKey, nodes).
 */
export function buildInterview(dayKeyStr: string, nodes: Record<string, { depthsCleared: number[] }>): InterviewPlan {
  const clearedOf = (worldId: string): number => nodes[`${worldId}-core`]?.depthsCleared.length ?? 0

  const worldInfos = worlds.map((w) => ({
    id: w.world.id,
    weight: 1 + (5 - clearedOf(w.world.id)),
    pools: new Map<number, string[]>(
      [2, 3, 4, 5].map((d) => [
        d,
        w.items.filter((i) => i.kind === 'quiz' && i.depth === d).map((i) => i.id),
      ]),
    ),
  }))

  let seed = next(hashString(`interview:${dayKeyStr}`))

  const pickWorld = (excludeId: string | null): (typeof worldInfos)[number] => {
    const pool = worldInfos.filter((w) => w.id !== excludeId)
    const total = pool.reduce((acc, w) => acc + w.weight, 0)
    seed = next(seed)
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
        seed = next(seed)
        const id = pool[seed % pool.length]
        usedIds.add(id)
        return { id, depth: d as 2 | 3 | 4 | 5 }
      }
    }
    // whole pool dry: refill by allowing reuse at this depth
    const fallback = w.pools.get(depth) ?? []
    if (fallback.length > 0) {
      seed = next(seed)
      return { id: fallback[seed % fallback.length], depth: depth as 2 | 3 | 4 | 5 }
    }
    return null
  }

  const steps: InterviewStep[] = []
  let lastWorldId: string | null = null
  for (let i = 0; i < 15; i++) {
    const targetDepth = LADDER[i % LADDER.length]
    let step: { id: string; depth: 2 | 3 | 4 | 5 } | null = null
    // try up to 4 worlds to honor the no-immediate-repeat + depth rules
    let exclude = lastWorldId
    for (let attempt = 0; attempt < 4 && !step; attempt++) {
      const w = pickWorld(exclude)
      step = takeItem(w, targetDepth)
      if (!step) exclude = w.id // dry world; try another
    }
    if (!step) break // content exhausted (never with 12×~55 items)
    lastWorldId = step.id.split('.')[0]
    steps.push({ itemId: step.id, depth: step.depth })
  }
  return { steps }
}
