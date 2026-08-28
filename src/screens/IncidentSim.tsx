import { useState } from 'react'
import { Link } from 'react-router-dom'
import { INCIDENT, startIncident, applyChoice, isIncidentOver } from '../game/engine/incident'
import { useProgress } from '../game/state/progress'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'

/**
 * Production-incident simulator: a branching "Saturday page" story.
 * Choices move the four meters; terminal nodes grade the incident (S/A/B/C)
 * with a takeaway. Pure engine (engine/incident); this screen just renders it.
 */
export default function IncidentSim() {
  const sound = useProgress((s) => s.settings.sound)
  const recordActivity = useProgress((s) => s.recordActivity)
  const [state, setState] = useState(startIncident)
  const [counted, setCounted] = useState(false)

  const node = INCIDENT.nodes[state.nodeId]
  if (!node) return null
  const over = isIncidentOver(state)

  const choose = (idx: number) => {
    if (sound) {
      try { sfx.tick() } catch { /* audio may fail */ }
    }
    setState((s) => applyChoice(s, idx))
  }

  // count XP once when the incident resolves
  if (over && !counted) {
    setCounted(true)
    try {
      recordActivity({ answers: state.log.length, correct: Math.max(1, Math.round(state.log.length / 2)), xpEarned: 30 })
      if (node.verdict?.grade === 'A' || node.verdict?.grade === 'S') {
        try { burst(90) } catch { /* reduced motion */ }
      }
    } catch { /* progression must never crash play */ }
  }

  const meterBar = (label: string, value: number, max: number, color: string, fmt: (v: number) => string) => (
    <div className="rounded-sm border border-line bg-base px-3 py-2">
      <div className="flex items-baseline justify-between font-code text-xs">
        <span className="text-mid">{label}</span>
        <b className="tabular-nums text-hi">{fmt(value)}</b>
      </div>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded bg-line" aria-hidden>
        <span className="block h-full rounded transition-all duration-300" style={{ width: `${Math.round(Math.min(1, value / max) * 100)}%`, background: color }} />
      </span>
    </div>
  )

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="hover:text-hi">← map</Link>
        <span className="ml-auto uppercase tracking-widest">incident simulator · sev2</span>
      </header>

      {/* live meters */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {meterBar('recall', state.metrics.recallAtK, 1, 'var(--rq-retrieval)', (v) => `${Math.round(v * 100)}%`)}
        {meterBar('faithfulness', state.metrics.faithfulness, 1, 'var(--rq-evalmint)', (v) => `${Math.round(v * 100)}%`)}
        {meterBar('latency', state.metrics.latencyMs, 10_000, 'var(--rq-generation)', (v) => `${(v / 1000).toFixed(1)}s`)}
        {meterBar('cost/1k', state.metrics.costUsdPer1k, 20, 'var(--rq-medal)', (v) => `$${v.toFixed(2)}`)}
      </div>

      {!over ? (
        <>
          <section className="mt-5 rounded-sm border border-danger/40 bg-raised p-4 sm:p-5">
            <p className="font-code text-[11px] uppercase tracking-widest text-danger">● ongoing · {state.log.length} actions taken</p>
            <p className="mt-2 font-ui text-base leading-relaxed text-hi">{node.text}</p>
          </section>

          {state.log.length > 0 && (
            <details className="mt-3 rounded-sm border border-dashed border-line bg-base p-3">
              <summary className="cursor-pointer select-none font-code text-[11px] uppercase tracking-widest text-mid">incident log</summary>
              <ul className="mt-2 grid gap-1.5">
                {state.log.map((line, i) => (
                  <li key={i} className="font-code text-xs leading-relaxed text-mid"><span className="text-hi">{String(i + 1).padStart(2, '0')}</span> · {line}</li>
                ))}
              </ul>
            </details>
          )}

          <div className="mt-4 grid gap-2 pb-6" role="group" aria-label="response options">
            {node.choices?.map((c, i) => (
              <button key={i} onClick={() => choose(i)} className="press w-full rounded-sm border border-line bg-raised p-3.5 text-left font-ui text-sm leading-snug text-hi hover:border-mid">
                <span className="mr-2 font-code text-xs text-mid">{i + 1}</span>{c.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <section className="mt-5 rounded-sm border border-line bg-raised p-6 text-center">
          <Raggy mood={node.verdict && node.verdict.grade !== 'C' ? 'correct' : 'think'} size={84} />
          <p className="mt-3 font-code text-[11px] uppercase tracking-widest text-mid">incident closed</p>
          <p className={`font-display text-4xl font-extrabold ${node.verdict?.grade === 'A' || node.verdict?.grade === 'S' ? 'text-evalmint' : node.verdict?.grade === 'B' ? 'text-medal' : 'text-danger'}`}>
            {node.verdict?.title}
          </p>
          <p className="mt-1 font-code text-sm text-mid">grade <b className={node.verdict?.grade === 'A' || node.verdict?.grade === 'S' ? 'text-evalmint' : 'text-danger'}>{node.verdict?.grade}</b></p>
          <p className="mx-auto mt-3 max-w-md font-code text-xs leading-relaxed text-mid">{node.verdict?.takeaway}</p>

          <details className="mx-auto mt-4 max-w-md rounded-sm border border-dashed border-line bg-base p-3 text-left" open>
            <summary className="cursor-pointer select-none font-code text-[11px] uppercase tracking-widest text-mid">full incident timeline</summary>
            <ul className="mt-2 grid gap-1.5">
              {state.log.map((line, i) => (
                <li key={i} className="font-code text-xs leading-relaxed text-mid"><span className="text-hi">{String(i + 1).padStart(2, '0')}</span> · {line}</li>
              ))}
            </ul>
          </details>

          <div className="mt-5 flex gap-2">
            <Button onClick={() => { setCounted(false); setState(startIncident()) }} className="flex-1">Run it again ↻</Button>
            <Link to="/" className="press flex-1 rounded-sm border border-retrieval bg-retrieval px-4 py-2.5 text-center font-code text-xs font-bold text-[#0b0e14]">Map →</Link>
          </div>
        </section>
      )}
    </main>
  )
}
