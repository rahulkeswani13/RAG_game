import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { findItem, getWorld, worlds } from '../content'
import type { QuizItem, ScenarioItem } from '../content/schema'
import { passed, type Response } from '../game/engine/scoring'
import { resolveHints, type HintTier } from '../game/engine/hints'
import { shipItemXp } from '../game/engine/learn-xp'
import { beginOnce, createPlayLocks, hasPlayableResponse, isHeldKey, releasePlayLocks } from '../game/engine/play-input'
import { conceptForItem } from '../game/engine/spellbook'
import { formatHints } from '../content/format-hints'
import { isDue } from '../game/engine/srs'
import { buildStreakPack, latestClearedWorldId } from '../game/engine/today'
import { dayKey } from '../game/progression/streaks'
import type { MissItem } from '../game/progression/migrations'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { QuizPrompt, useQuizKeys } from '../design/widgets/QuizPrompt'
import { ScenarioPrompt } from '../design/widgets/ScenarioPrompt'
import { HintLadder } from '../design/widgets/HintLadder'
import { isOn } from '../config/features'
import { choiceOrder } from '../game/engine/shuffle'
import { LinkifiedText } from '../design/GlossaryTip'

type ReviewItem = QuizItem | ScenarioItem

type QueueEntry = { miss: MissItem; item: ReviewItem; fromMiss: boolean }
type TallyEntry = { itemId: string; correct: boolean; xpEach: number; fromMiss: boolean }

function dueQueue(misses: MissItem[], today: string): QueueEntry[] {
  return misses
    .filter((m) => isDue(m, today))
    .map((m) => ({ miss: m, item: findItem(m.itemId), fromMiss: true }))
    .filter((e): e is QueueEntry => !!e.item && (e.item.kind === 'quiz' || e.item.kind === 'scenario'))
}

function saveQueue(
  misses: MissItem[],
  nodes: Record<string, { depthsCleared?: number[] }>,
  today: string,
): QueueEntry[] {
  const worldId = latestClearedWorldId(nodes, worlds.map((w) => w.world))
  const itemsForWorld = (getWorld(worldId)?.items ?? [])
    .filter((i): i is QuizItem => i.kind === 'quiz')
    .map((i) => ({ id: i.id, kind: 'quiz' as const }))
  const pack = buildStreakPack({ misses, todayKey: today, itemsForWorld })
  return pack
    .map((p) => {
      const item = findItem(p.itemId)
      if (!item || (item.kind !== 'quiz' && item.kind !== 'scenario')) return null
      const miss = misses.find((m) => m.itemId === p.itemId) ?? {
        itemId: p.itemId,
        tag: 'streak-save',
        due: today,
        created: today,
        box: 1,
      }
      return { miss, item: item as ReviewItem, fromMiss: p.fromMiss }
    })
    .filter((e): e is QueueEntry => e !== null)
}

/**
 * Spaced-repetition drill: every miss whose due day has arrived, graded once,
 * then rescheduled by its Leitner box (see engine/srs). Results post as one
 * batched recordReview so quests/streak/XP update exactly once.
 *
 * `?save=1` is the 0-XP 3-card streak-save pack (due misses, then queued misses,
 * then filler quizzes). Never recordLesson; never world-unlock.
 */
