import { useEffect } from 'react'
import { canTakeHint, hintText, nextHintTier, type HintSet, type HintTier } from '../../game/engine/hints'
import { isHeldKey } from '../../game/engine/play-input'

const RUNGS: { tier: HintTier; label: string; testId: string }[] = [
  { tier: 1, label: 'Hint · free', testId: 'hint-1' },
  { tier: 2, label: 'Hint 2 · 75% XP', testId: 'hint-2' },
  { tier: 3, label: 'Reveal · 50% XP', testId: 'hint-3' },
]

export function HintLadder({
  hints,
  tier,
  onTier,
  locked = false,
}: {
  hints: HintSet
  tier: HintTier
  onTier: (tier: HintTier) => void
  locked?: boolean
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked) return
      if (isHeldKey(e)) return
      if (e.key !== 'h' && e.key !== 'H') return
      const target = e.target as HTMLElement | null
      const typing =
        !!target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if (typing) return
      const next = nextHintTier(tier)
      if (next == null) return
      e.preventDefault()
      onTier(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [locked, onTier, tier])

  const shown = hintText(hints, tier)

  return (
    <div className="mt-3" data-testid="hint-ladder">
      <div className="flex flex-wrap gap-2">
        {RUNGS.map((r) => {
          const used = tier >= r.tier
          const can = !locked && canTakeHint(tier, r.tier)
          return (
            <button
              key={r.tier}
              type="button"
              data-testid={r.testId}
              disabled={locked || (!can && !used)}
              onClick={() => {
                if (can) onTier(r.tier)
              }}
              className={`press inline-flex min-h-11 items-center rounded-sm border px-3 font-code text-[11px] font-bold ${
                used
                  ? 'border-generation bg-generation/15 text-hi'
                  : can
                    ? 'border-line bg-base text-mid hover:border-mid hover:text-hi'
                    : 'border-line bg-base text-mid opacity-40'
              }`}
            >
              {r.label}
            </button>
          )
        })}
      </div>
      {shown && (
        <p data-testid="hint-text" className="mt-2 rounded-sm border border-dashed border-line bg-base px-3 py-2 font-code text-xs leading-relaxed text-mid">
          {shown}
        </p>
      )}
    </div>
  )
}
