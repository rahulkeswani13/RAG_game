import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { depthItems, getWorld, quizForAttempt } from '../content'
import { getLesson } from '../content/lessons'
import type { QuizItem, ScenarioItem } from '../content/schema'
import { advanceCombo, comboMultiplier, comboXp, isCorrect, type Response } from '../game/engine/scoring'
import { applyMetricsDelta } from '../game/engine/simulation'
import { useProgress } from '../game/state/progress'
import { raggySays } from '../data/raggy-lines'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { PipelineMini } from '../components/PipelineStrip'
import ChunkSlicer from '../design/sandboxes/ChunkSlicer'
import EmbedScatter from '../design/sandboxes/EmbedScatter'
import { ChunksVisual, MetricsRadar, PipelineDiagram, RerankBars } from '../design/visuals/PipelineDiagram'
import { LinkifiedText } from '../design/GlossaryTip'
import { getGlossary } from '../design/GlossaryTip'
import { BucketsEditor, ClozeEditor, HuntEditor, JudgeEditor, MatchingEditor, NumericEditor, OrderingEditor, QueryLabEditor, ScatterEditor, StagesEditor } from '../design/widgets/QuizEditors'
import ParamLab from '../design/widgets/ParamLab'
import { type SliderGoal } from '../game/engine/params'
import { glossaryCoverage } from '../content/prerequisites'

const BASE = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

type Step =
  | { kind: 'explain'; lesson: NonNullable<ReturnType<typeof getLesson>> }
  | { kind: 'sandbox'; lesson: NonNullable<ReturnType<typeof getLesson>> }
  | { kind: 'scenario'; item: ScenarioItem }
  | { kind: 'quiz'; item: QuizItem }
  | { kind: 'paramlab'; goals: SliderGoal[] }

/** Goal-constraint labs per world+depth (worlds 1-3 at d1-d2 get them first). */
type LabEntry = { goals: SliderGoal[] }
const PARAM_LABS: Record<string, Partial<Record<'depth1' | 'depth2' | 'depth3' | 'depth4' | 'depth5', LabEntry>>> = {
  'rag-basics': {
    depth2: {
      goals: [
        { metric: 'recallAtK', min: 0.7, label: 'Recall@k of at least 70%' },
        { metric: 'costUsdPer1k', max: 4, label: 'Keep cost under $4 per 1k queries' },
      ],
    },
  },
  chunking: {
    depth1: {
      goals: [
        { metric: 'recallAtK', min: 0.72, label: 'Recall@k of at least 72%' },
        { metric: 'faithfulness', min: 0.6, label: 'Faithfulness of at least 60%' },
      ],
    },
    depth2: {
      goals: [
        { metric: 'recallAtK', min: 0.78, label: 'Recall@k of at least 78% — find the sweet spot' },
        { metric: 'latencyMs', max: 900, label: 'Latency under 0.9s' },
      ],
    },
  },
  embeddings: {
    depth1: {
      goals: [
        { metric: 'recallAtK', min: 0.75, label: 'Recall@k of at least 75%' },
      ],
    },
  },
}

function paramLabFor(worldId: string | undefined, depth: number): SliderGoal[] | null {
  if (!worldId) return null
  const key = `depth${depth}` as 'depth1' | 'depth2' | 'depth3' | 'depth4' | 'depth5'
  const lab = PARAM_LABS[worldId]?.[key]
  return lab ? lab.goals : null
}

function VisualFor({ visual, lesson }: { visual?: string; lesson?: { sandbox?: string } }) {
  if (visual === 'pipeline') return <PipelineDiagram active={2} />
  if (visual === 'chunks') return <ChunksVisual size={lesson?.sandbox === 'chunkSlicer' ? 512 : 520} />
  if (visual === 'embed-scatter') return <EmbedScatter />
  if (visual === 'rerank-bars') return <RerankBars k={20} keep={5} />
  if (visual === 'metrics-radar') return <MetricsRadar recall={0.72} faith={0.81} />
  if (visual === 'hybrid-venn') return <PipelineDiagram active={3} />
  if (visual === 'none' || !visual) return <PipelineDiagram active={2} />
  return <PipelineDiagram active={2} />
}

