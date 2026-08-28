import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getWorld } from '../content'
import { advanceCombo, comboMultiplier, type Response } from '../game/engine/scoring'
import { isResponseCorrect, sampleBossQuiz } from '../game/engine/boss-quiz'
import { useProgress } from '../game/state/progress'
import { interviewerLines, pick } from '../data/interviewer-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'

const QUESTION_TIME_MS = 20_000
const LIVES = 3

export default function BossFight() {
  const { worldId } = useParams()
  const navigate = useNavigate()
  const world = getWorld(worldId)
  const recordBoss = useProgress((s) => s.recordBoss)
  const settingsSound = useProgress((s) => s.settings.sound)

  const maxCleared = useProgress((s) => {
    const nodes = (s.nodes ?? {}) as Record<string, { depthsCleared?: unknown }>
    let m = 0
    for (const n of Object.values(nodes)) {
      const arr = Array.isArray((n as { depthsCleared?: unknown })?.depthsCleared) ? (n as { depthsCleared: number[] }).depthsCleared : []
      if (arr.length === 0) continue
      m = Math.max(m, ...arr)
    }
    return m
  })
  const attemptRef = useRef(useProgress.getState().stats.lessons + Date.now() % 1000)

  const questions = useMemo(
    () => (world ? sampleBossQuiz(world, maxCleared || 2, attemptRef.current) : []),
    [world, maxCleared],
  )

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lives, setLives] = useState(LIVES)
  const [correctCount, setCorrectCount] = useState(0)
  const [combo, setCombo] = useState({ streak: 0 })
  const [msLeft, setMsLeft] = useState(QUESTION_TIME_MS)
  const [taunt, setTaunt] = useState(() => pick(interviewerLines.intro, attemptRef.current))
  const [over, setOver] = useState<null | 'win' | 'lose'>(null)
  const startedAt = useRef(Date.now())

  // countdown
  useEffect(() => {
    if (!world || over || checked) return
    startedAt.current = Date.now()
    const iv = window.setInterval(() => {
      const left = QUESTION_TIME_MS - (Date.now() - startedAt.current)
      setMsLeft(Math.max(0, left))
      if (left <= 0) {
        window.clearInterval(iv)
        resolve(false, true)
      }
    }, 100)
    return () => window.clearInterval(iv)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, over, checked, world])

  const q = world ? questions[index] : undefined

  // keyboard before early return to satisfy hook rules
  useEffect(() => {
    if (!world || !q) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (checked) next()
        else if (response !== null) resolve(true)
        return
      }
      if (checked) return
      const n = Number(e.key)
      if (q.format === 'mcq') {
        if (n >= 1 && n <= q.choices.length) setResponse(n - 1)
      } else if (q.format === 'multi') {
        if (n >= 1 && n <= q.choices.length)
          setResponse((r) => {
            const arr = Array.isArray(r) ? r : []
            return arr.includes(n - 1) ? arr.filter((v) => v !== n - 1) : [...arr, n - 1]
          })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!world) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <p className="text-mid">Unknown world. <Link to="/" className="text-retrieval underline">Map</Link></p>
      </main>
    )
  }

  function resolve(gaveAnswer: boolean, timedOut = false) {
    if (!q || checked) return
    let ok = false
    try {
      ok = gaveAnswer ? isResponseCorrect(q, response) : false
    } catch { ok = false }
    if (ok) {
      setCorrectCount((c) => c + 1)
      const nc = advanceCombo(combo, true)
      setCombo(nc)
      try { setTaunt(pick(interviewerLines.correct, index + nc.streak)) } catch { /* ignore */ }
      if (settingsSound) { try { sfx.correct(nc.streak >= 5) } catch { /* ignore */ } }
    } else {
      setCombo({ streak: 0 })
      setLives((l) => l - 1)
      try { setTaunt(pick(timedOut ? interviewerLines.timeout : interviewerLines.wrong, index)) } catch { /* ignore */ }
      if (settingsSound) { try { sfx.wrong() } catch { /* ignore */ } }
    }
    setChecked(true)
  }

  const next = () => {
    if (!checked) return
    if (lives <= 0) {
      finish('lose')
      return
    }
    if (index + 1 >= questions.length) {
      finish(correctCount * 10 >= 70 ? 'win' : 'lose')
      return
    }
    setChecked(false)
    setResponse(null)
    setMsLeft(QUESTION_TIME_MS)
    setIndex((i) => i + 1)
  }

  function finish(result: 'win' | 'lose') {
    const scorePct = result === 'win' ? correctCount * 10 : Math.min(correctCount * 10, 69)
    try { if (world) recordBoss(world.world.id, scorePct) } catch { /* ignore */ }
    setOver(result)
    if (result === 'win') {
      try { burst(120) } catch { /* ignore */ }
      if (settingsSound) { try { sfx.fanfare() } catch { /* ignore */ } }
      try { setTaunt(pick(interviewerLines.win, correctCount)) } catch { /* ignore */ }
    } else {
      try { setTaunt(pick(interviewerLines.lose, correctCount)) } catch { /* ignore */ }
    }
  }

  if (over) {
    const finalScore = over === 'win' ? correctCount * 10 : Math.min(correctCount * 10, 69)
    return (
      <main className="mx-auto grid min-h-dvh max-w-xl place-items-center px-4">
        <div className={`card-in w-full rounded-2xl border p-8 text-center ${over === 'win' ? 'border-medal/60' : 'border-danger/50'}`}>
          <div className="flex items-center justify-center gap-4">
            <Raggy mood={over === 'win' ? 'correct' : 'wrong'} size={88} />
            <div className="text-left">
              <p className="font-code text-xs uppercase tracking-widest text-mid">{world.world.title} · boss</p>
              <p className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">
                {over === 'win' ? 'HIRED 🎉' : 'WE REGRET TO INFORM YOU'}
              </p>
              <p className="font-code text-2xl text-medal">{finalScore}%</p>
            </div>
          </div>
          <p className="mt-4 text-sm italic text-mid">“{taunt}”</p>
          <Button className="mt-6 w-full" onClick={() => navigate(`/profile`)}>
            Back to profile
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center justify-between font-code text-xs">
        <Link to={`/world/${world.world.id}`} className="text-mid hover:text-hi">← retreat</Link>
        <span className="flex items-center gap-3">
          <span>{'❤️'.repeat(Math.max(0, lives))}</span>
          <span className="text-mid">
            {index + 1}/{questions.length}
            {combo.streak >= 3 && <span className="ml-2 text-generation">×{comboMultiplier(combo)}</span>}
          </span>
        </span>
      </header>

      {/* timer */}
      <div className="mt-3 h-1.5 overflow-hidden rounded bg-line" aria-hidden>
        <div
          className="h-full rounded transition-[width] duration-100 ease-linear"
          style={{ width: `${(msLeft / QUESTION_TIME_MS) * 100}%`, background: msLeft < 5000 ? 'var(--rq-danger)' : 'var(--rq-retrieval)' }}
        />
      </div>

      <section key={q?.id ?? index} className="card-in mt-4 flex-1 rounded-2xl border border-agentic/40 bg-raised/60 p-5">
        <p className="font-code text-[11px] uppercase tracking-widest text-agentic">interviewer · depth {q?.depth}</p>
        <h2 className="mt-2 font-display text-lg font-bold leading-snug">{q?.prompt}</h2>

        <div className="mt-4 space-y-2">
          {q?.format === 'mcq' &&
            q.choices.map((c, i) => (
              <button
                key={i}
                onClick={() => !checked && setResponse(i)}
                disabled={checked}
                className={`press block w-full rounded-xl border p-3 text-left text-sm ${
                  !checked && response === i ? 'border-agentic bg-agentic/10' : 'border-line hover:border-mid'
                } ${
                  checked && i === q.answerIndex ? 'border-evalmint' : ''
                } ${checked && response === i && !(i === q.answerIndex) ? 'line-through opacity-70 decoration-danger decoration-2' : ''}`}
              >
                <span className="mr-2 font-code text-xs text-mid">{i + 1}</span>
                {c}
              </button>
            ))}

          {q?.format === 'multi' && (
            <>
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">select all that apply</p>
              {q.choices.map((c, i) => {
                const sel = Array.isArray(response) && response.includes(i)
                const pickedWrong = checked && sel && !q.answerIndices.includes(i)
                return (
                  <button
                    key={i}
                    onClick={() =>
                      !checked &&
                      setResponse((r) => {
                        const arr = Array.isArray(r) ? r : []
                        return arr.includes(i) ? arr.filter((v) => v !== i) : [...arr, i]
                      })
                    }
                    disabled={checked}
                    className={`press flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm ${
                      sel && !checked ? 'border-agentic bg-agentic/10' : 'border-line hover:border-mid'
                    } ${checked && q.answerIndices.includes(i) ? 'border-evalmint' : ''} ${pickedWrong ? 'line-through opacity-70 decoration-danger decoration-2' : ''}`}
                  >
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border font-code text-[10px] ${sel ? 'border-agentic bg-agentic text-on-accent' : 'border-line'}`}>
                      {sel ? '✓' : ''}
                    </span>
                    <span className="mr-1 font-code text-xs text-mid">{i + 1}</span>
                    {c}
                  </button>
                )
              })}
            </>
          )}
        </div>

        {checked && <p className="card-in mt-4 text-sm italic text-mid">“{taunt}”</p>}
      </section>

      <footer className="mt-4">
        <Button className="w-full" disabled={checked || response === null} onClick={() => resolve(true)}>
          Lock it in
        </Button>
        {checked && (
          <Button variant="ghost" className="mt-2 w-full" onClick={next}>
            {lives <= 0 ? 'See the damage' : index + 1 >= questions.length ? 'Final verdict' : 'Next question'}
          </Button>
        )}
        <p className="mt-2 text-center font-code text-[11px] text-mid">⏎ submit · 3 wrong answers ends the fight</p>
      </footer>
    </main>
  )
}
