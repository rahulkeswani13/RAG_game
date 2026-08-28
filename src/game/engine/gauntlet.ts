import { worlds } from '../../content'
import { hashString } from './hash'

export interface GauntletSpec {
  weekKey: string
  itemIds: string[]
}

/** Seeded PRNG step (LCG, same family as quest generation). */
function next(seed: number): number {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0
}

/**
 * Weekly gauntlet: 10 quiz items across many worlds at depths 2-5.
 * Round-robin over worlds in content order (seeded start offset), seeded pick
 * inside each pool; tops up from the largest pools if some worlds run dry.
 * Deterministic per week key.
 */
export function generateGauntlet(week: string): GauntletSpec {
  const pools = worlds.map((w) =>
    w.items
      .filter((i) => i.kind === 'quiz' && i.depth >= 2 && i.depth <= 5)
      .map((i) => i.id),
  )
  let seed = hashString(`gauntlet:${week}`)
  seed = next(seed)

  // seeded rotation of world order
  const order = pools.map((_, i) => i)
  const rot = seed % Math.max(1, order.length)
  const rotated = [...order.slice(rot), ...order.slice(0, rot)]

  const picked: string[] = []
  const used = new Set<string>()
  const takeFrom = (poolIdx: number): boolean => {
    const pool = pools[poolIdx].filter((id) => !used.has(id))
    if (pool.length === 0) return false
    seed = next(seed)
    const id = pool[seed % pool.length]
    used.add(id)
    picked.push(id)
    return true
  }

  // pass 1: one item per world, round-robin until we have 10
  let progressed = true
  while (picked.length < 10 && progressed) {
    progressed = false
    for (const idx of rotated) {
      if (picked.length >= 10) break
      if (takeFrom(idx)) progressed = true
    }
  }
  // pass 2: top up from the deepest pools if fewer than 12 worlds had items
  let guard = 200
  while (picked.length < 10 && guard-- > 0) {
    for (const idx of rotated) {
      if (picked.length >= 10) break
      takeFrom(idx)
    }
  }

  return { weekKey: week, itemIds: picked }
}
