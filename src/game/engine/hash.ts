/** FNV-1a 32-bit hash, deterministic across sessions. Shared by seeded selectors. */
export function hashString(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Numerical Recipes LCG step. Shared by gauntlet + mock-interview selectors. */
export function lcgNext(seed: number): number {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0
}
