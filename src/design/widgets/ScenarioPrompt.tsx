import type { ScenarioItem } from '../../content/schema'
import { applyMetricsDelta } from '../../game/engine/simulation'
import { meterCopy, type MeterLabel } from '../../game/engine/meter-labels'
import { Raggy } from '../visuals/Raggy'
import { LinkifiedText } from '../GlossaryTip'

const BASE = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

function meterValue(
  key: MeterLabel['key'],
  m: { recallAtK: number; faithfulness: number; latencyMs: number; costUsdPer1k: number },
): { text: string; fill?: number; bar: 'retrieval' | 'evalmint' | null } {
  if (key === 'recall') return { text: `${(m.recallAtK * 100).toFixed(0)}%`, fill: m.recallAtK, bar: 'retrieval' }
  if (key === 'faithfulness') return { text: `${(m.faithfulness * 100).toFixed(0)}%`, fill: m.faithfulness, bar: 'evalmint' }
  if (key === 'latency') return { text: `${(m.latencyMs / 1000).toFixed(1)}s`, bar: null }
  return { text: `$${m.costUsdPer1k.toFixed(2)}/1k`, bar: null }
}

function Meters({
  recallAtK,
  faithfulness,
  latencyMs,
  costUsdPer1k,
  labels,
}: {
  recallAtK: number
  faithfulness: number
  latencyMs: number
  costUsdPer1k: number
  labels: MeterLabel[]
}) {
  const metrics = { recallAtK, faithfulness, latencyMs, costUsdPer1k }
  return (
    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 font-code text-xs text-mid">
      {labels.map((row) => {
        const v = meterValue(row.key, metrics)
        return (
          <span key={row.key}>
            {row.label} <span className="text-hi">{v.text}</span>
            {v.bar && v.fill != null && (
              <span className="mt-1 block h-1.5 overflow-hidden rounded bg-line">
                <span
                  className={`rq-meter-fill rounded ${v.bar === 'retrieval' ? 'bg-retrieval' : 'bg-evalmint'}`}
                  style={{ transform: `scaleX(${v.fill})` }}
                />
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
    if (!locked || value === null) return BASE
    try {
      const opt = item.options[value]
      return applyMetricsDelta(BASE, opt?.metrics ?? { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 })
    } catch {
      return BASE
    }
  })()

  return (
    <>
      <p className="mt-3 rounded-sm border border-line bg-base p-3 font-ui text-sm leading-relaxed text-mid">
        <LinkifiedText text={item.situation} />
      </p>
      {!locked && <p className="mt-2 font-code text-xs text-mid">Pick a fix — watch the meters.</p>}
      <Meters {...meters} labels={meterCopy(item.worldId, item.depth)} />
      <div className="mt-3 grid gap-2">
        {item.options.map((o, i) => {
          const selected = value === i
          return (
            <button
              key={i}
              type="button"
              onClick={() => !locked && onChange(i)}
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
          <div className="flex items-start gap-2">
            {lastCorrect != null && <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />}
            <div className="min-w-0">
              {moodLine && (
                <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{moodLine}</p>
              )}
              <p className="mt-1 font-code text-xs leading-relaxed text-mid">
                <LinkifiedText text={item.explanation} />
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
