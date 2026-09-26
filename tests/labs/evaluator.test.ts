import { describe, expect, it } from 'vitest'
import { evaluateLab } from '../../src/game/engine/labs/evaluate'
import { labDefinitionSchema } from '../../src/content/labs/schema'
import type { CorpusBundle, RecordedAnswer, VerifiedClaim } from '../../src/game/data/corpusStore'

const lab = labDefinitionSchema.parse({
  id: 'test.d1.lab', worldId: 'rag-basics', depth: 1, kind: 'tune',
  title: 'Find the source', brief: 'Use the corpus to find the page that answers the question.',
  controls: [{ id: 'topK', label: 'Pages', options: [{ value: 1, label: 'One' }, { value: 2, label: 'Two' }] }],
  defaults: { topK: 1 }, queryIds: ['q-001'],
  goals: [{ metric: 'recallAtK', op: 'gte', value: 1, label: 'Find the gold page', evidence: 'measured' }],
  taughtTerms: [], scoreColumns: ['keywordScore'], resultViews: ['rankedDocuments'],
  hints: [], successCopy: 'You found the page.', reveals: [],
})

function makeBundle(options: { answer?: RecordedAnswer; claims?: readonly VerifiedClaim[] } = {}): CorpusBundle {
  const query = {
    id: 'q-001', text: 'What does ERR-2041 mean?', type: 'keyword' as const,
    userRole: 'public' as const, goldDocIds: ['api-err-2041'], goldAnchors: ['ERR-2041 means the request body failed validation.'],
    vector: [1, 0],
  }
  const document = {
    id: 'api-err-2041', title: 'ERR-2041', type: 'api', version: '1', updatedAt: '2026-01-01', acl: 'public' as const,
    text: 'ERR-2041 means the request body failed validation.',
  }
  const chunkRef = { id: 'chunk-1', docId: document.id, configId: 'tokens-512-o0', ordinal: 0, startToken: 0, endToken: 7 }
  return {
    configId: 'tokens-512-o0',
    data: {
      documents: [{ id: 'chunk-1', text: document.text, acl: 'public', vector: [1, 0] }],
      queries: new Map([[query.id, query]]),
    },
    queries: new Map([[query.id, query]]),
    goldChunks: new Map([[query.id, new Set(['chunk-1'])]]),
    documents: new Map([[document.id, document]]),
    chunkRefs: new Map([[chunkRef.id, chunkRef]]),
    recordedVariants: new Map(), variantVectors: new Map(),
    recordedAnswers: new Map(options.answer ? [[options.answer.id, options.answer]] : []),
    claimsByRecord: new Map(options.answer && options.claims ? [[options.answer.id, options.claims]] : []),
  }
}

function queryModeLab(overrides: Record<string, unknown> = {}) {
  return labDefinitionSchema.parse({
    ...lab,
    controls: [
      { id: 'topK', label: 'Pages', options: [{ value: 1, label: 'One' }, { value: 2, label: 'Two' }] },
      { id: 'queryMode', label: 'Answer record', options: [{ value: 'raw', label: 'Search only' }, { value: 'closed_book', label: 'Closed book' }, { value: 'grounded_good', label: 'Grounded answer' }] },
      { id: 'citeRequired', label: 'Citation rule', options: [{ value: false, label: 'Optional' }, { value: true, label: 'Required' }] },
    ],
    defaults: { topK: 1, queryMode: 'raw', citeRequired: false },
    ...overrides,
  })
}

function recordedAnswer(task: string, contextDocIds: string[], text: string, contextOrderVariant?: string): RecordedAnswer {
  return {
    id: `${task}:q-001:baseline`,
    task,
    queryId: 'q-001',
    input: {
      query: 'What does ERR-2041 mean?',
      context: contextDocIds.map((docId) => ({
        docId,
        title: docId,
        text: 'ERR-2041 means the request body failed validation.',
        acl: 'public',
      })),
      ...(contextOrderVariant ? { contextOrderVariant } : {}),
    },
    output: { text },
    provenance: { provider: 'gemini', model: 'test-model', date: '2026-09-26', promptTemplateId: 'grounded-answer-v1', temperature: 0.4 },
  }
}

