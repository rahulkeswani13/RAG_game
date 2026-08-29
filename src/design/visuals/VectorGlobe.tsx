import { useEffect, useMemo, useRef, useState } from 'react'
import { globeProbeDirection, type NodeProgress, type Vec3 } from '../../game/engine/avatar'

/**
 * VectorGlobe — the 12 RAG lab clusters living on a rotating embedding sphere.
 *
 * Real 3D: Fibonacci-lattice cluster placement, Y-axis rotation, orthographic
 * projection, depth-sorted rendering. Draggable to spin (inertia included),
 * auto-rotation pauses under prefers-reduced-motion. Pure SVG — no WebGL, no
 * dependencies, ~2kb of math.
 */

export interface GlobeNode {
  id: string
  label: string
  colorVar: string
  /** mastery weight 0..1 — scales dot size */
  w?: number
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** Deterministic Fibonacci-sphere point for index i of n. */
function spherePoint(i: number, n: number): [number, number, number] {
  const y = 1 - ((i + 0.5) / n) * 2
  const r = Math.sqrt(Math.max(0, 1 - y * y))
  const θ = GOLDEN * i
  return [Math.cos(θ) * r, y, Math.sin(θ) * r]
}

function project(p: [number, number, number], angle: number): { x: number; y: number; depth: number } {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const x = p[0] * cos - p[2] * sin
  const z = p[0] * sin + p[2] * cos
  return { x, y: -p[1], depth: z }
}

// seeded PRNG so document stars don't reshuffle between renders
function mulberry(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function VectorGlobe({
  labels,
  colors,
  weights,
  ids,
  nodes,
  size = 380,
}: {
  /** 12 display labels in world order */
  labels: string[]
  /** parallel array of CSS color vars, e.g. 'var(--rq-retrieval)' */
  colors?: string[]
  /** parallel array of mastery weights 0..1 */
  weights?: number[]
  /** parallel array of world ids in the same order — required for the probe */
  ids?: string[]
  /** raw progress records keyed by `<worldId>-core` — renders the probe avatar when given */
  nodes?: Record<string, NodeProgress>
  size?: number
}) {
  const n = Math.max(1, labels.length)
  const [angle, setAngle] = useState(0.6)
  const [grabbing, setGrabbing] = useState(false)
  const dragRef = useRef<{ lastX: number; vel: number } | null>(null)
  const rafRef = useRef<number>(0)

  const reduced = useMemo(
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false),
    [],
  )

  // auto-rotation + inertia
  useEffect(() => {
    let vel = 0.0035
    const tick = () => {
      const dragging = dragRef.current !== null
      if (!dragging) {
        // blend auto-spin back toward base speed, apply flick inertia
        const target = reduced ? 0 : 0.0035
        vel += (target - vel) * 0.02
        setAngle((a) => a + vel)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    if (!reduced || dragRef.current) rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [reduced])

  const R = 150
  const C = 190

  const clusters = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const [x, y, z] = spherePoint(i, n)
        return { x, y, z, label: labels[i] ?? '', colorVar: colors?.[i] ?? 'var(--rq-retrieval)', w: weights?.[i] ?? 0 }
      }),
    [labels, colors, weights, n],
  )

  // document stars — the "embedded chunks" dust inside the sphere
  const stars = useMemo(() => {
    const rnd = mulberry(20260822)
    return Array.from({ length: 90 }, () => {
      const u = rnd() * 2 - 1
      const t = rnd() * Math.PI * 2
      const r = 0.25 + rnd() * 0.72
      const s = Math.sqrt(1 - u * u)
      return [s * Math.cos(t) * r, u * r, s * Math.sin(t) * r] as [number, number, number]
    })
  }, [])

  // probe avatar — your position on the sphere: mastery-weighted centroid of
  // cluster directions, normalized to the unit surface (engine math)
  const probe = useMemo<Vec3 | null>(() => {
    if (!nodes || !ids || ids.length === 0) return null
    const positions: Record<string, Vec3> = {}
    for (let i = 0; i < n; i++) {
      if (ids[i]) {
        const [x, y, z] = spherePoint(i, n)
        positions[ids[i]] = [x, y, z]
      }
    }
    return globeProbeDirection(nodes, positions)
  }, [nodes, ids, n])

  // wireframe latitude rings
  const ringPaths = useMemo(() => {
    const paths: string[] = []
    const seg = 48
    for (const latDeg of [-52, -24, 24, 52]) {
      const φ = (latDeg * Math.PI) / 180
      let d = ''
      for (let i = 0; i <= seg; i++) {
        const θ = (i / seg) * Math.PI * 2
        const p: [number, number, number] = [Math.cos(φ) * Math.cos(θ), Math.sin(φ), Math.cos(φ) * Math.sin(θ)]
        const pr = project(p, angle)
        const px = C + pr.x * R
        const py = C + pr.y * R
        d += (i === 0 ? 'M' : 'L') + `${px.toFixed(1)} ${py.toFixed(1)} `
      }
      paths.push(d.trim())
    }
    return paths
  }, [angle])

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = { lastX: e.clientX, vel: 0 }
    setGrabbing(true)
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current
    if (!d) return
    const dx = e.clientX - d.lastX
    d.lastX = e.clientX
    if (dx !== 0) {
      const delta = dx * 0.006
      setAngle((a) => a + delta)
      d.vel = delta
    }
  }
  const onPointerUp = () => {
    const d = dragRef.current
    dragRef.current = null
    setGrabbing(false)
    if (d && Math.abs(d.vel) > 0.002) {
      // hand momentum back to the rAF loop
      const vel = d.vel
      let frames = 0
      const decay = () => {
        setAngle((a) => a + vel * Math.pow(0.94, frames))
        if (++frames < 60) requestAnimationFrame(decay)
      }
      requestAnimationFrame(decay)
    }
  }

