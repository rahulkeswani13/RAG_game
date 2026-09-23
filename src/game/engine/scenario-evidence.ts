import type { EvidenceKind, EvidenceLine, ScenarioItem } from '../../content/schema'

export const ILLUSTRATIVE_LABEL = 'Illustrative example'

export interface EvidenceOutcomeView {
  optionLabel: string
  lines: EvidenceLine[]
  consequence: string
}

export interface ScenarioEvidenceView {
  label: typeof ILLUSTRATIVE_LABEL
  kind: EvidenceKind
  inputLabel: string
  inputText: string
  chosen: EvidenceOutcomeView
  better: EvidenceOutcomeView | null
}

function outcome(option: ScenarioItem['options'][number]): EvidenceOutcomeView | null {
  if (!option.evidence || option.evidence.lines.length === 0) return null
  return {
    optionLabel: option.label,
    lines: option.evidence.lines,
    consequence: option.evidence.consequence,
  }
}

/** What to show after Ship. Null means keep the explanation-only path. */
export function scenarioEvidenceView(
  item: ScenarioItem,
  selectedIndex: number | null,
  shipped: boolean,
): ScenarioEvidenceView | null {
  if (!shipped || selectedIndex == null || !item.evidence) return null
  const selected = item.options[selectedIndex]
  if (!selected) return null
  const chosen = outcome(selected)
  if (!chosen) return null
  const best = item.options.find((option) => option.best)
  const better = best && best !== selected ? outcome(best) : null
  return {
    label: ILLUSTRATIVE_LABEL,
    kind: item.evidence.kind,
    inputLabel: item.evidence.inputLabel,
    inputText: item.evidence.inputText,
    chosen,
    better,
  }
}

/** Caps-and-depth from lessons.ts. A term is allowed only in the world that teaches it, at that depth or later. */
const TEACH_MOMENT_TERMS: { term: string; pattern: RegExp; worldId: string; depth: number }[] = [
  { term: 'ANN', pattern: /\bANN\b/, worldId: 'vector-search', depth: 3 },
  { term: 'HNSW', pattern: /\bHNSW\b/, worldId: 'vector-search', depth: 5 },
  { term: 'IVF', pattern: /\bIVF\b/, worldId: 'vector-search', depth: 5 },
  { term: 'RRF', pattern: /\bRRF\b/, worldId: 'hybrid-rrf', depth: 2 },
  { term: 'BM25', pattern: /\bBM25\b/, worldId: 'hybrid-rrf', depth: 3 },
  { term: 'HyDE', pattern: /\bHyDE\b/, worldId: 'query-rewrite', depth: 2 },
  { term: 'RAGAS', pattern: /\bRAGAS\b/, worldId: 'faithfulness', depth: 4 },
  { term: 'tenant', pattern: /\btenants?\b/i, worldId: 'vector-search', depth: 4 },
]

export function earlyTeachMomentTerms(worldId: string, depth: number, text: string): string[] {
  return TEACH_MOMENT_TERMS.filter((entry) => {
    const taught = worldId === entry.worldId && depth >= entry.depth
    return entry.pattern.test(text) && !taught
  }).map((entry) => entry.term)
}

export function evidenceTextBlob(item: ScenarioItem): string {
  return [
    item.evidence?.inputLabel ?? '',
    item.evidence?.inputText ?? '',
    ...item.options.flatMap((option) => [
      option.evidence?.consequence ?? '',
      ...(option.evidence?.lines.flatMap((line) => [line.label, line.text]) ?? []),
    ]),
  ].join(' ')
}

function lineTexts(lines: EvidenceLine[]): string {
  return lines.map((line) => line.text.trim()).join('\n')
}

/** Worlds that must author evidence. Later worlds may omit it until their slice lands. */
export const EVIDENCE_REQUIRED_ORDERS = new Set([1, 2, 3, 4, 5, 6])

/** Worlds in the required set must author evidence. Others may omit it. */
export function missingScenarioEvidence(worldOrder: number, item: ScenarioItem): string[] {
  if (!EVIDENCE_REQUIRED_ORDERS.has(worldOrder)) return []
  const errors: string[] = []
  if (!item.evidence) errors.push('missing scenario evidence')
  const best = item.options.find((option) => option.best)
  const bestTexts = best?.evidence ? lineTexts(best.evidence.lines) : ''
  item.options.forEach((option, index) => {
    if (!option.evidence || option.evidence.lines.length === 0) {
      errors.push(`option ${index + 1} missing evidence`)
      return
    }
    if (!option.best && bestTexts && lineTexts(option.evidence.lines) === bestTexts) {
      errors.push(`option ${index + 1} artifact lines match the best option`)
    }
  })
  return errors
}
