import { hashString } from './hash'

/** Mulberry32. Returns values in [0, 1). Seed is taken as uint32. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Deterministic permutation of 0..n-1.
 * Same seed always yields the same order. Fisher-Yates over mulberry32(hashString(seed)).
 * n of 0 returns []. n of 1 returns [0]. Non-integer or negative n returns [].
 */
export function seededOrder(n: number, seed: string): number[] {
  if (!Number.isInteger(n) || n < 0) return []
  const order = Array.from({ length: n }, (_, i) => i)
  if (n < 2) return order
  const next = mulberry32(hashString(seed))
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    const swapped = order[i]
    order[i] = order[j]
    order[j] = swapped
  }
  return order
}

/** Daily display order for an item. Same id and day always yield the same permutation. */
export function choiceOrder(itemId: string, count: number, day: string): number[] {
  return seededOrder(count, `${itemId}:${day}`)
}

/** Map a displayed position back to the original index (`order[displayIndex]`). */
export function toOriginalIndex(order: number[], displayIndex: number): number {
  if (!Number.isInteger(displayIndex) || displayIndex < 0 || displayIndex >= order.length) {
    throw new RangeError('displayIndex out of range')
  }
  return order[displayIndex]
}
