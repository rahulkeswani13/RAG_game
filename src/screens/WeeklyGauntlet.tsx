import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { QuizItem } from '../content/schema'
import { findItem } from '../content'
import { generateGauntlet } from '../game/engine/gauntlet'
import { weekKey } from '../game/engine/weeks'
import { comboMultiplier, passed, type Response } from '../game/engine/scoring'
import { resolveHints, type HintTier } from '../game/engine/hints'
import { shipItemXp } from '../game/engine/learn-xp'
import { beginOnce, createPlayLocks, hasPlayableResponse, releasePlayLocks } from '../game/engine/play-input'
import { conceptForItem } from '../game/engine/spellbook'
import { formatHints } from '../content/format-hints'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { QuizPrompt, useQuizKeys } from '../design/widgets/QuizPrompt'
import { HintLadder } from '../design/widgets/HintLadder'
import { LinkifiedText } from '../design/GlossaryTip'

const QUESTION_TIME_MS = 30_000

/**
 * Weekly gauntlet: 10 seeded quiz questions, 30s clock, no lives/taunts,
 * personal best stored per ISO week.
 */
export default function WeeklyGauntlet() {
  const week = weekKey(new Date())
  const spec = generateGauntlet(week)
  const items = spec.itemIds
    .map((id) => findItem(id))
    .filter((i): i is QuizItem => !!i && i.kind === 'quiz')

  const best = useProgress((s) => s.gauntletBest[week])
  const sound = useProgress((s) => s.settings.sound)
  const recordGauntlet = useProgress((s) => s.recordGauntlet)
  const recordActivity = useProgress((s) => s.recordActivity)
  const noteSpellbookMiss = useProgress((s) => s.noteSpellbookMiss)

  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [combo, setCombo] = useState({ streak: 0 })
  const [bestCombo, setBestCombo] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [xpTotal, setXpTotal] = useState(0)
  const [msLeft, setMsLeft] = useState(QUESTION_TIME_MS)
  const [hintTier, setHintTier] = useState<HintTier>(0)
  const posted = useRef(false)
  const playLocks = useRef(createPlayLocks())

  const step: QuizItem | undefined = items[index]
  const startedAt = useRef(Date.now())
  const checkedRef = useRef(false)
  const indexRef = useRef(0)
  const resultsRef = useRef<boolean[]>([])
  const xpRef = useRef(0)

  useEffect(() => { checkedRef.current = checked }, [checked])
  useEffect(() => { indexRef.current = index }, [index])
  useEffect(() => { resultsRef.current = results }, [results])
  useEffect(() => { xpRef.current = xpTotal }, [xpTotal])

  useEffect(() => {
    releasePlayLocks(playLocks.current)
    checkedRef.current = false
    setResponse(null)
    setChecked(false)
    setHintTier(0)
  }, [index])

  const finish = (finalResults: boolean[]) => {
    if (posted.current) return
    posted.current = true
    const pct = Math.round((finalResults.filter(Boolean).length / Math.max(1, finalResults.length)) * 100)
    try {
      recordGauntlet(week, pct)
      recordActivity({ answers: finalResults.length, correct: finalResults.filter(Boolean).length, xpEarned: xpRef.current })
    } catch { /* progression must never crash play */ }
    if (sound) {
      try { sfx.fanfare() } catch { /* audio may fail */ }
    }
    if (pct >= 80) {
      try { burst(pct === 100 ? 120 : 90) } catch { /* reduced motion */ }
    }
  }

  const submit = () => {
    if (!step || checked || !hasPlayableResponse(response)) return
    if (!beginOnce(playLocks.current.ship)) return
    checkedRef.current = true
    let ok = false
    try {
      ok = passed(step, response)
    } catch {
      ok = false
    }
    const applied = shipItemXp(combo, ok, step.xpBase ?? 10, hintTier)
    setCombo(applied.combo)
    if (ok) {
      setBestCombo((b) => Math.max(b, applied.combo.streak))
      try {
        setXpTotal((x) => x + applied.xp)
      } catch { /* keep playing */ }
    }
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(applied.combo.streak >= 5) } catch { /* audio may fail */ }
    }
    setLastCorrect(ok)
    setResults((r) => [...r, ok])
    setChecked(true)
    if (!ok) {
      try { noteSpellbookMiss(conceptForItem(step)) } catch { /* ignore */ }
    }
  }

  const next = () => {
    if (!checked) return
    if (!beginOnce(playLocks.current.next)) return
    if (index + 1 >= items.length) {
      finish(results)
      setIndex(items.length)
      return
    }
    setIndex((i) => i + 1)
  }

  useEffect(() => {
    if (!started || checked || index >= items.length) return
    startedAt.current = Date.now()
    setMsLeft(QUESTION_TIME_MS)
    const iv = window.setInterval(() => {
      const left = QUESTION_TIME_MS - (Date.now() - startedAt.current)
      setMsLeft(Math.max(0, left))
      if (left > 0) return
      window.clearInterval(iv)
      if (checkedRef.current) return
      if (!beginOnce(playLocks.current.ship)) return
      checkedRef.current = true
      const timedOut = items[indexRef.current]
      if (timedOut) {
        try { noteSpellbookMiss(conceptForItem(timedOut)) } catch { /* ignore */ }
      }
      const nextResults = [...resultsRef.current, false]
      resultsRef.current = nextResults
      setResults(nextResults)
      setCombo({ streak: 0 })
      setLastCorrect(false)
      const i = indexRef.current
      if (i + 1 >= items.length) {
        finish(nextResults)
        setIndex(items.length)
      } else {
        setIndex(i + 1)
      }
    }, 100)
    return () => window.clearInterval(iv)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, index, checked, items.length])

  useQuizKeys({
    item: started && !checked ? step : undefined,
    locked: checked,
    enabled: started && index < items.length,
    onChange: setResponse,
    onEnter: () => {
      if (checked) next()
      else submit()
    },
  })

  const pctNow = results.length > 0 ? Math.round((results.filter(Boolean).length / results.length) * 100) : 0

  if (started && index >= items.length) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <div className="flex items-center justify-center gap-4">
            <Raggy mood={pctNow >= 70 ? 'correct' : 'think'} size={84} />
            <div className="text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">gauntlet · {week}</p>
              <p className={`font-display text-5xl font-extrabold ${pctNow >= 70 ? 'text-evalmint' : 'text-danger'}`}>{pctNow}%</p>
              <p className="font-code text-sm text-medal">+{xpTotal} XP · best combo {bestCombo} · Personal best: {Math.max(best ?? 0, pctNow)}%</p>
            </div>
          </div>
          <div className="mt-5 grid gap-1.5 text-left">
            {items.map((it, i) => (
              <div key={it.id} className="flex gap-2 rounded-sm border border-line bg-base px-3 py-2">
                <span className={results[i] ? 'text-evalmint' : 'text-danger'}>{results[i] ? '✓' : '✗'}</span>
                <span className="min-w-0 flex-1 truncate font-code text-xs text-hi">{it.prompt}</span>
              </div>
            ))}
          </div>
          <Link to="/" className="press mt-6 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            Back to the Map →
          </Link>
        </div>
      </main>
    )
  }

  if (!started) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <Raggy mood="idle" size={88} />
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Weekly Gauntlet</h1>
          <p className="mt-1 font-code text-xs uppercase tracking-widest text-medal">{week} · 10 questions · 30s each</p>
          <p className="mt-3 font-code text-xs leading-relaxed text-mid">
            Ten questions drawn from every lab, depths 2–5. Same ten for everyone this week.
            Beat your personal best — {best != null ? `you're at ${best}%` : 'no score yet this week'}.
          </p>
          <p className="mt-2 font-code text-xs text-hi">Personal best: {best ?? 0}%</p>
          <Button className="mt-5 w-full" onClick={() => setStarted(true)}>Start the gauntlet →</Button>
          <Link to="/" className="press mt-3 inline-flex min-h-11 items-center justify-center px-4 font-code text-xs text-mid hover:text-hi">
            maybe later
          </Link>
        </div>
      </main>
    )
  }

  if (!step) return null

  const progressPct = ((index + 1) / items.length) * 100
  const timerFrac = msLeft / QUESTION_TIME_MS

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="hover:text-hi">← Map</Link>
        <span className="ml-auto tabular-nums">{index + 1}/{items.length}{combo.streak >= 2 && <span className="ml-2 text-generation">combo ×{comboMultiplier(combo)}</span>}</span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="rq-meter-fill rounded bg-agentic" style={{ transform: `scaleX(${progressPct / 100})` }} />
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded bg-line"
        data-testid="gauntlet-timer"
        role="timer"
        aria-label={`${Math.ceil(msLeft / 1000)} seconds left`}
      >
        <div
          className="rq-meter-fill rounded"
          style={{
            transform: `scaleX(${timerFrac})`,
            background: msLeft < 5000 ? 'var(--rq-danger)' : 'var(--rq-retrieval)',
          }}
        />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">gauntlet · depth {step.depth}</p>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={step.prompt} /></h2>

          <div className="mt-4 grid gap-2">
            <QuizPrompt item={step} locked={checked} value={response} onChange={setResponse} />
          </div>
          <HintLadder
            hints={resolveHints(step, formatHints(step.format))}
            tier={hintTier}
            onTier={setHintTier}
            locked={checked}
          />

          {checked && (
            <div className="mt-4 border-t border-line pt-3">
              <div className="flex items-start gap-2">
                <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />
                <div className="min-w-0">
                  <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{raggySays(lastCorrect ? 'correct' : 'wrong', index)}</p>
                  <p className="mt-1 font-code text-xs leading-relaxed text-mid"><LinkifiedText text={step.explanation} /></p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="mx-auto mt-4 flex w-full max-w-2xl items-center gap-2">
        <Button className="flex-1" disabled={!hasPlayableResponse(response) && !checked} onClick={checked ? next : submit}>
          {checked ? (index + 1 >= items.length ? 'See results' : 'Next →') : 'Ship'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked ? 'continue' : 'ship'}</span>
      </footer>
    </main>
  )
}
