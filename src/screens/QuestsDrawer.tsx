import { Link } from 'react-router-dom'
import { generateQuests } from '../game/progression/quests'
import { useProgress } from '../game/state/progress'
import { dayKey } from '../game/progression/streaks'

export function QuestsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const completed = useProgress((s) => s.quests)
  const misses = useProgress((s) => s.misses)
  const clearMisses = useProgress((s) => s.clearMisses)
  if (!open) return null

  const quests = completed.dayKey ? generateQuests(completed.dayKey) : []
  const doneCount = quests.filter((q) => completed.completed.includes(q.id)).length
  const today = dayKey(new Date())
  const dueToday = misses.filter((m) => m.due <= today).slice(0, 6)

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Daily quests">
      <button aria-label="Close quests" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <aside
        className="absolute right-0 top-0 h-full w-[min(92vw,360px)] border-l border-line bg-raised p-5"
        style={{ animation: 'drawer-in 240ms var(--rq-ease-drawer) both' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold">Daily quests</h2>
          <button onClick={onClose} aria-label="Close" className="press grid h-11 w-11 place-items-center rounded-xl border border-line">
            ✕
          </button>
        </div>
        <p className="mt-1 font-code text-xs text-mid">{doneCount}/3 done · resets at midnight</p>

        <ul className="mt-5 space-y-2">
          {quests.map((q) => {
            const done = completed.completed.includes(q.id)
            return (
              <li key={q.id} className={`rounded-sm border p-3 ${done ? 'border-evalmint/40 bg-evalmint/5' : 'border-line bg-base'}`}>
                <p className="font-code text-sm font-semibold text-hi">{done ? '✓ ' : '○ '}{q.title}</p>
              </li>
            )
          })}
        </ul>

        {doneCount === quests.length && (
          <p className="mt-4 rounded-sm border border-medal/40 bg-medal/10 p-3 font-code text-sm text-medal">All quests done — streak secured.</p>
        )}

        <div className="mt-6 border-t border-line pt-4">
          <h3 className="font-code text-[11px] uppercase tracking-widest text-mid">review queue · spaced · {dueToday.length} due</h3>
          {dueToday.length === 0 ? (
            <p className="mt-2 rounded-sm border border-dashed border-line bg-base p-3 font-code text-xs text-mid">No misses due. Miss a question and it surfaces here tomorrow → 3 → 7 days.</p>
          ) : (
            <>
              <ul className="mt-2 grid gap-1.5">
                {dueToday.map((m) => (
                  <li key={m.itemId} className="flex items-center justify-between rounded-sm border border-line bg-base px-2.5 py-2 font-code text-xs">
                    <span className="truncate text-hi">{m.itemId}</span>
                    <span className="ml-2 shrink-0 rounded-sm bg-line px-1.5 py-0.5 text-mid">{m.tag}</span>
                  </li>
                ))}
              </ul>
              <Link to="/review" onClick={onClose} className="press mt-2 flex min-h-11 w-full items-center justify-center rounded-sm border border-generation bg-generation text-center font-code text-xs font-bold text-on-accent">Drill {dueToday.length} now →</Link>
              <button onClick={() => clearMisses(dueToday.map((m) => m.itemId))} className="press mt-1.5 w-full rounded-sm border border-line bg-base py-2 font-code text-xs font-semibold text-mid hover:border-mid">Clear due</button>
            </>
          )}
        </div>

        <p className="mt-4 font-code text-[11px] leading-relaxed text-mid">Any quest completion keeps your streak alive today. Repeats are 20% XP after first clear.</p>
      </aside>
    </div>
  )
}
