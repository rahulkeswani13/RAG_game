import { describe, expect, it } from 'vitest'
import { auditPhase2Item, auditPhase2Lesson, standInsInValues } from './phase2-quality'
import type { McqItem, Lesson, ScenarioItem, QueryLabItem } from './schema'

const metrics = { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 }

const mcq: McqItem = {
  id: 'embeddings.d3.q1', worldId: 'embeddings', depth: 3, kind: 'quiz', format: 'mcq',
  prompt: 'Which representation supports semantic comparison?',
  explanation: 'Embedding vectors encode text for semantic comparison across queries.',
  xpBase: 26, choices: ['An embedding vector', 'A prompt template', 'A token count'], answerIndex: 0,
  rationales: undefined, misconceptions: undefined,
} as unknown as McqItem

describe('Phase 2 item audit', () => {
  it('requires a rationale and controlled misconception for every choice', () => {
    expect(auditPhase2Item(mcq, 3)).toContain('missing rationales')
    expect(auditPhase2Item(mcq, 3)).toContain('missing misconceptions')
    const complete: McqItem = {
      ...mcq,
      rationales: [
        'A vector gives a numeric representation of text.',
        'A prompt template controls instructions rather than search geometry.',
        'Token count measures length rather than semantic similarity.',
      ],
      misconceptions: [null, 'prompt-replaces-retrieval', 'embedding-is-lossless-text'],
    }
    expect(auditPhase2Item(complete, 3)).toEqual([])
  })

  it('requires scenario why lines and tags for wrong options', () => {
    const scenario: ScenarioItem = {
      id: 'embeddings.d3.s1', worldId: 'embeddings', depth: 3, kind: 'scenario',
      prompt: 'A query and document share a topic but not words.',
      situation: 'The retriever must find the relevant document for the query.',
      explanation: 'Embeddings can retrieve semantically related text without shared words.',
      xpBase: 26,
      options: [
        { label: 'Use the same embedding model', metrics, best: true, why: '' },
        { label: 'Require shared words', metrics, why: '' },
        { label: 'Use raw token counts', metrics, why: '' },
      ],
    }
    const findings = auditPhase2Item(scenario, 3)
    expect(findings).toContain('option 1 missing why')
    expect(findings).toContain('option 2 missing misconception')
  })

  it('flags invented stand-ins and short explanations', () => {
    const findings = auditPhase2Item({ ...mcq, explanation: 'The writer wins.' }, 3)
    expect(findings).toContain('explanation must be a full sentence of at least six words ending with a period')
    expect(findings).toContain('stand-in "writer"')
  })

  it('rejects unreachable query coverage and aliases without a gold concept', () => {
    const query: QueryLabItem = {
      id: 'query-rewrite.d2.q11', worldId: 'query-rewrite', depth: 2, kind: 'quiz', format: 'querylab',
      prompt: 'Rewrite the query to name refund processing time.',
      explanation: 'The rewrite names the refund topic and requested time measure.',
      xpBase: 18, goldTerms: ['refund', 'processing time'], minCoverage: 3,
      goldAlternates: { unrelated: ['how long'] },
    }
    expect(auditPhase2Item(query, 7)).toContain('querylab minCoverage exceeds goldTerms count')
    expect(auditPhase2Item(query, 7)).toContain('querylab alternates have unknown gold term "unrelated"')
  })
})

describe('Phase 2 lesson audit', () => {
  it('requires a source for every panel, including Level 1', () => {
    const lesson: Lesson = {
      worldId: 'embeddings', depth: 1,
      panels: [
        { title: 'Cosine similarity', body: 'Cosine similarity compares embedding vector directions.', sources: [] },
        { title: 'Use the same model', body: 'Query and document vectors should use the same embedding model.', sources: [] },
      ],
    }
    expect(auditPhase2Lesson(lesson, 3)).toContain('panel 1 missing sources')
    expect(auditPhase2Lesson(lesson, 3)).toContain('panel 2 missing sources')
  })
})

describe('supporting copy audit', () => {
  it('scans nested prose values without treating object keys as copy', () => {
    const copy = { 'context-pack': { caption: 'Put the answer in the tray.', lines: ['Use the generator.'] } }
    expect(standInsInValues(copy, 3)).toEqual(['tray'])
  })
})
