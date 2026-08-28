import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { findItem, getWorld } from '../content'
import type { QuizItem, ScenarioItem } from '../content/schema'
import { advanceCombo, comboMultiplier, comboXp, isCorrect, type Response } from '../game/engine/scoring'
import { applyMetricsDelta } from '../game/engine/simulation'
import { isDue } from '../game/engine/srs'
import { dayKey } from '../game/progression/streaks'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { QuizPrompt, useQuizKeys } from '../design/widgets/QuizPrompt'
import { LinkifiedText } from '../design/GlossaryTip'

const BASE = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

const LABELS_JARGON = { recall: 'recall@k', faithfulness: 'faithfulness', latency: 'latency', cost: 'cost' }
const LABELS_PLAIN = { recall: 'found the right clues', faithfulness: 'stuck to the clues', latency: 'speed', cost: 'cost' }

type ReviewItem = QuizItem | ScenarioItem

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

/**
 * Spaced-repetition drill: every miss whose due day has arrived, graded once,
 * then rescheduled by its Leitner box (see engine/srs). Results post as one
 * batched recordReview so quests/streak/XP update exactly once.
 */
export default function ReviewRunner() {
  const misses = useProgress((s) => s.misses)
  const sound = useProgress((s) => s.settings.sound)
  const recordReview = useProgress((s) => s.recordReview)

  const today = dayKey(new Date())
  // Snapshot once per mount: grading reschedules misses mid-session, which would
  // otherwise mutate the queue out from under the player (and eat the summary).
  const [queue] = useState(() =>
    misses
      .filter((m) => isDue(m, today))
      .map((m) => ({ miss: m, item: findItem(m.itemId) }))
      .filter((e): e is { miss: typeof e.miss; item: ReviewItem } =>
        !!e.item && (e.item.kind === 'quiz' || e.item.kind === 'scenario'),
      ),
  )

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [combo, setCombo] = useState({ streak: 0 })
  const [tally, setTally] = useState<{ itemId: string; correct: boolean; xpEach: number }[]>([])

  const step = queue[index]

  useEffect(() => {
    setResponse(null)
    setChecked(false)
  }, [index])

  const submit = () => {
    if (!step || checked || response === null) return
    let ok = false
    try {
      ok =
        step.item.kind === 'scenario'
          ? !!step.item.options[response as number]?.best
          : isCorrect(step.item, response)
    } catch {
      ok = false
    }
    const nc = advanceCombo(combo, ok)
    setCombo(nc)
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(nc.streak >= 5) } catch { /* audio may fail */ }
    }
    setLastCorrect(ok)
    setTally((t) => [...t, { itemId: step.miss.itemId, correct: ok, xpEach: comboXp(step.item.xpBase ?? 10, comboMultiplier(nc)) }])
    setChecked(true)
  }

  const finish = (finalTally: typeof tally) => {
    // one batched write: XP, answers, reviews counter, streak, quest progress
    try { recordReview(finalTally) } catch { /* progression must never crash play */ }
    if (sound) {
      try { sfx.fanfare() } catch { /* audio may fail */ }
    }
    if (finalTally.length > 0 && finalTally.every((r) => r.correct)) {
      try { burst(90) } catch { /* confetti may fail under reduced motion */ }
    }
  }

  const next = () => {
    if (!step) return
    if (!checked) return
    if (index + 1 >= queue.length) {
      finish(tally)
      setIndex(queue.length) // move past the end -> summary renders
      return
    }
    setIndex((i) => i + 1)
  }

  useQuizKeys({
    item: step?.item.kind === 'quiz' ? step.item : undefined,
    locked: checked,
    enabled: !!step,
    onChange: setResponse,
    onEnter: () => {
      if (checked) next()
      else submit()
    },
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!step || step.item.kind !== 'scenario' || checked) return
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= step.item.options.length) setResponse(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (queue.length === 0) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <Raggy mood="idle" size={88} />
          <h1 className="mt-3 font-display text-2xl font-extrabold">Nothing due — come back tomorrow</h1>
          <p className="mt-2 font-code text-xs leading-relaxed text-mid">
            Your review queue is clear. Miss a question in a lab and it lands here on 1 / 2 / 5 / 12 / 30 day intervals.
          </p>
          <Link to="/" className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            Back to the Map →
          </Link>
        </div>
      </main>
    )
  }

  if (index >= queue.length) {
    const correct = tally.filter((t) => t.correct).length
    const pct = tally.length > 0 ? Math.round((correct / tally.length) * 100) : 0
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <div className="flex items-center justify-center gap-4">
            <Raggy mood={pct >= 70 ? 'correct' : 'think'} size={84} />
            <div className="text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">review · done</p>
              <p className={`font-display text-5xl font-extrabold ${pct >= 70 ? 'text-evalmint' : 'text-danger'}`}>{pct}%</p>
              <p className="font-code text-sm text-medal">{correct}/{tally.length} recalled</p>
            </div>
          </div>
          <p className="mt-4 font-code text-xs leading-relaxed text-mid">
            Misses you got move to the next box and come back later. Misses you flubbed reset to box 1 — back tomorrow.
          </p>
          <Link to="/profile" className="press mt-6 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            Profile →
          </Link>
        </div>
      </main>
    )
  }

  if (!step) return null

  const progressPct = ((index + 1) / queue.length) * 100
  const it = step.item
  const plainMeters = getWorld(it.worldId)?.world.order === 1

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="hover:text-hi">← map</Link>
        <span className="ml-auto tabular-nums">{index + 1}/{queue.length}</span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="rq-meter-fill rounded bg-generation" style={{ transform: `scaleX(${progressPct / 100})` }} />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">review · box {Math.min(step.miss.box, 5)}</p>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={it.prompt} /></h2>

          {it.kind === 'scenario' ? (
            <>
              <p className="mt-3 rounded-lg border border-line bg-base/60 p-3 text-sm leading-relaxed"><LinkifiedText text={it.situation} /></p>
              {!checked && <p className="mt-3 font-code text-xs text-mid">pick a fix — watch the meters</p>}
              {!checked && <Meters {...BASE} plain={plainMeters} />}
              <div className="mt-3 space-y-2">
                {it.options.map((o, i) => {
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
                      const opt = it.options[response as number]
                      const m = applyMetricsDelta(BASE, opt?.metrics ?? { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 })
                      return <Meters {...m} plain={plainMeters} />
                    } catch {
                      return <p className="font-code text-xs text-mid">metrics unavailable</p>
                    }
                  })()}
                  <p className={`mt-3 text-sm font-medium ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>
                    {raggySays(lastCorrect ? 'correct' : 'wrong', index)}
                  </p>
                  <p className="mt-1 text-sm text-mid"><LinkifiedText text={it.explanation} /></p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mt-4 grid gap-2">
                <QuizPrompt item={it} locked={checked} value={response} onChange={setResponse} />
              </div>

              {checked && (
                <div className="mt-4 border-t border-line pt-3">
                  <div className="flex items-start gap-2">
                    <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />
                    <div className="min-w-0">
                      <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{raggySays(lastCorrect ? 'correct' : 'wrong', index)}</p>
                      <p className="mt-1 font-code text-xs leading-relaxed text-mid"><LinkifiedText text={it.explanation} /></p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <footer className="mx-auto mt-4 flex w-full max-w-2xl items-center gap-2">
        <Button className="flex-1" disabled={response === null && !checked} onClick={checked ? next : submit}>
          {checked ? (index + 1 >= queue.length ? 'See results' : 'Next →') : 'Submit'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked ? 'continue' : 'submit'}</span>
      </footer>
    </main>
  )
}
