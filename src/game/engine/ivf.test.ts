import { describe, expect, it } from 'vitest'
import { quantize } from './retrieval/dense'
import { buildIvfIndex, ivfNeighborRecallAtK, searchIvf } from './ivf'

const docs = [
  { id: 'a1', vector: [1, 0] },
  { id: 'a2', vector: [1, 0.1] },
  { id: 'b1', vector: [2, 0] },
  { id: 'b2', vector: [2, 0.1] },
]

describe('browser IVF index', () => {
  it('builds deterministic k-means lists and recovers exact neighbors as more lists are probed', () => {
    const index = buildIvfIndex(docs, 2)
    expect(index.centroids).toHaveLength(2)
    expect(index.assignments).toHaveLength(docs.length)
    expect(buildIvfIndex(docs, 2).assignments).toEqual(index.assignments)

    const query = [1, 0]
    expect(searchIvf(index, query, 1, 1).map((hit) => hit.id)).toEqual(['a1'])
    expect(ivfNeighborRecallAtK(index, query, 1, 1)).toBe(0)
    expect(searchIvf(index, query, 2, 1).map((hit) => hit.id)).toEqual(['b1'])
    expect(ivfNeighborRecallAtK(index, query, 2, 1)).toBe(1)
  })

  it('accepts the corpus quantized-vector representation', () => {
    const quantized = docs.map((doc) => ({ id: doc.id, vector: quantize(doc.vector) }))
    const index = buildIvfIndex(quantized, 2)
    expect(searchIvf(index, quantize([1, 0]), 2, 1)[0]?.id).toBe('b1')
  })

  it('rejects inconsistent dimensions and invalid probe counts', () => {
    expect(() => buildIvfIndex([...docs, { id: 'bad', vector: [1] }], 2)).toThrow(/dimension/i)
    const index = buildIvfIndex(docs, 2)
    expect(() => searchIvf(index, [1, 0], 0, 1)).toThrow(/probe/i)
  })
})
