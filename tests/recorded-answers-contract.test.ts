import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { RecordedAnswersFile } from '../scripts/data/llm/types'

describe('Phase 4 and 5 model recordings', () => {
  it('contains the full planned set and three context orders with Gemini provenance', async () => {
    const file = JSON.parse(await readFile(resolve('corpus/recorded-answers.json'), 'utf8')) as RecordedAnswersFile
    expect(file.schemaVersion).toBe(1)
    // Original 147 plus the evidence repair for the password-reset lab.
    expect(file.records).toHaveLength(148)
    expect(file.records.find((record) => record.id === 'grounded_good:q-032:baseline')?.input.context?.map((source) => source.docId)).toContain('help-password-reset')
    expect(file.records.filter((record) => record.input.contextOrderVariant).map((record) => record.input.contextOrderVariant).sort()).toEqual([
      'eligibility_first', 'policy_first', 'schedule_first',
    ])

    for (const record of file.records) {
      expect(record.output.text.trim(), record.id).not.toBe('')
      expect(record.provenance.provider, record.id).toBe('gemini')
      expect(record.provenance.model, record.id).toBe('gemini-3.5-flash-lite')
      expect(record.provenance.date, record.id).toBeTruthy()
      expect(record.provenance.promptTemplateId, record.id).toBeTruthy()
      if (record.task === 'multi_query') expect(record.output.items, record.id).toHaveLength(3)
      if (record.task === 'multi_hop') expect(record.output.steps?.length ?? 0, record.id).toBeGreaterThanOrEqual(2)
      if (record.task === 'rewrite' || record.task === 'hyde' || record.task === 'multi_query') {
        const literals = [...new Set(record.input.query.match(/\b\d+(?:\.\d+)?\b|\b(?:ERR|RATE)-[A-Z0-9-]+\b/gi) ?? [])]
        const outputs = record.task === 'multi_query' ? record.output.items ?? [] : [record.output.text]
        for (const output of outputs) {
          for (const literal of literals) expect(output, `${record.id} lost ${literal}`).toContain(literal)
        }
      }
    }
  })
})
