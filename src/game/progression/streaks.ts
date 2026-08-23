export interface StreakState {
  current: number
  best: number
  freezes: number
  lastDay: string | null
}

function parts(key: string): [number, number, number] {
  const [y, m, d] = key.split('-').map(Number)
  return [y, m - 1, d]
}

export function dayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDaysKey(key: string, days: number): string {
  const [y, m, d] = parts(key)
  const date = new Date(y, m, d + days)
  return dayKey(date)
}

/** Days from `from` to `to` (positive when `to` is later). */
export function diffDays(from: string, to: string): number {
  const a = new Date(...parts(from))
  const b = new Date(...parts(to))
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

/**
 * Advance the streak given activity today.
 * - Same day: no change (lastDay refreshed).
 * - Consecutive: current+1, milestone every 7th day grants a freeze.
 * - Gap of N>1 days: spend up to N-1 freezes bridging; only continues if fully bridged,
 *   otherwise resets to 1 (partially-spent freezes are gone).
 */
export function advanceStreak(streak: StreakState, lastDayKey: string | null, todayKey: string): StreakState {
  const prevLast = lastDayKey ?? streak.lastDay
  if (prevLast === todayKey) {
    return { ...streak, lastDay: todayKey }
  }

  let { current, best, freezes } = streak
  if (!prevLast) {
    current = 1
  } else {
    const gap = diffDays(prevLast, todayKey)
    if (gap === 1) {
      current += 1
    } else if (gap > 1) {
      const missing = gap - 1
      const bridged = Math.min(freezes, missing)
      freezes -= bridged
      if (bridged === missing) {
        current += 1
      } else {
        current = 1
      }
    } else {
      // lastDay in the future or malformed clock: keep as-is
      return { ...streak, lastDay: todayKey }
    }
  }

  if (current > 0 && current % 7 === 0) freezes += 1
  best = Math.max(best, current)
  return { current, best, freezes, lastDay: todayKey }
}