function safeHighlight(worldId: string | undefined): string {
  if (worldId === 'chunking') return 'ingest'
  if (worldId === 'embeddings') return 'embed'
  if (worldId === 'vector-search' || worldId === 'hybrid-rrf') return 'retrieve'
  if (worldId === 'reranking') return 'rerank'
  if (worldId === 'rag-basics' || worldId === 'context-eng') return 'generate'
  if (worldId === 'eval-metrics' || worldId === 'faithfulness') return 'eval'
  // fallback to valid stage id so PipelineMini doesn't receive unknown highlight
  return 'ingest'
}

export default function LearnRunner() {
  const { worldId, depth: depthParam } = useParams()
  const navigate = useNavigate()
  const recordLesson = useProgress((s) => s.recordLesson)
  const recordLessonSeen = useProgress((s) => s.recordLessonSeen)
  const addMiss = useProgress((s) => s.addMiss)
  const sound = useProgress((s) => s.settings.sound)
  const lessonsSeenMap = useProgress((s) => s.lessonsSeen) ?? {}
  const lessonsSeen = (worldId ? lessonsSeenMap[`${worldId}-core`] : undefined) ?? []
  const attempt = useProgress((s) => s.nodes[`${worldId ?? ''}-core`]?.attempts ?? 0)

  const world = getWorld(worldId)
  const depth = Number(depthParam)
  const lesson = world && Number.isInteger(depth) ? getLesson(world.world.id, depth) : undefined

  const steps: Step[] = useMemo(() => {
    if (!world || !Number.isInteger(depth) || depth < 1 || depth > 5) return []
    const scenarios = depthItems(world, depth).scenarios
    if (scenarios.length === 0) return []
    const scenario = scenarios[attempt % scenarios.length]
    const out: Step[] = []
    if (lesson) {
      out.push({ kind: 'explain', lesson })
      if (lesson.sandbox && lesson.sandbox !== 'none') out.push({ kind: 'sandbox', lesson })
    }
    // goal-constraint param lab between demo and do (worlds 1-3 at d1-d2)
    const labGoals = depth >= 1 && depth <= 5 ? paramLabFor(world.world.id, depth) : null
    if (labGoals) out.push({ kind: 'paramlab', goals: labGoals })
    out.push({ kind: 'scenario', item: scenario })
    // learn mode = 3 quiz to reduce wall; drill keeps 4
    const quizzes = quizForAttempt(world, depth, attempt, 3)
    for (const q of quizzes) out.push({ kind: 'quiz', item: q })
    return out
  }, [world, depth, attempt, lesson])

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(null)
  const [checked, setChecked] = useState(false)
  const [results, setResults] = useState<boolean[]>([])
  const [xpEarned, setXpEarned] = useState(0)
  const [combo, setCombo] = useState({ streak: 0 })
  const [bestCombo, setBestCombo] = useState(0)
  const [finished, setFinished] = useState(false)
  const [seenExplain, setSeenExplain] = useState(false)

  const step = steps[index]
  const lastCorrect = results[results.length - 1]

  // Reset response/checked whenever step index changes.
  // Also reset when steps array identity changes (e.g., world/depth/attempt switch) to avoid stale response types leaking across formats.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    setResponse(null)
    setChecked(false)
  }, [index, steps.length])

  // auto-mark lesson seen when we pass explain step
  useEffect(() => {
    if (step?.kind === 'explain' && !seenExplain) {
      // require explicit click, not auto
    }
  }, [step, seenExplain])

  const submit = () => {
    if (!step || checked || response === null) return
    if (step.kind === 'explain' || step.kind === 'sandbox') return
    if (step.kind === 'paramlab') return // param labs advance via next(), not submit
    let ok = false
    try {
      ok = step.kind === 'scenario'
        ? !!step.item.options[response as number]?.best
        : isCorrect(step.item as QuizItem, response)
    } catch {
      ok = false
    }
    if (step.kind === 'quiz') {
      try {
        setXpEarned((x) => x + comboXp(step.item.xpBase, comboMultiplier(combo)))
      } catch {
        // ignore xp calc errors, keep progression
      }
    }
    if (!ok && step.kind === 'quiz') {
      const tag = (step.item as QuizItem & { tags?: string[] }).tags?.[0] ?? `w${depth}-miss`
      try { addMiss(step.item.id, tag) } catch { /* ignore */ }
    }
    if (!ok && step.kind === 'scenario') {
      try { addMiss(step.item.id, 'scenario-miss') } catch { /* ignore */ }
    }
    const nc = advanceCombo(combo, ok)
    setCombo(nc)
    if (ok) setBestCombo((b) => Math.max(b, nc.streak))
    if (sound) {
      try { (ok ? sfx.correct : sfx.wrong)(nc.streak >= 5) } catch { /* audio may fail */ }
    }
    if (ok && nc.streak > 0 && nc.streak % 5 === 0) {
      try { burst(60 + nc.streak * 4) } catch { /* confetti may fail under reduced motion */ }
    }
    setResults((r) => [...r, ok])
    setChecked(true)
  }

  const next = () => {
    if (!step) return
    if (step.kind === 'explain') {
      if (!seenExplain) {
        try {
          if (worldId) recordLessonSeen(`${worldId}-core`, depth)
        } catch { /* ignore */ }
        setSeenExplain(true)
      }
      setIndex((i) => i + 1)
      return
    }
    if (step.kind === 'sandbox') {
      setIndex((i) => i + 1)
      return
    }
    if (step.kind === 'paramlab') {
      setIndex((i) => i + 1)
      return
    }
    if (!checked) return
    if (index + 1 >= steps.length) {
      const quizSteps = steps.filter((s) => s.kind === 'quiz' || s.kind === 'scenario')
      const total = quizSteps.length || 1
      const scorePct = Math.round((results.filter(Boolean).length / total) * 100)
      const scenarioPart = steps.find((s) => s.kind === 'scenario') as { item: ScenarioItem } | undefined
      const scenarioXp = scenarioPart?.item.xpBase ?? 0
      // ensure lesson seen for gating
      try {
        if (worldId && !lessonsSeen.includes(depth)) recordLessonSeen(`${worldId}-core`, depth)
      } catch { /* ignore */ }
      try {
        recordLesson({
          nodeId: `${worldId ?? 'unknown'}-core`,
          depth,
          scorePct,
          xpEarned: xpEarned + scenarioXp,
          answers: quizSteps.length,
          correct: results.filter(Boolean).length,
          bestCombo,
        })
      } catch { /* ignore */ }
      if (sound && scorePct >= 70) {
        try { sfx.fanfare() } catch { /* ignore */ }
      }
      if (scorePct === 100 || bestCombo >= 6) {
        try { burst(110) } catch { /* ignore */ }
      }
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (step?.kind === 'explain' || step?.kind === 'sandbox' || step?.kind === 'paramlab') next()
        else if (checked) next()
        else submit()
        return
      }
      if (checked) return
      if (!step) return
      if (step.kind === 'explain' || step.kind === 'sandbox') return
      if (step.kind === 'paramlab') return // sliders handle their own keys
      if (step.kind === 'scenario') {
        const n = Number(e.key)
        if (Number.isInteger(n) && n >= 1 && n <= step.item.options.length) setResponse(n - 1)
        return
      }
      if (step.item.format !== 'mcq' && step.item.format !== 'multi') return
      const n = Number(e.key)
      if (!Number.isInteger(n) || n < 1 || n > step.item.choices.length) return
      if (step.item.format === 'multi') {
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

  if (!world || steps.length === 0) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <p className="font-code text-xs text-mid">No lesson here yet.</p>
          <p className="mt-2 font-code text-xs text-mid">World or depth not found. Try another lab or start from the map.</p>
          <Link to={world ? `/world/${world.world.id}` : '/'} className="press mt-4 inline-flex min-h-10 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-[#0b0e14]">
            {world ? 'Back to tower →' : 'Back to Map →'}
          </Link>
        </div>
      </main>
    )
  }

  // Defensive: step may be undefined if index out of bounds due to stale state or race — render fallback instead of crashing to black screen.
  if (!step) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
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
    const quizSteps = steps.filter((s) => s.kind === 'quiz' || s.kind === 'scenario')
    const total = quizSteps.length || 1
    const scorePct = Math.round((results.filter(Boolean).length / total) * 100)
    const scenarioPart = steps.find((s) => s.kind === 'scenario') as { item: ScenarioItem } | undefined
    const xpTotal = xpEarned + (scenarioPart ? scenarioPart.item.xpBase : 0)
    return (
      <main className="mx-auto max-w-2xl px-3 py-8 sm:px-4">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <div className="flex items-center justify-center gap-4">
            <Raggy mood={scorePct >= 70 ? 'correct' : 'think'} size={84} />
            <div className="text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">depth {depth} · reflect</p>
              <p className={`font-display text-5xl font-extrabold ${scorePct >= 70 ? 'text-evalmint' : 'text-danger'}`}>{scorePct}%</p>
              <p className="font-code text-sm text-medal">+{xpTotal} XP {lessonsSeen.includes(depth) ? '' : '· first clear now counts'}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-2 text-left">
            {steps.filter((s) => s.kind === 'quiz' || s.kind === 'scenario').map((s, i) => (
              <div key={(s as { item: { id: string } }).item.id} className="flex gap-2 rounded-sm border border-line bg-base px-3 py-2">
                <span className={results[i] ? 'text-evalmint' : 'text-danger'}>{results[i] ? '✓' : '✗'}</span>
                <span className="min-w-0 flex-1 truncate font-code text-xs text-hi">{(s as { item: { prompt: string } }).item.prompt}</span>
              </div>
            ))}
          </div>
          {!results.every(Boolean) && (
            <div className="mt-4 rounded-sm border border-dashed border-line bg-base p-3 text-left">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab note · what to revisit</p>
              <p className="mt-1 font-code text-xs leading-relaxed text-mid">
                Misses queued for spaced review tomorrow (Quests → Review). Tap Profile → Review to drill them. Repeating a cleared depth is 20% XP — go forward.
              </p>
            </div>
          )}
          <div className="mt-6 flex gap-2">
            <Button className="flex-1" onClick={() => navigate(`/world/${world.world.id}`)}>Back to tower</Button>
            <Link to={`/world/${world.world.id}/boss`} className="press inline-flex min-h-11 items-center justify-center rounded-xl border border-agentic/40 bg-agentic/10 px-4 font-code text-xs font-bold text-hi">BOSS →</Link>
          </div>
        </div>
      </main>
    )
  }

  const progressPct = steps.length > 0 ? ((index + 1) / steps.length) * 100 : 0
  const isExplain = step.kind === 'explain'
  const isSandbox = step.kind === 'sandbox'

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-6xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex flex-wrap items-center gap-2 font-code text-xs text-mid">
        <Link to={`/world/${world.world.id}`} className="hover:text-hi">← tower</Link>
        <span className="mx-2 hidden h-3 w-px bg-line sm:inline" aria-hidden />
        <PipelineMini highlight={safeHighlight(world.world.id)} />
        <span className="ml-auto tabular-nums">
          {index + 1}/{steps.length} {combo.streak >= 2 && <span className="ml-2 text-generation">combo ×{comboMultiplier(combo)}</span>}
        </span>
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded bg-line" aria-hidden>
        <div className="h-full rounded bg-retrieval transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <section key={`${step.kind}-${'lesson' in step ? step.lesson.worldId : (step as { item?: { id: string }; goals?: SliderGoal[] }).item?.id ?? (step as { goals?: SliderGoal[] }).goals?.map((g) => g.label).join('|') ?? 'lab'}`} className="mt-4 flex-1">
        {step.kind === 'paramlab' && (
          <div className="mx-auto max-w-2xl rounded-sm border border-line bg-raised p-4 sm:p-5">
            <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab · tune the pipeline</p>
            <h2 className="mt-2 font-display text-lg font-bold leading-snug">Hit the targets. Feel the tradeoffs.</h2>
            <p className="mt-1 font-code text-xs leading-relaxed text-mid">Drag the controls and watch the meters. Every dial you turn buys something and costs something. Satisfy every constraint, then continue.</p>
            <div className="mt-4">
              <ParamLab goals={step.goals} />
            </div>
          </div>
        )}
        {isExplain && (
          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div className="grid gap-3">
              <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
                <p className="font-code text-[11px] uppercase tracking-widest text-mid">explain · depth {depth} · {world.world.title}</p>
                {(() => {
                  try {
                    const gloss = getGlossary()
                    const newTerms = gloss.filter((g) => g.firstIntroduced.worldId === world.world.id && g.firstIntroduced.depth === depth)
                    const cov = glossaryCoverage(gloss, lessonsSeenMap ?? {})
                    return (
                      <p className="mt-1 font-code text-[11px] text-mid">
                        {newTerms.length > 0 ? `New: ${newTerms.map((t) => t.term).join(' · ')}` : 'No new terms — building on what you know'} · Glossary {cov.seen}/{cov.total}
                      </p>
                    )
                  } catch {
                    return <p className="mt-1 font-code text-[11px] text-mid">Glossary · explore terms as you learn</p>
                  }
                })()}
                <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-hi"><LinkifiedText text={lesson?.panels[0]?.title ?? ''} /></h2>
                <p className="mt-2 font-ui text-sm leading-relaxed text-mid"><LinkifiedText text={lesson?.panels[0]?.body ?? ''} /></p>
              </div>
              {/* 3 panels - not wall */}
              <div className="grid gap-3">
                {lesson?.panels.slice(0, 3).map((p, i) => (
                  <article key={i} className="rounded-sm border border-line bg-base p-3 sm:p-4">
                    <h3 className="font-code text-xs font-bold tracking-widest text-hi">{String(i + 1).padStart(2, '0')} · <LinkifiedText text={p.title} /></h3>
                    <p className="mt-1.5 font-ui text-sm leading-relaxed text-mid"><LinkifiedText text={p.body} /></p>
                    <div className="mt-3">
                      <VisualFor visual={p.visual} lesson={lesson} />
                      {p.caption && <p className="mt-1.5 text-center font-code text-[11px] text-mid">{p.caption}</p>}
                    </div>
                  </article>
                ))}
              </div>
              <div className="rounded-sm border border-dashed border-line bg-raised p-3">
                <p className="font-code text-[11px] uppercase tracking-widest text-mid">RAGgy’s margin note</p>
                <p className="mt-1 font-code text-xs leading-relaxed text-mid italic">“If a chunk can’t stand alone cold, it won’t stand up in retrieval. Read it without context — still clear?”</p>
              </div>
            </div>

            {/* right sticky sandbox preview - not text */}
            <div className="grid content-start gap-3 lg:sticky lg:top-6">
              <div className="rounded-sm border border-line bg-base p-3">
                <p className="font-code text-[11px] uppercase tracking-widest text-mid">at a glance · 15 seconds</p>
                <PipelineDiagram active={1} />
              </div>
              {lesson?.sandbox === 'chunkSlicer' && <ChunkSlicer />}
              {lesson?.sandbox === 'embedScatter' && <EmbedScatter />}
              {(!lesson?.sandbox || lesson.sandbox === 'none') && <MetricsRadar />}
              <p className="font-code text-[11px] leading-relaxed text-mid">This is the “look before you leap” step. Next: drag the demo, then you’ll fix a scenario before the quiz checks you.</p>
            </div>
          </div>
        )}

        {isSandbox && (
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-sm border border-line bg-raised p-4">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">demo · play before you’re graded</p>
              <h2 className="mt-2 font-display text-xl font-bold">Try it. Break it.</h2>
              <p className="mt-1 font-code text-xs leading-relaxed text-mid">Adjust controls, watch the diagram. No score here — this is the bench. Skip when you’ve felt the tradeoff.</p>
            </div>
            <div className="grid gap-3">
              {lesson?.sandbox === 'chunkSlicer' && <ChunkSlicer />}
              {lesson?.sandbox === 'embedScatter' && <EmbedScatter />}
              {!lesson?.sandbox || lesson.sandbox === 'none' ? <MetricsRadar /> : null}
            </div>
          </div>
        )}

        {(() => {
          if (isExplain || isSandbox || step.kind === 'paramlab') return null
          return (
          <div className="mx-auto max-w-2xl">
            <div className="rounded-sm border border-line bg-raised p-4 sm:p-5">
              <p className="font-code text-[11px] uppercase tracking-widest text-mid">
                {step.kind === 'scenario' ? 'do · scenario challenge' : `check · quiz · ${step.item.format}`}
              </p>
              <h2 className="mt-2 font-display text-lg font-bold leading-snug"><LinkifiedText text={step.item.prompt} /></h2>

              {step.kind === 'scenario' ? (
                <>
                  <p className="mt-3 rounded-sm border border-line bg-base p-3 font-ui text-sm leading-relaxed text-mid"><LinkifiedText text={step.item.situation} /></p>
                  {!checked && <p className="mt-2 font-code text-xs text-mid">Pick a fix — watch the meters.</p>}
                  {/* meters - inline chart, not text */}
                  {!checked && (
                    <div className="mt-3 grid grid-cols-2 gap-3 font-code text-xs">
                      <span className="rounded-sm border border-line bg-base px-2 py-1.5">recall@k <b className="text-hi">{(BASE.recallAtK * 100).toFixed(0)}%</b><span className="mt-1 block h-1 rounded bg-line"><span className="block h-full rounded bg-retrieval" style={{ width: `${BASE.recallAtK * 100}%` }} /></span></span>
                      <span className="rounded-sm border border-line bg-base px-2 py-1.5">faith <b className="text-hi">{(BASE.faithfulness * 100).toFixed(0)}%</b><span className="mt-1 block h-1 rounded bg-line"><span className="block h-full rounded bg-evalmint" style={{ width: `${BASE.faithfulness * 100}%` }} /></span></span>
                    </div>
                  )}
                  <div className="mt-3 grid gap-2">
                    {step.item.options.map((o, i) => {
                      const selected = response === i
                      return (
                        <button
                          key={i}
                          onClick={() => !checked && setResponse(i)}
                          disabled={checked}
                          className={`press w-full rounded-sm border p-3 text-left font-ui text-sm leading-snug ${selected && !checked ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'} ${checked && selected ? (o.best ? 'border-evalmint bg-evalmint/10' : 'border-danger/50 line-through decoration-danger decoration-2 opacity-70') : ''}`}
                        >
                          {o.label}
                        </button>
                      )
                    })}
                  </div>
                  {checked && response !== null && (
                    <div className="mt-4 border-t border-line pt-3">
                      <div className="grid grid-cols-2 gap-3 font-code text-xs">
                        {(() => {
                          try {
                            const opt = step.item.options[response as number]
                            const m = applyMetricsDelta(BASE, opt?.metrics ?? { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 })
                            return (
                              <>
                                <span>recall@k <b className="text-hi">{(m.recallAtK * 100).toFixed(0)}%</b></span>
                                <span>faith <b className="text-hi">{(m.faithfulness * 100).toFixed(0)}%</b></span>
                                <span>latency <b className="text-hi">{(m.latencyMs / 1000).toFixed(1)}s</b></span>
                                <span>cost <b className="text-hi">${m.costUsdPer1k.toFixed(2)}/1k</b></span>
                              </>
                            )
                          } catch {
                            return <span className="text-mid">metrics unavailable</span>
                          }
                        })()}
                      </div>
                      <div className="mt-2 flex items-start gap-2">
                        <Raggy mood={lastCorrect ? 'correct' : 'wrong'} size={44} className="shrink-0" />
                        <div className="min-w-0">
                          <p className={`font-code text-xs font-bold ${lastCorrect ? 'text-evalmint' : 'text-danger'}`}>{raggySays(lastCorrect ? 'correct' : 'wrong', index)}</p>
                          <p className="mt-1 font-code text-xs leading-relaxed text-mid"><LinkifiedText text={step.item.explanation} /></p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="mt-4 grid gap-2">
                    {(() => {
                      const it = step.item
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
                          <p className="mt-1 font-code text-xs leading-relaxed text-mid"><LinkifiedText text={step.item.explanation} /></p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          )
        })()}
      </section>

      <footer className="mx-auto mt-4 flex w-full max-w-2xl items-center gap-2 lg:max-w-none">
        <Button
          className="flex-1"
          disabled={!(isExplain || isSandbox || step.kind === 'paramlab') && response === null && !checked}
          onClick={isExplain || isSandbox || step.kind === 'paramlab' ? next : checked ? next : submit}
        >
          {isExplain ? (seenExplain ? 'Continue →' : "I've got it →") : isSandbox ? 'To the scenario →' : step.kind === 'paramlab' ? 'To the scenario →' : checked ? (index + 1 >= steps.length ? 'See results' : 'Next →') : 'Submit'}
        </Button>
        <span className="hidden font-code text-[11px] text-mid sm:inline">⏎ to {checked || isExplain || isSandbox || step.kind === 'paramlab' ? 'continue' : 'submit'}</span>
      </footer>
    </main>
  )
}
