export type HintTier = 0 | 1 | 2 | 3

export interface HintSet {
  hint1: string
  hint2: string
  reveal: string
}

/** hint1 free; hint2 ×0.75; reveal ×0.50. Apply to xpBase before combo. */
export const HINT_XP_FACTOR: Record<HintTier, number> = {
  0: 1,
  1: 1,
  2: 0.75,
  3: 0.5,
}

export function haircutXp(baseXp: number, tier: HintTier): number {
  return Math.round(baseXp * HINT_XP_FACTOR[tier])
}

export function nextHintTier(tier: HintTier): HintTier | null {
  if (tier >= 3) return null
  return (tier + 1) as HintTier
}

/** Sequential ladder: can only open the next unused rung. */
export function canTakeHint(current: HintTier, want: HintTier): boolean {
  return want === current + 1 && want >= 1 && want <= 3
}

export function isCompleteHintSet(v: unknown): v is HintSet {
  if (typeof v !== 'object' || v === null) return false
  const r = v as Record<string, unknown>
  return (
    typeof r.hint1 === 'string' &&
    typeof r.hint2 === 'string' &&
    typeof r.reveal === 'string' &&
    r.hint1.length >= 8 &&
    r.hint2.length >= 8 &&
    r.reveal.length >= 8
  )
}

export function resolveHints(authored: Partial<HintSet> | undefined, fallback: HintSet): HintSet {
  if (authored && isCompleteHintSet(authored)) {
    return { hint1: authored.hint1, hint2: authored.hint2, reveal: authored.reveal }
  }
  return fallback
}

export function hintText(hints: HintSet, tier: HintTier): string | null {
  if (tier === 1) return hints.hint1
  if (tier === 2) return hints.hint2
  if (tier === 3) return hints.reveal
  return null
}
