import { haircutXp, type HintTier } from './hints'
import { applyCombo, type ComboState } from './scoring'

/** First ParamLab Ship = 10 XP; repeat Ship = 2 XP. Haircut before combo. */
export const LAB_XP_FIRST = 10
export const LAB_XP_REPEAT = 2

/**
 * Base XP for a ParamLab Ship before combo.
 * Award via `recordActivity` only — never fold into `recordLesson` (Epic 3).
 */
export function paramLabShipBase(firstShip: boolean, hintTier: HintTier): number {
  return haircutXp(firstShip ? LAB_XP_FIRST : LAB_XP_REPEAT, hintTier)
}

/**
 * Quiz/scenario Ship: haircut `xpBase` then `applyCombo`.
 * Wrong answer → 0 XP (combo resets).
 */
export function shipItemXp(
  combo: ComboState,
  correct: boolean,
  xpBase: number,
  hintTier: HintTier,
): { combo: ComboState; xp: number } {
  return applyCombo(combo, correct, haircutXp(xpBase, hintTier))
}

/** Recap total: lesson (quiz+scenario) XP + lab XP already posted via recordActivity. */
export function lessonRecapXp(lessonXp: number, labXpPosted: number): number {
  return lessonXp + labXpPosted
}
