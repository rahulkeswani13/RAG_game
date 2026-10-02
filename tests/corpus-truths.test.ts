import { beforeAll, describe, expect, it } from 'vitest'
import { evaluateCorpusTruths, type CorpusTruthReport } from '../scripts/check-corpus'

describe('real corpus traps', () => {
  let report: CorpusTruthReport
  beforeAll(async () => { report = await evaluateCorpusTruths() }, 120_000)

  it('makes exact codes a keyword-search win', () => {
    expect(report.exactCodes.keywordRecallAt5).toBeGreaterThanOrEqual(0.9)
    expect(report.exactCodes.denseRecallAt5).toBeLessThanOrEqual(0.6)
  })

  it('makes paraphrases a meaning-search win', () => {
    expect(report.semanticParaphrases.denseRecallAt5).toBeGreaterThan(report.semanticParaphrases.keywordRecallAt5)
  })

  it('recovers boundary answers with overlap', () => {
    expect(report.chunkBoundary.recoveredQueries).toBeGreaterThan(0)
    expect(report.chunkBoundary.overlapRecallAt5).toBeGreaterThan(report.chunkBoundary.noOverlapRecallAt5)
  })

  it('improves ranking and enforces the public ACL', () => {
    expect(report.rerank.count).toBe(104)
    expect(report.rerank.rerankedNdcgAt5).toBeGreaterThan(report.rerank.retrievedNdcgAt5)
    expect(report.rerankHardCases.count).toBe(7)
    expect(report.rerankHardCases.rerankedNdcgAt5).toBeGreaterThan(report.rerankHardCases.retrievedNdcgAt5)
    expect(report.restrictedAcl.publicRestrictedHits).toBe(0)
  })
})
