import { useEffect } from 'react'
import { useStore } from 'zustand'
import type { ScenarioItem } from '../../content/schema'
import { corpusStore } from '../../game/data/corpusStore'
import { scenarioMeterRows, type ScenarioMeterRow } from '../../game/engine/scenario-meters'
import { Raggy } from '../visuals/Raggy'
import { isOn } from '../../config/features'
import { choiceOrder } from '../../game/engine/shuffle'
import { dayKey } from '../../game/progression/streaks'
import { LinkifiedText } from '../GlossaryTip'
import { ScenarioEvidence } from './ScenarioEvidence'
import { reportAnswer } from '../../content/report'
import { ReportLink } from '../ReportLink'

function Meters({
  rows,
  showDelta,
}: {
  rows: ScenarioMeterRow[]
  showDelta: boolean
}) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-live="polite">
      {rows.map((row) => {
        const current = row.kind === 'measured' ? Math.round(row.after * 100) : null
        const start = row.kind === 'measured' ? Math.round(row.before * 100) : null
        return (
          <span key={row.key} className="block">
            <span className="font-code text-xs text-mid">{row.label} </span>
            <span className="font-code text-xs text-hi">{row.kind === 'measured'
              ? showDelta ? `${start}% → ${current}%` : `${start}%`
              : row.kind === 'unavailable' ? 'Unavailable'
                : row.direction === null ? 'Choose an option'
                  : row.direction === 'up' ? '↑ Up' : row.direction === 'down' ? '↓ Down' : '→ No change'}</span>
            {current !== null && (
              <span className="mt-1 block h-1.5 overflow-hidden rounded bg-line">
                <span
                  className="block h-full w-full origin-left rounded bg-retrieval"
                  style={{ transform: `scaleX(${current / 100})` }}
                />
              </span>
            )}
            <span className="mt-1 block font-code text-[11px] leading-snug text-mid">
              {row.provenance}. {row.better === 'higher' ? 'Higher is better.' : 'Lower is better.'}
            </span>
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
  const corpusState = useStore(corpusStore)
  const corpus = corpusState.bundle
  const measuredConfigId = item.measured?.configId
  useEffect(() => {
    if (!measuredConfigId) return
    void corpusStore.getState().load(measuredConfigId).catch(() => {})
  }, [measuredConfigId])
  const rows = scenarioMeterRows(item, value, corpus ?? undefined)
  const hasMeasurement = rows.some((row) => row.kind === 'measured')
  const measuredQuery = item.measured && corpus?.configId === item.measured.configId
    ? corpus.queries.get(item.measured.queryId)
    : undefined

  return (
    <>
      <p className="mt-3 rounded-sm border border-line bg-base p-3 font-ui text-sm leading-relaxed text-mid">
        <LinkifiedText text={item.situation} />
      </p>
      {!locked && <p className="mt-2 font-code text-xs leading-relaxed text-mid">
        {hasMeasurement
          ? 'The starting result is the bot right now on the Brackenpost corpus, not your grade. Choose an option to see what changes.'
          : item.measured
            ? corpusState.status === 'error'
              ? 'The corpus result could not load, so no numeric outcome is shown.'
              : 'Loading the corpus result. Choose an option to inspect its direction.'
            : 'Choose an option to see its expected direction. This example is illustrative, not a measured score.'}
      </p>}
      {measuredQuery && (
        <p className="mt-2 rounded-sm border border-line bg-base p-3 font-code text-xs leading-relaxed text-mid">
          Corpus check: “{measuredQuery.text}”
        </p>
      )}
      <Meters rows={rows} showDelta={value !== null} />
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
                locked && o.best
                  ? 'border-evalmint bg-evalmint/10'
                  : locked && selected
                    ? 'border-danger/50 line-through decoration-danger decoration-2 opacity-70'
                    : ''
              }`}
            >
              {o.label}
              {locked && o.best && (
                <span className="mt-2 block font-code text-xs font-bold text-evalmint">Correct answer</span>
              )}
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
