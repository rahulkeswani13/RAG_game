import { fieldProbePosition } from '../../game/engine/avatar'

/**
 * The player's avatar in the vector field: a signal probe.
 * Position math lives in the engine (avatar.ts); this file exports ONLY the
 * component (fast-refresh rule) — import `fieldProbePosition` from the engine.
 */
export function FieldProbe({ nodes, phase = 0 }: { nodes: Record<string, { depthsCleared?: unknown }>; phase?: number }) {
  const [x, y] = fieldProbePosition(nodes)
  return (
    <g
      data-testid="field-probe"
      transform={`translate(${x} ${y})`}
      style={{ transition: 'transform 700ms cubic-bezier(0.23, 1, 0.32, 1)' }}
    >
      {/* signal rings */}
      <circle r={22} fill="none" stroke="var(--rq-retrieval)" strokeWidth={0.8} opacity={0.5}>
        <animate attributeName="r" values="10;24;10" dur="2.8s" begin={`${phase}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.55;0;0.55" dur="2.8s" begin={`${phase}s`} repeatCount="indefinite" />
      </circle>
      <circle r={5.5} fill="var(--rq-retrieval)" stroke="var(--rq-on-accent)" strokeWidth={1.4} />
      <circle r={1.8} fill="#ffffff" opacity={0.9} />
      {/* crosshair ticks */}
      <path d="M -10 0 H -6 M 10 0 H 6 M 0 -10 V -6 M 0 10 V 6" stroke="var(--rq-retrieval)" strokeWidth={1} opacity={0.7} />
    </g>
  )
}
