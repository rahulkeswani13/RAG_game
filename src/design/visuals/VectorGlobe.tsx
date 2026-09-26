import { useEffect, useMemo, useRef, useState } from 'react'

type Vec3 = [number, number, number]

const WORLD_LABEL_TARGET_RADIUS = 26
const WORLD_LABEL_ORBIT_RADIUS = 156

export interface GlobePoint {
  id: string
  worldId: string
  kind: 'panel' | 'glossary'
  label: string
  xyz: Vec3
}

export interface GlobeWorldCentroid {
  worldId: string
  xyz: Vec3
}

interface GlobeRenderPoint extends GlobePoint {
  color: string
}

/** A draggable projection of the course's lesson and glossary embeddings. */
export function VectorGlobe({
  points,
  worldCentroids,
  labels,
  colors,
  weights,
  ids,
  size = 380,
}: {
  /** Embedded lesson panels and glossary entries projected to the unit sphere. */
  points: GlobePoint[]
  /** One embedded-space centre per world, in world order. */
  worldCentroids: GlobeWorldCentroid[]
  /** 12 display labels in world order. */
  labels: string[]
  /** Parallel array of CSS colors, e.g. `var(--rq-retrieval)`. */
  colors?: string[]
  /** Parallel array of mastery weights 0..1. */
  weights?: number[]
  /** Parallel array of world ids in the same order. */
  ids?: string[]
  /** Maximum rendered width in CSS pixels. */
  size?: number
}) {
  const [angle, setAngle] = useState(0.6)
  const [focusedWorldId, setFocusedWorldId] = useState<string | null>(null)
  const [grabbing, setGrabbing] = useState(false)
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
  )
  const dragRef = useRef<{ lastX: number; vel: number } | null>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!media) return
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  // rAF updates the sphere's real 3D data projection during ambient rotation and drag/inertia; it does not animate UI entry or exit.
  useEffect(() => {
    let vel = 0.0035
    const tick = () => {
      if (dragRef.current === null) {
        const target = reduced ? 0 : 0.0035
        vel += (target - vel) * 0.02
        setAngle((value) => value + vel)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    if (!reduced) rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [reduced])

  const R = 150
  const C = 190
  const worldIndex = useMemo(() => new Map((ids ?? []).map((id, index) => [id, index])), [ids])
  const renderPoints = useMemo<GlobeRenderPoint[]>(
    () =>
      points.map((point) => {
        const index = worldIndex.get(point.worldId) ?? 0
        return { ...point, color: colors?.[index] ?? 'var(--rq-retrieval)' }
      }),
    [points, colors, worldIndex],
  )

  const ringPaths = useMemo(() => {
    const paths: string[] = []
    const segments = 48
    for (const latitude of [-52, -24, 24, 52]) {
      const phi = (latitude * Math.PI) / 180
      let path = ''
      for (let index = 0; index <= segments; index++) {
        const theta = (index / segments) * Math.PI * 2
        const p: Vec3 = [Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)]
        const projected = project(p, angle)
        path += `${index === 0 ? 'M' : 'L'}${C + projected.x * R} ${C + projected.y * R} `
      }
      paths.push(path.trim())
    }
    return paths
  }, [angle])

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if ((event.target as Element).closest('a')) return
    dragRef.current = { lastX: event.clientX, vel: 0 }
    setGrabbing(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const deltaX = event.clientX - drag.lastX
    drag.lastX = event.clientX
    if (deltaX !== 0) {
      drag.vel = deltaX * 0.006
      setAngle((value) => value + drag.vel)
    }
  }

  const onPointerUp = () => {
    const drag = dragRef.current
    dragRef.current = null
    setGrabbing(false)
    if (!reduced && drag && Math.abs(drag.vel) > 0.002) {
      let frames = 0
      const decay = () => {
        setAngle((value) => value + drag.vel * Math.pow(0.94, frames))
        if (++frames < 60) requestAnimationFrame(decay)
      }
      requestAnimationFrame(decay)
    }
  }

  const renderedPoints = renderPoints
    .map((point) => ({ point, projected: project(point.xyz, angle) }))
    .sort((left, right) => left.projected.depth - right.projected.depth)
  const renderedWorlds = worldCentroids
    .map((centroid, index) => {
      const labelAngle = -Math.PI / 2 + (index / Math.max(worldCentroids.length, 1)) * Math.PI * 2
      return {
        centroid,
        index,
        projected: project(centroid.xyz, angle),
        labelX: C + Math.cos(labelAngle) * WORLD_LABEL_ORBIT_RADIUS,
        labelY: C + Math.sin(labelAngle) * WORLD_LABEL_ORBIT_RADIUS,
      }
    })

  return (
    <svg
      viewBox="0 0 380 380"
      width="100%"
      height="auto"
      role="group"
      aria-label={`Globe of ${points.length} lesson and glossary embeddings. Drag to spin. World labels link to their pages.`}
      style={{ width: '100%', height: 'auto', maxWidth: size, touchAction: 'none', cursor: grabbing ? 'grabbing' : 'grab' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <defs>
        <radialGradient id="globe-shade" cx="38%" cy="32%" r="80%">
          <stop offset="0%" stopColor="var(--rq-raised)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--rq-base)" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id="globe-halo" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="var(--rq-retrieval)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--rq-retrieval)" stopOpacity="0.14" />
        </radialGradient>
      </defs>

      <circle cx={C} cy={C} r={R + 16} fill="url(#globe-halo)" />
      <circle cx={C} cy={C} r={R} fill="url(#globe-shade)" stroke="var(--rq-line)" />

      <g fill="none" stroke="var(--rq-text-hi)" strokeWidth={0.5}>
        {ringPaths.map((path, index) => <path key={`ring-${index}`} d={path} opacity={0.07} />)}
        <ellipse cx={C} cy={C} rx={R} ry={R * 0.18} opacity={0.08} />
      </g>

      <g aria-hidden="true">
        {renderedPoints.map(({ point, projected }) => {
          const front = projected.depth >= 0
          const radius = point.kind === 'panel' ? 1.8 : 2.4
          return (
            <circle
              key={point.id}
              cx={C + projected.x * R}
              cy={C + projected.y * R}
              r={front ? radius : radius * 0.75}
              fill={point.color}
              opacity={front ? 0.88 : 0.28}
            />
          )
        })}
      </g>

      <g aria-hidden="true" fill="none" strokeWidth={0.8}>
        {renderedWorlds.map(({ centroid, index, projected, labelX, labelY }) => (
          <line
            key={`leader-${centroid.worldId}`}
            x1={C + projected.x * R}
            y1={C + projected.y * R}
            x2={labelX}
            y2={labelY}
            stroke={colors?.[index] ?? 'var(--rq-retrieval)'}
            strokeDasharray="2 3"
            opacity={projected.depth >= 0 ? 0.52 : 0.24}
          />
        ))}
      </g>

      <g aria-hidden="true">
        {renderedWorlds.map(({ centroid, index, projected }) => {
          const color = colors?.[index] ?? 'var(--rq-retrieval)'
          return (
            <circle
              key={`centroid-${centroid.worldId}`}
              cx={C + projected.x * R}
              cy={C + projected.y * R}
              r={2.7}
              fill={color}
              opacity={projected.depth >= 0 ? 0.92 : 0.38}
            />
          )
        })}
      </g>

      {renderedWorlds.map(({ centroid, index, labelX, labelY }) => {
        const label = labels[index] ?? centroid.worldId
        const color = colors?.[index] ?? 'var(--rq-retrieval)'
        const weight = Math.max(0, Math.min(1, weights?.[index] ?? 0))
        const lines = globeLabelLines(label)
        const radius = 4.2 + weight * 2.2
        const isFocused = focusedWorldId === centroid.worldId
        return (
          <a
            key={centroid.worldId}
            href={`/world/${centroid.worldId}`}
            tabIndex={0}
            aria-label={`Open world: ${label}`}
            onFocus={() => setFocusedWorldId(centroid.worldId)}
            onBlur={() => setFocusedWorldId((current) => current === centroid.worldId ? null : current)}
          >
            <g transform={`translate(${labelX} ${labelY})`}>
              <circle r={WORLD_LABEL_TARGET_RADIUS} fill="transparent" pointerEvents="all" />
              {weight > 0 && <circle r={radius + 3} fill={color} opacity={0.15 + weight * 0.13} />}
              <circle r={radius} fill={color} stroke="var(--rq-on-accent)" strokeWidth={1} />
              <text
                textAnchor="middle"
                fontSize={7}
                fontFamily="var(--font-code)"
                fontWeight={700}
                fill="var(--rq-text-hi)"
                stroke="var(--rq-base)"
                strokeWidth={2.5}
                paintOrder="stroke"
              >
                {lines.map((line, lineIndex) => (
                  <tspan key={lineIndex} x={0} y={labelLineY(lineIndex, lines.length)}>
                    {line}
                  </tspan>
                ))}
              </text>
              {isFocused && (
                <text
                  x={0}
                  y={WORLD_LABEL_TARGET_RADIUS + 3}
                  textAnchor="middle"
                  fontSize={6}
                  fontFamily="var(--font-code)"
                  fill="var(--rq-text-hi)"
                  stroke="var(--rq-base)"
                  strokeWidth={2.5}
                  paintOrder="stroke"
                >
                  {String(index + 1).padStart(2, '0')} · {label}
                </text>
              )}
              {isFocused && <circle r={WORLD_LABEL_TARGET_RADIUS - 1} fill="none" stroke="var(--rq-text-hi)" strokeWidth={1.5} />}
            </g>
          </a>
        )
      })}
    </svg>
  )
}

function project(point: Vec3, angle: number): { x: number; y: number; depth: number } {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const x = point[0] * cosine - point[2] * sine
  const z = point[0] * sine + point[2] * cosine
  return { x, y: -point[1], depth: z }
}

function globeLabelLines(label: string): string[] {
  const words = label.split(/\s+/)
  const chunks = words.flatMap((word) =>
    word.length > 16 && word.includes('-')
      ? word.split('-').flatMap((part, index, all) => index < all.length - 1 ? [`${part}-`] : [part])
      : [word],
  )
  const lines: string[] = []
  for (const word of chunks) {
    const previous = lines.at(-1)
    if (previous && `${previous} ${word}`.length <= 16) lines[lines.length - 1] = `${previous} ${word}`
    else lines.push(word)
  }
  return lines
}

function labelLineY(index: number, lineCount: number): number {
  return (index - (lineCount - 1) / 2) * 8
}
