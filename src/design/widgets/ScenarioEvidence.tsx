import type { ScenarioItem } from '../../content/schema'
import { scenarioEvidenceView } from '../../game/engine/scenario-evidence'
import { LinkifiedText } from '../GlossaryTip'

function lineGrid(kind: string, count: number): string {
  if (kind === 'source-answer' || count < 2) return 'grid-cols-1'
  if (count >= 3) return 'grid-cols-1 sm:grid-cols-3'
  return 'grid-cols-1 sm:grid-cols-2'
}

/** Post-Ship illustrative example. Renders nothing before Ship, and nothing when the scenario has no evidence. */
export function ScenarioEvidence({
  item,
  selectedIndex,
  shipped,
}: {
  item: ScenarioItem
  selectedIndex: number | null
  shipped: boolean
}) {
  const view = scenarioEvidenceView(item, selectedIndex, shipped)
  if (!view) return null

  return (
    <div className="rounded-sm border border-line bg-base p-3" role="status" aria-live="polite">
      <p className="font-code text-[11px] uppercase tracking-widest text-mid">{view.label}</p>
      <p className="mt-2 font-code text-[11px] text-mid">{view.inputLabel}</p>
      <p className="font-ui text-sm leading-snug text-hi">
        <LinkifiedText text={view.inputText} />
      </p>
      <div className={`mt-2 grid gap-2 ${lineGrid(view.kind, view.lines.length)}`}>
        {view.lines.map((line, index) => (
          <div key={`${line.label}-${index}`} className="min-w-0">
            <p className="font-code text-[11px] text-mid">{line.label}</p>
            <p className="font-ui text-sm leading-snug text-hi">
              <LinkifiedText text={line.text} />
            </p>
          </div>
        ))}
      </div>
      <p className="mt-2 font-ui text-sm leading-snug text-mid">
        <LinkifiedText text={view.consequence} />
      </p>
      {view.comparison && (
        <p className="mt-2 font-ui text-sm leading-snug text-mid">
          <span className="font-code text-[11px] uppercase tracking-widest text-evalmint">Better </span>
          <span className="text-hi">{view.comparison.optionLabel}. </span>
          <LinkifiedText text={view.comparison.consequence} />
        </p>
      )}
    </div>
  )
}