export default function ReviewRunner() {
  const [params] = useSearchParams()
  const saveMode = params.get('save') === '1'
  const misses = useProgress((s) => s.misses)
  const nodes = (useProgress((s) => s.nodes) ?? {}) as Record<string, { depthsCleared?: number[] }>
  const sound = useProgress((s) => s.settings.sound)
  const recordReview = useProgress((s) => s.recordReview)
  const recordActivity = useProgress((s) => s.recordActivity)
  const addMiss = useProgress((s) => s.addMiss)
  const noteSpellbookMiss = useProgress((s) => s.noteSpellbookMiss)

  const today = dayKey(new Date())
  // Snapshot once per mount: grading reschedules misses mid-session, which would
  // otherwise mutate the queue out from under the player (and eat the summary).
  const [queue] = useState(() => (saveMode ? saveQueue(misses, nodes, today) : dueQueue(misses, today)))

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [combo, setCombo] = useState({ streak: 0 })
  const [tally, setTally] = useState<TallyEntry[]>([])
  const [hintTier, setHintTier] = useState<HintTier>(0)
  const playLocks = useRef(createPlayLocks())
  const posted = useRef(false)

  const step = queue[index]

  useEffect(() => {
    releasePlayLocks(playLocks.current)
    setResponse(null)
    setChecked(false)
    setHintTier(0)
  }, [index])

  const submit = () => {
    if (!step || checked || !hasPlayableResponse(response)) return
    if (!beginOnce(playLocks.current.ship)) return
    let ok = false
    try {
      ok =
        step.item.kind === 'scenario'
          ? !!step.item.options[response as number]?.best
          : passed(step.item, response)
    } catch {
      ok = false
    }
    const applied = shipItemXp(combo, ok, step.item.xpBase ?? 10, hintTier)
    setCombo(applied.combo)
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(applied.combo.streak >= 5) } catch { /* audio may fail */ }
    }
    setLastCorrect(ok)
    setTally((t) => [
      ...t,
      { itemId: step.miss.itemId, correct: ok, xpEach: saveMode ? 0 : applied.xp, fromMiss: step.fromMiss },
    ])
    setChecked(true)
    if (!ok) {
      try { noteSpellbookMiss(conceptForItem(step.item)) } catch { /* ignore */ }
    }
  }

  const finish = (finalTally: TallyEntry[]) => {
    if (posted.current) return
    posted.current = true
    try {
      if (saveMode) {
        const missHits = finalTally.filter((r) => r.fromMiss).map(({ itemId, correct, xpEach }) => ({ itemId, correct, xpEach }))
        const fillers = finalTally.filter((r) => !r.fromMiss)
        if (missHits.length > 0) recordReview(missHits)
        if (fillers.length > 0) {
          recordActivity({
            answers: fillers.length,
            correct: fillers.filter((r) => r.correct).length,
            xpEarned: 0,
          })
          for (const r of fillers) {
            if (!r.correct) addMiss(r.itemId, 'streak-save')
          }
        }
      } else {
        recordReview(finalTally.map(({ itemId, correct, xpEach }) => ({ itemId, correct, xpEach })))
      }
    } catch { /* progression must never crash play */ }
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
    if (!beginOnce(playLocks.current.next)) return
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
      if (isHeldKey(e)) return
      if (!step || step.item.kind !== 'scenario' || checked) return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > step.item.options.length) return
      const original = choiceOrder(step.item.id, step.item.options.length, dayKey(new Date()))[n - 1]
      if (original !== undefined) setResponse(original)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (queue.length === 0) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          {isOn('mascot') && <Raggy mood="idle" size={88} />}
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
            {isOn('mascot') && <Raggy mood={pct >= 70 ? 'correct' : 'think'} size={84} />}
            <div className="text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">review · done</p>
              <p className={`font-display text-5xl font-extrabold ${pct >= 70 ? 'text-evalmint' : 'text-danger'}`}>{pct}%</p>
              <p className="font-code text-sm text-medal">{correct}/{tally.length} recalled</p>
            </div>
          </div>
          <p className="mt-4 font-code text-xs leading-relaxed text-mid">
            Misses you got move to the next box and come back later. Misses you flubbed reset to box 1 — back tomorrow.
          </p>
          <Link to={isOn('profile') ? '/profile' : '/'} className="press mt-6 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent">
            {isOn('profile') ? 'Profile →' : 'Map →'}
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
        <Link to="/" className="hover:text-hi">← Map</Link>
        <span className="ml-auto tabular-nums">{index + 1}/{queue.length}</span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="rq-meter-fill rounded bg-generation" style={{ transform: `scaleX(${progressPct / 100})` }} />
      </div>

      <section className="mt-4 flex-1">
        <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">
            {saveMode ? 'streak save · ~2 min' : `review · box ${Math.min(step.miss.box, 5)}`}
          </p>
          <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={it.prompt} /></h2>

          {it.kind === 'scenario' ? (
            <ScenarioPrompt
              item={it}
              locked={checked}
              value={typeof response === 'number' ? response : null}
              onChange={(i) => setResponse(i)}
              lastCorrect={lastCorrect}
              moodLine={isOn('mascot') && checked ? raggySays(lastCorrect ? 'correct' : 'wrong', index) : undefined}
            />
          ) : (
            <>
              <div className="mt-4 grid gap-2">
                <QuizPrompt item={it} locked={checked} value={response} onChange={setResponse} />
              </div>

              {checked && (
                <div className="mt-4 border-t border-line pt-3">
                  <div className="flex items-start gap-2">
                    {isOn('mascot') && <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />}
                    <div className="min-w-0">
                      {isOn('mascot') && (
                        <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{raggySays(lastCorrect ? 'correct' : 'wrong', index)}</p>
                      )}
                      <p className="mt-1 font-code text-xs leading-relaxed text-mid"><LinkifiedText text={it.explanation} /></p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          {isOn('hints') && (
            <HintLadder
              hints={resolveHints(it, formatHints(it.kind === 'quiz' ? it.format : 'scenario'))}
              tier={hintTier}
              onTier={setHintTier}
              locked={checked}
            />
          )}
        </div>
      </section>

      <footer className="mx-auto mt-4 flex w-full max-w-2xl items-center gap-2">
        <Button className="flex-1" disabled={!hasPlayableResponse(response) && !checked} onClick={checked ? next : submit}>
          {checked ? (index + 1 >= queue.length ? 'See results' : 'Next →') : 'Ship'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked ? 'continue' : 'ship'}</span>
      </footer>
    </main>
  )
}
