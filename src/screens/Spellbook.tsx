import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SPELLBOOK, spellbookTitle } from '../content/spellbook'
import { useProgress } from '../game/state/progress'

export default function Spellbook() {
  const unlocked = useProgress((s) => s.spellbookUnlocked) ?? []
  const unlockedKey = unlocked.join('|')
  const unlockedSet = useMemo(() => new Set(unlockedKey ? unlockedKey.split('|') : []), [unlockedKey])
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return SPELLBOOK
    return SPELLBOOK.filter(
      (c) =>
        c.glossaryTerm.toLowerCase().includes(term) ||
        c.definition.toLowerCase().includes(term) ||
        c.worldId.toLowerCase().includes(term),
    )
  }, [q])

  const n = unlockedSet.size

  return (
    <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <header className="grid gap-4 sm:grid-cols-[1.15fr_0.85fr] sm:items-end">
        <div>
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">spellbook · {SPELLBOOK.length} cards</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold leading-none tracking-tight sm:text-4xl">
            Concepts you have earned.
          </h1>
          <p className="mt-2 font-code text-xs leading-relaxed text-mid">
            Cards unlock when you clear a world or miss a concept. A second miss of the same concept opens the card in play.
          </p>
        </div>
        <div className="rounded-sm border border-line bg-raised p-4">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">unlocked</p>
          <p className="mt-1 font-display text-3xl font-extrabold">
            {n}/{SPELLBOOK.length}
          </p>
          <div className="mt-2 h-1.5 rounded bg-line">
            <div
              className="h-full rounded-sm bg-medal"
              style={{ width: `${SPELLBOOK.length === 0 ? 0 : Math.round((n / SPELLBOOK.length) * 100)}%` }}
            />
          </div>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        <label className="flex min-w-[240px] flex-1 items-center gap-2 rounded-sm border border-line bg-base px-3 py-2">
          <span className="font-code text-xs text-mid">SEARCH</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="chunk, faithfulness, hybrid…"
            className="flex-1 bg-transparent font-code text-sm text-hi outline-none placeholder:text-mid"
          />
        </label>
        <Link
          to="/"
          className="press inline-flex min-h-9 items-center rounded-sm border border-line bg-raised px-3 font-code text-xs font-bold tracking-widest text-mid hover:border-mid"
        >
          MAP →
        </Link>
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => {
          const open = unlockedSet.has(c.id)
          return (
            <article
              key={c.id}
              id={c.id}
              data-testid={`spell-card-${c.id}`}
              className={`rounded-sm border p-3 ${open ? 'border-line bg-raised' : 'border-line bg-base'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-code text-sm font-bold tracking-wide text-hi">{open ? spellbookTitle(c) : '???'}</h2>
                <span
                  className={`rounded-sm border px-1.5 py-0.5 font-code text-[10px] font-bold tracking-widest ${
                    open ? 'border-medal bg-medal/15 text-medal' : 'border-line bg-line text-mid'
                  }`}
                >
                  {open ? 'UNLOCKED' : 'LOCKED'}
                </span>
              </div>
              {open ? (
                <>
                  <p className="mt-1 font-code text-xs leading-relaxed text-mid">{c.definition}</p>
                  <p className="mt-2 font-code text-[11px] uppercase tracking-widest text-evalmint">example</p>
                  <p className="mt-0.5 font-code text-xs leading-relaxed text-mid">{c.example}</p>
                  <p className="mt-2 font-code text-[11px] uppercase tracking-widest text-danger">anti-pattern</p>
                  <p className="mt-0.5 font-code text-xs leading-relaxed text-mid">{c.antiPattern}</p>
                  <p className="mt-2 font-code text-[10px] text-mid">world: {c.worldId}</p>
                </>
              ) : (
                <p className="mt-2 font-code text-xs leading-relaxed text-mid">
                  Miss this concept or clear its world to unlock.
                </p>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}