describe('evaluateLab', () => {
  it('measures retrieval against the selected corpus bundle and evaluates authored goals', () => {
    const result = evaluateLab({ lab, controls: { topK: 1 }, queryId: 'q-001', bundle: makeBundle() })
    expect(result.availability.status).toBe('ready')
    expect(result.metrics.recallAtK).toBe(1)
    expect(result.metricEvidence.recallAtK?.origin).toBe('measured')
    expect(result.goals).toMatchObject([{ metric: 'recallAtK', actual: 1, available: true, passed: true }])
    expect(result.allGoalsMet).toBe(true)
    expect(result.hits[0]).toMatchObject({ id: 'chunk-1', docId: 'api-err-2041', title: 'ERR-2041' })
    expect(result.hits[0]).not.toHaveProperty('isGold')
  })

  it('reports the measured one-based rank of the first retrieved gold chunk and omits it when absent', () => {
    const bundle = makeBundle()
    const ranked = evaluateLab({ lab, controls: { topK: 1 }, queryId: 'q-001', bundle })
    expect(ranked.activeMetrics.firstGoldRank).toBe(1)
    expect(ranked.activeMetricEvidence.firstGoldRank).toMatchObject({ origin: 'measured', source: 'Labeled relevant passages' })

    const missingGoldBundle: CorpusBundle = {
      ...bundle,
      goldChunks: new Map([['q-001', new Set(['not-retrieved'])]]),
    }
    const absent = evaluateLab({ lab, controls: { topK: 1 }, queryId: 'q-001', bundle: missingGoldBundle })
    expect(absent.activeMetrics.firstGoldRank).toBeUndefined()
    expect(absent.activeMetricEvidence.firstGoldRank).toBeUndefined()
    expect(absent.activeMetrics.firstGoldContextRank).toBeUndefined()
  })

  it('measures the first gold hit after context ordering without changing the retrieval rank', () => {
    const base = makeBundle()
    const otherDocument = {
      id: 'roadmap', title: 'Product roadmap', type: 'faq', version: '1', updatedAt: '2026-02-01', acl: 'public' as const,
      text: 'The roadmap lists upcoming release milestones and product updates.',
    }
    const otherChunk = { id: 'chunk-2', text: otherDocument.text, acl: 'public', vector: [0, 1] }
    const bundle: CorpusBundle = {
      ...base,
      data: { ...base.data, documents: [...base.data.documents, otherChunk] },
      documents: new Map([...base.documents, [otherDocument.id, otherDocument]]),
      chunkRefs: new Map([...base.chunkRefs, [otherChunk.id, { id: otherChunk.id, docId: otherDocument.id, configId: base.configId, ordinal: 0, startToken: 0, endToken: 9 }]]),
    }
    const orderLab = labDefinitionSchema.parse({
      ...lab,
      controls: [
        ...lab.controls,
        { id: 'contextOrder', label: 'Context order', options: [{ value: 'ranked', label: 'Best match first' }, { value: 'reverse', label: 'Reverse order' }] },
      ],
      defaults: { topK: 2, contextOrder: 'ranked' },
    })

    const ranked = evaluateLab({ lab: orderLab, controls: { topK: 2, contextOrder: 'ranked' }, queryId: 'q-001', bundle })
    const reversed = evaluateLab({ lab: orderLab, controls: { topK: 2, contextOrder: 'reverse' }, queryId: 'q-001', bundle })

    expect(ranked.activeMetrics.firstGoldRank).toBe(1)
    expect(reversed.activeMetrics.firstGoldRank).toBe(1)
    expect(ranked.activeMetrics.firstGoldContextRank).toBe(1)
    expect(reversed.activeMetrics.firstGoldContextRank).toBe(2)
    expect(reversed.activeMetricEvidence.firstGoldContextRank).toMatchObject({ origin: 'measured', source: 'Selected context order' })
  })

  it('makes gold markers available only after Ship', () => {
    const result = evaluateLab({ lab, controls: { topK: 1 }, queryId: 'q-001', bundle: makeBundle(), options: { revealGold: true } })
    expect(result.hits[0]?.isGold).toBe(true)
  })

  it('does not silently use a different chunk preset from the selected controls', () => {
    const result = evaluateLab({ lab, controls: { topK: 1, chunkPreset: 'tokens-128-o0' }, queryId: 'q-001', bundle: makeBundle() })
    expect(result.availability.status).toBe('unavailable')
    expect(result.availability.reason).toMatch(/tokens-128-o0/)
    expect(result.allGoalsMet).toBe(false)
  })

  it('rejects a control value outside the authored finite options', () => {
    const result = evaluateLab({ lab, controls: { topK: 9 }, queryId: 'q-001', bundle: makeBundle() })
    expect(result.availability.status).toBe('unavailable')
    expect(result.availability.reason).toMatch(/topK/)
  })

  it('separates retrieval-only results from exact recorded answer inputs', () => {
    const answer = recordedAnswer('closed_book', [], 'I do not know what ERR-2041 means.')
    const result = evaluateLab({
      lab: queryModeLab(), controls: { topK: 1, queryMode: 'closed_book', citeRequired: false }, queryId: 'q-001',
      bundle: makeBundle({ answer, claims: [{ id: 'c1', claim: 'I do not know what ERR-2041 means.', verifiedLabel: 'unsupported', supportAnchor: null, confidentUnsupported: false }] }),
    })
    expect(result.answer).toMatchObject({ recordId: answer.id, contextDocIds: [], text: answer.output.text })
    expect(result.activeMetrics.recordedContextCount).toBe(0)
    expect(result.activeMetrics.abstained).toBe(true)
    expect(result.activeMetricEvidence.abstained?.origin).toBe('derived')
    expect(result.activeMetrics.retrievedCount).toBe(1)
    expect(result.activeMetrics.citationRequirementMet).toBe(true)
  })

  it('evaluates a real citation requirement against exact recorded output and claim evidence', () => {
    const answer = recordedAnswer('grounded_good', ['api-err-2041'], 'ERR-2041 means validation failed [api-err-2041].')
    const claim: VerifiedClaim = {
      id: 'c1', claim: 'ERR-2041 means the request body failed validation.', verifiedLabel: 'supported',
      supportAnchor: 'ERR-2041 means the request body failed validation.', confidentUnsupported: false,
    }
    const result = evaluateLab({
      lab: queryModeLab(), controls: { topK: 1, queryMode: 'grounded_good', citeRequired: true }, queryId: 'q-001',
      bundle: makeBundle({ answer, claims: [claim] }),
    })
    expect(result.answer?.contextDocIds).toEqual(['api-err-2041'])
    expect(result.activeMetrics.recordedContextCount).toBe(1)
    expect(result.activeMetrics.citationCoverage).toBe(1)
    expect(result.activeMetrics.citationRequirementMet).toBe(true)
    expect(result.activeMetricEvidence.citationRequirementMet?.origin).toBe('derived')
  })

  it('does not report answer-dependent metrics in raw retrieval mode', () => {
    const result = evaluateLab({ lab: queryModeLab(), controls: { topK: 1, queryMode: 'raw', citeRequired: true }, queryId: 'q-001', bundle: makeBundle() })
    expect(result.activeMetrics.recordedContextCount).toBeUndefined()
    expect(result.activeMetrics.abstained).toBeUndefined()
    expect(result.activeMetrics.citationRequirementMet).toBeUndefined()
  })

  it('applies the real context token budget before counting retained gold anchors', () => {
    const budgetLab = labDefinitionSchema.parse({
      ...lab,
      controls: [
        ...lab.controls,
        { id: 'contextBudget', label: 'Context budget', options: [{ value: 1, label: 'One token' }, { value: 20, label: 'Full chunk' }] },
      ],
      defaults: { topK: 1, contextBudget: 1 },
    })
    const result = evaluateLab({ lab: budgetLab, controls: { topK: 1, contextBudget: 1 }, queryId: 'q-001', bundle: makeBundle() })
    expect(result.hits[0]?.includedTokens).toBe(1)
    expect(result.hits[0]?.includedText).toBe('ERR-2041')
    expect(result.activeMetrics.goldHitCount).toBe(0)
  })

  it('aggregates goals over all authored queries while keeping the selected query active', () => {
    const single = makeBundle()
    const q1 = single.queries.get('q-001')!
    const q2 = { ...q1, id: 'q-002', text: 'Explain ERR-2041.' }
    const bundle: CorpusBundle = {
      ...single,
      data: { ...single.data, queries: new Map([[q1.id, q1], [q2.id, q2]]) },
      queries: new Map([[q1.id, q1], [q2.id, q2]]),
      goldChunks: new Map([[q1.id, new Set(['chunk-1'])], [q2.id, new Set(['chunk-1'])]]),
    }
    const multiQueryLab = labDefinitionSchema.parse({ ...lab, queryIds: ['q-001', 'q-002'] })
    const result = evaluateLab({ lab: multiQueryLab, controls: { topK: 1 }, queryId: 'q-002', bundle })
    expect(result.metrics.recallAtK).toBe(1)
    expect(result.metrics.retrievedCount).toBe(2)
    expect(result.metricEvidence.recallAtK?.detail).toContain('2 authored queries')
    expect(result.queryId).toBe('q-002')
    expect(result.activeMetrics.retrievedCount).toBe(1)
  })

  it('selects the exact answer record matching the selected recorded context order', () => {
    const first = recordedAnswer('grounded_good', ['api-err-2041'], 'First ordering', 'eligibility_first')
    const second = {
      ...recordedAnswer('grounded_good', ['api-err-2041'], 'Second ordering', 'schedule_first'),
      id: 'grounded_good:q-001:order-schedule_first:baseline',
    }
    const single = makeBundle()
    const bundle: CorpusBundle = {
      ...single,
      recordedAnswers: new Map([[first.id, first], [second.id, second]]),
    }
    const orderLab = labDefinitionSchema.parse({
      ...lab,
      controls: [
        ...lab.controls,
        { id: 'queryMode', label: 'Answer record', options: [{ value: 'raw', label: 'Search only' }, { value: 'grounded_good', label: 'Grounded answer' }] },
        { id: 'contextOrder', label: 'Context order', options: [
          { value: 'eligibility_first', label: 'Eligibility first' },
          { value: 'schedule_first', label: 'Schedule first' },
          { value: 'policy_first', label: 'Policy first' },
        ] },
      ],
      defaults: { topK: 1, queryMode: 'raw', contextOrder: 'eligibility_first' },
    })
    const result = evaluateLab({ lab: orderLab, controls: { topK: 1, queryMode: 'grounded_good', contextOrder: 'schedule_first' }, queryId: 'q-001', bundle })
    expect(result.answer).toMatchObject({ recordId: second.id, text: 'Second ordering' })
  })

  it('cannot ship a recorded-answer comparison when the selected order has no matching record', () => {
    const first = recordedAnswer('grounded_good', ['api-err-2041'], 'First ordering', 'eligibility_first')
    const orderLab = labDefinitionSchema.parse({
      ...lab,
      controls: [
        ...lab.controls,
        { id: 'queryMode', label: 'Answer record', options: [{ value: 'raw', label: 'Search only' }, { value: 'grounded_good', label: 'Grounded answer' }] },
        { id: 'contextOrder', label: 'Context order', options: [
          { value: 'eligibility_first', label: 'Eligibility first' },
          { value: 'schedule_first', label: 'Schedule first' },
        ] },
      ],
      defaults: { topK: 1, queryMode: 'raw', contextOrder: 'eligibility_first' },
      resultViews: ['rankedDocuments', 'recordedAnswer'],
    })
    const result = evaluateLab({
      lab: orderLab,
      controls: { topK: 1, queryMode: 'grounded_good', contextOrder: 'schedule_first' },
      queryId: 'q-001',
      bundle: makeBundle({ answer: first }),
    })
    expect(result.availability.status).toBe('unavailable')
    expect(result.availability.reason).toMatch(/matching recorded.*order/i)
    expect(result.allGoalsMet).toBe(false)
  })

  it('reports needed-source position from the exact recorded answer input', () => {
    const answer = recordedAnswer('grounded_good', ['other-policy', 'api-err-2041'], 'The answer cites ERR-2041.')
    const result = evaluateLab({
      lab: queryModeLab(),
      controls: { topK: 1, queryMode: 'grounded_good', citeRequired: false },
      queryId: 'q-001',
      bundle: makeBundle({ answer }),
    })
    expect(result.activeMetrics.firstGoldRecordedContextRank).toBe(2)
    expect(result.activeMetricEvidence.firstGoldRecordedContextRank).toMatchObject({
      origin: 'recorded',
      source: `Recorded input ${answer.id}`,
    })
  })
})
