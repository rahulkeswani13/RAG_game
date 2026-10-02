import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { INCIDENT_CATALOG, getIncident } from '../content/incidents'
import {
  applyChoice,
  incidentXp,
  isIncidentOver,
  startIncident,
  type IncidentGrade,
  type IncidentGraph,
  type IncidentState,
} from '../game/engine/incident'
import { useProgress } from '../game/state/progress'
import { haircutXp, resolveHints, type HintTier } from '../game/engine/hints'
import { isHeldKey } from '../game/engine/play-input'
import { INCIDENT_FALLBACK } from '../content/format-hints'
import { HintLadder } from '../design/widgets/HintLadder'
import { isOn } from '../config/features'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { ReportLink } from '../design/ReportLink'

function gradeClass(grade: IncidentGrade): string {
  if (grade === 'A' || grade === 'S') return 'text-evalmint'
  if (grade === 'B') return 'text-medal'
  return 'text-danger'
}

function Picker() {
  const best = useProgress((s) => s.incidentBest)
  const n = Object.keys(best).length
  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="inline-flex min-h-11 items-center hover:text-hi">← Map</Link>
        <span className="ml-auto uppercase tracking-widest">incident catalog · 8 classes</span>
      </header>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight">Pick an incident</h1>
      <p className="mt-2 max-w-xl font-code text-xs leading-relaxed text-mid">
        Diagnose production RAG failures. Best grade per class is saved. Readiness uses your best 3 grades.
        {n > 0 ? ` Cleared ${n}/8.` : ' None graded yet.'}
      </p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {INCIDENT_CATALOG.map((g) => {
          const grade = best[g.id]
          return (
            <li key={g.id}>
              <Link
                to={`/incident/${g.id}`}
                className="press flex min-h-11 flex-col rounded-sm border border-line bg-raised p-3.5 text-left hover:border-mid"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-code text-[11px] uppercase tracking-widest text-danger">{g.classLabel}</span>
                  <span className={`font-code text-xs font-bold ${grade ? gradeClass(grade) : 'text-mid'}`}>
                    {grade ?? 'untried'}
                  </span>
                </span>
                <span className="mt-1 font-display text-lg font-bold text-hi">{g.title}</span>
                <span className="mt-1 font-code text-xs leading-relaxed text-mid">{g.blurb}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

function meters(state: IncidentState) {
  const bar = (label: string, value: number, max: number, color: string, fmt: (v: number) => string) => (
    <div className="rounded-sm border border-line bg-base px-3 py-2">
      <div className="flex items-baseline justify-between font-code text-xs">
        <span className="text-mid">{label}</span>
        <b className="tabular-nums text-hi">{fmt(value)}</b>
      </div>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded bg-line" aria-hidden>
        <span className="rq-meter-fill rounded" style={{ transform: `scaleX(${Math.max(0, Math.min(1, value / max))})`, background: color }} />
      </span>
    </div>
  )
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {bar('recall', state.metrics.recallAtK, 1, 'var(--rq-retrieval)', (v) => `${Math.round(v * 100)}%`)}
      {bar('faithfulness', state.metrics.faithfulness, 1, 'var(--rq-evalmint)', (v) => `${Math.round(v * 100)}%`)}
      {bar('latency', state.metrics.latencyMs, 10_000, 'var(--rq-generation)', (v) => `${(v / 1000).toFixed(1)}s`)}
      {bar('cost/1k', state.metrics.costUsdPer1k, 20, 'var(--rq-medal)', (v) => `$${v.toFixed(2)}`)}
    </div>
  )
}

function Play({ graph }: { graph: IncidentGraph }) {
  const sound = useProgress((s) => s.settings.sound)
  const recordIncident = useProgress((s) => s.recordIncident)
  const [state, setState] = useState(() => startIncident(graph))
  const [hintTier, setHintTier] = useState<HintTier>(0)
  const [reportHistory, setReportHistory] = useState<{ nodeId: string; answer: string }[]>([])
  const posted = useRef(false)

  const node = graph.nodes[state.nodeId]
  const over = isIncidentOver(graph, state)
  const verdict = node?.verdict

  const choose = (idx: number) => {
    if (over) return
    const picked = node?.choices?.[idx]
    if (picked) setReportHistory((history) => [...history, { nodeId: state.nodeId, answer: picked.label }])
    if (sound) {
      try { sfx.tick() } catch { /* audio may fail */ }
    }
    setState((s) => applyChoice(graph, s, idx))
  }

  useEffect(() => {
    if (!over || !verdict || posted.current) return
    posted.current = true
    const xp = haircutXp(incidentXp(verdict.grade), hintTier)
    const correct = verdict.grade === 'A' || verdict.grade === 'S' ? Math.max(1, state.log.length) : verdict.grade === 'B' ? Math.max(1, Math.round(state.log.length / 2)) : 0
    try {
      recordIncident({ id: graph.id, grade: verdict.grade, xpEarned: xp, answers: state.log.length, correct })
      if (verdict.grade === 'A' || verdict.grade === 'S') {
        try { burst(90) } catch { /* reduced motion */ }
      }
    } catch { /* progression must never crash play */ }
  }, [over, verdict, graph.id, recordIncident, state.log.length, hintTier])

  useEffect(() => {
    if (over) return
    const n = node?.choices?.length ?? 0
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      if (isHeldKey(e)) return
      const num = Number(e.key)
      if (num >= 1 && num <= n) {
        e.preventDefault()
        choose(num - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // choose is stable enough for this play session; node.choices is the gate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over, node, graph, sound])

  if (!node) return null

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/incident" className="inline-flex min-h-11 items-center hover:text-hi">← Catalog</Link>
        <span className="ml-auto uppercase tracking-widest">incident · {graph.classLabel}</span>
      </header>

      {meters(state)}

      {!over ? (
        <>
          <section className="mt-5 rounded-sm border border-danger/40 bg-raised p-4 sm:p-5">
            <p className="font-code text-[11px] uppercase tracking-widest text-danger">● ongoing · {state.log.length} actions taken</p>
            <p className="mt-2 font-ui text-base leading-relaxed text-hi">{node.text}</p>
            {isOn('hints') && (
              <HintLadder
                hints={resolveHints(graph, INCIDENT_FALLBACK)}
                tier={hintTier}
                onTier={setHintTier}
              />
            )}
            <ReportLink id={`${graph.id}.${state.nodeId}`} worldId="incidents" depth="n/a" />
          </section>

          {state.log.length > 0 && (
            <details className="mt-3 rounded-sm border border-dashed border-line bg-base p-3">
              <summary className="cursor-pointer select-none font-code text-[11px] uppercase tracking-widest text-mid">incident log</summary>
              <ul className="mt-2 grid gap-1.5">
                {state.log.map((line, i) => (
                  <li key={i} className="font-code text-xs leading-relaxed text-mid">
                    <span className="text-hi">{String(i + 1).padStart(2, '0')}</span> · {line}
                    {reportHistory[i] && <ReportLink id={`${graph.id}.${reportHistory[i].nodeId}`} worldId="incidents" depth="n/a" answer={reportHistory[i].answer} />}
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="mt-4 grid gap-2 pb-6" role="group" aria-label="response options">
            {node.choices?.map((c, i) => (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                className="press flex min-h-11 w-full items-center rounded-sm border border-line bg-raised p-3.5 text-left font-ui text-sm leading-snug text-hi hover:border-mid"
              >
                <span className="mr-2 font-code text-xs text-mid">{i + 1}</span>{c.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <section className="mt-5 rounded-sm border border-line bg-raised p-6 text-center">
          {isOn('mascot') && <Raggy mood={verdict && verdict.grade !== 'C' ? 'correct' : 'think'} size={84} />}
          <p className="mt-3 font-code text-[11px] uppercase tracking-widest text-mid">incident closed</p>
          <p className={`font-display text-4xl font-extrabold ${verdict ? gradeClass(verdict.grade) : ''}`}>
            {verdict?.title}
          </p>
          <p className="mt-1 font-code text-sm text-mid">
            grade <b className={verdict ? gradeClass(verdict.grade) : ''}>{verdict?.grade}</b>
          </p>
          <p className="mx-auto mt-3 max-w-md font-code text-xs leading-relaxed text-mid">{verdict?.takeaway}</p>
          <ReportLink id={`${graph.id}.${state.nodeId}`} worldId="incidents" depth="n/a" />

          <details className="mx-auto mt-4 max-w-md rounded-sm border border-dashed border-line bg-base p-3 text-left" open>
            <summary className="cursor-pointer select-none font-code text-[11px] uppercase tracking-widest text-mid">full incident timeline</summary>
            <ul className="mt-2 grid gap-1.5">
              {state.log.map((line, i) => (
                <li key={i} className="font-code text-xs leading-relaxed text-mid">
                  <span className="text-hi">{String(i + 1).padStart(2, '0')}</span> · {line}
                  {reportHistory[i] && <ReportLink id={`${graph.id}.${reportHistory[i].nodeId}`} worldId="incidents" depth="n/a" answer={reportHistory[i].answer} />}
                </li>
              ))}
            </ul>
          </details>

          <div className="mt-5 flex gap-2">
            <Button
              onClick={() => {
                posted.current = false
                setHintTier(0)
                setState(startIncident(graph))
                setReportHistory([])
              }}
              className="flex-1"
            >
              Run it again ↻
            </Button>
            <Link to="/incident" className="press flex min-h-11 flex-1 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 py-2.5 text-center font-code text-xs font-bold text-on-accent">
              Catalog →
            </Link>
          </div>
        </section>
      )}
    </main>
  )
}

/**
 * Production-incident catalog: picker at /incident, one graph at /incident/:id.
 */
export default function IncidentSim() {
  const { incidentId } = useParams()
  if (!incidentId) return <Picker />
  const graph = getIncident(incidentId)
  if (!graph) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <h1 className="font-display text-2xl font-extrabold">Unknown incident</h1>
          <Link to="/incident" className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            Catalog →
          </Link>
        </div>
      </main>
    )
  }
  return <Play key={graph.id} graph={graph} />
}
