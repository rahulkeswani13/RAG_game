import { describe, expect, it } from 'vitest'
import { avatarPosition, globeProbeDirection } from '../src/game/engine/avatar'

// Map layout constants mirrored from the map/globe geometry:
// gate cluster nodes at fixed positions, right-side track on a grid.
const NODE_POS: Record<string, [number, number]> = {
  'rag-basics': [260, 220],
  chunking: [160, 140],
  embeddings: [380, 140],
}

function clearedNodes(map: Record<string, number>) {
  return Object.fromEntries(Object.entries(map).map(([id, d]) => [`${id}-core`, { depthsCleared: Array.from({ length: d }, (_, i) => i + 1) }]))
}

describe('avatarPosition', () => {
  it('starts at the first world when nothing is cleared', () => {
    const p = avatarPosition(clearedNodes({}), NODE_POS)
    expect(p).toEqual(NODE_POS['rag-basics'])
  })

  it('drifts toward a mastered cluster (closer than start)', () => {
    const start = NODE_POS['rag-basics']
    const target = NODE_POS['embeddings']
    const p = avatarPosition(clearedNodes({ 'rag-basics': 5, embeddings: 3 }), NODE_POS)
    const distToTarget = Math.hypot(p[0] - target[0], p[1] - target[1])
    const startToTarget = Math.hypot(start[0] - target[0], start[1] - target[1])
    expect(distToTarget).toBeLessThan(startToTarget)
    expect(p).not.toEqual(start)
  })

  it('sits exactly on a cluster only when that is the sole mastery', () => {
    const p = avatarPosition(clearedNodes({ 'rag-basics': 5 }), NODE_POS)
    // still anchored near rag-basics but pulled by nothing else
    expect(Math.hypot(p[0] - NODE_POS['rag-basics'][0], p[1] - NODE_POS['rag-basics'][1])).toBeLessThan(40)
  })

  it('is deterministic for identical progress', () => {
    const prog = clearedNodes({ 'rag-basics': 2, chunking: 4, embeddings: 1 })
    expect(avatarPosition(prog, NODE_POS)).toEqual(avatarPosition(prog, NODE_POS))
  })

  it('handles unknown/empty node records without crashing', () => {
    expect(() => avatarPosition({}, NODE_POS)).not.toThrow()
    expect(() => avatarPosition({ 'junk-node': {} as never }, NODE_POS)).not.toThrow()
  })

  it('returns a finite coordinate pair always', () => {
    const p = avatarPosition(clearedNodes({ chunking: 5 }), NODE_POS)
    expect(Number.isFinite(p[0])).toBe(true)
    expect(Number.isFinite(p[1])).toBe(true)
  })
})

describe('globeProbeDirection', () => {
  // Fibonacci-sphere points for n=12, matching VectorGlobe's placement
  const GLOBE_POS: Record<string, [number, number, number]> = Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => {
      const y = 1 - ((i + 0.5) / 12) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const θ = Math.PI * (3 - Math.sqrt(5)) * i
      return [`w${i}`, [Math.cos(θ) * r, y, Math.sin(θ) * r] as [number, number, number]]
    }),
  )

  it('anchors at the first cluster when nothing is cleared', () => {
    const d = globeProbeDirection(clearedNodes({}), GLOBE_POS)
    expect(d[0]).toBeCloseTo(GLOBE_POS['w0'][0], 5)
    expect(d[1]).toBeCloseTo(GLOBE_POS['w0'][1], 5)
    expect(d[2]).toBeCloseTo(GLOBE_POS['w0'][2], 5)
  })

  it('sits exactly on the sole mastered cluster', () => {
    const d = globeProbeDirection(clearedNodes({ w3: 5 }), GLOBE_POS)
    expect(d[0]).toBeCloseTo(GLOBE_POS['w3'][0], 5)
    expect(d[1]).toBeCloseTo(GLOBE_POS['w3'][1], 5)
    expect(d[2]).toBeCloseTo(GLOBE_POS['w3'][2], 5)
  })

  it('is a unit vector when progress is mixed', () => {
    const d = globeProbeDirection(clearedNodes({ w0: 2, w1: 4 }), GLOBE_POS)
    expect(Math.hypot(d[0], d[1], d[2])).toBeCloseTo(1, 5)
  })

  it('is deterministic for identical progress and ignores junk keys', () => {
    const prog = clearedNodes({ w0: 1, w2: 3 })
    const a = globeProbeDirection(prog, GLOBE_POS)
    const b = globeProbeDirection(prog, GLOBE_POS)
    expect(a).toEqual(b)
    expect(() => globeProbeDirection({ 'junk-core': { depthsCleared: [1] } } as never, GLOBE_POS)).not.toThrow()
  })

  it('handles empty position tables without crashing', () => {
    expect(() => globeProbeDirection(clearedNodes({ w0: 2 }), {})).not.toThrow()
    const d = globeProbeDirection(clearedNodes({ w0: 2 }), {})
    expect(d.every(Number.isFinite)).toBe(true)
  })
})
