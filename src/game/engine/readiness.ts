import { worlds } from '../../content'
import { coveragePct, type ProgressShape } from '../progression/migrations'

/**
 * Interview Readiness % =
 *   45% depth mastery across all worlds
 * + 35% boss scores
 * + 20% lesson coverage (learn-mode lessons seen, 12×5 slots)
 *
 * The coverage term exists because Learn-first players were stuck at 0%
 * despite real progress (readiness only counted depth clears before v3).
 */
export function readiness(
  nodes: Record<string, { depthsCleared: number[] }>,
  bosses: Record<string, number>,
  lessonsSeen?: Record<string, number[]>,
): number {
  const masteryPct =
    (worlds.reduce((acc, w) => acc + (nodes[`${w.world.id}-core`]?.depthsCleared.length ?? 0), 0) /
      (worlds.length * 5)) *
    100
  const bossPct =
    worlds.reduce((acc, w) => acc + (bosses[w.world.id] ?? 0), 0) / worlds.length
  let covPct = 0
  if (lessonsSeen) covPct = coveragePct({ lessonsSeen } as Pick<ProgressShape, 'lessonsSeen'>)
  return Math.round(masteryPct * 0.45 + bossPct * 0.35 + covPct * 0.2)
}
