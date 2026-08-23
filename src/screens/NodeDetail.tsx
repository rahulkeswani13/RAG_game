import { Link, useNavigate, useParams } from 'react-router-dom'
import { getWorld } from '../content'
import { hasLesson } from '../content/lessons'
import { useProgress } from '../game/state/progress'
import { Button } from '../design/primitives'
import { PipelineMini } from '../components/PipelineStrip'

const DEPTH_NAMES = ['Like you\'re five', 'Teen', 'Undergrad', 'Grad student', 'Expert']
const DEPTH_LAB = ['on-ramp', 'idea-shaped', '512t wins', 'structure-aware', 'frontier']

function safeHighlight(worldId: string): string {
  if (worldId === 'chunking') return 'ingest'
  if (worldId === 'embeddings') return 'embed'
  if (worldId === 'vector-search' || worldId === 'hybrid-rrf') return 'retrieve'
  if (worldId === 'reranking') return 'rerank'
  if (worldId === 'rag-basics' || worldId === 'context-eng') return 'generate'
  if (worldId === 'eval-metrics' || worldId === 'faithfulness') return 'eval'
  return 'ingest'
}

export default function NodeDetail() {
  const { worldId } = useParams()
  const navigate = useNavigate()
  const world = getWorld(worldId)
  const node = useProgress((s) => {
    const nodes = (s.nodes ?? {}) as Record<string, { depthsCleared: number[] } | undefined>
    return worldId ? nodes[`${worldId}-core`] : undefined
  })
  const lessonsSeen = useProgress((s) => {
    const seen = (s.lessonsSeen ?? {}) as Record<string, number[] | undefined>
    return worldId ? seen[`${worldId}-core`] : undefined
  })
  const rawCleared = node?.depthsCleared
  const depthsCleared = Array.isArray(rawCleared) ? rawCleared.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5) : []

  if (!world) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <p className="text-mid">World not found. <Link to="/" className="text-retrieval underline">Back to map</Link></p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <Link to="/" className="font-code text-xs tracking-widest text-mid hover:text-hi">← VECTOR FIELD</Link>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="rounded-sm border border-line bg-raised p-5 sm:p-6">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab {String(world.world.order).padStart(2, '0')} · {world.world.hue}</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold leading-none tracking-tight sm:text-4xl">{world.world.title}</h1>
          <p className="mt-2 font-ui text-sm leading-relaxed text-mid">{world.world.blurb}</p>
          {world.world.objective && <p className="mt-2 rounded-sm border border-dashed border-line bg-base px-2.5 py-2 font-code text-xs leading-relaxed text-mid">Objective: {world.world.objective}</p>}
          <div className="mt-4">
            <PipelineMini highlight={safeHighlight(world.world.id)} />
          </div>
        </div>
        <div className="rounded-sm border border-line bg-base p-4">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab progress</p>
          <p className="mt-1 font-display text-3xl font-extrabold">{depthsCleared.length}/5</p>
          <div className="mt-2 h-1.5 rounded bg-line">
            <div className="h-full rounded-sm bg-retrieval" style={{ width: `${(depthsCleared.length / 5) * 100}%` }} />
          </div>
          <p className="mt-2 font-code text-xs text-mid">{depthsCleared.length === 5 ? 'Lab complete — boss ready.' : `${5 - depthsCleared.length} depths remain. Learn first, then drill.`}</p>
          <ul className="mt-3 grid gap-1.5 font-code text-xs text-mid">
            <li>● Learn = Explain → Demo → Do → Check (3 Qs)</li>
            <li>● Drill = Scenario + 4 Q burst (classic)</li>
          </ul>
        </div>
      </div>

      <h2 className="mt-8 mb-3 font-code text-[11px] uppercase tracking-widest text-mid">Depth tower · learn then drill</h2>
      <ol className="grid gap-2">
        {DEPTH_NAMES.map((name, i) => {
          const depth = i + 1
          const cleared = depthsCleared.includes(depth)
          const seen = (lessonsSeen ?? []).includes(depth)
          const unlocked = depth === 1 || depthsCleared.includes(depth - 1)
          const hasL = hasLesson(world.world.id, depth)
          return (
            <li key={depth} className={`flex flex-wrap items-center gap-3 rounded-sm border p-3 sm:flex-nowrap ${cleared ? 'border-evalmint/30 bg-evalmint/5' : unlocked ? 'border-line bg-raised' : 'border-line bg-base opacity-60'}`}>
              <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center rounded-sm border font-code text-sm font-bold ${cleared ? 'border-evalmint bg-evalmint text-[#0b0e14]' : 'border-line bg-base text-mid'}`}>{depth}</span>
              <div className="min-w-0 flex-1">
                <p className="font-code text-sm font-bold tracking-wide text-hi">L{depth} · {name} <span className="font-normal text-mid">· {DEPTH_LAB[i]}</span> {hasL && <span className="rounded-sm border border-retrieval/30 bg-retrieval/10 px-1 py-0.5 font-code text-[10px] text-retrieval">LEARN</span>}</p>
                <p className="font-code text-xs text-mid">{cleared ? 'cleared' : seen ? 'lesson seen — ready to clear' : unlocked ? (hasL ? 'Explain → Demo → Scenario + 3 Qs' : 'Scenario + 4 Qs') : 'clear level below first'}</p>
              </div>
              <div className="flex w-full gap-2 sm:w-auto">
                {hasL ? (
                  <>
                    <Button variant={unlocked ? 'primary' : 'ghost'} disabled={!unlocked} onClick={() => navigate(`/world/${world.world.id}/learn/${depth}`)} className="flex-1 sm:flex-none">{cleared ? 'Re-learn' : 'Learn'}</Button>
                    <Button variant="ghost" disabled={!unlocked} onClick={() => navigate(`/world/${world.world.id}/play/${depth}`)} className="flex-1 sm:flex-none">Drill</Button>
                  </>
                ) : (
                  <Button variant={unlocked ? 'primary' : 'ghost'} disabled={!unlocked} onClick={() => navigate(`/world/${world.world.id}/play/${depth}`)}>{unlocked ? 'Play' : 'LOCK'}</Button>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <h2 className="mt-8 mb-3 font-code text-[11px] uppercase tracking-widest text-mid">Final challenge · two-stage</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link to={`/world/${world.world.id}/boss`} className="press flex items-center gap-3 rounded-sm border border-agentic/40 bg-agentic/10 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-sm border border-agentic/30 bg-agentic/15 font-code text-sm font-bold text-hi">01</span>
          <span className="flex-1">
            <span className="block font-code text-sm font-bold text-hi">Boss · interviewer</span>
            <span className="block font-code text-xs text-mid">10 timed Qs · 3 lives</span>
          </span>
          <span className="font-code text-mid">→</span>
        </Link>
        <Link to={`/world/${world.world.id}/rubric`} className="press flex items-center gap-3 rounded-sm border border-line bg-raised p-4 hover:border-mid">
          <span className="grid h-10 w-10 place-items-center rounded-sm border border-line bg-base font-code text-sm font-bold text-mid">02</span>
          <span className="flex-1">
            <span className="block font-code text-sm font-bold text-hi">Rubric · system design</span>
            <span className="block font-code text-xs text-mid">5-point checklist + note</span>
          </span>
          <span className="font-code text-mid">→</span>
        </Link>
      </div>
    </main>
  )
}
