import { Link } from 'react-router-dom'
import { worlds } from '../content'
import globeData from '../content/generated/globe.json'
import { dueCount, hasClearedAnyDepth, GATE_WORLD_IDS } from '../game/engine/today'
import { dayKey } from '../game/progression/streaks'
import { useProgress } from '../game/state/progress'
import { isOn } from '../config/features'
import { VectorGlobe, type GlobePoint, type GlobeWorldCentroid } from '../design/visuals/VectorGlobe'

const GLOBE_COLORS = [
  'var(--rq-retrieval)',
  'var(--rq-generation)',
  'var(--rq-evalmint)',
  'var(--rq-retrieval)',
  'var(--rq-retrieval)',
  'var(--rq-retrieval)',
  'var(--rq-agentic)',
  'var(--rq-evalmint)',
  'var(--rq-evalmint)',
  'var(--rq-generation)',
  'var(--rq-agentic)',
  'var(--rq-medal)',
]

interface NextLevel {
  worldId: string
  depth: number
}

function clearedDepths(depths: number[] | undefined): number[] {
  return Array.isArray(depths)
    ? [...new Set(depths.filter((depth) => Number.isInteger(depth) && depth >= 1 && depth <= 5))]
    : []
}

function countCleared(depths: number[] | undefined): number {
  return clearedDepths(depths).length
}

function findNextLevel(
  nodes: Record<string, { depthsCleared: number[] }>,
  worldGateOn: boolean,
  gateOpen: boolean,
): NextLevel | null {
  for (const entry of worlds) {
    if (worldGateOn && !gateOpen && entry.world.order > 3) continue

    const completed = new Set(clearedDepths(nodes[entry.world.id + '-core']?.depthsCleared))
    for (let depth = 1; depth <= 5; depth++) {
      if (!completed.has(depth)) return { worldId: entry.world.id, depth }
    }
  }

  return null
}

function CheckMark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 16 16" fill="none">
      <path d="m3 8.25 3.1 3.1L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ProgressRing({ cleared, hue }: { cleared: number; hue: string }) {
  const radius = 17
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - cleared / 5)

  return (
    <span
      aria-hidden="true"
      className="relative grid h-11 w-11 shrink-0 place-items-center"
      style={{ color: hue }}
    >
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r={radius} stroke="var(--rq-line)" strokeWidth="2" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="font-code text-[10px] font-semibold tabular-nums">{cleared}/5</span>
    </span>
  )
}

