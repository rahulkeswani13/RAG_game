import { describe, expect, it } from 'vitest'
import { parseRuntimeLabArtifacts } from '../scripts/data/lab-artifacts'

const provenance = {
  provider: 'gemini',
  model: 'flash-lite-test',
  date: '2026-01-01',
  promptTemplateId: 'grounded-answer-v1',
  temperature: 0.4,
}

describe('runtime lab artifacts', () => {
  it('preserves actual recorded contexts, outputs, provenance, and verified claim labels', () => {
    const context = [{ docId: 'policy', title: 'Policy', text: 'Balances clear at $25.' }]
    const parsed = parseRuntimeLabArtifacts({
      schemaVersion: 1,
      records: [{
        id: 'grounded_good:q-001:baseline', task: 'grounded_good', queryId: 'q-001',
        input: { query: 'What is the threshold?', context, userRole: 'public' },
        output: { text: 'The threshold is $25 [policy].' }, provenance,
      }],
    }, {
      schemaVersion: 1,
      generatedAt: '2026-01-01',
      records: [{
        recordId: 'grounded_good:q-001:baseline', task: 'grounded_good', queryId: 'q-001',
        claims: [{
          id: 'claim-1', claim: 'The threshold is $25.', verifiedLabel: 'supported',
          supportAnchor: 'Balances clear at $25.', confidentUnsupported: false,
          verificationStatus: 'verified',
        }],
      }],
    })

    expect(parsed.answers.records[0]?.input.context).toEqual(context)
    expect(parsed.answers.records[0]?.provenance).toEqual(provenance)
    expect(parsed.claims.records[0]?.claims[0]?.verifiedLabel).toBe('supported')
  })

  it('rejects claim annotations that are unverified or have no matching answer', () => {
    const answers = {
      schemaVersion: 1,
      records: [{ id: 'answer-1', task: 'grounded_good', queryId: 'q-001', input: { query: 'Question?' }, output: { text: 'Answer.' }, provenance }],
    }
    const claims = {
      schemaVersion: 1,
      generatedAt: '2026-01-01',
      records: [{ recordId: 'answer-1', task: 'grounded_good', queryId: 'q-001', claims: [{
        id: 'claim-1', claim: 'Claim.', verifiedLabel: 'supported', supportAnchor: null,
        confidentUnsupported: false, verificationStatus: 'pending',
      }] }],
    }
    expect(() => parseRuntimeLabArtifacts(answers, claims)).toThrow(/not verified/i)
    expect(() => parseRuntimeLabArtifacts(answers, { ...claims, records: [{ ...claims.records[0], recordId: 'missing' }] })).toThrow(/no recorded answer/i)
  })
})
