import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { QuizItem } from '../content/schema'
import { findItem } from '../content'
import { buildInterview } from '../game/engine/mock-interview'
import { dayKey } from '../game/progression/streaks'
import { advanceCombo, comboMultiplier, comboXp, isCorrect, type Response } from '../game/engine/scoring'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { BucketsEditor, ClozeEditor, HuntEditor, JudgeEditor, MatchingEditor, NumericEditor, OrderingEditor, QueryLabEditor, ScatterEditor, StagesEditor } from '../design/widgets/QuizEditors'
import { LinkifiedText } from '../design/GlossaryTip'

/**
 * Mock interview: 15 day-seeded questions across all worlds on an escalating
 * depth ladder weighted toward your weak worlds. No timer v1. Ends with an
 * accuracy verdict plus the weakest world you fumbled, linked for drilling.
 */
export default function MockInterview() {
  const nodes = useProgress((s) => s.nodes)
  const sound = useProgress((s) => s.settings.sound)
  const recordActivity = useProgress((s) => s.recordActivity)

  const today = dayKey(new Date())
  // Snapshot the plan once per mount: nodes change as lessons clear, which
  // would otherwise reshuffle the interview mid-session.
  const items = useMemo(() => {
    const plan = buildInterview(today, nodes)
    return plan.steps
      .map((s) => ({ step: s, item: findItem(s.itemId) }))
      .filter((e): e is { step: typeof e.step; item: QuizItem } => !!e.item && e.item.kind === 'quiz')
      .slice(0, 15)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today])

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [combo, setCombo] = useState({ streak: 0 })
  const [results, setResults] = useState<boolean[]>([])
  const [xpTotal, setXpTotal] = useState(0)

  const current = items[index]

  useEffect(() => {
    setResponse(null)
    setChecked(false)
  }, [index])

  const submit = () => {
    if (!current || checked || response === null) return
    let ok = false
    try {
      ok = isCorrect(current.item, response)
    } catch {
      ok = false
    }
    const nc = advanceCombo(combo, ok)
    setCombo(nc)
    if (ok) {
      try {
        setXpTotal((x) => x + comboXp(current.item.xpBase ?? 10, comboMultiplier(nc)))
      } catch { /* keep playing */ }
    }
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(nc.streak >= 5) } catch { /* audio may fail */ }
    }
    setLastCorrect(ok)
    setResults((r) => [...r, ok])
    setChecked(true)
  }

  const next = () => {
    if (!checked) return
    if (index + 1 >= items.length) {
      const finalResults = results
      const correct = finalResults.filter(Boolean).length
      try {
        recordActivity({ answers: finalResults.length, correct, xpEarned: xpTotal })
      } catch { /* progression must never crash play */ }
      if (sound) {
        try { sfx.fanfare() } catch { /* audio may fail */ }
      }
      if (correct === finalResults.length && finalResults.length > 0) {
        try { burst(110) } catch { /* reduced motion */ }
      }
      setIndex(items.length) // past the end -> verdict
      return
    }
    setIndex((i) => i + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!current) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (checked) next()
        else submit()
        return
      }
      if (checked) return
      const it = current.item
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

  if (items.length === 0) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <Raggy mood="think" size={88} />
          <h1 className="mt-3 font-display text-2xl font-extrabold">No questions available</h1>
          <Link to="/" className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-[#0b0e14]">
            Back to the Map →
          </Link>
        </div>
      </main>
    )
  }

  if (index >= items.length) {
    const correct = results.filter(Boolean).length
    const pct = Math.round((correct / Math.max(1, results.length)) * 100)
    // weakest world: most-missed world among asked steps
    const missesByWorld = new Map<string, number>()
    items.forEach((e, i) => {
      if (results[i] === false) {
        const w = e.step.itemId.split('.')[0]
        missesByWorld.set(w, (missesByWorld.get(w) ?? 0) + 1)
      }
    })
    let weakest: { w: string; n: number } | null = null
    for (const [w, n] of missesByWorld) {
      if (!weakest || n > weakest.n) weakest = { w, n }
    }
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <div className="flex items-center justify-center gap-4">
            <Raggy mood={pct >= 70 ? 'correct' : 'think'} size={84} />
            <div className="text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">mock interview · verdict</p>
              <p className={`font-display text-5xl font-extrabold ${pct >= 70 ? 'text-evalmint' : 'text-danger'}`}>{pct}%</p>
              <p className="font-code text-sm text-medal">{correct}/{results.length} · +{xpTotal} XP</p>
            </div>
          </div>
          {weakest ? (
            <div className="mt-4 rounded-sm border border-dashed border-line bg-base p-3 text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">interviewer’s note</p>
              <p className="mt-1 font-code text-xs leading-relaxed text-mid">
                You stumbled {weakest.n}× in <b className="text-hi">{weakest.w}</b>. Drill that lab before the real room asks about it.
              </p>
              <Link to={`/world/${weakest.w}`} className="press mt-2 inline-flex min-h-10 items-center rounded-sm border border-generation bg-generation/15 px-3 font-code text-xs font-bold text-hi hover:border-generation">
                Open {weakest.w} →
              </Link>
            </div>
          ) : (
            <p className="mt-4 font-code text-xs leading-relaxed text-mid">Flawless across every lab. The interviewer is out of follow-ups.</p>
          )}
          <div className="mt-6 flex gap-2">
            <Link to="/profile" className="press flex-1 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-[#0b0e14]">Profile →</Link>
            <Button onClick={() => window.location.reload()} className="flex-1">Fresh interview ↻</Button>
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
        <span className="hidden font-code text-[11px] uppercase tracking-widest sm:inline">mock interview · depth {current.step.depth}</span>
        <span className="ml-auto tabular-nums">{index + 1}/{items.length}{combo.streak >= 2 && <span className="ml-2 text-generation">combo ×{comboMultiplier(combo)}</span>}</span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="h-full rounded bg-medal transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">interviewer asks · {it.worldId.replace(/-/g, ' ')}</p>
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
          {checked ? (index + 1 >= items.length ? 'See verdict' : 'Next question →') : 'Answer'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked ? 'continue' : 'submit'}</span>
      </footer>
    </main>
  )
}
