import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { QuizItem } from '../content/schema'
import { findItem } from '../content'
import { generateGauntlet } from '../game/engine/gauntlet'
import { weekKey } from '../game/engine/weeks'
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
 * Weekly gauntlet: 10 seeded quiz questions, same set for everyone all week,
 * personal best stored per ISO week. No lives, no timer — pure score attack.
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

  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [combo, setCombo] = useState({ streak: 0 })
  const [bestCombo, setBestCombo] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [xpTotal, setXpTotal] = useState(0)

  const step: QuizItem | undefined = items[index]

  useEffect(() => {
    setResponse(null)
    setChecked(false)
  }, [index])

  const submit = () => {
    if (!step || checked || response === null) return
    let ok = false
    try {
      ok = isCorrect(step, response)
    } catch {
      ok = false
    }
    const nc = advanceCombo(combo, ok)
    setCombo(nc)
    if (ok) {
      setBestCombo((b) => Math.max(b, nc.streak))
      try {
        setXpTotal((x) => x + comboXp(step.xpBase ?? 10, comboMultiplier(nc)))
      } catch { /* keep playing */ }
    }
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(nc.streak >= 5) } catch { /* audio may fail */ }
    }
    setLastCorrect(ok)
    setResults((r) => [...r, ok])
    setChecked(true)
  }

  const finish = (finalResults: boolean[]) => {
    const pct = Math.round((finalResults.filter(Boolean).length / Math.max(1, finalResults.length)) * 100)
    try {
      recordGauntlet(week, pct)
      recordActivity({ answers: finalResults.length, correct: finalResults.filter(Boolean).length, xpEarned: xpTotal })
    } catch { /* progression must never crash play */ }
    if (sound) {
      try { sfx.fanfare() } catch { /* audio may fail */ }
    }
    if (pct >= 80) {
      try { burst(pct === 100 ? 120 : 90) } catch { /* reduced motion */ }
    }
    return pct
  }

  const next = () => {
    if (!checked) return
    if (index + 1 >= items.length) {
      finish(results)
      setIndex(items.length) // past the end -> summary
      return
    }
    setIndex((i) => i + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started || !step) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (checked) next()
        else submit()
        return
      }
      if (checked) return
      if (step.format !== 'mcq' && step.format !== 'multi') return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > step.choices.length) return
      if (step.format === 'multi') {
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
              <p className="font-code text-sm text-medal">+{xpTotal} XP · best combo {bestCombo} · PB {Math.max(best ?? 0, pctNow)}%</p>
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
          <Link to="/" className="press mt-6 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-[#0b0e14]">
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
          <p className="mt-1 font-code text-xs uppercase tracking-widest text-medal">{week} · 10 questions · one shot each</p>
          <p className="mt-3 font-code text-xs leading-relaxed text-mid">
            Ten questions drawn from every lab, depths 2–5. Same ten for everyone this week.
            Beat your personal best —{best != null ? ` you're at ${best}%` : ' no score yet this week'}.
          </p>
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

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="hover:text-hi">← map</Link>
        <span className="ml-auto tabular-nums">{index + 1}/{items.length}{combo.streak >= 2 && <span className="ml-2 text-generation">combo ×{comboMultiplier(combo)}</span>}</span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="h-full rounded bg-agentic transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">gauntlet · depth {step.depth}</p>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={step.prompt} /></h2>

          <div className="mt-4 grid gap-2">
            {(() => {
              if (step.format === 'mcq') return step.choices.map((c, i) => (
                <button key={i} onClick={() => !checked && setResponse(i)} disabled={checked} className={`press w-full rounded-sm border p-3 text-left font-ui text-sm ${!checked && response === i ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'} ${checked && i === step.answerIndex ? 'border-evalmint bg-evalmint/5' : ''} ${checked && response === i && i !== step.answerIndex ? 'line-through decoration-danger opacity-70' : ''}`}>
                  <span className="mr-2 font-code text-xs text-mid">{i + 1}</span>{c}
                </button>
              ))
              if (step.format === 'multi') return step.choices.map((c, i) => {
                const sel = Array.isArray(response) && response.includes(i)
                return (
                  <button key={i} onClick={() => !checked && setResponse((r) => { const arr = Array.isArray(r) ? r : []; return arr.includes(i) ? arr.filter((v) => v !== i) : [...arr, i] })} disabled={checked} className={`press flex w-full items-center gap-3 rounded-sm border p-3 text-left font-ui text-sm ${sel && !checked ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'}`}>
                    <span className={`grid h-5 w-5 place-items-center rounded-sm border font-code text-[10px] ${sel ? 'border-retrieval bg-retrieval text-[#0b0e14]' : 'border-line'}`}>{sel ? '✓' : ''}</span>{c}
                  </button>
                )
              })
              if (step.format === 'ordering') return <MatchingOrdering step={step} checked={checked} response={response} setResponse={setResponse} />
              if (step.format === 'matching') return <MatchingOrdering step={step} checked={checked} response={response} setResponse={setResponse} />
              if (step.format === 'numeric') return <NumericEditor item={step} locked={checked} value={typeof response === 'number' && Number.isFinite(response) ? response : null} onChange={setResponse as (v: number) => void} />
              if (step.format === 'buckets') return <BucketsEditor item={step} locked={checked} value={response as Record<number, number> | null} onChange={setResponse as (v: Record<number, number>) => void} />
              if (step.format === 'cloze') return <ClozeEditor item={step} locked={checked} value={response as (number | undefined)[] | null} onChange={setResponse as (v: (number | undefined)[]) => void} />
              if (step.format === 'stages') return <StagesEditor locked={checked} value={response as string[] | null} onChange={setResponse as unknown as (v: string[]) => void} />
              if (step.format === 'hunt') return <HuntEditor item={step} locked={checked} value={typeof response === 'number' ? response : null} onChange={setResponse as unknown as (v2: number) => void} />
              if (step.format === 'judge') return <JudgeEditor item={step} locked={checked} value={typeof response === 'string' && (response === 'A' || response === 'B') ? response : null} onChange={setResponse as unknown as (v2: 'A' | 'B') => void} />
              if (step.format === 'querylab') return <QueryLabEditor item={step} locked={checked} value={typeof response === 'string' ? response : null} onChange={setResponse as unknown as (v2: string) => void} />
              if (step.format === 'scatter') return <ScatterEditor item={step} locked={checked} value={response as Record<number, { gx: number; gy: number }> | null} onChange={setResponse as unknown as (v2: Record<number, { gx: number; gy: number }>) => void} />
              return null
            })()}
          </div>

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
        <Button className="flex-1" disabled={response === null && !checked} onClick={checked ? next : submit}>
          {checked ? (index + 1 >= items.length ? 'See results' : 'Next →') : 'Submit'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked ? 'continue' : 'submit'}</span>
      </footer>
    </main>
  )
}

function MatchingOrdering({ step, checked, response, setResponse }: {
  step: QuizItem & { format: 'ordering' | 'matching' }
  checked: boolean
  response: Response | null
  setResponse: React.Dispatch<React.SetStateAction<Response | null>>
}) {
  if (step.format === 'ordering') {
    return <OrderingEditor item={step} locked={checked} value={response as number[] | null} onChange={setResponse as (v: number[]) => void} />
  }
  return <MatchingEditor item={step} locked={checked} value={response as Record<number, number> | null} onChange={setResponse as (v: Record<number, number>) => void} />
}
