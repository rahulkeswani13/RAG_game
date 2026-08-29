import { describe, expect, it } from 'vitest'
import { meterCopy } from './meter-labels'

describe('meterCopy', () => {
  it('rag-basics L1–2: two plain dials only, no named recall', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('rag-basics', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right pages', 'Stuck to the pages'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(meters.some((m) => m.key === 'latency' || m.key === 'cost')).toBe(false)
    }
  })

  it('rag-basics L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('rag-basics', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
  })

  it('rag-basics L4–5: named two dials plus Speed / Cost after L4 teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('rag-basics', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
    }
  })

  it('chunking d1 keeps jargon labels including latency and cost', () => {
    const meters = meterCopy('chunking', 1)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
    expect(meters.map((m) => m.label)).toEqual(['recall@k', 'faithfulness', 'latency', 'cost'])
  })
})