  const rendered = clusters
    .map((c, i) => ({ c, i, pr: project([c.x, c.y, c.z], angle) }))
    .sort((a, b) => a.pr.depth - b.pr.depth)

  return (
    <svg
      viewBox="0 0 380 380"
      width={size}
      height={size}
      role="img"
      aria-label={`Embedding sphere with ${n} lab clusters. Drag to spin.`}
      style={{ touchAction: 'none', cursor: grabbing ? 'grabbing' : 'grab', maxWidth: '100%' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <defs>
        <radialGradient id="globe-shade" cx="38%" cy="32%" r="80%">
          <stop offset="0%" stopColor="var(--rq-raised)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id="globe-halo" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="var(--rq-retrieval)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--rq-retrieval)" stopOpacity="0.14" />
        </radialGradient>
      </defs>

      {/* halo + body */}
      <circle cx={C} cy={C} r={R + 16} fill="url(#globe-halo)" />
      <circle cx={C} cy={C} r={R} fill="url(#globe-shade)" stroke="var(--rq-line)" />

      {/* document-star dust */}
      {stars.map((s, i) => {
        const pr = project(s, angle)
        const front = pr.depth >= 0
        const op = front ? 0.14 + pr.depth * 0.22 : 0.04
        return <circle key={`st${i}`} cx={C + pr.x * R} cy={C + pr.y * R} r={front ? 1.1 : 0.8} fill="var(--rq-text-hi)" opacity={op} />
      })}

      {/* wireframe */}
      <g fill="none" stroke="var(--rq-text-hi)" strokeWidth={0.5}>
        {ringPaths.map((d, i) => (
          <path key={`rg${i}`} d={d} opacity={0.07} />
        ))}
        {/* equator */}
        <ellipse cx={C} cy={C} rx={R} ry={R * 0.18} opacity={0.08} />
      </g>

      {/* pipeline edge: connects consecutive labs across the sphere */}
      <g fill="none" stroke="var(--rq-retrieval)" strokeWidth={1}>
        {rendered.slice(0, -1).map(({ pr }, idx) => {
          const nxt = rendered[idx + 1]
          if (!nxt) return null
          const midDepth = (pr.depth + nxt.pr.depth) / 2
          return (
            <line
              key={`e${idx}`}
              x1={C + pr.x * R}
              y1={C + pr.y * R}
              x2={C + nxt.pr.x * R}
              y2={C + nxt.pr.y * R}
              opacity={midDepth >= 0 ? 0.34 : 0.07}
              strokeDasharray="2 3"
            />
          )
        })}
      </g>

      {/* clusters, depth-sorted */}
      {rendered.map(({ c, pr, i }) => {
        const front = pr.depth >= 0
        const scale = front ? 0.75 + pr.depth * 0.45 : 0.55
        const r = (4.2 + c.w * 4.5) * scale
        const op = front ? 0.95 : 0.28
        return (
          <g key={`c${i}`} transform={`translate(${C + pr.x * R} ${C + pr.y * R})`} opacity={op}>
            {front && c.w > 0 && <circle r={r + 7} fill={`var(${c.colorVar})`} opacity={0.18 + c.w * 0.14} />}
            <circle r={r} fill={`var(${c.colorVar})`} stroke="var(--rq-on-accent)" strokeWidth={front ? 1 : 0.5} />
            {front && (
              <text
                y={-r - 6}
                textAnchor="middle"
                fontSize={8}
                fontFamily="var(--font-code)"
                fontWeight={700}
                fill="var(--rq-text-hi)"
                opacity={0.85}
              >
                {String(i + 1).padStart(2, '0')} {c.label}
              </text>
            )}
          </g>
        )
      })}

      {/* you — the signal probe, drifting across the mastered clusters */}
      {probe &&
        (() => {
          const pr = project(probe, angle)
          const front = pr.depth >= 0
          return (
            <g data-testid="globe-probe" transform={`translate(${(C + pr.x * R).toFixed(1)} ${(C + pr.y * R).toFixed(1)})`} opacity={front ? 1 : 0.32}>
              <circle r={9} fill="none" stroke="var(--rq-retrieval)" strokeWidth={0.8} opacity={front ? 0.55 : 0.25}>
                {!reduced && <animate attributeName="r" values="5;13;5" dur="2.8s" repeatCount="indefinite" />}
              </circle>
              <circle r={4.6} fill="var(--rq-retrieval)" stroke="var(--rq-on-accent)" strokeWidth={1.3} />
              <circle r={1.6} fill="#ffffff" opacity={0.95} />
            </g>
          )
        })()}

      <text x={C} y={372} textAnchor="middle" fontSize={8.5} letterSpacing={2} fontFamily="var(--font-code)" fill="var(--rq-text-mid)">
        EMBEDDING SPHERE · DRAG TO SPIN
      </text>
    </svg>
  )
}
