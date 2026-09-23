import type { EvidenceKind, EvidenceLine, ScenarioItem } from '../../content/schema'

export const ILLUSTRATIVE_LABEL = 'Illustrative example'

export interface ScenarioEvidenceComparison {
  optionLabel: string
  consequence: string
}

export interface ScenarioEvidenceView {
  label: typeof ILLUSTRATIVE_LABEL
  kind: EvidenceKind
  inputLabel: string
  inputText: string
  lines: EvidenceLine[]
  consequence: string
  comparison: ScenarioEvidenceComparison | null
}

/** What to show after Ship. Null means keep the explanation-only path. */
export function scenarioEvidenceView(
  item: ScenarioItem,
  selectedIndex: number | null,
  shipped: boolean,
): ScenarioEvidenceView | null {
  if (!shipped || selectedIndex == null || !item.evidence) return null
  const selected = item.options[selectedIndex]
  if (!selected?.evidence) return null
  const best = item.options.find((option) => option.best)
  const comparison =
    best && best !== selected && best.evidence
      ? { optionLabel: best.label, consequence: best.evidence.consequence }
      : null
  return {
    label: ILLUSTRATIVE_LABEL,
    kind: item.evidence.kind,
    inputLabel: item.evidence.inputLabel,
    inputText: item.evidence.inputText,
    lines: selected.evidence.lines,
    consequence: selected.evidence.consequence,
    comparison,
  }
}

/** Worlds 1–3 must author evidence. Later worlds may omit it. */
export function missingScenarioEvidence(worldOrder: number, item: ScenarioItem): string[] {
  if (worldOrder < 1 || worldOrder > 3) return []
  const errors: string[] = []
  if (!item.evidence) errors.push('missing scenario evidence')
  item.options.forEach((option, index) => {
    if (!option.evidence || option.evidence.lines.length === 0) {
      errors.push(`option ${index + 1} missing evidence`)
    }
  })
  return errors
}
