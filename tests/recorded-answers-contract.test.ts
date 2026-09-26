import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { RecordedAnswersFile } from '../scripts/data/llm/types'

describe('Phase 4 model recordings', () => {
  it('contains the full planned set with usable structured expansions and provenance', async () => {
    const file = JSON.parse(await readFile(resolve('corpus/recorded-answers.json'), 'utf8')) as RecordedAnswersFile
    expect(file.schemaVersion).toBe(1)
    expect(file.records).toHaveLength(144)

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
