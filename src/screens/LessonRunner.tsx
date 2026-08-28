import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getWorld, quizForAttempt, depthItems } from '../content'
import type { QuizItem, ScenarioItem } from '../content/schema'
import { applyCombo, comboMultiplier, isCorrect, type Response } from '../game/engine/scoring'
import { applyMetricsDelta } from '../game/engine/simulation'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { LinkifiedText } from '../design/GlossaryTip'
import { QuizPrompt, useQuizKeys } from '../design/widgets/QuizPrompt'

const BASE = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

const LABELS_JARGON = { recall: 'recall@k', faithfulness: 'faithfulness', latency: 'latency', cost: 'cost' }
const LABELS_PLAIN = { recall: 'found the right clues', faithfulness: 'stuck to the clues', latency: 'speed', cost: 'cost' }

type Step =
  | { kind: 'scenario'; item: ScenarioItem }
  | { kind: 'quiz'; item: QuizItem }

function Meters({ recallAtK, faithfulness, latencyMs, costUsdPer1k, plain = false }: {
  recallAtK: number
  faithfulness: number
  latencyMs: number
  costUsdPer1k: number
  plain?: boolean
}) {
  const m = { recallAtK, faithfulness, latencyMs, costUsdPer1k }
  const L = plain ? LABELS_PLAIN : LABELS_JARGON
  return (
    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 font-code text-xs text-mid">
      <span>
        {L.recall} <span className="text-hi">{(m.recallAtK * 100).toFixed(0)}%</span>
        <span className="mt-1 block h-1.5 overflow-hidden rounded bg-line">
          <span className="rq-meter-fill rounded bg-retrieval" style={{ transform: `scaleX(${m.recallAtK})` }} />
        </span>
      </span>
      <span>
        {L.faithfulness} <span className="text-hi">{(m.faithfulness * 100).toFixed(0)}%</span>
        <span className="mt-1 block h-1.5 overflow-hidden rounded bg-line">
          <span className="rq-meter-fill rounded bg-evalmint" style={{ transform: `scaleX(${m.faithfulness})` }} />
        </span>
      </span>
      <span>{L.latency} <span className="text-hi">{(m.latencyMs / 1000).toFixed(1)}s</span></span>
      <span>{L.cost} <span className="text-hi">${m.costUsdPer1k.toFixed(2)}/1k</span></span>
    </div>
  )
}

