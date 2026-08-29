import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { QuizItem } from '../content/schema'
import { findItem } from '../content'
import { buildInterview, weakestWorld, type InterviewMode } from '../game/engine/mock-interview'
import { dayKey } from '../game/progression/streaks'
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

function parseMode(raw: string | null): InterviewMode | null {
  if (raw === 'practice' || raw === 'screen') return raw
  return null
}

function Chooser() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
      <div className="w-full rounded-sm border border-line bg-raised p-6 text-center">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">interview</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Practice or Screen</h1>
        <p className="mt-2 font-code text-xs leading-relaxed text-mid">
          Practice gives instant feedback. Screen locks each answer and scores you at the end — that best is what readiness uses.
        </p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Link
            to="/interview?mode=practice"
            className="press inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-base px-4 font-code text-xs font-bold text-hi hover:border-mid"
          >
            Practice →
          </Link>
          <Link
            to="/interview?mode=screen"
            className="press inline-flex min-h-11 items-center justify-center rounded-sm border border-medal bg-medal/15 px-4 font-code text-xs font-bold text-hi hover:border-medal"
          >
            Screen →
          </Link>
        </div>
        <Link to="/" className="mt-4 inline-flex min-h-11 items-center font-code text-xs text-mid hover:text-hi">
          ← map
        </Link>
      </div>
    </main>
  )
}

