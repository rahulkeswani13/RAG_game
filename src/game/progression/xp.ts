export const XP_PER_LEVEL = 500

export function levelForXp(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1
}

export function xpIntoLevel(xp: number): { into: number; need: number } {
  const clamped = Math.max(0, xp)
  return { into: clamped % XP_PER_LEVEL, need: XP_PER_LEVEL }
}
