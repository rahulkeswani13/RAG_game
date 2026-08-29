import { Link } from 'react-router-dom'
import { useProgress } from '../game/state/progress'
import { levelForXp, xpIntoLevel } from '../game/progression/xp'
import { readinessExplainer, readinessParts } from '../game/engine/readiness'
import { dueCount } from '../game/engine/today'
import { dayKey } from '../game/progression/streaks'
import { coveragePct } from '../game/progression/migrations'
import { glossaryCoverage } from '../content/prerequisites'
import { getGlossary } from '../design/GlossaryTip'
import { SPELLBOOK } from '../content/spellbook'
import { worlds } from '../content'
import { QuestsDrawer } from './QuestsDrawer'
import { useState } from 'react'
import { closestMedal } from '../game/engine/motivation'
import { Raggy } from '../design/visuals/Raggy'

function Dial({ value, label, color }: { value: number; label: string; color: string }) {
  const R = 52
  const C = 2 * Math.PI * R
  return (
    <svg viewBox="0 0 130 130" className="h-28 w-28 sm:h-32 sm:w-32" role="img" aria-label={`${label} ${value} percent`}>
      <circle cx="65" cy="65" r={R} fill="none" stroke="var(--rq-line)" strokeWidth="10" />
      <circle cx="65" cy="65" r={R} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value / 100)} transform="rotate(-90 65 65)" style={{ transition: 'stroke-dashoffset 700ms var(--rq-ease-out)' }} />
      <text x="65" y="62" textAnchor="middle" fontSize="28" fontWeight="800" fill="var(--rq-text-hi)" fontFamily="var(--font-display)">{value}</text>
      <text x="65" y="82" textAnchor="middle" fontSize={9} fill="var(--rq-text-mid)" fontFamily="var(--font-code)">{label}</text>
    </svg>
  )
}

