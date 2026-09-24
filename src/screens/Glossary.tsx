import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { isOn } from '../config/features'
import { getGlossary } from '../design/GlossaryTip'
import { useProgress } from '../game/state/progress'
import { glossaryCoverage } from '../content/prerequisites'

export default function Glossary() {
  const [q, setQ] = useState('')
  const lessonsSeen = (useProgress((s) => s.lessonsSeen) ?? {}) as Record<string, number[]>
  const glossary = getGlossary()
  const coverage = useMemo(() => {
    try { return glossaryCoverage(glossary, lessonsSeen) } catch { return { seen: 0, total: glossary.length, pct: 0 } }
  }, [glossary, lessonsSeen])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return glossary
    return glossary.filter((e) => e.term.toLowerCase().includes(term) || e.tag.toLowerCase().includes(term) || e.shortDef.toLowerCase().includes(term))
  }, [q, glossary])

  const byWorld = useMemo(() => {
    const m = new Map<string, typeof glossary>()
    for (const e of filtered) {
      const k = e.firstIntroduced.worldId
      if (!m.has(k)) m.set(k, [])
      m.get(k)!.push(e)
    }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [filtered])

  return (
    <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <header className="grid gap-4 sm:grid-cols-[1.15fr_0.85fr] sm:items-end">
        <div>
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">lab notebook · glossary · 30 terms</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold leading-none tracking-tight sm:text-4xl">Nothing hits cold.</h1>
          <p className="mt-2 font-code text-xs leading-relaxed text-mid">
            Every tagged term is taught before it’s tested. Dotted words anywhere → tap for 1-sentence + lesson link. This page is the full index.
          </p>
        </div>
        <div className="rounded-sm border border-line bg-raised p-4">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">glossary coverage</p>
          <p className="mt-1 font-display text-3xl font-extrabold">{coverage.seen}/{coverage.total}</p>
          <div className="mt-2 h-1.5 rounded bg-line">
            <div className="h-full rounded-sm bg-retrieval" style={{ width: `${coverage.pct}%` }} />
          </div>
          <p className="mt-1 font-code text-xs text-mid">{coverage.pct}% terms introduced via lessons you’ve seen. Seen = lesson at or beyond its firstIntroduced.</p>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        <label className="flex min-w-[240px] flex-1 items-center gap-2 rounded-sm border border-line bg-base px-3 py-2">
          <span className="font-code text-xs text-mid">SEARCH</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="embedding, chunk, BM25…" className="flex-1 bg-transparent font-code text-sm text-hi outline-none placeholder:text-mid" />
        </label>
        <Link to="/" className="press inline-flex min-h-9 items-center rounded-sm border border-line bg-raised px-3 font-code text-xs font-bold tracking-widest text-mid hover:border-mid">MAP →</Link>
        {isOn('spellbook') && (
          <Link to="/spellbook" className="press inline-flex min-h-9 items-center rounded-sm border border-line bg-raised px-3 font-code text-xs font-bold tracking-widest text-mid hover:border-mid">SPELLBOOK →</Link>
        )}
      </div>

      {byWorld.map(([worldId, entries]) => (
        <section key={worldId} className="mt-6">
          <h2 className="font-code text-[11px] uppercase tracking-widest text-mid">{worldId} · {entries.length} terms</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((e) => {
              const arr = (lessonsSeen as Record<string, unknown>)[`${e.firstIntroduced.worldId}-core`]
              const list = Array.isArray(arr) ? arr as number[] : []
              const seen = list.some((d) => d >= e.firstIntroduced.depth)
              return (
                <article key={e.tag} id={e.tag} className={`rounded-sm border p-3 ${seen ? 'border-line bg-raised' : 'border-line bg-base opacity-90'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-code text-sm font-bold tracking-wide text-hi">{e.term}</h3>
                    <span className={`rounded-sm border px-1.5 py-0.5 font-code text-[10px] font-bold tracking-widest ${seen ? 'border-evalmint bg-evalmint/15 text-evalmint' : 'border-line bg-line text-mid'}`}>{seen ? 'SEEN' : 'NEW'}</span>
                  </div>
                  <p className="mt-1 font-code text-xs leading-relaxed text-mid">{e.shortDef}</p>
                  <p className="mt-1.5 rounded-sm border border-dashed border-line bg-base px-2 py-1.5 font-code text-xs leading-relaxed text-mid">{e.longDef}</p>
                  {e.related && e.related.length > 0 && <p className="mt-1.5 font-code text-[11px] text-mid">related: {e.related.join(' · ')}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-sm border border-line bg-base px-1.5 py-0.5 font-code text-[10px] text-mid">first: {e.firstIntroduced.worldId} d{e.firstIntroduced.depth}</span>
                    <Link to={`/world/${e.firstIntroduced.worldId}/play/${e.firstIntroduced.depth}`} className="press inline-flex min-h-9 items-center rounded-sm border border-retrieval bg-retrieval px-2.5 font-code text-[11px] font-bold tracking-widest text-on-accent">LESSON →</Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ))}

      {filtered.length === 0 && <p className="mt-8 rounded-sm border border-dashed border-line bg-base p-4 text-center font-code text-sm text-mid">No terms match “{q}”.</p>}

      <p className="mt-8 rounded-sm border border-dashed border-line bg-raised px-3 py-2.5 font-code text-xs leading-relaxed text-mid">
        Linter guarantee: <span className="font-bold text-hi">every `tags:["..."]` must have its glossary entry’s `firstIntroduced` ≤ its own `world/depth`</span>. Run `npm run validate` — it prints `✓ prereqs: 780 items, 30 terms, 0 violations`.
      </p>
    </main>
  )
}
