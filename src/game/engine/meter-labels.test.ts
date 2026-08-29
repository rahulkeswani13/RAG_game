import { describe, expect, it } from 'vitest'
import { meterCopy, meterHint, meterStartNote, scenarioCoach } from './meter-labels'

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

  it('rag-basics L1–2 coach names the starting percents and says higher is better', () => {
    for (const depth of [1, 2] as const) {
      const coach = scenarioCoach('rag-basics', depth)
      expect(coach).toMatch(/55%/)
      expect(coach).toMatch(/60%/)
      expect(coach).toMatch(/higher is better/i)
      expect(coach).not.toMatch(/meter/i)
      expect(meterStartNote('rag-basics', depth)).toMatch(/starting/i)
      expect(meterHint('rag-basics', depth, 'recall')).toMatch(/page that actually answers/i)
      expect(meterHint('rag-basics', depth, 'faithfulness')).toMatch(/stay on those pages/i)
    }
  })

  it('later worlds keep a short choose-a-change coach', () => {
    const coach = scenarioCoach('chunking', 1)
    expect(coach.length).toBeGreaterThan(8)
    expect(coach).not.toMatch(/watch the meters/i)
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
