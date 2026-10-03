import { dequantise, rankDense, type DenseDoc } from './retrieval/dense'
import type { DenseVectorInput, RankedHit } from './retrieval/types'

export interface IvfIndex {
  documents: readonly DenseDoc[]
  centroids: readonly Float32Array[]
  /** Document index → centroid index. */
  assignments: readonly number[]
  dimension: number
}

function floatVector(vector: DenseVectorInput): Float32Array {
  if (typeof vector === 'object' && vector !== null && 'values' in vector && 'scale' in vector) {
    return dequantise(vector)
  }
  const out = new Float32Array(vector.length)
  for (let index = 0; index < vector.length; index += 1) out[index] = vector[index] ?? 0
  return out
}

function distanceSquared(left: ArrayLike<number>, right: ArrayLike<number>): number {
  let result = 0
  for (let index = 0; index < left.length; index += 1) {
    const delta = (left[index] ?? 0) - (right[index] ?? 0)
    result += delta * delta
  }
  return result
}

function nearestCentroid(vector: Float32Array, centroids: readonly Float32Array[]): number {
  let nearest = 0
  let best = Number.POSITIVE_INFINITY
  for (let index = 0; index < centroids.length; index += 1) {
    const distance = distanceSquared(vector, centroids[index]!)
    if (distance < best) {
      best = distance
      nearest = index
    }
  }
  return nearest
}

/** Deterministic farthest-first seeds followed by k-means Lloyd iterations. */
export function buildIvfIndex(documents: readonly DenseDoc[], clusterCount: number, iterations = 8): IvfIndex {
  if (!Number.isInteger(clusterCount) || clusterCount < 1 || clusterCount > documents.length) {
    throw new Error('IVF cluster count must be between 1 and document count')
  }
  if (!Number.isInteger(iterations) || iterations < 1 || iterations > 100) throw new Error('Invalid IVF iteration count')
  const vectors = documents.map((document) => floatVector(document.vector))
  const dimension = vectors[0]?.length ?? 0
  if (dimension === 0 || vectors.some((vector) => vector.length !== dimension)) throw new Error('IVF vectors must have one nonzero dimension width')

  const seeds: Float32Array[] = [vectors[0]!.slice()]
  while (seeds.length < clusterCount) {
    let selected = 0
    let farthest = -1
    for (let index = 0; index < vectors.length; index += 1) {
      const nearestDistance = Math.min(...seeds.map((seed) => distanceSquared(vectors[index]!, seed)))
      if (nearestDistance > farthest) {
        selected = index
        farthest = nearestDistance
      }
    }
    seeds.push(vectors[selected]!.slice())
  }

  let centroids = seeds
  let assignments = new Array<number>(vectors.length).fill(-1)
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const nextAssignments = vectors.map((vector) => nearestCentroid(vector, centroids))
    const unchanged = nextAssignments.every((cluster, index) => cluster === assignments[index])
    assignments = nextAssignments
    const sums = Array.from({ length: clusterCount }, () => new Float32Array(dimension))
    const counts = new Array<number>(clusterCount).fill(0)
    for (let index = 0; index < vectors.length; index += 1) {
      const cluster = assignments[index]!
      counts[cluster] = (counts[cluster] ?? 0) + 1
      for (let d = 0; d < dimension; d += 1) sums[cluster]![d] = (sums[cluster]![d] ?? 0) + (vectors[index]![d] ?? 0)
    }
    centroids = sums.map((sum, cluster) => {
      const count = counts[cluster] ?? 0
      if (count === 0) return centroids[cluster]!.slice()
      for (let d = 0; d < dimension; d += 1) sum[d] = (sum[d] ?? 0) / count
      return sum
    })
    if (unchanged) break
  }
  return { documents, centroids, assignments, dimension }
}

/** Probe the nearest centroid lists, then rank those actual document vectors by dot product. */
export function searchIvf(index: IvfIndex, query: DenseVectorInput, probes: number, topK: number): RankedHit[] {
  return searchIvfDetailed(index, query, probes, topK).hits
}

/** Candidate work excludes centroid routing and the separate exact-reference scan. */
export function searchIvfDetailed(index: IvfIndex, query: DenseVectorInput, probes: number, topK: number): { hits: RankedHit[]; candidateCount: number; selectedGroups: number[] } {
  if (!Number.isInteger(probes) || probes < 1 || probes > index.centroids.length) throw new Error('Invalid IVF probe count')
  const vector = floatVector(query)
  if (vector.length !== index.dimension) throw new Error('IVF query dimension mismatch')
  const selected = new Set(index.centroids
    .map((centroid, cluster) => ({ cluster, distance: distanceSquared(vector, centroid) }))
    .sort((left, right) => left.distance - right.distance || left.cluster - right.cluster)
    .slice(0, probes)
    .map((entry) => entry.cluster))
  const candidates = index.documents.filter((_, documentIndex) => selected.has(index.assignments[documentIndex]!))
  return { hits: rankDense(candidates, query).slice(0, Number.isFinite(topK) ? Math.max(0, Math.floor(topK)) : 0), candidateCount: candidates.length, selectedGroups: [...selected] }
}

/** Neighbor recall against exact dense search on the same vectors; 1 means the probed result found every exact top-k neighbor. */
export function ivfNeighborRecallAtK(index: IvfIndex, query: DenseVectorInput, probes: number, topK: number): number {
  const k = Number.isFinite(topK) ? Math.max(0, Math.floor(topK)) : 0
  const exact = rankDense(index.documents, query).slice(0, k)
  if (exact.length === 0) return 0
  const found = new Set(searchIvf(index, query, probes, k).map((hit) => hit.id))
  return exact.filter((hit) => found.has(hit.id)).length / exact.length
}