export default function Map() {
  const nodes = useProgress((state) => state.nodes) ?? {}
  const misses = useProgress((state) => state.misses) ?? []
  const xFeedShipped = useProgress((state) => state.xFeedShipped)
  const worldGateOn = isOn('worldGate')
  const nodeRecord = nodes as Record<string, { depthsCleared: number[] }>
  const worldGateOpen = GATE_WORLD_IDS.every(
    (worldId) => countCleared(nodeRecord[worldId + '-core']?.depthsCleared) > 0,
  )
  const firstRun = !hasClearedAnyDepth(nodes)
  const next = findNextLevel(nodeRecord, worldGateOn, worldGateOpen)
  const nextWorld = next ? worlds.find((entry) => entry.world.id === next.worldId) : undefined
  const due = dueCount(misses, dayKey(new Date()))
  const dailyOn = isOn('daily')

  const globeLabels = worlds.map((entry) => entry.world.title)
  const globeIds = worlds.map((entry) => entry.world.id)
  const globeWeights = worlds.map((entry) => countCleared(nodeRecord[entry.world.id + '-core']?.depthsCleared) / 5)
  const nextPath = next && '/world/' + next.worldId + '/play/' + next.depth
  const caseStudyOn = isOn('xCaseStudy')
  const currentWorldId = next?.worldId

  return (
    <main className="min-h-dvh">
      <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:pt-10">
        <header className="text-center">
          <h1 className="whitespace-nowrap font-display text-[clamp(1.65rem,7.5vw,3.5rem)] font-extrabold leading-none tracking-tight text-hi">
            Learn RAG by running it.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-ui text-sm leading-relaxed text-mid sm:text-base">
            Work through 12 worlds, from finding source material to evaluating grounded answers.
          </p>
        </header>

        <figure className="mt-4 flex flex-col items-center">
          <div className="w-[min(90vw,640px)] [&>svg]:h-auto [&>svg]:w-full">
            <VectorGlobe
              points={globeData.points as GlobePoint[]}
              worldCentroids={globeData.worldCentroids as GlobeWorldCentroid[]}
              labels={globeLabels}
              colors={GLOBE_COLORS}
              weights={globeWeights}
              ids={globeIds}
              size={640}
            />
          </div>
          <figcaption className="mt-1 max-w-prose text-center font-ui text-xs leading-relaxed text-mid sm:text-sm">
            Every dot is a lesson or glossary term placed by all-MiniLM-L6-v2. Drag the globe to explore.
          </figcaption>
        </figure>

        <section aria-label="Continue learning" className="mx-auto mt-5 w-full max-w-xl">
          {next && nextWorld && nextPath ? (
            <Link
              to={nextPath}
              aria-label={
                firstRun
                  ? 'Start: What is RAG?'
                  : 'Continue to ' + nextWorld.world.title + ', Level ' + next.depth
              }
              className="press flex min-h-[5.5rem] items-center justify-between gap-4 rounded-sm border border-retrieval bg-raised px-4 py-3 text-left transition-colors hover:bg-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval focus-visible:ring-offset-2 focus-visible:ring-offset-base sm:px-5"
            >
              <span className="min-w-0">
                <span className="block font-code text-[11px] text-mid">
                  {firstRun ? 'Start here' : 'Level ' + next.depth}
                </span>
                <span className="mt-1 block font-display text-lg font-bold leading-tight text-hi sm:text-xl">
                  {firstRun ? 'What is RAG?' : nextWorld.world.title}
                </span>
              </span>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm bg-retrieval px-3 font-code text-xs font-bold text-on-accent sm:px-4">
                {firstRun ? 'Start' : 'Continue'}
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          ) : (
            <p className="rounded-sm border border-line bg-raised px-4 py-4 text-center font-ui text-sm text-hi">
              All {worlds.length * 5} levels cleared.
            </p>
          )}

          <div className={'mt-2 grid gap-2 ' + (dailyOn ? 'grid-cols-2' : 'grid-cols-1')}>
            {due > 0 ? (
              <Link
                to="/review"
                aria-label={'Review ' + due + ' due'}
                className="press inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-base px-3 text-center font-code text-xs text-hi hover:border-generation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-generation"
              >
                Review {due} due
              </Link>
            ) : (
              <p className="flex min-h-11 items-center justify-center rounded-sm border border-line bg-base px-3 text-center font-code text-xs text-mid">
                Nothing due
              </p>
            )}
            {dailyOn && (
              <Link
                to="/daily"
                className="press inline-flex min-h-11 items-center justify-center rounded-sm border border-line bg-base px-3 text-center font-code text-xs text-hi hover:border-generation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-generation"
              >
                Daily challenge
              </Link>
            )}
          </div>
        </section>

        <section aria-labelledby="world-path-title" className="mx-auto mt-12 w-full max-w-3xl">
          <h2 id="world-path-title" className="mb-5 text-center font-display text-2xl font-bold tracking-tight text-hi sm:text-3xl">
            The learning path
          </h2>
          <ol className="relative">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              viewBox="0 0 100 1272"
              preserveAspectRatio="none"
            >
              <path
                d={worlds.slice(0, -1).reduce((path, _entry, index) => {
                  const startX = index % 2 === 0 ? 6 : 94
                  const endX = index % 2 === 0 ? 94 : 6
                  const startY = 53 + index * 106
                  const endY = startY + 106
                  const middleY = startY + 53
                  return path + ' C ' + startX + ' ' + middleY + ', ' + endX + ' ' + middleY + ', ' + endX + ' ' + endY
                }, 'M 6 53')}
                fill="none"
                stroke="var(--rq-line)"
                strokeWidth="0.8"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {worlds.map((entry, index) => {
              const worldId = entry.world.id
              const title = entry.world.title
              const cleared = countCleared(nodeRecord[worldId + '-core']?.depthsCleared)
              const isCurrent = currentWorldId === worldId
              const locked = worldGateOn && !worldGateOpen && entry.world.order > 3
              const hue = 'var(--rq-' + entry.world.hue + ')'
              const worldPath = '/world/' + worldId

              return (
                <li key={worldId} className="relative flex h-[106px] items-center">
                  <div className={'w-3/4 sm:w-1/2 ' + (index % 2 === 1 ? 'ml-auto' : '')}>
                    <Link
                      to={worldPath}
                      aria-label={locked ? 'Locked world: ' + title : 'Open world: ' + title}
                      aria-disabled={locked || undefined}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={locked ? (event) => event.preventDefault() : undefined}
                      className={
                        'press flex min-h-11 min-w-0 items-center gap-2 rounded-sm px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ' +
                        (index % 2 === 1 ? 'flex-row-reverse' : '') +
                        (isCurrent ? ' text-hi' : ' text-mid hover:text-hi') +
                        (locked ? ' cursor-not-allowed opacity-45' : '')
                      }
                    >
                      <ProgressRing cleared={cleared} hue={hue} />
                      <span className={'min-w-0 flex-1 ' + (index % 2 === 1 ? 'text-right' : '')}>
                        <span className={'flex items-start gap-1.5 ' + (index % 2 === 1 ? 'justify-end' : '')}>
                          <span className="shrink-0 font-code text-[10px] tabular-nums text-mid">
                            {String(entry.world.order).padStart(2, '0')}
                          </span>
                          <span className="font-ui text-sm font-semibold leading-tight text-hi">
                            {title}
                          </span>
                        </span>
                        <span className="mt-1 line-clamp-2 font-ui text-xs leading-tight text-mid">
                          {entry.world.blurb}
                        </span>
                      </span>
                    </Link>
                    {isCurrent && next && (
                      <Link
                        to={'/world/' + next.worldId + '/play/' + next.depth}
                        aria-label={'Continue to ' + title + ', Level ' + next.depth}
                        className={
                          'press ml-[3.25rem] mt-1 inline-flex min-h-11 items-center gap-1 rounded-sm border border-retrieval bg-base px-3 font-code text-[11px] font-semibold text-hi hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ' +
                          (index % 2 === 1 ? 'ml-0 mr-[3.25rem]' : '')
                        }
                      >
                        Continue
                        <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                          <path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    )}
                    {cleared === 5 && (
                      <span className="sr-only">{title} cleared</span>
                    )}
                  </div>
                  {cleared === 5 && (
                    <span
                      aria-hidden="true"
                      className={'pointer-events-none absolute top-1/2 -translate-y-1/2 ' + (index % 2 === 1 ? 'right-0' : 'left-0')}
                      style={{ color: hue }}
                    >
                      <CheckMark className="h-4 w-4" />
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {caseStudyOn && (
          <p className="mx-auto mt-8 max-w-3xl text-center">
            <Link
              to="/case-study/x-feed"
              className="press inline-flex min-h-11 items-center gap-2 px-3 font-ui text-sm font-semibold text-retrieval underline decoration-line underline-offset-4 hover:decoration-retrieval focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval"
            >
              In the wild: how X&apos;s feed retrieves
              <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 12.5 12 4m-6.5 0H12v6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            {xFeedShipped.length > 0 && (
              <span className="mt-1 block font-code text-xs text-evalmint">
                {xFeedShipped.length} of 3 viewer feeds completed
              </span>
            )}
          </p>
        )}
      </div>
    </main>
  )
}
