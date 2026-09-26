import { pcaProject } from './pca'

export const MAX_GLOBE_POINTS = 400

export type GlobeKind = 'panel' | 'glossary'
export type GlobeVector = [number, number, number]

export interface EmbeddedGlobeItem {
  id: string
  worldId: string
  kind: GlobeKind
  label: string
  embedding: number[]
}

export interface GlobePoint {
  id: string
  worldId: string
  kind: GlobeKind
  label: string
  xyz: GlobeVector
}

export interface GlobeWorldCentroid {
  worldId: string
  xyz: GlobeVector
}

export interface GlobeData {
  model: string
  generatedAt: string
  points: GlobePoint[]
  worldCentroids: GlobeWorldCentroid[]
}

/** Project embedded course text to 3D, normalise it onto a sphere, and group world centres. */
export function createGlobeData(
  items: readonly EmbeddedGlobeItem[],
  expectedWorldIds: readonly string[],
  model: string,
  generatedAt = new Date().toISOString(),
): GlobeData {
  if (items.length > MAX_GLOBE_POINTS) throw new Error(`Globe supports at most ${MAX_GLOBE_POINTS} points`)
  if (items.length === 0) throw new Error('Globe requires at least one point')
  if (model.trim().length === 0) throw new Error('Globe model must be named')

  const ids = new Set<string>()
  for (const item of items) {
    if (ids.has(item.id)) throw new Error('Globe point ids must be unique')
    ids.add(item.id)
  }

  const expected = new Set(expectedWorldIds)
  if (expected.size !== expectedWorldIds.length) throw new Error('Expected world ids must be unique')
  for (const item of items) {
    if (!expected.has(item.worldId)) throw new Error(`Unexpected globe world "${item.worldId}"`)
  }
  const itemsByWorld = new Map<string, EmbeddedGlobeItem[]>()
  for (const worldId of expectedWorldIds) itemsByWorld.set(worldId, [])
  for (const item of items) itemsByWorld.get(item.worldId)!.push(item)
  for (const worldId of expectedWorldIds) {
    if (itemsByWorld.get(worldId)!.length === 0) throw new Error(`World "${worldId}" has no globe points`)
  }

  const width = items[0]!.embedding.length
  if (width < 3) throw new Error('Globe embeddings must have at least three dimensions')
  for (const item of items) {
    if (item.embedding.length !== width || !item.embedding.every(Number.isFinite)) {
      throw new Error('Globe embeddings must be finite vectors of equal length')
    }
  }

  const scores = pcaProject(items.map(({ embedding }) => embedding), 3).scores
  const points = items.map((item, index) => ({
    id: item.id,
    worldId: item.worldId,
    kind: item.kind,
    label: item.label,
    xyz: normalize(scores[index]!, index, items.length),
  }))

  const worldCentroids = expectedWorldIds.map((worldId, index) => {
    const worldPoints = points.filter((point) => point.worldId === worldId)
    const mean = [0, 0, 0]
    for (const point of worldPoints) {
      mean[0]! += point.xyz[0]
      mean[1]! += point.xyz[1]
      mean[2]! += point.xyz[2]
    }
    mean[0]! /= worldPoints.length
    mean[1]! /= worldPoints.length
    mean[2]! /= worldPoints.length
    return { worldId, xyz: normalize(mean, index, expectedWorldIds.length) }
  })

  return { model, generatedAt, points, worldCentroids }
}

function normalize(vector: readonly number[], index: number, count: number): GlobeVector {
  const x = vector[0] ?? 0
  const y = vector[1] ?? 0
  const z = vector[2] ?? 0
  const length = Math.hypot(x, y, z)
  if (length <= 1e-12) return fallbackDirection(index, count)
  return [x / length, y / length, z / length]
}

/** Stable fallback used only for a zero PCA vector or exactly cancelling centroid. */
function fallbackDirection(index: number, count: number): GlobeVector {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  const y = 1 - ((index + 0.5) / Math.max(count, 1)) * 2
  const radius = Math.sqrt(Math.max(0, 1 - y * y))
  const angle = goldenAngle * index
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius]
}
