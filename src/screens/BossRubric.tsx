import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getWorld } from '../content'
import { useProgress } from '../game/state/progress'
import { Button } from '../design/primitives'
import { burst } from '../design/confetti'
import { sfx } from '../design/audio'

const RUBRIC: { id: string; label: string; hint: string }[] = [
  { id: 'topk', label: 'Top-k tight (3-7) not 50', hint: 'Did you cap context to the few best hits?' },
  { id: 'chunk', label: 'Chunk size justified', hint: 'Stand-alone section, not a shredded table?' },
  { id: 'hybrid', label: 'Hybrid vector + keyword for codes', hint: 'Lexical + dense fused with RRF?' },
  { id: 'rerank', label: 'Cross-encoder rerank 50→5', hint: 'Retrieve wide, rerank narrow?' },
  { id: 'cite', label: 'Citations + “I don’t know” fallback', hint: 'Every claim traceable or withheld?' },
]

export default function BossRubric() {
  const { worldId } = useParams()
  const navigate = useNavigate()
  const world = getWorld(worldId)
  const recordBossRubric = useProgress((s) => s.recordBossRubric)
  const sound = useProgress((s) => s.settings.sound)
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  const [note, setNote] = useState('')

  if (!world) {
    return (
      <main className="grid min-h-dvh place-items-center"><p className="text-mid">Unknown world. <Link to="/" className="text-retrieval underline">Map</Link></p></main>
    )
  }

  const score = RUBRIC.filter((r) => checks[r.id]).length
  const pct = Math.round((score / RUBRIC.length) * 100)

  const submit = () => {
    const withNote = note.trim().length > 20 ? 5 : 0
    const final = Math.min(100, pct + withNote)
    recordBossRubric(world.world.id, final)
    if (sound) sfx.fanfare()
    burst(90)
    navigate(`/world/${world.world.id}`)
  }

  return (
    <main className="mx-auto max-w-2xl px-3 py-6 sm:px-4">
      <Link to={`/world/${world.world.id}`} className="font-code text-xs text-mid hover:text-hi">← Tower</Link>
      <div className="mt-4 rounded-sm border border-line bg-raised p-4 sm:p-5">
        <p className="font-code text-[11px] uppercase tracking-widest text-agentic">rubric · system design · {world.world.title}</p>
        <h1 className="mt-2 font-display text-xl font-bold leading-tight">Check your design</h1>
        <p className="mt-1 font-code text-xs leading-relaxed text-mid">Self-score against the 2026 production checklist distilled from Databricks/Convly/Jain. Honor-system — this does not count toward readiness.</p>

        <div className="mt-4 grid gap-2">
          {RUBRIC.map((r) => {
            const on = !!checks[r.id]
            return (
              <label key={r.id} className={`flex cursor-pointer items-start gap-3 rounded-sm border px-3 py-2.5 ${on ? 'border-evalmint bg-evalmint/10' : 'border-line bg-base hover:border-mid'}`}>
                <input type="checkbox" checked={on} onChange={(e) => setChecks((c) => ({ ...c, [r.id]: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-[var(--rq-evalmint)]" />
                <span className="min-w-0 flex-1">
                  <span className="block font-code text-sm font-semibold text-hi">{r.label}</span>
                  <span className="block font-code text-xs text-mid">{r.hint}</span>
                </span>
              </label>
            )
          })}
        </div>

        <label className="mt-4 grid gap-1.5">
          <span className="font-code text-[11px] uppercase tracking-widest text-mid">design note — justify one choice in one sentence (optional +5)</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="e.g., start near 512 tokens with a little overlap, then measure; hybrid catches E-4471 codes..." className="rounded-sm border border-line bg-base px-3 py-2 font-code text-xs text-hi outline-none focus:border-retrieval" />
          <span className="font-code text-[10px] text-mid">{note.trim().length}/20 chars for bonus</span>
        </label>

        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
          <span className="font-code text-xs text-mid">score</span>
          <span className={`font-code text-lg font-extrabold ${pct >= 70 ? 'text-evalmint' : 'text-mid'}`}>{pct}%</span>
          {note.trim().length > 20 && <span className="rounded-sm border border-medal bg-medal/15 px-2 py-0.5 font-code text-xs text-medal">+5 note</span>}
          <Button className="ml-auto" onClick={submit} disabled={score === 0}>Submit rubric →</Button>
        </div>
        <p className="mt-2 text-center font-code text-[11px] text-mid">This is not LLM-judged yet. BYOK judge plugs here later behind a flag.</p>
      </div>
    </main>
  )
}
