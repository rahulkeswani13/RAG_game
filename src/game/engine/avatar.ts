/**
 * The probe avatar — the player's position in the vector field.
 *
 * Physics: every world cluster you have cleared depths in exerts an
 * attraction proportional to mastery (depths cleared ÷ 5). Your avatar is
 * the weighted centroid of those attractions, anchored to the entry node
 * when nothing is mastered. Pure function so both the SVG map and the 3D
 * globe can project it.
 */

export type Vec2 = [number, number]

export type Vec3 = [number, number, number]

export type NodeProgress = { depthsCleared?: unknown }

/** Extract a safe cleared-depth count from a raw persisted node record. */
export function clearedDepths(node: NodeProgress | undefined | null): number {
  const arr = (node as { depthsCleared?: unknown })?.depthsCleared
  if (!Array.isArray(arr)) return 0
  return arr.filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 1 && n <= 5).length
}

/** The 900×460 blueprint-map positions shared by map SVG and globe projection. */
export const FIELD_POSITIONS: Record<string, Vec2> = {
  'rag-basics': [260, 220],
  chunking: [160, 140],
  embeddings: [380, 140],
}

/** Probe position on the blueprint map, using the shared field geometry. */
export function fieldProbePosition(nodes: Record<string, NodeProgress>): Vec2 {
  return avatarPosition(nodes, FIELD_POSITIONS)
}

/**
 * Weighted centroid of mastered clusters.
 * @param nodes   progress record keyed by `<worldId>-core`
 * @param positions worldId → field position
 */
export function avatarPosition(nodes: Record<string, NodeProgress>, positions: Record<string, Vec2>): Vec2 {
  let wx = 0
  let wy = 0
  let wsum = 0

  for (const [key, node] of Object.entries(nodes ?? {})) {
    const worldId = key.replace(/-core$/, '')
    const pos = positions[worldId]
    if (!pos) continue
    const w = clearedDepths(node) / 5
    if (w <= 0) continue
    wx += pos[0] * w
    wy += pos[1] * w
    wsum += w
  }

  if (wsum === 0) {
    // anchor: first declared position, else origin
    const first = Object.values(positions)[0]
    return first ? ([...first] as Vec2) : [0, 0]
  }
  return [wx / wsum, wy / wsum]
}

/**
 * The probe on the embedding sphere: mastery-weighted centroid of cluster
 * directions, normalized to the unit sphere so it can be projected exactly
 * like a cluster. Anchored to the first declared position when nothing is
 * mastered; degenerate centroids (antipodal cancellation) renormalize to the
 * nearest declared position. Pure function — same contract as avatarPosition,
 * lifted one dimension.
 */
export function globeProbeDirection(nodes: Record<string, NodeProgress>, positions: Record<string, Vec3>): Vec3 {
  let dx = 0
  let dy = 0
  let dz = 0
  let wsum = 0

  for (const [key, node] of Object.entries(nodes ?? {})) {
    const worldId = key.replace(/-core$/, '')
    const pos = positions[worldId]
    if (!pos) continue
    const w = clearedDepths(node) / 5
    if (w <= 0) continue
    dx += pos[0] * w
    dy += pos[1] * w
    dz += pos[2] * w
    wsum += w
  }

  const first = Object.values(positions)[0] as Vec3 | undefined
  if (wsum === 0 || !first) return first ? [...first] : [1, 0, 0]

  // degenerate centroid (vectors cancel): fall back to the strongest mastered cluster
  const len = Math.hypot(dx, dy, dz)
  if (!Number.isFinite(len) || len < 1e-6) {
    let best: Vec3 | null = null
    let bestW = -1
    for (const [key, node] of Object.entries(nodes ?? {})) {
      const pos = positions[key.replace(/-core$/, '')]
      const w = clearedDepths(node) / 5
      if (pos && w > bestW) {
        bestW = w
        best = pos
      }
    }
    return best ? [...best] : [...first]
  }

  return [dx / len, dy / len, dz / len]
}
