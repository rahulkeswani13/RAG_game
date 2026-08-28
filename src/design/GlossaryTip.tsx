import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import glossaryData from '../content/glossary.json'
import type { GlossaryEntry } from '../content/schema'

const GLOSS_BY_TAG = new Map<string, GlossaryEntry>(
  (glossaryData as GlossaryEntry[]).map((e) => [e.tag, e]),
)

function getEntry(tag: string): GlossaryEntry | undefined {
  return GLOSS_BY_TAG.get(tag.toLowerCase())
}

// Renders `children` with dotted underline; click/tap shows card with shortDef + link.
// Use for terms that appear in prompts/explanations/situations.
// Keep inner text as `span`, not `button` to avoid nesting inside outer <button> (choices).
export function GlossaryTip({ tag, children }: { tag: string; children: React.ReactNode }) {
  const entry = getEntry(tag)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!entry) return <>{children}</>

  return (
    <span ref={ref} className="relative inline">
      <button
        type="button"
        aria-label={`${entry.term}: ${entry.shortDef}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline rounded-sm border-b border-dashed border-retrieval/50 bg-retrieval/5 px-0.5 font-semibold text-hi underline decoration-dotted underline-offset-2 hover:border-retrieval hover:bg-retrieval/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
      >
        {children}
      </button>
      {open && (
        <span
          role="note"
          className="absolute left-0 top-full z-30 mt-1.5 w-[min(320px,85vw)] rounded-sm border border-line bg-raised p-3 shadow-lg"
          style={{ animation: 'card-in 180ms var(--rq-ease-out) both' }}
        >
          <span className="block font-code text-xs font-bold tracking-widest text-hi">{entry.term}</span>
          <span className="mt-1 block font-code text-xs leading-relaxed text-mid">{entry.shortDef}</span>
          <span className="mt-2 flex items-center gap-2">
            <Link
              to={`/glossary#${entry.tag}`}
              className="press inline-flex min-h-9 items-center rounded-sm border border-retrieval bg-retrieval px-2.5 font-code text-[11px] font-bold tracking-widest text-on-accent"
              onClick={() => setOpen(false)}
            >
              GLOSSARY →
            </Link>
            <Link
              to={`/world/${entry.firstIntroduced.worldId}/learn/${entry.firstIntroduced.depth}`}
              className="press inline-flex min-h-9 items-center rounded-sm border border-line bg-base px-2.5 font-code text-[11px] font-bold tracking-widest text-mid hover:border-mid"
              onClick={() => setOpen(false)}
            >
              LESSON W{entry.firstIntroduced.depth}
            </Link>
            <button type="button" onClick={() => setOpen(false)} className="press ml-auto grid h-9 w-9 place-items-center rounded-sm border border-line bg-base font-code text-xs text-mid hover:border-mid" aria-label="Close definition">
              ✕
            </button>
          </span>
        </span>
      )}
    </span>
  )
}

// Helper to auto-linkify plain text containing glossary tags (used in explanations).
// Keeps it simple: splits by word boundaries and wraps matching tags.
export function LinkifiedText({ text }: { text: string }) {
  const terms = Array.from(GLOSS_BY_TAG.keys()).sort((a, b) => b.length - a.length)
  // build regex alternation
  if (terms.length === 0) return <>{text}</>
  const pat = new RegExp(`\\b(${terms.map((t) => t.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('|')})\\b`, 'gi')
  const parts: React.ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  // avoid infinite - reset lastIndex
  pat.lastIndex = 0
  let idx = 0
  while ((m = pat.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={`t-${idx++}`}>{text.slice(last, m.index)}</span>)
    const raw = m[0]
    const tag = m[1].toLowerCase()
    parts.push(
      <GlossaryTip key={`g-${m.index}-${tag}`} tag={tag}>
        {raw}
      </GlossaryTip>,
    )
    last = m.index + raw.length
    idx++
    if (idx > 50) break // cap to avoid heavy
  }
  if (last < text.length) parts.push(<span key="t-tail">{text.slice(last)}</span>)
  return <>{parts}</>
}

export function getGlossary(): GlossaryEntry[] {
  return glossaryData as GlossaryEntry[]
}
