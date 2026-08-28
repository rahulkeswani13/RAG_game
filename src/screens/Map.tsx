import { Link } from 'react-router-dom'
import { worlds } from '../content'
import { useProgress } from '../game/state/progress'
import { PipelineStrip } from '../components/PipelineStrip'
import { FieldProbe } from '../design/visuals/FieldProbe'
import { Raggy } from '../design/visuals/Raggy'
import { VectorGlobe } from '../design/visuals/VectorGlobe'

function clearedCount(node: unknown): number {
  const arr = (node as { depthsCleared?: unknown })?.depthsCleared
  return Array.isArray(arr) ? arr.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5).length : 0
}

const GLOBE_COLORS = ['var(--rq-retrieval)', 'var(--rq-generation)', 'var(--rq-evalmint)', 'var(--rq-retrieval)', 'var(--rq-retrieval)', 'var(--rq-retrieval)', 'var(--rq-agentic)', 'var(--rq-evalmint)', 'var(--rq-evalmint)', 'var(--rq-generation)', 'var(--rq-agentic)', 'var(--rq-medal)']

export default function Map() {
  const nodes = (useProgress((s) => s.nodes) ?? {}) as Record<string, unknown>
  const bosses = (useProgress((s) => s.bosses) ?? {}) as Record<string, number>

  // gate: worlds 1-3 (rag-basics, chunking, embeddings) gate rest per PLAN.md:53
  const gateDone = ['rag-basics', 'chunking', 'embeddings'].every((id) => {
    const n = (nodes as Record<string, { depthsCleared?: unknown }>)[`${id}-core`]
    return clearedCount(n) >= 1
  })
  const totalCleared = worlds.reduce((acc, w) => {
    const n = (nodes as Record<string, { depthsCleared?: unknown }>)[`${w.world.id}-core`]
    return acc + clearedCount(n)
  }, 0)
  const totalDepth = worlds.length * 5

  return (
    <main className="min-h-dvh">
      <PipelineStrip />
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
        {/* hero: thesis left, embedding sphere right */}
        <header className="grid items-center gap-6 sm:grid-cols-[1.35fr_0.65fr]">
          <div>
            <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab notebook · vector field · v2</p>
            <h1 className="mt-1 font-display text-[34px] font-extrabold leading-none tracking-tight sm:text-5xl">
              <span className="block text-hi">Learn RAG</span>
              <span className="block text-retrieval">by debugging it.</span>
            </h1>
            <p className="mt-3 max-w-xl font-ui text-sm leading-relaxed text-mid sm:text-[15px]">
              Twelve labs from “why guess?” to production. Each depth is <span className="font-semibold text-hi">Explain → Demo → Do → Check</span>. The strip above is the real system you’re building.{' '}
              <span className="font-code text-xs text-mid">{totalCleared}/{totalDepth} depths</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/world/rag-basics" className="press inline-flex min-h-11 items-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold tracking-widest text-on-accent">START LAB 01 →</Link>
              <Link to="/weekly" className="press inline-flex min-h-11 items-center rounded-sm border border-agentic bg-agentic/15 px-4 font-code text-xs font-bold tracking-widest text-hi hover:border-agentic">WEEKLY GAUNTLET →</Link>
              <Link to="/interview" className="press inline-flex min-h-11 items-center rounded-sm border border-medal bg-medal/15 px-4 font-code text-xs font-bold tracking-widest text-hi hover:border-medal">MOCK INTERVIEW →</Link>
              <Link to="/incident" className="press inline-flex min-h-11 items-center rounded-sm border border-danger bg-danger/15 px-4 font-code text-xs font-bold tracking-widest text-hi hover:border-danger">INCIDENT SIM →</Link>
              <Link to="/profile" className="press inline-flex min-h-11 items-center rounded-sm border border-line bg-raised px-4 font-code text-xs font-semibold text-mid hover:border-mid">PROFILE</Link>
            </div>
            {/* how to read — moved under CTAs so the globe owns the right column */}
            <ul className="mt-4 grid max-w-xl gap-1.5 font-code text-xs leading-relaxed text-mid">
              <li><span className="text-hi">● retrieval</span> blue · <span className="text-hi">● generation</span> amber · <span className="text-hi">● eval</span> mint — dot size = your mastery. Drag the sphere.</li>
              <li className="text-mid">W1-3 gate the rest. Clear 1 depth in each to unlock the track.</li>
            </ul>
          </div>
          <div className="hidden justify-self-center sm:block">
            <VectorGlobe
              labels={worlds.map((w) => w.world.title)}
              colors={GLOBE_COLORS}
              weights={worlds.map((w) => clearedCount((nodes as Record<string, { depthsCleared?: unknown }>)[`${w.world.id}-core`]) / 5)}
              ids={worlds.map((w) => w.world.id)}
              nodes={nodes as Record<string, { depthsCleared?: unknown }>}
              size={340}
            />
          </div>
        </header>

        {/* blueprint map - full bleed, not max-w-3xl shell (L6 fix) */}
        <section className="mt-6 overflow-hidden rounded-sm border border-line bg-raised sm:mt-8">
          <div className="flex items-center justify-between border-b border-line bg-base px-3 py-2">
            <p className="font-code text-[11px] uppercase tracking-widest text-mid">vector field · 12 labs · blueprint</p>
            <span className="rounded-sm border border-line bg-raised px-2 py-0.5 font-code text-[10px] text-mid">{gateDone ? 'gate open' : 'gate: finish W1-3 D1'}</span>
          </div>
          <div className="p-2 sm:p-3">
            <svg viewBox="0 0 900 460" className="block h-auto w-full" role="img" aria-label="World map blueprint">
              <defs>
                <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--rq-retrieval)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--rq-retrieval)" stopOpacity="0" />
                </radialGradient>
                <pattern id="grid" width={40} height={40} patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--rq-line)" strokeWidth={0.6} opacity={0.6} />
                </pattern>
              </defs>
              <rect x={0} y={0} width={900} height={460} fill="url(#grid)" />
              <rect x={1} y={1} width={898} height={458} fill="none" stroke="var(--rq-line)" strokeWidth={1} />
              {/* blue field glow */}
              <circle cx={260} cy={220} r={140} fill="url(#glow)" />
              {/* similarity edges - lab bench */}
              <g opacity={0.35} stroke="var(--rq-line)" strokeWidth={0.9} strokeDasharray="3 4">
                <line x1={260} y1={220} x2={160} y2={140} />
                <line x1={260} y1={220} x2={380} y2={140} />
                <line x1={260} y1={220} x2={390} y2={300} />
                <line x1={160} y1={140} x2={380} y2={140} />
              </g>

              {/* W1-3 gate cluster - left side, active */}
              {worlds.slice(0, 3).map((w, i) => {
                const pos: Record<string, [number, number]> = {
                  'rag-basics': [260, 220],
                  chunking: [160, 140],
                  embeddings: [380, 140],
                }
                const [x, y] = pos[w.world.id] ?? [260, 220]
                const n = (nodes as Record<string, { depthsCleared?: unknown }>)[`${w.world.id}-core`]
                const cleared = clearedCount(n as unknown)
                const boss = (bosses as Record<string, number>)[w.world.id]
                return (
                  <Link key={w.world.id} to={`/world/${w.world.id}`} aria-label={`Open world: ${w.world.title}`}>
                    <g className="press">
                      <circle cx={x} cy={y} r={36} fill="none" stroke={i === 0 ? 'var(--rq-retrieval)' : i === 1 ? 'var(--rq-generation)' : 'var(--rq-evalmint)'} strokeWidth={1.2} opacity={0.35} />
                      <circle cx={x} cy={y} r={26} fill={i === 0 ? 'var(--rq-retrieval)' : i === 1 ? 'var(--rq-generation)' : 'var(--rq-evalmint)'} opacity={cleared > 0 ? 0.95 : 0.55} />
                      <text x={x} y={y + 5} textAnchor="middle" fill="#0b0e14" fontSize={13} fontWeight={800} fontFamily="var(--font-code)">{cleared}/5</text>
                      <text x={x} y={y + 48} textAnchor="middle" fill="var(--rq-text-hi)" fontSize={9.5} fontWeight={600} fontFamily="var(--font-ui)">{String(w.world.order).padStart(2, '0')} {w.world.title}</text>
                      <text x={x} y={y + 60} textAnchor="middle" fill="var(--rq-text-mid)" fontSize={7} fontFamily="var(--font-code)">{w.world.blurb.slice(0, 32)}…</text>
                      {boss != null && <text x={x} y={y + 71} textAnchor="middle" fill="var(--rq-medal)" fontSize={7} fontWeight={700} fontFamily="var(--font-code)">boss {boss}%</text>}
                    </g>
                  </Link>
                )
              })}

              {/* gate line */}
              <line x1={420} y1={80} x2={420} y2={380} stroke="var(--rq-text-mid)" strokeWidth={1} strokeDasharray="6 6" opacity={0.3} />
              <text x={420} y={70} textAnchor="middle" fontSize={7} fill="var(--rq-text-mid)" fontFamily="var(--font-code)" letterSpacing={1}>GATE</text>

              {/* rest of track - right side */}
              {worlds.slice(3).map((w, i) => {
                const col = i % 3
                const row = Math.floor(i / 3)
                const x = 500 + col * 130
                const y = 110 + row * 110
                const n = (nodes as Record<string, { depthsCleared?: unknown }>)[`${w.world.id}-core`]
                const cleared = clearedCount(n as unknown)
                const locked = !gateDone
                return (
                  <g key={w.world.id} opacity={locked ? 0.28 : 1}>
                    <Link to={locked ? '#' : `/world/${w.world.id}`} aria-label={`Open world: ${w.world.title}`} aria-disabled={locked}>
                      <rect x={x - 52} y={y - 22} width={104} height={52} rx={2} fill={cleared > 0 ? 'var(--rq-raised)' : 'var(--rq-base)'} stroke={cleared > 0 ? 'var(--rq-line)' : 'var(--rq-line)'} strokeWidth={1} />
                      {/* hue left rule - thin, not left border stripe (C4 fix: not ribbon) */}
                      <rect x={x - 52} y={y - 22} width={2} height={52} rx={1} fill={['retrieval', 'generation', 'evalmint', 'agentic', 'medal'][w.world.order % 5] ? `var(--rq-${['retrieval', 'generation', 'evalmint', 'agentic', 'medal'][w.world.order % 5]})` : 'var(--rq-line)'} opacity={0.9} />
                      <text x={x} y={y - 8} textAnchor="middle" fill="var(--rq-text-hi)" fontSize={8.5} fontWeight={700} fontFamily="var(--font-ui)">{String(w.world.order).padStart(2, '0')} {w.world.title}</text>
                      <text x={x} y={y + 4} textAnchor="middle" fill="var(--rq-text-mid)" fontSize={6.5} fontFamily="var(--font-code)">{cleared}/5 {locked ? 'locked' : bosses[w.world.id] != null ? `boss ${bosses[w.world.id]}%` : ''}</text>
                      <text x={x} y={y + 15} textAnchor="middle" fill="var(--rq-text-mid)" fontSize={6} fontFamily="var(--font-ui)">{w.world.blurb.slice(0, 28)}</text>
                    </Link>
                  </g>
                )
              })}
              {/* legend bottom left */}
              <g fontFamily="var(--font-code)" fontSize={6} fill="var(--rq-text-mid)">
                <text x={12} y={442}>scale 1:1 · similarity edges dashed · avatar drifts to mastered cluster</text>
              </g>
              {/* the probe — you, in the field */}
              <FieldProbe nodes={nodes as Record<string, { depthsCleared?: unknown }>} />
            </svg>
          </div>
          <div className="border-t border-line bg-base px-3 py-2 sm:hidden">
            <p className="font-code text-[11px] leading-relaxed text-mid">W1-3 gate the track. Tap a lab to see its tower. The strip above shows your pipeline build.</p>
          </div>
        </section>

        {/* curriculum list - asymmetric, not identical cards (L2 fix) */}
        <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-sm border border-line bg-raised p-3 sm:p-4">
            <h2 className="font-code text-[11px] uppercase tracking-widest text-mid">curriculum · metro line · 12 stops</h2>
            <ol className="relative mt-3">
              {/* the track */}
              <span aria-hidden className="absolute bottom-4 left-[13px] top-4 w-0.5 bg-line" />
              {worlds.map((w, idx) => {
                const n = (nodes as Record<string, { depthsCleared?: unknown }>)[`${w.world.id}-core`]
                const cleared = clearedCount(n as unknown)
                const pct = Math.round((cleared / 5) * 100)
                const locked = !gateDone && w.world.order > 3
                const done = cleared >= 5
                const started = cleared > 0
                const hue = ['var(--rq-retrieval)', 'var(--rq-generation)', 'var(--rq-evalmint)', 'var(--rq-retrieval)', 'var(--rq-retrieval)', 'var(--rq-retrieval)', 'var(--rq-agentic)', 'var(--rq-evalmint)', 'var(--rq-evalmint)', 'var(--rq-generation)', 'var(--rq-agentic)', 'var(--rq-medal)'][w.world.order % 12] ?? 'var(--rq-retrieval)'
                return (
                  <li key={w.world.id} className={`relative flex items-center gap-3 rounded-sm border px-3 py-2.5 pl-10 ${idx > 0 ? 'mt-2' : ''} ${locked ? 'border-line bg-base opacity-60' : done ? 'border-evalmint/30 bg-evalmint/5' : 'border-line bg-base hover:border-mid'}`}>
                    {/* station node */}
                    <span aria-hidden className="absolute left-[7px] grid h-[15px] w-[15px] place-items-center rounded-full border-2 bg-raised" style={{ borderColor: locked ? 'var(--rq-line)' : hue }}>
                      <span className="h-[5px] w-[5px] rounded-full" style={{ background: done || started ? hue : 'transparent', boxShadow: started && !done ? `0 0 6px ${hue}` : undefined }} />
                    </span>
                    {/* lit segment from previous station */}
                    {started && idx > 0 && <span aria-hidden className="absolute -top-2 left-[13px] h-2 w-0.5" style={{ background: hue, opacity: 0.55 }} />}
                    <span className="font-code text-xs font-bold tracking-widest text-mid">{String(w.world.order).padStart(2, '0')}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-ui text-sm font-semibold leading-none text-hi">{w.world.title}</p>
                      <p className="truncate font-code text-[11px] text-mid">{locked ? 'clears after W1-3 D1 gate' : w.world.blurb}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-code text-xs font-bold text-hi">{done ? '★' : `${pct}%`}</p>
                      <div className="mt-1 h-1 w-14 rounded bg-line">
                        <div className="h-full rounded transition-all duration-500 ease-out" style={{ width: `${pct}%`, background: hue }} />
                      </div>
                    </div>
                    <Link to={locked ? '#' : `/world/${w.world.id}`} aria-disabled={locked} aria-label={`${locked ? `${w.world.title} (locked)` : `Open world: ${w.world.title}`}`} className={`press ml-1 inline-flex min-h-9 items-center rounded-sm border px-3 font-code text-xs font-bold ${locked ? 'border-line bg-raised text-mid' : 'border-retrieval bg-retrieval text-on-accent'}`}>
                      {locked ? 'LOCK' : 'OPEN'}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </div>
          <div className="grid content-start gap-4">
            <div className="rounded-sm border border-line bg-base p-3 sm:p-4">
              <h3 className="font-display text-lg font-bold leading-none">How we teach</h3>
              <p className="mt-1 font-code text-[11px] uppercase tracking-widest text-mid">less text, more seeing</p>
              <ul className="mt-3 grid gap-2 font-code text-xs leading-relaxed text-mid">
                <li><span className="font-bold text-hi">Explain</span> — 3 panels, 1 thesis each + diagram.</li>
                <li><span className="font-bold text-hi">Demo</span> — drag the slicer / scatter live.</li>
                <li><span className="font-bold text-hi">Do</span> — scenario with meters, not MCQ wall.</li>
                <li><span className="font-bold text-hi">Check</span> — 2-3 targeted Qs + retry misses.</li>
              </ul>
              <p className="mt-3 rounded-sm border border-dashed border-line bg-raised px-2.5 py-2 font-code text-xs leading-relaxed text-mid">
                Tip: In Chunking D3 you’ll feel 69% vs 54% — boring 512t keeps ideas intact.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-sm border border-line bg-raised p-3">
              <Raggy mood="think" size={64} className="shrink-0" />
              <div>
                <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab note · RAGgy</p>
                <p className="mt-1 font-ui text-sm leading-relaxed text-mid">“Don’t farm D1 for XP. Learn, then earn. Repeats are 20% — go touch the next lab.”</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
