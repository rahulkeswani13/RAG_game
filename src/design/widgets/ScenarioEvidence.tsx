import type { EvidenceKind, EvidenceLine, ScenarioItem } from '../../content/schema'
import { scenarioEvidenceView, type EvidenceOutcomeView } from '../../game/engine/scenario-evidence'
import { LinkifiedText } from '../GlossaryTip'

function ArtifactLines({ kind, lines }: { kind: EvidenceKind; lines: EvidenceLine[] }) {
  if (kind === 'ranked-matches' || kind === 'step-trace') {
    return (
      <ol className="mt-2 list-decimal space-y-2 pl-4">
        {lines.map((line, index) => (
          <li key={`${line.label}-${index}`} className="min-w-0">
            <LineCopy line={line} />
          </li>
        ))}
      </ol>
    )
  }

  if (kind === 'chunk-split') {
    return (
      <div className="mt-2 grid gap-2">
        {lines.map((line, index) => (
          <div key={`${line.label}-${index}`} className="min-w-0 rounded-sm border border-line p-2">
            <LineCopy line={line} />
          </div>
        ))}
      </div>
    )
  }

  if (kind === 'claim-support') {
    return (
      <div className="mt-2 rounded-sm border border-line p-2">
        <div className="grid gap-2">
          {lines.map((line, index) => (
            <div key={`${line.label}-${index}`} className="min-w-0">
              <LineCopy line={line} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mt-2 grid gap-2">
      {lines.map((line, index) => (
        <div key={`${line.label}-${index}`} className="min-w-0">
          <LineCopy line={line} />
        </div>
      ))}
    </div>
  )
}

function LineCopy({ line }: { line: EvidenceLine }) {
  return (
    <>
      <p className="font-code text-[11px] text-mid">{line.label}</p>
      <p className="font-ui text-sm leading-snug text-hi">
        <LinkifiedText text={line.text} />
      </p>
    </>
  )
}

function Outcome({
  heading,
  outcome,
  kind,
}: {
  heading: 'Your result' | 'Better result'
  outcome: EvidenceOutcomeView
  kind: EvidenceKind
}) {
  return (
    <section className="min-w-0 rounded-sm border border-line p-2">
      <h3 className="font-code text-[11px] uppercase tracking-widest text-mid">{heading}</h3>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">{outcome.optionLabel}</p>
      <ArtifactLines kind={kind} lines={outcome.lines} />
      <p className="mt-2 font-ui text-sm leading-snug text-mid">
        <LinkifiedText text={outcome.consequence} />
      </p>
    </section>
  )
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

  const status = view.better
    ? 'Illustrative example available below the choices. Your result and a better result.'
    : 'Illustrative example available below the choices.'

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">{view.label}</p>
        <p className="mt-2 font-code text-[11px] text-mid">{view.inputLabel}</p>
        <p className="font-ui text-sm leading-snug text-hi">
          <LinkifiedText text={view.inputText} />
        </p>
        <div
          data-evidence-outcomes
          className={view.better ? 'mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2' : 'mt-3'}
        >
          <Outcome heading="Your result" outcome={view.chosen} kind={view.kind} />
          {view.better && <Outcome heading="Better result" outcome={view.better} kind={view.kind} />}
        </div>
      </div>
    </div>
  )
}
