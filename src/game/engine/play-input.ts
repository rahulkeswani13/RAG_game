import type { Response } from './scoring'

/** Mutable lock so Ship/resolve cannot re-enter before React paints `checked`. */
export type OnceGate = { locked: boolean }

export function createOnceGate(): OnceGate {
  return { locked: false }
}

/** First caller wins; later calls no-op until `releaseOnce`. */
export function beginOnce(gate: OnceGate): boolean {
  if (gate.locked) return false
  gate.locked = true
  return true
}

export function releaseOnce(gate: OnceGate): void {
  gate.locked = false
}

/** Separate Ship vs Next locks — releasing Ship at the end of submit would re-open double-award. */
export type PlayLocks = { ship: OnceGate; next: OnceGate }

export function createPlayLocks(): PlayLocks {
  return { ship: createOnceGate(), next: createOnceGate() }
}

export function releasePlayLocks(locks: PlayLocks): void {
  releaseOnce(locks.ship)
  releaseOnce(locks.next)
}

/** OS key-repeat (`e.repeat`) — ignore for play actions and choice toggles. */
export function isHeldKey(e: { repeat?: boolean }): boolean {
  return e.repeat === true
}

/**
 * Cleared numeric field → `null` (never `NaN`). Runners treat only null as empty;
 * `NaN` is a number so it used to enable Ship.
 */
export function parseNumericInput(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/** Ship is enabled only when the draft is a real answer (finite number, not empty). */
export function hasPlayableResponse(response: Response | null): response is Response {
  if (response == null) return false
  if (typeof response === 'number') return Number.isFinite(response)
  return true
}
