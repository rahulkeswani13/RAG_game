import { Link } from 'react-router-dom'
import { worlds } from '../content'
import {
  dueCount,
  hireCta,
  nextRecommendedPlay,
} from '../game/engine/today'
import { emptyDayCounters, generateQuests } from '../game/progression/quests'
import { dayKey } from '../game/progression/streaks'
import { useProgress } from '../game/state/progress'
import { isOn } from '../config/features'

const rowClass =
  'flex min-h-11 w-full items-center rounded-sm border border-line bg-base px-3 font-code text-xs text-hi hover:border-mid'

export function TodayStrip({ onOpenQuests }: { onOpenQuests: () => void }) {
  const nodes = (useProgress((s) => s.nodes) ?? {}) as Record<
    string,
    { depthsCleared?: number[]; bestScore?: Record<number, number> }
  >
  const misses = useProgress((s) => s.misses) ?? []
  const questsState = useProgress((s) => s.quests)
  const today = dayKey(new Date())
  const due = dueCount(misses, today)
  const hire = hireCta(new Date())
  const worldMetas = worlds.map((w) => w.world)
  const next = nextRecommendedPlay(nodes, worldMetas)
  const nextTitle = next ? (worlds.find((w) => w.world.id === next.worldId)?.world.title ?? next.worldId) : ''
  const quests = generateQuests(today)
  const counters = questsState.dayKey === today ? (questsState.counters ?? emptyDayCounters()) : emptyDayCounters()
  const showHire =
    (hire.to.startsWith('/weekly') && isOn('weekly')) ||
    (hire.to.startsWith('/interview') && isOn('interview')) ||
    hire.to.startsWith('/incident')
  const showQuests = isOn('quests')

  return (
    <section aria-label="Today" className="mt-4 rounded-sm border border-line bg-raised p-3 sm:p-4">
      <p className="font-code text-[11px] uppercase tracking-widest text-mid">Today</p>
      <ul className="mt-3 grid gap-2">
        <li>
          {due > 0 ? (
            <Link to="/review" aria-label={`Review ${due} due`} className={rowClass}>
              Review {due} due →
            </Link>
          ) : (
            <p className="flex min-h-11 items-center rounded-sm border border-dashed border-line bg-base px-3 font-code text-xs text-mid">
              Nothing due.
            </p>
          )}
        </li>
        <li>
          <Link to="/review?save=1" aria-label="3 cards · ~2 min" className={rowClass}>
            3 cards · ~2 min
          </Link>
        </li>
        {next && (
          <li>
            <Link
              to={`/world/${next.worldId}/play/${next.depth}`}
              aria-label={next.kind === 'replay' ? `Replay weakest ${nextTitle} depth ${next.depth}` : `Next ${nextTitle} depth ${next.depth}`}
              className={rowClass}
            >
              {next.kind === 'replay' ? 'Replay weakest' : 'Next'} · {nextTitle} depth {next.depth}
            </Link>
          </li>
        )}
        {showHire && (
          <li>
            <Link to={hire.to} className={rowClass}>
              {hire.label} →
            </Link>
          </li>
        )}
        {showQuests && (
        <li>
          <button
            type="button"
            onClick={onOpenQuests}
            aria-label="Daily quests"
            className="w-full rounded-sm border border-line bg-base px-3 py-2 text-left hover:border-mid"
          >
            <ul className="grid gap-1.5">
              {quests.map((q) => {
                const value = q.metric === 'maxDepth' ? counters.maxDepth : Math.min(counters[q.metric], q.target)
                return (
                  <li key={q.id} className="flex min-h-11 items-center justify-between gap-2 font-code text-xs">
                    <span className="truncate text-hi">{q.title}</span>
                    <span className="shrink-0 tabular-nums text-mid">
                      {value}/{q.target}
                    </span>
                  </li>
                )
              })}
            </ul>
          </button>
        </li>
        )}
      </ul>
    </section>
  )
}
