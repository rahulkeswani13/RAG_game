export type MeterKey = 'recall' | 'faithfulness' | 'latency' | 'cost'

export interface MeterLabel {
  key: MeterKey
  label: string
  hint?: string
}

/** Starting scores shown before a scenario pick. Not the player's grade. */
export const SCENARIO_BASE = {
  recallAtK: 0.55,
  faithfulness: 0.6,
  latencyMs: 900,
  costUsdPer1k: 1,
}

const JARGON: MeterLabel[] = [
  { key: 'recall', label: 'recall@k' },
  { key: 'faithfulness', label: 'faithfulness' },
  { key: 'latency', label: 'latency' },
  { key: 'cost', label: 'cost' },
]

const W1_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right pages',
    hint: 'Did the bot open a page that actually answers the question?',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the pages',
    hint: 'Did the written answer stay on those pages?',
  },
]

const W1_NAMED: MeterLabel[] = [
  { key: 'recall', label: 'Recall@k' },
  { key: 'faithfulness', label: 'Faithfulness' },
]

const W1_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W1_NAMED,
  { key: 'latency', label: 'Speed' },
  { key: 'cost', label: 'Cost' },
]

/**
 * Labels (and which dials exist) for scenario meters.
 * World 1 hides untaught dials; other worlds keep current jargon this PR.
 */
export function meterCopy(worldId: string, depth: number): MeterLabel[] {
  if (worldId !== 'rag-basics') return JARGON
  if (depth <= 2) return W1_PLAIN
  if (depth === 3) return W1_NAMED
  return W1_NAMED_WITH_BUDGET
}

export function meterHint(worldId: string, depth: number, key: MeterKey): string | undefined {
  return meterCopy(worldId, depth).find((m) => m.key === key)?.hint
}

export function scenarioCoach(worldId: string, depth: number): string {
  if (worldId === 'rag-basics' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  return 'Choose a change. Watch how the scores move.'
}

export function meterStartNote(worldId: string, depth: number): string | undefined {
  if (worldId === 'rag-basics' && depth <= 2) {
    return '55% is the starting score for finding a useful page. 60% is the starting score for staying on those pages. They move when you pick.'
  }
  return undefined
}
