export type MeterKey = 'recall' | 'faithfulness' | 'latency' | 'cost'

export interface MeterLabel {
  key: MeterKey
  label: string
}

const JARGON: MeterLabel[] = [
  { key: 'recall', label: 'recall@k' },
  { key: 'faithfulness', label: 'faithfulness' },
  { key: 'latency', label: 'latency' },
  { key: 'cost', label: 'cost' },
]

const W1_PLAIN: MeterLabel[] = [
  { key: 'recall', label: 'Found the right pages' },
  { key: 'faithfulness', label: 'Stuck to the pages' },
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
