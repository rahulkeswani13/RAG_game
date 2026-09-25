import type { ScenarioItem } from '../../content/schema'
import { applyMetricsDelta } from '../../game/engine/simulation'
import {
  formatMeterValue,
  meterCopy,
  meterStartNote,
  SCENARIO_BASE,
  scenarioCoach,
  type MeterLabel,
} from '../../game/engine/meter-labels'
import { Raggy } from '../visuals/Raggy'
import { isOn } from '../../config/features'
import { choiceOrder } from '../../game/engine/shuffle'
import { dayKey } from '../../game/progression/streaks'
import { LinkifiedText } from '../GlossaryTip'
import { ScenarioEvidence } from './ScenarioEvidence'
import { reportAnswer } from '../../content/report'
import { ReportLink } from '../ReportLink'

function Meters({
  recallAtK,
  faithfulness,
  latencyMs,
  costUsdPer1k,
  labels,
  baseline,
  showDelta,
  worldId,
}: {
  recallAtK: number
  faithfulness: number
  latencyMs: number
  costUsdPer1k: number
  labels: MeterLabel[]
  baseline: { recallAtK: number; faithfulness: number; latencyMs: number; costUsdPer1k: number }
  showDelta: boolean
  worldId: string
}) {
  const metrics = { recallAtK, faithfulness, latencyMs, costUsdPer1k }
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-live="polite">
      {labels.map((row) => {
        const v = formatMeterValue(row.key, metrics, worldId)
        const start = formatMeterValue(row.key, baseline, worldId)
        const moved = showDelta && v.text !== start.text
        return (
          <span key={row.key} className="block">
            <span className="font-code text-xs text-mid">{row.label} </span>
            <span className="font-code text-xs text-hi">
              {moved ? (
                <>
                  <span className="text-mid">{start.text}</span>
                  {' → '}
                  {v.text}
                </>
              ) : (
                v.text
              )}
            </span>
            {v.bar && v.fill != null && (
              <span className="mt-1 block h-1.5 overflow-hidden rounded bg-line">
                <span
                  className={`rq-meter-fill rounded ${v.bar === 'retrieval' ? 'bg-retrieval' : 'bg-evalmint'}`}
                  style={{ transform: `scaleX(${v.fill})` }}
                />
              </span>
            )}
            {row.hint && <span className="mt-1 block font-code text-[11px] leading-snug text-mid">{row.hint}</span>}
            {!row.hint && row.better && (
              <span className="mt-1 block font-code text-[11px] leading-snug text-mid">
                {row.better === 'higher' ? 'Higher is better.' : 'Lower is better.'}
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}

export function ScenarioPrompt({
  item,
  locked,
  value,
  onChange,
  lastCorrect,
  moodLine,
}: {
  item: ScenarioItem
  locked: boolean
  value: number | null
  onChange: (i: number) => void
  lastCorrect?: boolean
  moodLine?: string
}) {
  const meters = (() => {
    if (value === null) return SCENARIO_BASE
    try {
      const opt = item.options[value]
      return applyMetricsDelta(SCENARIO_BASE, opt?.metrics ?? { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 })
    } catch {
      return SCENARIO_BASE
    }
  })()
  const startNote = meterStartNote(item.worldId, item.depth)
  const evaluatesWithoutChangingBot = item.options.every((option) =>
    Object.values(option.metrics).every((delta) => delta === 0),
  )

  return (
    <>
      <p className="mt-3 rounded-sm border border-line bg-base p-3 font-ui text-sm leading-relaxed text-mid">
        <LinkifiedText text={item.situation} />
      </p>
      {!locked && <p className="mt-2 font-code text-xs leading-relaxed text-mid">{scenarioCoach(item.worldId, item.depth)}</p>}
      {!locked && value === null && startNote && (
        <p className="mt-1 font-code text-[11px] leading-relaxed text-mid">{startNote}</p>
      )}
      {evaluatesWithoutChangingBot && (
        <p className="mt-1 font-code text-[11px] leading-relaxed text-mid">
          These choices have no measured change to the bot. The meters show its current results, not the quality of this decision.
        </p>
      )}
      <Meters
        {...meters}
        labels={meterCopy(item.worldId, item.depth)}
        baseline={SCENARIO_BASE}
        showDelta={value !== null}
        worldId={item.worldId}
      />
      <div className="mt-3 grid gap-2">
        {choiceOrder(item.id, item.options.length, dayKey(new Date())).map((original) => {
          const o = item.options[original]
          if (!o) return null
          const selected = value === original
          return (
            <button
              key={original}
              type="button"
              onClick={() => !locked && onChange(original)}
              disabled={locked}
              aria-pressed={selected}
              className={`press min-h-11 w-full rounded-sm border p-3 text-left font-ui text-sm leading-snug ${
                selected && !locked ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'
              } ${
                locked && selected
                  ? o.best
                    ? 'border-evalmint bg-evalmint/10'
                    : 'border-danger/50 line-through decoration-danger decoration-2 opacity-70'
                  : ''
              }`}
            >
              {o.label}
            </button>
          )
        })}
      </div>
      {locked && (
        <div className="mt-4 border-t border-line pt-3">
          <ScenarioEvidence item={item} selectedIndex={value} shipped={locked} />
          <div className={`flex items-start gap-2 ${item.evidence ? 'mt-3' : ''}`}>
            {isOn('mascot') && lastCorrect != null && <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />}
            <div className="min-w-0">
              {isOn('mascot') && moodLine && (
                <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{moodLine}</p>
              )}
              <p className="mt-1 font-code text-xs leading-relaxed text-mid">
                <LinkifiedText text={item.explanation} />
              </p>
            </div>
          </div>
        </div>
      )}
      <ReportLink id={item.id} worldId={item.worldId} depth={item.depth} answer={reportAnswer(item, value)} />
    </>
  )
}