export default function Profile() {
  const s = useProgress()
  const [questsOpen, setQuestsOpen] = useState(false)
  const level = levelForXp(s.xp)
  const { into, need } = xpIntoLevel(s.xp)
  const parts = readinessParts({
    nodes: s.nodes,
    bosses: s.bosses,
    lessonsSeen: s.lessonsSeen,
    interviewBest: s.interviewBest,
    incidentBest: s.incidentBest,
  })
  const ready = parts.total
  const cover = coveragePct(s as unknown as Parameters<typeof coveragePct>[0])
  const gloss = glossaryCoverage(getGlossary(), s.lessonsSeen)

  const days = new Set<string>()
  if (s.streak.lastDay) {
    // approximate heatmap: mark today + streak length back (freeze days included)
    const d = new Date()
    for (let i = 0; i < Math.max(35, s.streak.best); i++) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      const withinStreak = i < s.streak.current
      if (withinStreak) days.add(k)
      d.setDate(d.getDate() - 1)
    }
  }

  const due = dueCount(s.misses, dayKey(new Date()))

  return (
    <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Profile</h1>
        <button onClick={() => setQuestsOpen(true)} className="press rounded-sm border border-line bg-raised px-4 py-2 font-code text-xs font-bold tracking-widest text-mid hover:border-mid">QUESTS + REVIEW →</button>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center rounded-sm border border-line bg-raised p-4 sm:p-6">
        <div className="flex gap-3 justify-center sm:gap-4">
          <Dial value={ready} label="READINESS %" color="var(--rq-medal)" />
          <Dial value={cover} label="COVERAGE %" color="var(--rq-retrieval)" />
          <Dial value={gloss.pct} label="GLOSSARY %" color="var(--rq-evalmint)" />
        </div>
        <div className="text-center sm:text-left">
          <p className="font-display text-xl font-bold">Interview Readiness</p>
          <p className="mt-1 font-code text-xs leading-relaxed text-mid">
            {readinessExplainer(parts)} Coverage = lessons seen / 60. Glossary = {gloss.seen}/{gloss.total} terms introduced — nothing hits you cold.
          </p>
          <p className="mt-3 font-code text-xs">
            LVL {level} · {into}/{need} XP · {s.streak.current}d (best {s.streak.best}) · ❄ {s.streak.freezes} ·{' '}
            <Link to="/review" className="inline-flex min-h-11 items-center rounded-sm border border-line bg-base px-2 py-1 font-bold text-generation hover:border-generation" aria-label={`Review ${due} due misses`}>
              review due {due}{due > 0 ? ' → drill now' : ''}
            </Link>
          </p>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify({ nodes: s.nodes, lessonsSeen: (s as unknown as { lessonsSeen: unknown }).lessonsSeen, misses: s.misses, xp: s.xp }, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'rag-quest-progress.json'
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="press mt-3 rounded-sm border border-line bg-base px-3 py-1.5 font-code text-xs font-semibold text-mid hover:border-mid"
          >
            Export progress JSON
          </button>
        </div>
      </section>

      {/* share row — the humblebrag loop */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          to="/interview?mode=screen"
          className="press inline-flex min-h-11 items-center rounded-sm border border-medal bg-medal/15 px-4 font-code text-xs font-bold tracking-widest text-hi hover:border-medal"
        >
          Screen →
        </Link>
        <Link
          to="/interview?mode=practice"
          className="press inline-flex min-h-11 items-center rounded-sm border border-line bg-raised px-4 font-code text-xs font-bold tracking-widest text-mid hover:border-mid"
        >
          Practice →
        </Link>
        <Link
          to="/spellbook"
          className="press inline-flex min-h-11 items-center rounded-sm border border-line bg-raised px-4 font-code text-xs font-bold tracking-widest text-mid hover:border-mid"
        >
          Spellbook {s.spellbookUnlocked?.length ?? 0}/{SPELLBOOK.length} →
        </Link>
        <Link
          to="/incident"
          className="press inline-flex min-h-11 items-center rounded-sm border border-line bg-raised px-4 font-code text-xs font-bold tracking-widest text-mid hover:border-mid"
        >
          Incidents →
        </Link>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`My RAG Interview Readiness is ${ready}% — can you beat it? 12 labs of retrieval-augmented generation, ELI5 → L7. Free, no account:`)}&hashtags=RAGQuest`}
          target="_blank"
          rel="noreferrer"
          className="press inline-flex min-h-11 items-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold tracking-widest text-on-accent"
        >
          TWEET MY READINESS →
        </a>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.origin + '/')
            } catch { /* clipboard denied */ }
          }}
          className="press inline-flex min-h-11 items-center rounded-sm border border-line bg-raised px-4 font-code text-xs font-semibold text-mid hover:border-mid"
        >
          COPY LINK
        </button>
      </div>

      {/* open loop: the medal you're closest to earning (Zeigarnik hook) */}
      {(() => {
        const tease = closestMedal(s as unknown as Parameters<typeof closestMedal>[0])
        if (!tease) return null
        const remaining = Math.max(1, tease.need - tease.have)
        return (
          <aside className="mt-4 flex items-center gap-3 rounded-sm border border-medal/30 bg-medal/5 p-3 sm:p-4" aria-label={`Closest medal: ${tease.title}`}>
            <Raggy mood="think" size={52} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-code text-[11px] uppercase tracking-widest text-medal">closest medal · open loop</p>
              <p className="mt-0.5 truncate font-ui text-sm font-semibold text-hi">{tease.icon} {tease.title} — {tease.need > 1 ? `${remaining.toLocaleString()} more to go` : 'one step away'}</p>
              <div className="mt-1.5 h-1.5 max-w-xs overflow-hidden rounded bg-line">
                <div className="rq-meter-fill rounded bg-medal" style={{ transform: `scaleX(${tease.frac})` }} />
              </div>
            </div>
            <span className="hidden font-display text-2xl font-extrabold tabular-nums text-medal sm:block">{Math.round(tease.frac * 100)}%</span>
          </aside>
        )
      })()}

      <h2 className="mt-8 mb-3 font-code text-[11px] uppercase tracking-widest text-mid">Last 5 weeks · lab activity</h2>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: 35 }, (_, i) => {
          const d = new Date()
          d.setDate(d.getDate() - (34 - i))
          const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          const on = days.has(k)
          return <span key={k} className={`h-5 w-5 rounded-sm ${on ? 'bg-generation' : 'bg-line'}`} title={k} />
        })}
      </div>

      <h2 className="mt-8 mb-3 font-code text-[11px] uppercase tracking-widest text-mid">World progress · learn + boss + rubric</h2>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {worlds.map((w) => {
          const node = s.nodes[`${w.world.id}-core`]
          const boss = s.bosses[w.world.id]
          const rubric = (s as unknown as { bossesRubric: Record<string, number> }).bossesRubric?.[w.world.id]
          const seen = (s as unknown as { lessonsSeen: Record<string, number[]> }).lessonsSeen?.[`${w.world.id}-core`]?.length ?? 0
          return (
            <li key={w.world.id}>
              <Link to={`/world/${w.world.id}`} className="press flex items-center gap-3 rounded-sm border border-line bg-raised p-3 hover:border-mid">
                <span className="font-code text-[11px] font-bold tracking-widest text-mid">{String(w.world.order).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1 truncate font-code text-sm font-semibold text-hi">{w.world.title}</span>
                <span className="font-code text-xs tabular-nums text-mid">{seen}/5 seen · {node?.depthsCleared.length ?? 0}/5 · {boss != null ? `${boss}%` : '—'}{rubric != null ? ` +${rubric}` : ''}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      <QuestsDrawer open={questsOpen} onClose={() => setQuestsOpen(false)} />
    </main>
  )
}