function InterviewRun({ mode }: { mode: InterviewMode }) {
  const nodes = useProgress((s) => s.nodes)
  const sound = useProgress((s) => s.settings.sound)
  const recordActivity = useProgress((s) => s.recordActivity)
  const recordScreen = useProgress((s) => s.recordScreen)
  const noteSpellbookMiss = useProgress((s) => s.noteSpellbookMiss)
  const interviewBest = useProgress((s) => s.interviewBest)
  const isScreen = mode === 'screen'

  const today = dayKey(new Date())
  const items = useMemo(() => {
    const plan = buildInterview(today, nodes, mode)
    return plan.steps
      .map((s) => ({ step: s, item: findItem(s.itemId) }))
      .filter((e): e is { step: typeof e.step; item: QuizItem } => !!e.item && e.item.kind === 'quiz')
      .slice(0, 15)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, mode])

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [combo, setCombo] = useState({ streak: 0 })
  const [results, setResults] = useState<boolean[]>([])
  const [xpTotal, setXpTotal] = useState(0)
  const [xpAwarded, setXpAwarded] = useState(0)
  const [hintTier, setHintTier] = useState<HintTier>(0)
  const posted = useRef(false)
  const playLocks = useRef(createPlayLocks())

  const current = items[index]
  const finished = index >= items.length && items.length > 0

  useEffect(() => {
    releasePlayLocks(playLocks.current)
    setResponse(null)
    setChecked(false)
    setHintTier(0)
  }, [index])

  const submit = () => {
    if (!current || checked || !hasPlayableResponse(response)) return
    if (!beginOnce(playLocks.current.ship)) return
    let ok = false
    try {
      ok = passed(current.item, response)
    } catch {
      ok = false
    }
    if (isScreen) {
      const base = current.item.xpBase ?? 10
      if (ok) setXpTotal((x) => x + base)
      setLastCorrect(ok)
      setResults((r) => [...r, ok])
      setChecked(true)
      return
    }
    const applied = shipItemXp(combo, ok, current.item.xpBase ?? 10, hintTier)
    setCombo(applied.combo)
    if (ok) {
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
      try { noteSpellbookMiss(conceptForItem(current.item)) } catch { /* ignore */ }
    }
    try {
      recordActivity({ answers: 1, correct: ok ? 1 : 0, xpEarned: applied.xp })
    } catch { /* progression must never crash play */ }
  }

  const finishRun = (finalResults: boolean[], xp: number) => {
    if (posted.current) return
    posted.current = true
    if (sound) {
      try { sfx.fanfare() } catch { /* audio may fail */ }
    }
    if (finalResults.length > 0 && finalResults.every(Boolean)) {
      try { burst(110) } catch { /* reduced motion */ }
    }
    if (isScreen) {
      const correct = finalResults.filter(Boolean).length
      const pct = Math.round((correct / Math.max(1, finalResults.length)) * 100)
      const xpAward = interviewBest > 0 ? Math.round(xp * 0.2) : xp
      setXpAwarded(xpAward)
      try {
        recordScreen({ scorePct: pct, xpEarned: xp, answers: finalResults.length, correct })
      } catch { /* never crash recap */ }
    } else {
      setXpAwarded(xp)
    }
    setIndex(items.length)
  }

  const next = () => {
    if (!checked) return
    if (!beginOnce(playLocks.current.next)) return
    if (index + 1 >= items.length) {
      finishRun(results, xpTotal)
      return
    }
    setIndex((i) => i + 1)
  }

  useQuizKeys({
    item: current?.item,
    locked: checked,
    enabled: index < items.length,
    onChange: setResponse,
    onEnter: () => {
      if (checked) next()
      else submit()
    },
  })

  if (items.length === 0) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <Raggy mood="think" size={88} />
          <h1 className="mt-3 font-display text-2xl font-extrabold">No questions available</h1>
          <Link to="/" className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            Back to the Map →
          </Link>
        </div>
      </main>
    )
  }

  if (finished) {
    const correct = results.filter(Boolean).length
    const pct = Math.round((correct / Math.max(1, results.length)) * 100)
    const weakId = weakestWorld(items.map((e) => e.item.worldId), results)
    const screenBest = isScreen ? Math.max(interviewBest, pct) : interviewBest
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <div className="flex items-center justify-center gap-4">
            <Raggy mood={pct >= 70 ? 'correct' : 'think'} size={84} />
            <div className="text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">
                {isScreen ? 'screen · verdict' : 'practice · verdict'}
              </p>
              <p className={`font-display text-5xl font-extrabold ${pct >= 70 ? 'text-evalmint' : 'text-danger'}`}>{pct}%</p>
              <p className="font-code text-sm text-medal">
                {correct}/{results.length} · +{isScreen ? xpAwarded : xpTotal} XP
                {isScreen && screenBest > 0 ? ` · screen best ${screenBest}%` : ''}
              </p>
            </div>
          </div>
          {isScreen && (
            <ul className="mt-4 grid gap-2 text-left">
              {items.map((e, i) => (
                <li key={e.item.id} className="rounded-sm border border-line bg-base px-3 py-2">
                  <p className="flex gap-2 font-code text-xs text-hi">
                    <span className={results[i] ? 'text-evalmint' : 'text-danger'}>{results[i] ? '✓' : '✗'}</span>
                    <span className="min-w-0 flex-1 truncate">{e.item.prompt}</span>
                  </p>
                  <p className="mt-1 font-code text-[11px] leading-relaxed text-mid">
                    <LinkifiedText text={e.item.explanation} />
                  </p>
                </li>
              ))}
            </ul>
          )}
          {weakId ? (
            <div className="mt-4 rounded-sm border border-dashed border-line bg-base p-3 text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">interviewer’s note</p>
              <p className="mt-1 font-code text-xs leading-relaxed text-mid">
                Weakest lab: <b className="text-hi">{weakId}</b>. Drill that tower before the real room asks about it.
              </p>
              <Link to={`/world/${weakId}`} className="press mt-2 inline-flex min-h-11 items-center rounded-sm border border-generation bg-generation/15 px-3 font-code text-xs font-bold text-hi hover:border-generation">
                Open {weakId} →
              </Link>
            </div>
          ) : (
            <p className="mt-4 font-code text-xs leading-relaxed text-mid">Flawless across every lab. The interviewer is out of follow-ups.</p>
          )}
          <div className="mt-6 flex gap-2">
            <Link to="/profile" className="press flex-1 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">Profile →</Link>
            {!isScreen && (
              <Button onClick={() => window.location.reload()} className="flex-1">Fresh interview ↻</Button>
            )}
            {isScreen && (
              <Link to="/interview?mode=practice" className="press flex-1 inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-base px-4 font-code text-xs font-bold text-hi">Practice →</Link>
            )}
          </div>
        </div>
      </main>
    )
  }

  if (!current) return null

  const progressPct = ((index + 1) / items.length) * 100
  const it = current.item

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="hover:text-hi">← map</Link>
        <span className="hidden font-code text-[11px] uppercase tracking-widest sm:inline">
          {isScreen ? 'screen' : 'practice'} · depth {current.step.depth}
        </span>
        <span className="ml-auto tabular-nums">
          {index + 1}/{items.length}
          {!isScreen && combo.streak >= 2 && <span className="ml-2 text-generation">combo ×{comboMultiplier(combo)}</span>}
        </span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="rq-meter-fill rounded bg-medal" style={{ transform: `scaleX(${progressPct / 100})` }} />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">interviewer asks · {it.worldId.replace(/-/g, ' ')}</p>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={it.prompt} /></h2>

          <div className="mt-4 grid gap-2">
            <QuizPrompt
              item={it}
              locked={checked}
              value={response}
              onChange={setResponse}
              spoil={!isScreen}
              allowStartOver={!isScreen}
            />
          </div>
          {!isScreen && (
            <HintLadder
              hints={resolveHints(it, formatHints(it.format))}
              tier={hintTier}
              onTier={setHintTier}
              locked={checked}
            />
          )}

          {checked && !isScreen && (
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
          {checked && isScreen && (
            <p className="mt-4 font-code text-xs text-mid">Answer locked. Feedback waits until question 15.</p>
          )}
        </div>
      </section>

      <footer className="mx-auto mt-4 flex w-full max-w-2xl items-center gap-2">
        <Button className="flex-1" disabled={!hasPlayableResponse(response) && !checked} onClick={checked ? next : submit}>
          {checked ? (index + 1 >= items.length ? 'See verdict' : 'Next question →') : 'Ship'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked ? 'continue' : 'ship'}</span>
      </footer>
    </main>
  )
}

export default function MockInterview() {
  const [params] = useSearchParams()
  const mode = parseMode(params.get('mode'))
  if (!mode) return <Chooser />
  return <InterviewRun mode={mode} />
}
