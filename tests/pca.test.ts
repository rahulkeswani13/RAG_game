import { describe, expect, it } from 'vitest'
import { pcaProject } from '../scripts/lib/pca'

const TOLERANCE = 1e-6

function expectClose(actual: readonly number[], expected: readonly number[]): void {
  expect(actual).toHaveLength(expected.length)
  for (let index = 0; index < expected.length; index++) {
    expect(Math.abs(actual[index]! - expected[index]!)).toBeLessThanOrEqual(TOLERANCE)
  }
}

describe('pcaProject', () => {
  it('recovers an axis when every other coordinate is exactly zero', () => {
    const matrix = [
      [1, 0, 0, 0, 0],
      [2, 0, 0, 0, 0],
      [4, 0, 0, 0, 0],
      [7, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [-3, 0, 0, 0, 0],
    ]
    const snapshot = matrix.map((row) => row.slice())
    const { components, scores } = pcaProject(matrix, 3)

    expect(matrix).toEqual(snapshot)
    expect(components).toHaveLength(3)
    expectClose(components[0]!, [1, 0, 0, 0, 0])
    expect(scores).toHaveLength(matrix.length)
    for (const row of scores) expect(row).toHaveLength(3)
    for (const component of components) expect(component).toHaveLength(5)

    const mean = matrix.reduce((sum, row) => sum + row[0]!, 0) / matrix.length
    const centered = matrix.map((row) => row[0]! - mean)
    expectClose(
      scores.map((row) => row[0]!),
      centered,
    )
    for (const row of scores) {
      expect(Math.abs(row[1]!)).toBeLessThanOrEqual(TOLERANCE)
      expect(Math.abs(row[2]!)).toBeLessThanOrEqual(TOLERANCE)
    }

    expect(pcaProject(matrix, 3)).toEqual({ components, scores })
  })

  it('deflates so the second component is the weaker axis', () => {
    const matrix = [
      [5, 0, 0],
      [-5, 0, 0],
      [3, 0, 0],
      [-3, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
    ]
    const { components, scores } = pcaProject(matrix, 3)

    expect(scores).toHaveLength(matrix.length)
    for (const row of scores) expect(row).toHaveLength(3)
    expectClose(components[0]!, [1, 0, 0])
    expectClose(components[1]!, [0, 1, 0])
    expectClose(components[2]!, [0, 0, 1])
    expect(pcaProject(matrix, 3)).toEqual({ components, scores })
  })

  it('recovers a diagonal direction rather than a coordinate axis', () => {
    const matrix = [
      [1, 1, 0],
      [2, 2, 0],
      [3, 3, 0],
      [0, 0, 0],
    ]
    const { components, scores } = pcaProject(matrix, 3)
    const unit = 1 / Math.sqrt(2)

    expect(scores).toHaveLength(matrix.length)
    for (const row of scores) expect(row).toHaveLength(3)
    expectClose(components[0]!, [unit, unit, 0])
    expect(pcaProject(matrix, 3)).toEqual({ components, scores })
  })
})
