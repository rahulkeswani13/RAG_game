import { MEDALS } from '../progression/medals'
import type { ProgressShape } from '../progression/migrations'

/**
 * Retention psychology, encoded:
 *
 * 1. Open loops (Zeigarnik): always show the medal closest to completion.
 *    A 90% bar is an itch the player must scratch before leaving.
 * 2. Proximity + specificity: "2 lessons to Regular" beats "keep going".
 * 3. Peak-end rule: sessions should end on a concrete next step, not a void.
 */

export interface MedalTease {
  id: string
  title: string
  description: string
  icon: string
  have: number
  need: number
  frac: number
}

/** Numeric progress toward each tiered medal, 0..1. */
function medalFraction(id: string, p: ProgressShape): number | null {
  const s = p.stats ?? { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 }
  const streakBest = p.streak?.best ?? 0
  const worldsPlayed = new Set(Object.keys(p.nodes ?? {}).map((k) => k.replace(/-core$/, ''))).size
  switch (id) {
    case 'first-lesson': return frac(s.lessons, 1)
    case 'lessons-10': return frac(s.lessons, 10)
    case 'lessons-50': return frac(s.lessons, 50)
    case 'perfect-lesson': return frac(s.perfectLessons, 1)
    case 'perfect-5': return frac(s.perfectLessons, 5)
    case 'combo-5': return frac(s.bestCombo, 5)
    case 'combo-10': return frac(s.bestCombo, 10)
    case 'combo-20': return frac(s.bestCombo, 20)
    case 'streak-3': return frac(streakBest, 3)
    case 'streak-7': return frac(streakBest, 7)
    case 'streak-30': return frac(streakBest, 30)
    case 'answers-100': return frac(s.answers, 100)
    case 'answers-500': return frac(s.answers, 500)
    case 'xp-1000': return frac(p.xp ?? 0, 1000)
    case 'xp-5000': return frac(p.xp ?? 0, 5000)
    case 'depth-first': {
      const any = Object.values(p.nodes ?? {}).some((n) => (n.depthsCleared?.length ?? 0) > 0)
      return any ? 1 : 0
    }
    case 'depth-sweep-any': {
      const best = Math.max(0, ...Object.values(p.nodes ?? {}).map((n) => n.depthsCleared?.length ?? 0))
      return frac(best, 5)
    }
    case 'boss-first': return frac(Object.keys(p.bosses ?? {}).length, 1)
    case 'boss-perfect': return Object.values(p.bosses ?? {}).some((v) => v === 100) ? 1 : 0
    case 'boss-all': return frac(Object.keys(p.bosses ?? {}).length, 12)
    case 'explorer-6': return frac(worldsPlayed, 6)
    case 'explorer-12': return frac(worldsPlayed, 12)
    default: return null
  }
}

function frac(have: number, need: number): number {
  if (!Number.isFinite(have) || !Number.isFinite(need) || need <= 0) return 0
  return Math.max(0, Math.min(1, have / need))
}

const MEDAL_NEEDS: Record<string, number> = {
  'first-lesson': 1, 'lessons-10': 10, 'lessons-50': 50,
  'perfect-lesson': 1, 'perfect-5': 5,
  'combo-5': 5, 'combo-10': 10, 'combo-20': 20,
  'streak-3': 3, 'streak-7': 7, 'streak-30': 30,
  'answers-100': 100, 'answers-500': 500,
  'xp-1000': 1000, 'xp-5000': 5000,
  'depth-first': 1, 'depth-sweep-any': 5,
  'boss-first': 1, 'boss-perfect': 1, 'boss-all': 12,
  'explorer-6': 6, 'explorer-12': 12,
}

/** The unearned medal with the highest completion fraction. */
export function closestMedal(p: ProgressShape): MedalTease | null {
  let best: MedalTease | null = null
  const owned = new Set(p.medals ?? [])
  for (const m of MEDALS) {
    if (owned.has(m.id)) continue
    const f = medalFraction(m.id, p)
    if (f === null || f >= 1) continue // complete-but-unowned medals resolve on next evaluate
    if (!best || f > best.frac) {
      const need = MEDAL_NEEDS[m.id] ?? 0
      best = { id: m.id, title: m.title, description: m.description, icon: m.icon, have: Math.floor(f * need), need, frac: f }
    }
  }
  return best
}
