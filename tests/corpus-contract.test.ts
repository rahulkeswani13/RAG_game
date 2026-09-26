import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseMarkdownDocument, validateQueries } from '../scripts/data/shared'
import { canSee } from '../src/game/engine/retrieval/acl'

interface Trap {
  id: string
  docIds: string[]
  queryIds?: string[]
}

const REQUIRED_TRAPS = [
  'stale-versions',
  'near-duplicate-faqs',
  'exact-codes',
  'semantic-paraphrase',
  'pricing-table',
  'chunk-boundary',
  'conflicting-docs',
  'multi-hop',
  'restricted-acl',
  'prompt-injection',
  'unanswerable',
] as const

describe('Phase 4 authored corpus contract', () => {
  it('has a complete, referentially valid query and trap set', async () => {
    const paths = (await readdir(resolve('corpus/docs'))).filter((name) => name.endsWith('.md'))
    expect(paths.length).toBeGreaterThanOrEqual(150)
    expect(paths.length).toBeLessThanOrEqual(200)

    const documents = await Promise.all(paths.map(async (name) => parseMarkdownDocument(await readFile(resolve('corpus/docs', name), 'utf8'))))
    const docsById = new Map(documents.map((document) => [document.id, document]))
    expect(docsById.size).toBe(documents.length)
    expect(documents.filter((document) => document.acl === 'restricted').length).toBeGreaterThanOrEqual(4)

    const queries = validateQueries(JSON.parse(await readFile(resolve('corpus/queries.json'), 'utf8')) as unknown)
    expect(queries.length).toBeGreaterThanOrEqual(115)
    expect(queries.length).toBeLessThanOrEqual(125)
    const queryIds = new Set(queries.map((query) => query.id))
    for (const query of queries) {
      for (const [index, docId] of query.goldDocIds.entries()) {
        const document = docsById.get(docId)
        expect(document, `${query.id} references missing document ${docId}`).toBeDefined()
        expect(document?.text.includes(query.goldAnchors[index] ?? ''), `${query.id} has an anchor absent from ${docId}`).toBe(true)
        if (document) expect(canSee(query.userRole, document.acl), `${query.id} cannot see gold document ${docId}`).toBe(true)
      }
    }

    const traps = JSON.parse(await readFile(resolve('corpus/traps.json'), 'utf8')) as Trap[]
    expect(Array.isArray(traps)).toBe(true)
    const trapIds = new Set(traps.map((trap) => trap.id))
    for (const id of REQUIRED_TRAPS) expect(trapIds.has(id), `Missing trap ${id}`).toBe(true)
    for (const trap of traps) {
      expect(trap.docIds.length, `${trap.id} has no documents`).toBeGreaterThan(0)
      for (const docId of trap.docIds) expect(docsById.has(docId), `${trap.id} references missing document ${docId}`).toBe(true)
      for (const queryId of trap.queryIds ?? []) expect(queryIds.has(queryId), `${trap.id} references missing query ${queryId}`).toBe(true)
    }
  })
})
