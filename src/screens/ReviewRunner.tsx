import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { findItem } from '../content'
import type { QuizItem } from '../content/schema'
import { advanceCombo, comboMultiplier, comboXp, isCorrect, type Response } from '../game/engine/scoring'
import { isDue } from '../game/engine/srs'
import { dayKey } from '../game/progression/streaks'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { BucketsEditor, ClozeEditor, HuntEditor, JudgeEditor, MatchingEditor, NumericEditor, OrderingEditor, QueryLabEditor, ScatterEditor, StagesEditor } from '../design/widgets/QuizEditors'
import { LinkifiedText } from '../design/GlossaryTip'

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
      .filter((e): e is { miss: typeof e.miss; item: QuizItem } => !!e.item && e.item.kind === 'quiz'),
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
      ok = isCorrect(step.item, response)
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (checked) next()
        else submit()
        return
      }
      if (checked || !step) return
      const it = step.item
      if (it.format !== 'mcq' && it.format !== 'multi') return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > it.choices.length) return
      if (it.format === 'multi') {
        setResponse((r) => {
          const arr = Array.isArray(r) ? r : []
          return arr.includes(n - 1) ? arr.filter((v) => v !== n - 1) : [...arr, n - 1]
        })
      } else {
        setResponse(n - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (queue.length === 0) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <Raggy mood="idle" size={88} />
          <h1 className="mt-3 font-display text-2xl font-extrabold">Nothing due</h1>
          <p className="mt-2 font-code text-xs leading-relaxed text-mid">
            Your review queue is clear. Miss a question in a lab and it lands here tomorrow —
            each correct review pushes the next one further out.
          </p>
          <Link to="/" className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-[#0b0e14]">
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
          <Link to="/profile" className="press mt-6 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-[#0b0e14]">
            Profile →
          </Link>
        </div>
      </main>
    )
  }

  if (!step) return null

  const progressPct = ((index + 1) / queue.length) * 100
  const it = step.item

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="hover:text-hi">← map</Link>
        <span className="ml-auto tabular-nums">{index + 1}/{queue.length}</span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="h-full rounded bg-generation transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">review · box {Math.min(step.miss.box, 5)}</p>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={it.prompt} /></h2>

          <div className="mt-4 grid gap-2">
            {(() => {
              if (it.format === 'mcq') return it.choices.map((c, i) => (
                <button key={i} onClick={() => !checked && setResponse(i)} disabled={checked} className={`press w-full rounded-sm border p-3 text-left font-ui text-sm ${!checked && response === i ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'} ${checked && i === it.answerIndex ? 'border-evalmint bg-evalmint/5' : ''} ${checked && response === i && i !== it.answerIndex ? 'line-through decoration-danger opacity-70' : ''}`}>
                  <span className="mr-2 font-code text-xs text-mid">{i + 1}</span>{c}
                </button>
              ))
              if (it.format === 'multi') return it.choices.map((c, i) => {
                const sel = Array.isArray(response) && response.includes(i)
                return (
                  <button key={i} onClick={() => !checked && setResponse((r) => { const arr = Array.isArray(r) ? r : []; return arr.includes(i) ? arr.filter((v) => v !== i) : [...arr, i] })} disabled={checked} className={`press flex w-full items-center gap-3 rounded-sm border p-3 text-left font-ui text-sm ${sel && !checked ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'}`}>
                    <span className={`grid h-5 w-5 place-items-center rounded-sm border font-code text-[10px] ${sel ? 'border-retrieval bg-retrieval text-[#0b0e14]' : 'border-line'}`}>{sel ? '✓' : ''}</span>{c}
                  </button>
                )
              })
              if (it.format === 'ordering') return <OrderingEditor item={it} locked={checked} value={response as number[] | null} onChange={setResponse as (v: number[]) => void} />
              if (it.format === 'matching') return <MatchingEditor item={it} locked={checked} value={response as Record<number, number> | null} onChange={setResponse as (v: Record<number, number>) => void} />
              if (it.format === 'numeric') return <NumericEditor item={it} locked={checked} value={typeof response === 'number' && Number.isFinite(response) ? response : null} onChange={setResponse as (v: number) => void} />
              if (it.format === 'buckets') return <BucketsEditor item={it} locked={checked} value={response as Record<number, number> | null} onChange={setResponse as (v: Record<number, number>) => void} />
              if (it.format === 'cloze') return <ClozeEditor item={it} locked={checked} value={response as (number | undefined)[] | null} onChange={setResponse as (v: (number | undefined)[]) => void} />
              if (it.format === 'stages') return <StagesEditor locked={checked} value={response as string[] | null} onChange={setResponse as unknown as (v: string[]) => void} />
              if (it.format === 'hunt') return <HuntEditor item={it} locked={checked} value={typeof response === 'number' ? response : null} onChange={setResponse as unknown as (v2: number) => void} />
              if (it.format === 'judge') return <JudgeEditor item={it} locked={checked} value={typeof response === 'string' && (response === 'A' || response === 'B') ? response : null} onChange={setResponse as unknown as (v2: 'A' | 'B') => void} />
              if (it.format === 'querylab') return <QueryLabEditor item={it} locked={checked} value={typeof response === 'string' ? response : null} onChange={setResponse as unknown as (v2: string) => void} />
              if (it.format === 'scatter') return <ScatterEditor item={it} locked={checked} value={response as Record<number, { gx: number; gy: number }> | null} onChange={setResponse as unknown as (v2: Record<number, { gx: number; gy: number }>) => void} />
              return null
            })()}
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
