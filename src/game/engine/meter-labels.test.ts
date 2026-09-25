import { describe, expect, it } from 'vitest'
import { formatMeterValue, meterCopy, meterHint, meterStartNote, scenarioCoach, SCENARIO_BASE } from './meter-labels'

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

  it('teach-first worlds omit /1k on cost; later worlds keep it', () => {
    expect(formatMeterValue('cost', SCENARIO_BASE, 'rag-basics').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'chunking').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'embeddings').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'vector-search').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'hybrid-rrf').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'reranking').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'query-rewrite').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'eval-metrics').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'faithfulness').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'context-eng').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'agentic-rag').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'production').text).toBe('$1.00')
    expect(formatMeterValue('cost', SCENARIO_BASE, 'unconverted-lab').text).toBe('$1.00/1k')
  })

  it('later worlds keep a short choose-a-change coach', () => {
    const coach = scenarioCoach('unconverted-lab', 1)
    expect(coach.length).toBeGreaterThan(8)
    expect(coach).not.toMatch(/watch the meters/i)
  })

  it('rag-basics L3: named Recall@k / Faithfulness only, with starting-score coach', () => {
    const meters = meterCopy('rag-basics', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(meters.every((m) => m.better === 'higher')).toBe(true)
    const coach = scenarioCoach('rag-basics', 3)
    expect(coach).toMatch(/55%/)
    expect(coach).toMatch(/60%/)
    expect(coach).toMatch(/higher is better/i)
    expect(coach).not.toMatch(/meter|ragas/i)
    expect(meterStartNote('rag-basics', 3)).toMatch(/starting/i)
    expect(meterHint('rag-basics', 3, 'recall')).toMatch(/needed page/i)
    expect(meterHint('rag-basics', 3, 'faithfulness')).toMatch(/stay/i)
  })

  it('rag-basics L4–5: Speed / Cost after teaching, with which-way-is-good copy', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('rag-basics', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(meters.find((m) => m.key === 'latency')?.better).toBe('lower')
      expect(meters.find((m) => m.key === 'cost')?.better).toBe('lower')
      const coach = scenarioCoach('rag-basics', depth)
      expect(coach).toMatch(/55%/)
      expect(coach).toMatch(/0\.9s/)
      expect(coach).toMatch(/higher is better/i)
      expect(coach).toMatch(/lower is better/i)
      expect(coach).not.toMatch(/meter|ragas|1k/i)
      expect(meterStartNote('rag-basics', depth)).toMatch(/wait|bill|paid/i)
      expect(meterHint('rag-basics', depth, 'latency')).toMatch(/lower is better/i)
      expect(meterHint('rag-basics', depth, 'cost')).toMatch(/lower is better/i)
    }
  })

  it('chunking L1–2: two plain piece dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('chunking', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right piece', 'Stuck to the piece'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(scenarioCoach('chunking', depth)).toMatch(/55%/)
      expect(scenarioCoach('chunking', depth)).toMatch(/higher is better/i)
      expect(meterStartNote('chunking', depth)).toMatch(/chunk/i)
    }
  })

  it('chunking L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('chunking', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(scenarioCoach('chunking', 3)).toMatch(/needed chunk/i)
    expect(meterStartNote('chunking', 3)).toMatch(/starting/i)
  })

  it('embeddings L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('embeddings', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(scenarioCoach('embeddings', depth)).toMatch(/55%/)
      expect(scenarioCoach('embeddings', depth)).toMatch(/higher is better/i)
      expect(meterStartNote('embeddings', depth)).toMatch(/meaning/i)
    }
  })

  it('embeddings L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('embeddings', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(scenarioCoach('embeddings', 3)).toMatch(/needed document/i)
    expect(meterStartNote('embeddings', 3)).toMatch(/starting/i)
  })

  it('embeddings L4–5: Speed / Cost after dimension teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('embeddings', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('embeddings', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('embeddings', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('embeddings', depth)).toMatch(/wait|list/i)
    }
  })

  it('vector-search L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('vector-search', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(scenarioCoach('vector-search', depth)).toMatch(/55%/)
      expect(scenarioCoach('vector-search', depth)).toMatch(/higher is better/i)
      expect(meterStartNote('vector-search', depth)).toMatch(/near/i)
    }
  })

  it('vector-search L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('vector-search', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(scenarioCoach('vector-search', 3)).toMatch(/needed document/i)
    expect(meterStartNote('vector-search', 3)).toMatch(/starting/i)
  })

  it('vector-search L4–5: Speed / Cost after filter teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('vector-search', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('vector-search', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('vector-search', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('vector-search', depth)).toMatch(/wait|compar/i)
    }
  })

  it('hybrid-rrf L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('hybrid-rrf', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(scenarioCoach('hybrid-rrf', depth)).toMatch(/55%/)
      expect(scenarioCoach('hybrid-rrf', depth)).toMatch(/higher is better/i)
      expect(meterStartNote('hybrid-rrf', depth)).toMatch(/list|keyword|meaning/i)
    }
  })

  it('hybrid-rrf L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('hybrid-rrf', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(scenarioCoach('hybrid-rrf', 3)).toMatch(/needed document/i)
    expect(meterStartNote('hybrid-rrf', 3)).toMatch(/starting/i)
  })

  it('hybrid-rrf L4–5: Speed / Cost after dual-lookup teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('hybrid-rrf', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('hybrid-rrf', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('hybrid-rrf', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('hybrid-rrf', depth)).toMatch(/wait|lookup|paid/i)
    }
  })

  it('reranking L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('reranking', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(scenarioCoach('reranking', depth)).toMatch(/55%/)
      expect(scenarioCoach('reranking', depth)).toMatch(/higher is better/i)
      expect(meterStartNote('reranking', depth)).toMatch(/shortlist/i)
    }
  })

  it('reranking L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('reranking', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(scenarioCoach('reranking', 3)).toMatch(/needed document/i)
    expect(meterStartNote('reranking', 3)).toMatch(/starting/i)
  })

  it('query-rewrite L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('query-rewrite', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(meters.some((m) => /recall/i.test(m.label))).toBe(false)
      expect(scenarioCoach('query-rewrite', depth)).toMatch(/55%/)
      expect(scenarioCoach('query-rewrite', depth)).toMatch(/higher is better/i)
      expect(meterStartNote('query-rewrite', depth)).toMatch(/restated ask|document/i)
    }
  })

  it('query-rewrite L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('query-rewrite', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(scenarioCoach('query-rewrite', 3)).toMatch(/needed document/i)
    expect(meterStartNote('query-rewrite', 3)).toMatch(/starting/i)
  })

  it('eval-metrics L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('eval-metrics', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(scenarioCoach('eval-metrics', depth)).toMatch(/55%/)
      expect(meterStartNote('eval-metrics', depth)).toMatch(/labeled query|document/i)
    }
  })

  it('eval-metrics L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('eval-metrics', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(meterStartNote('eval-metrics', 3)).toMatch(/gold document/i)
  })

  it('eval-metrics L4–5: Speed / Cost after live-signal teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('eval-metrics', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(scenarioCoach('eval-metrics', depth)).toMatch(/0\.9s/)
      expect(meterStartNote('eval-metrics', depth)).toMatch(/wait|live/i)
    }
  })

  it('query-rewrite L4–5: Speed / Cost after follow-up teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('query-rewrite', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('query-rewrite', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('query-rewrite', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('query-rewrite', depth)).toMatch(/wait|rewrite/i)
    }
  })

  it('reranking L4–5: Speed / Cost after skip teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('reranking', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('reranking', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('reranking', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('reranking', depth)).toMatch(/wait|pair/i)
    }
  })

  it('chunking L4–5: Speed / Cost after overlap teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('chunking', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('chunking', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('chunking', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('chunking', depth)).toMatch(/wait|copies/i)
    }
  })

  it('faithfulness L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('faithfulness', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(scenarioCoach('faithfulness', depth)).toMatch(/55%/)
      expect(meterStartNote('faithfulness', depth)).toMatch(/starting/i)
    }
  })

  it('faithfulness L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('faithfulness', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(meterStartNote('faithfulness', 3)).toMatch(/retrieved pile|making the cut/i)
  })

  it('faithfulness L4–5: Speed / Cost after judge teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('faithfulness', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('faithfulness', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('faithfulness', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('faithfulness', depth)).toMatch(/wait|judge/i)
    }
  })

  it('context-eng L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('context-eng', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(scenarioCoach('context-eng', depth)).toMatch(/55%/)
      expect(meterStartNote('context-eng', depth)).toMatch(/starting/i)
    }
  })

  it('context-eng L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('context-eng', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(meterStartNote('context-eng', 3)).toMatch(/actually saw|making the cut/i)
  })

  it('context-eng L4–5: Speed / Cost after order teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('context-eng', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('context-eng', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('context-eng', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('context-eng', depth)).toMatch(/wait|pack/i)
    }
  })

  it('agentic-rag L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('agentic-rag', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(scenarioCoach('agentic-rag', depth)).toMatch(/55%/)
      expect(meterStartNote('agentic-rag', depth)).toMatch(/starting/i)
    }
  })

  it('agentic-rag L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('agentic-rag', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(meterStartNote('agentic-rag', 3)).toMatch(/hops|making the cut/i)
  })

  it('agentic-rag L4–5: Speed / Cost after stop teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('agentic-rag', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('agentic-rag', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('agentic-rag', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('agentic-rag', depth)).toMatch(/wait|look/i)
    }
  })

  it('production L1–2: two plain document dials only', () => {
    for (const depth of [1, 2] as const) {
      const meters = meterCopy('production', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
      expect(meters.map((m) => m.label)).toEqual(['Found the right documents', 'Stuck to the documents'])
      expect(scenarioCoach('production', depth)).toMatch(/55%/)
      expect(meterStartNote('production', depth)).toMatch(/starting/i)
    }
  })

  it('production L3: named Recall@k / Faithfulness only', () => {
    const meters = meterCopy('production', 3)
    expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness'])
    expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness'])
    expect(meterStartNote('production', 3)).toMatch(/authorized|making the cut/i)
  })

  it('production L4–5: Speed / Cost after budget teaching', () => {
    for (const depth of [4, 5] as const) {
      const meters = meterCopy('production', depth)
      expect(meters.map((m) => m.key)).toEqual(['recall', 'faithfulness', 'latency', 'cost'])
      expect(meters.map((m) => m.label)).toEqual(['Recall@k', 'Faithfulness', 'Speed', 'Cost'])
      expect(scenarioCoach('production', depth)).toMatch(/0\.9s/)
      expect(scenarioCoach('production', depth)).toMatch(/lower is better/i)
      expect(meterStartNote('production', depth)).toMatch(/wait|paid/i)
    }
  })
})
