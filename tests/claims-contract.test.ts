import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { countClosedBookHallucinations } from '../scripts/data/llm/recording'
import type { ClaimsFile, RecordedAnswersFile } from '../scripts/data/llm/types'

describe('Phase 4 verified claim data', () => {
  it('reviews every factual answer and measures closed-book hallucinations without assuming they occur', async () => {
    const [claims, answers] = await Promise.all([
      readFile(resolve('corpus/claims.json'), 'utf8').then((text) => JSON.parse(text) as ClaimsFile),
      readFile(resolve('corpus/recorded-answers.json'), 'utf8').then((text) => JSON.parse(text) as RecordedAnswersFile),
    ])
    const answerRecords = answers.records.filter((record) =>
      record.task === 'closed_book' || record.task === 'grounded_good' || record.task === 'grounded_bad' || record.task === 'multi_hop',
    )
    expect(claims.schemaVersion).toBe(1)
    expect(new Set(claims.records.map((record) => record.recordId))).toEqual(new Set(answerRecords.map((record) => record.id)))
    for (const record of claims.records) {
      expect(record.claims.length, record.recordId).toBeGreaterThan(0)
      for (const claim of record.claims) {
        expect(claim.verificationStatus, claim.id).toBe('verified')
        expect(claim.verificationMethod, claim.id).toBe('implementing_ai')
        expect(claim.verifiedLabel, claim.id).toMatch(/^(supported|unsupported|contradicted)$/)
        expect(claim.verificationReason?.trim(), claim.id).toBeTruthy()
        expect(typeof claim.confidentUnsupported, claim.id).toBe('boolean')
        if (claim.verifiedLabel === 'unsupported') expect(claim.supportAnchor, claim.id).toBeNull()
        else expect(claim.supportAnchor?.trim(), claim.id).toBeTruthy()
      }
    }

    const hallucinations = countClosedBookHallucinations(claims, answers.records)
    expect(hallucinations.totalQueries).toBe(40)
    const closedBookQueryIds = new Set(answers.records.filter((record) => record.task === 'closed_book').map((record) => record.queryId))
    expect(new Set(hallucinations.unsupportedQueryIds).size).toBe(hallucinations.unsupportedQueryIds.length)
    for (const queryId of hallucinations.unsupportedQueryIds) expect(closedBookQueryIds.has(queryId)).toBe(true)
  })
})
