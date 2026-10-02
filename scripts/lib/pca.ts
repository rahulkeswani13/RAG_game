/**
 * Column-centered PCA by power iteration.
 * Each component is a unit eigenvector of the sample covariance.
 * After a component is accepted, the covariance is deflated so the next
 * iteration finds a new axis. No external linear-algebra library.
 */

const MAX_ITERS = 200
const CONVERGED = 1e-12
const RESIDUAL_EIGEN = 1e-10
const SEED_COUNT = 4

interface Axis {
  vector: number[]
  value: number
}

export function pcaProject(
  matrix: number[][],
  dims: number,
): { components: number[][]; scores: number[][] } {
  const n = matrix.length
  if (n === 0 || !(dims > 0)) return { components: [], scores: [] }

  const width = matrix[0]!.length
  if (width === 0) return { components: [], scores: matrix.map(() => []) }
  for (let row = 1; row < n; row++) {
    if (matrix[row]!.length !== width) throw new Error('pcaProject expects a rectangular matrix')
  }

  const count = Math.min(Math.floor(dims), width)
  if (!(count > 0)) return { components: [], scores: matrix.map(() => []) }

  const means = new Array<number>(width).fill(0)
  for (const row of matrix) {
    for (let column = 0; column < width; column++) means[column] += row[column]!
  }
  for (let column = 0; column < width; column++) means[column] = means[column]! / n

  const centered = matrix.map((row) => row.map((value, column) => value - means[column]!))
  const cov = covariance(centered)
  const components: number[][] = []

  for (let index = 0; index < count; index++) {
    const axis = nextAxis(cov, components)
    components.push(axis.vector)
    deflate(cov, axis.vector, axis.value)
  }

  const scores = centered.map((row) => components.map((component) => dot(row, component)))
  return { components, scores }
}

function nextAxis(cov: number[][], previous: readonly number[][]): Axis {
  const width = cov.length
  const trace = diagonalSum(cov)
  let best: Axis | null = null

  if (trace > RESIDUAL_EIGEN) {
    for (let seed = 0; seed < SEED_COUNT; seed++) {
      const axis = iterate(cov, previous, seedVector(width, seed))
      if (best === null || axis.value > best.value) best = axis
      if (best.value >= trace * (1 - 1e-8)) break
    }
  }

  if (best === null || best.value <= RESIDUAL_EIGEN) {
    return { vector: orient(orthogonalBasis(width, previous)), value: 0 }
  }
  return { vector: best.vector.slice(), value: best.value }
}

function iterate(cov: number[][], previous: readonly number[][], seed: number[]): Axis {
  let vector = projectOut(seed, previous)
  let length = norm(vector)
  if (length <= 1e-15) {
    return { vector: orient(orthogonalBasis(cov.length, previous)), value: 0 }
  }
  vector = scale(vector, 1 / length)

  for (let iter = 0; iter < MAX_ITERS; iter++) {
    const image = projectOut(multiply(cov, vector), previous)
    const imageLength = norm(image)
    if (imageLength <= 1e-15) break
    const next = orient(scale(image, 1 / imageLength))
    const delta = norm(subtract(next, vector))
    vector = next
    if (delta <= CONVERGED) break
  }

  vector = projectOut(vector, previous)
  length = norm(vector)
  if (length <= 1e-15) {
    return { vector: orient(orthogonalBasis(cov.length, previous)), value: 0 }
  }
  vector = orient(scale(vector, 1 / length))
  return { vector, value: rayleigh(cov, vector) }
}

function seedVector(width: number, which: number): number[] {
  if (which === 0) return Array.from({ length: width }, (_, index) => index + 1)
  if (which === 1) {
    return Array.from({ length: width }, (_, index) => (index % 2 === 0 ? index + 1 : -(index + 1)))
  }
  let state = (10007 * (which + 1) + 13) >>> 0
  const seed = new Array<number>(width)
  for (let index = 0; index < width; index++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const centered = (state / 4294967296) * 2 - 1
    seed[index] = centered === 0 ? 0.37 : centered
  }
  return seed
}

function covariance(centered: number[][]): number[][] {
  const n = centered.length
  const width = centered[0]!.length
  const cov = Array.from({ length: width }, () => new Array<number>(width).fill(0))
  const denom = n > 1 ? n - 1 : 1
  for (const row of centered) {
    for (let left = 0; left < width; left++) {
      const value = row[left]!
      const covRow = cov[left]!
      for (let right = left; right < width; right++) covRow[right] += value * row[right]!
    }
  }
  for (let left = 0; left < width; left++) {
    const covRow = cov[left]!
    for (let right = left; right < width; right++) {
      const value = covRow[right]! / denom
      covRow[right] = value
      cov[right]![left] = value
    }
  }
  return cov
}

function deflate(cov: number[][], vector: number[], value: number): void {
  if (value === 0) return
  const width = vector.length
  for (let left = 0; left < width; left++) {
    const row = cov[left]!
    const factor = value * vector[left]!
    for (let right = 0; right < width; right++) row[right] -= factor * vector[right]!
  }
}

function orthogonalBasis(width: number, previous: readonly number[][]): number[] {
  for (let axis = 0; axis < width; axis++) {
    const basis = new Array<number>(width).fill(0)
    basis[axis] = 1
    const cleared = projectOut(basis, previous)
    const length = norm(cleared)
    if (length > 1e-10) return scale(cleared, 1 / length)
  }
  const fallback = new Array<number>(width).fill(0)
  fallback[0] = 1
  return fallback
}

function projectOut(vector: number[], previous: readonly number[][]): number[] {
  const out = vector.slice()
  for (const axis of previous) {
    const amount = dot(out, axis)
    for (let index = 0; index < out.length; index++) out[index] -= amount * axis[index]!
  }
  return out
}

function orient(vector: number[]): number[] {
  let pivot = 0
  let magnitude = Math.abs(vector[0] ?? 0)
  for (let index = 1; index < vector.length; index++) {
    const next = Math.abs(vector[index] ?? 0)
    if (next > magnitude) {
      magnitude = next
      pivot = index
    }
  }
  if ((vector[pivot] ?? 0) < 0) return vector.map((entry) => -entry)
  return vector.slice()
}

function multiply(matrix: number[][], vector: number[]): number[] {
  return matrix.map((row) => dot(row, vector))
}

function rayleigh(cov: number[][], vector: number[]): number {
  return dot(vector, multiply(cov, vector))
}

function diagonalSum(cov: number[][]): number {
  let sum = 0
  for (let index = 0; index < cov.length; index++) sum += cov[index]![index]!
  return sum
}

function dot(left: readonly number[], right: readonly number[]): number {
  let sum = 0
  for (let index = 0; index < left.length; index++) sum += left[index]! * right[index]!
  return sum
}

function norm(vector: readonly number[]): number {
  return Math.sqrt(dot(vector, vector))
}

function scale(vector: readonly number[], factor: number): number[] {
  return vector.map((entry) => entry * factor)
}

function subtract(left: readonly number[], right: readonly number[]): number[] {
  return left.map((entry, index) => entry - right[index]!)
}
