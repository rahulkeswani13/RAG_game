import { Link } from 'react-router-dom'
import { getSpellbookCard, spellbookTitle } from '../../content/spellbook'
import { useSpellbookPeek } from '../../game/state/progress'
import { Button } from '../primitives'

export function SpellbookPeek() {
  const id = useSpellbookPeek((s) => s.id)
  const close = useSpellbookPeek((s) => s.close)
  const card = getSpellbookCard(id ?? undefined)
  if (!id || !card) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-base/80 px-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spellbook-peek-title"
      data-testid="spellbook-peek"
    >
      <div className="card-in w-full max-w-md rounded-sm border border-line bg-raised p-4 sm:p-5">
        <p className="font-code text-[11px] uppercase tracking-widest text-medal">spellbook · second miss</p>
        <h2 id="spellbook-peek-title" className="mt-1 font-display text-2xl font-extrabold tracking-tight">
          {spellbookTitle(card)}
        </h2>
        <p className="mt-2 font-code text-xs leading-relaxed text-hi">{card.definition}</p>
        <p className="mt-3 font-code text-[11px] uppercase tracking-widest text-mid">example</p>
        <p className="mt-1 font-code text-xs leading-relaxed text-mid">{card.example}</p>
        <p className="mt-3 font-code text-[11px] uppercase tracking-widest text-danger">anti-pattern</p>
        <p className="mt-1 font-code text-xs leading-relaxed text-mid">{card.antiPattern}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button className="flex-1" onClick={close}>
            Keep playing
          </Button>
          <Link
            to="/spellbook"
            onClick={close}
            className="press inline-flex min-h-11 flex-1 items-center justify-center rounded-sm border border-line bg-base px-4 font-code text-xs font-bold text-hi hover:border-mid"
          >
            Open spellbook
          </Link>
        </div>
      </div>
    </div>
  )
}