export default function LessonRunner() {
  const { worldId, depth: depthParam } = useParams()
  const navigate = useNavigate()
  const recordLesson = useProgress((s) => s.recordLesson)
  const recordLessonSeen = useProgress((s) => s.recordLessonSeen)
  const addMiss = useProgress((s) => s.addMiss)
  const sound = useProgress((s) => s.settings.sound)
  const attempt = useProgress((s) => (s.nodes ?? {})[`${worldId ?? ''}-core`]?.attempts ?? 0)

  const world = getWorld(worldId)
  const depth = Number(depthParam)

  const steps: Step[] = useMemo(() => {
    if (!world || !Number.isInteger(depth) || depth < 1 || depth > 5) return []
    const scenarios = depthItems(world, depth).scenarios
    if (scenarios.length === 0) return []
    const scenario = scenarios[attempt % scenarios.length]
    return [
      { kind: 'scenario', item: scenario },
      ...quizForAttempt(world, depth, attempt).map((q): Step => ({ kind: 'quiz', item: q })),
    ]
  }, [world, depth, attempt])

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [results, setResults] = useState<boolean[]>([])
  const [xpEarned, setXpEarned] = useState(0)
  const [combo, setCombo] = useState({ streak: 0 })
  const [bestCombo, setBestCombo] = useState(0)
  const [finished, setFinished] = useState(false)

  const step = steps[index]
  const lastCorrect = results[results.length - 1]

  useEffect(() => {
    if (!worldId || !Number.isInteger(depth) || depth < 1 || depth > 5) return
    if (steps.length === 0) return
    try { recordLessonSeen(`${worldId}-core`, depth) } catch { /* ignore */ }
  }, [worldId, depth, steps.length, recordLessonSeen])

  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    setResponse(null)
    setChecked(false)
  }, [index, steps.length])

  const submit = () => {
    if (!step || checked || response === null) return
    let ok = false
    try {
      ok =
        step.kind === 'scenario'
          ? !!step.item.options[response as number]?.best
          : isCorrect(step.item as QuizItem, response)
    } catch {
      ok = false
    }
    const applied = applyCombo(combo, ok, step.kind === 'quiz' ? step.item.xpBase : 0)
    if (step.kind === 'quiz') {
      try {
        setXpEarned((x) => x + applied.xp)
      } catch { /* ignore */ }
    }
    if (!ok && step.kind === 'quiz') {
      const tag = (step.item as QuizItem & { tags?: string[] }).tags?.[0] ?? `w${depth}-miss`
      try { addMiss(step.item.id, tag) } catch { /* ignore */ }
    }
    if (!ok && step.kind === 'scenario') {
      try { addMiss(step.item.id, 'scenario-miss') } catch { /* ignore */ }
    }
    setCombo(applied.combo)
    if (ok) setBestCombo((b) => Math.max(b, applied.combo.streak))
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(applied.combo.streak >= 5) } catch { /* ignore */ }
    }
    if (ok && applied.combo.streak > 0 && applied.combo.streak % 5 === 0) {
      try { burst(60 + applied.combo.streak * 4) } catch { /* ignore */ }
    }
    setResults((r) => [...r, ok])
    setChecked(true)
  }

  const next = () => {
    if (!checked) return
    if (index + 1 >= steps.length) {
      const total = steps.length || 1
      const scorePct = Math.round((results.filter(Boolean).length / total) * 100)
      const scenarioXp = steps.some((s) => s.kind === 'scenario') ? (steps.find((s) => s.kind === 'scenario') as { item: ScenarioItem })?.item.xpBase ?? 0 : 0
      try {
        recordLesson({
          nodeId: `${worldId ?? 'unknown'}-core`,
          depth,
          scorePct,
          xpEarned: xpEarned + scenarioXp,
          answers: steps.length,
          correct: results.filter(Boolean).length,
          bestCombo,
        })
      } catch { /* ignore */ }
      if (sound && scorePct >= 70) {
        try { sfx.fanfare() } catch { /* ignore */ }
      }
      if (scorePct === 100 || bestCombo >= 10) {
        try { burst(120) } catch { /* ignore */ }
      }
      setFinished(true)
      return
    }
    setChecked(false)
    setIndex((i) => i + 1)
  }

  useQuizKeys({
    item: step?.kind === 'quiz' ? step.item : undefined,
    locked: checked,
    enabled: !!step && !finished,
    onChange: setResponse,
    onEnter: () => {
      if (checked) next()
      else submit()
    },
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!step || step.kind !== 'scenario' || checked) return
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= step.item.options.length) setResponse(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!world || steps.length === 0) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <p className="font-code text-xs text-mid">No lesson here yet.</p>
          <p className="mt-2 font-code text-xs text-mid">World or depth not found. Try another lab or start from the map.</p>
          <Link to={world ? `/world/${world.world.id}` : '/'} className="press mt-4 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            {world ? 'Back to tower →' : 'Back to Map →'}
          </Link>
        </div>
      </main>
    )
  }

  if (!step) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="rounded-sm border border-danger/40 bg-raised p-6 text-center">
          <p className="font-code text-xs font-bold text-danger">Step not found — recovering</p>
          <p className="mt-2 font-code text-xs text-mid">The lesson stepped outside its bounds. Return to the tower to continue.</p>
          <Link to={`/world/${world.world.id}`} className="press mt-4 inline-flex min-h-10 items-center justify-center rounded-sm border border-line bg-raised px-4 font-code text-xs font-bold text-hi">
            Back to tower →
          </Link>
        </div>
      </main>
    )
  }

  if (finished) {
    const scorePct = Math.round((results.filter(Boolean).length / steps.length) * 100)
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="card-in rounded-2xl border border-line bg-raised/60 p-8 text-center">
          <p className="font-code text-xs uppercase tracking-widest text-mid">depth {depth} complete</p>
          <p className={`mt-2 font-display text-6xl font-extrabold ${scorePct >= 70 ? 'text-evalmint' : 'text-danger'}`}>
            {scorePct}%
          </p>
          <p className="mt-1 font-code text-sm text-medal">+{xpEarned} XP</p>
          <ul className="stagger mt-6 space-y-1.5 text-left">
            {steps.map((s, i) => (
              <li key={s.item.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm">
                <span className={results[i] ? 'text-evalmint' : 'text-danger'}>{results[i] ? '✓' : '✗'}</span>
                <span className="truncate">{s.item.prompt}</span>
              </li>
            ))}
          </ul>
          <Button className="mt-6 w-full" onClick={() => navigate(`/world/${world.world.id}`)}>
            Back to tower
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center justify-between font-code text-xs text-mid">
        <Link to={`/world/${world.world.id}`} className="hover:text-hi">← quit</Link>
        <span>
          {index + 1}/{steps.length}
          {combo.streak >= 2 && <span className="ml-2 text-generation">combo ×{comboMultiplier(combo)}</span>}
        </span>
      </header>

      <section key={step.item.id} className="card-in mt-4 flex-1 rounded-2xl border border-line bg-raised/60 p-5">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">
          {step.kind === 'scenario' ? 'scenario challenge' : `rapid quiz · ${step.item.format}`}
        </p>

        {step.kind === 'scenario' ? (
          <>
            <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={step.item.prompt} /></h2>
            <p className="mt-3 rounded-lg border border-line bg-base/60 p-3 text-sm leading-relaxed"><LinkifiedText text={step.item.situation} /></p>
            {!checked && <p className="mt-3 font-code text-xs text-mid">pick a fix — watch the meters</p>}
            {!checked && <Meters {...BASE} plain={world.world.order === 1} />}
            <div className="mt-3 space-y-2">
              {step.item.options.map((o, i) => {
                const selected = response === i
                return (
                  <button
                    key={i}
                    onClick={() => !checked && setResponse(i)}
                    disabled={checked}
                    className={`press block w-full rounded-xl border p-3 text-left text-sm ${
                      selected && !checked ? 'border-retrieval bg-retrieval/10' : 'border-line hover:border-mid'
                    } ${
                      checked && selected
                        ? o.best
                          ? 'highlight-sweep border-evalmint'
                          : 'border-danger/50 line-through opacity-70 decoration-danger decoration-2'
                        : ''
                    }`}
                  >
                    {o.label}
                  </button>
                )
              })}
            </div>
            {checked && response !== null && (
              <div className="card-in mt-4">
                {(() => {
                  try {
                    const opt = step.item.options[response as number]
                    const m = applyMetricsDelta(BASE, opt?.metrics ?? { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 })
                    return <Meters {...m} plain={world.world.order === 1} />
                  } catch {
                    return <p className="font-code text-xs text-mid">metrics unavailable</p>
                  }
                })()}
                <p className={`mt-3 text-sm font-medium ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>
                  {raggySays(lastCorrect ? 'correct' : 'wrong', index + attempt)}
                </p>
                <p className="mt-1 text-sm text-mid"><LinkifiedText text={step.item.explanation} /></p>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={step.item.prompt} /></h2>
            <div className="mt-4 grid gap-2">
              <QuizPrompt item={step.item} locked={checked} value={response} onChange={setResponse} />
            </div>

            {checked && (
              <div className="card-in mt-4">
                <p className={`text-sm font-medium ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>
                  {raggySays(lastCorrect ? 'correct' : 'wrong', index + attempt)}
                </p>
                <p className="mt-1 text-sm text-mid"><LinkifiedText text={step.item.explanation} /></p>
              </div>
            )}
          </>
        )}
      </section>

      <footer className="mt-4">
        <Button className="w-full" disabled={!checked && response === null} onClick={checked ? next : submit}>
          {checked ? (index + 1 >= steps.length ? 'See results' : 'Next') : 'Submit'}
        </Button>
        <p className="mt-2 text-center font-code text-[11px] text-mid">
          ⏎ to {checked ? 'continue' : 'submit'}
          {step.kind === 'quiz' && step.item.format === 'mcq' && !checked && ` · keys 1–${step.item.choices.length} to pick`}
        </p>
      </footer>
    </main>
  )
}
