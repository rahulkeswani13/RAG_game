import { worlds } from '../../content'

/**
 * Interview Readiness % = 60% depth mastery across all worlds + 40% boss scores.
 */
export function readiness(nodes: Record<string, { depthsCleared: number[] }>, bosses: Record<string, number>): number {
  const masteryPct =
    (worlds.reduce((acc, w) => acc + (nodes[`${w.world.id}-core`]?.depthsCleared.length ?? 0), 0) /
      (worlds.length * 5)) *
    100
  const bossPct =
    worlds.reduce((acc, w) => acc + (bosses[w.world.id] ?? 0), 0) / worlds.length
  return Math.round(masteryPct * 0.6 + bossPct * 0.4)
}
