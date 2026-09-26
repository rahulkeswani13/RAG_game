import { describe, expect, it } from 'vitest'
import { chunkText } from '../src/game/engine/chunking'
import { buildRecordedVariants, parseRecordedAnswers } from '../scripts/data/embed'
import {
  DATA_CONFIGS,
  buildRerankCandidates,
  createChunkDescriptors,
  deduplicateByText,
  packQuantizedVectors,
  parseMarkdownDocument,
  reconstructChunkText,
  validateQueries,
  validateVectorIndexShape,
  type CorpusDocument,
} from '../scripts/data/shared'

function makeDocument(text: string, id = 'doc-a'): CorpusDocument {
  return {
    id,
    title: 'Document A',
    type: 'faq',
    version: '1',
    updatedAt: '2026-01-01',
    acl: 'public',
    text,
  }
}

describe('build-time corpus contracts', () => {
  it('preserves recorded rewrite, HyDE, and multi-query text with provenance and vector item IDs', () => {
    const provenance = {
      provider: 'ollama',
      model: 'qwen2.5:7b',
      date: '2026-09-25',
      promptTemplateId: 'rewrite-v1',
      temperature: 0.2,
    }
    const recorded = parseRecordedAnswers({
      schemaVersion: 1,
      records: [
        {
          id: 'rewrite-1',
          task: 'rewrite',
          queryId: 'q-1',
          output: { text: '  creator payout schedule  ', items: ['when creators are paid'] },
          provenance,
        },
        {
          id: 'hyde-1',
          task: 'hyde',
          queryId: 'q-1',
          output: { text: 'Creators receive a monthly payout.' },
          provenance: { ...provenance, promptTemplateId: 'hyde-v1' },
        },
        {
          id: 'multi-1',
          task: 'multi_query',
          queryId: 'q-1',
          output: { text: 'creator payment timing', items: ['when do creators get paid?', 'payout cadence'] },
          provenance: { ...provenance, promptTemplateId: 'multi-query-v1' },
        },
        {
          id: 'closed-1',
          task: 'closed_book',
          queryId: 'q-1',
          output: { text: 'not a retrieval variant' },
          provenance,
        },
      ],
    }, new Set(['q-1']))

    expect(buildRecordedVariants(recorded.records)).toEqual({
      schemaVersion: 1,
      variants: [
        {
          recordId: 'rewrite-1',
          task: 'rewrite',
          queryId: 'q-1',
          outputs: [
            { itemIndex: 0, text: '  creator payout schedule  ' },
            { itemIndex: 1, text: 'when creators are paid' },
          ],
          provenance,
        },
        {
          recordId: 'hyde-1',
          task: 'hyde',
          queryId: 'q-1',
          outputs: [{ itemIndex: 0, text: 'Creators receive a monthly payout.' }],
          provenance: { ...provenance, promptTemplateId: 'hyde-v1' },
        },
        {
          recordId: 'multi-1',
          task: 'multi_query',
          queryId: 'q-1',
          outputs: [
            { itemIndex: 0, text: 'creator payment timing' },
            { itemIndex: 1, text: 'when do creators get paid?' },
            { itemIndex: 2, text: 'payout cadence' },
          ],
          provenance: { ...provenance, promptTemplateId: 'multi-query-v1' },
        },
      ],
    })
    expect(() => parseRecordedAnswers({
      schemaVersion: 1,
      records: [{
        id: 'rewrite-2',
        task: 'rewrite',
        queryId: 'q-1',
        output: { text: 'rewrite' },
      }],
    }, new Set(['q-1']))).toThrow(/provenance/i)
  })

  it('defines eight size/overlap presets and one heading-aware config', () => {
    expect(DATA_CONFIGS).toHaveLength(9)
    expect(DATA_CONFIGS.map(({ id }) => id)).toEqual([
      'tokens-128-o0',
      'tokens-128-o20',
      'tokens-256-o0',
      'tokens-256-o20',
      'tokens-512-o0',
      'tokens-512-o20',
      'tokens-1024-o0',
      'tokens-1024-o20',
      'heading-aware',
    ])
    expect(DATA_CONFIGS.filter(({ headingAware }) => headingAware)).toHaveLength(1)
    expect(DATA_CONFIGS.find(({ id }) => id === 'tokens-128-o20')?.overlapTokens).toBe(26)
  })

  it('parses and validates the required front matter while keeping markdown body text', () => {
    const document = parseMarkdownDocument(`---
id: payout-v3
title: Creator payout schedule
type: policy
version: 3
updatedAt: 2026-04-01
acl: public
supersedes: payout-v2
---
# Payout timing

Creators are paid monthly.`)

    expect(document).toMatchObject({
      id: 'payout-v3',
      title: 'Creator payout schedule',
      type: 'policy',
      version: '3',
      updatedAt: '2026-04-01',
      acl: 'public',
      supersedes: 'payout-v2',
      text: '# Payout timing\n\nCreators are paid monthly.',
    })
    expect(() => parseMarkdownDocument('# Missing metadata\n\nBody.')).toThrow(/front matter/i)
  })

  it('reconstructs every configured chunk from document token spans', () => {
    const body = `# Account recovery\n\n${Array.from({ length: 1300 }, (_, index) => `word${index}`).join(' ')}\n\n## Verification\n\n${Array.from({ length: 160 }, (_, index) => `check${index}`).join(' ')}`
    const document = makeDocument(body)
    const chunks = createChunkDescriptors([document])
    const headingChunkCount = chunkText(Array.from({ length: 1300 }, (_, index) => `word${index}`).join(' '), 512, 0).length
      + chunkText(Array.from({ length: 160 }, (_, index) => `check${index}`).join(' '), 512, 0).length

    expect(chunks).toHaveLength(DATA_CONFIGS.reduce((sum, config) => {
      if (config.headingAware) return sum + headingChunkCount
      return sum + chunkText(body, config.sizeTokens, config.overlapTokens).length
    }, 0))

    for (const config of DATA_CONFIGS) {
      const configured = chunks.filter((chunk) => chunk.configId === config.id)
      const reconstructed = configured.map((chunk) => reconstructChunkText(document, chunk))
      if (!config.headingAware) {
        expect(reconstructed).toEqual(chunkText(body, config.sizeTokens, config.overlapTokens))
      } else {
        expect(configured.map(({ heading }) => heading)).toEqual([
          'Account recovery',
          'Account recovery',
          'Account recovery',
          'Verification',
        ])
        expect(reconstructed[2]).toContain('word1299')
        expect(reconstructed[3]).toContain('check159')
      }
      for (const chunk of configured) {
        expect(chunk.startToken).toBeGreaterThanOrEqual(0)
        expect(chunk.endToken).toBeGreaterThan(chunk.startToken)
        expect(chunk.id).toMatch(/^c_[a-f0-9]{12}$/)
      }
    }

    expect(createChunkDescriptors([document])).toEqual(chunks)
    expect(new Set(chunks.map(({ id }) => id)).size).toBe(chunks.length)
  })

  it('accepts valid queries and rejects gold anchors that do not align with gold documents', () => {
    const query = {
      id: 'q-1',
      text: 'when do I get paid',
      type: 'semantic',
      userRole: 'public',
      goldDocIds: ['payout-v3'],
      goldAnchors: ['Creators are paid monthly.'],
    }
    expect(validateQueries([query])).toEqual([query])
    expect(() => validateQueries([{ ...query, goldAnchors: [] }])).toThrow(/align/i)
    expect(() => validateQueries([{ ...query, userRole: 'admin' }])).toThrow(/role/i)
  })

  it('packs vectors as row-major int8 bytes with a per-vector scale and stable offsets', () => {
    const packed = packQuantizedVectors([
      { id: 'q-1', kind: 'query', vector: [1, -0.5, 0] },
      { id: 'c-1', kind: 'chunk', configId: 'tokens-128-o0', vector: [0, 0, 0] },
    ])

    expect(packed.dimension).toBe(3)
    const signedValues = new Int8Array(packed.bytes.buffer, packed.bytes.byteOffset, packed.bytes.byteLength)
    expect(Array.from(signedValues)).toEqual([127, -63, 0, 0, 0, 0])
    expect(packed.vectors).toEqual([
      { id: 'q-1', kind: 'query', offset: 0, scale: 1 },
      { id: 'c-1', kind: 'chunk', configId: 'tokens-128-o0', offset: 3, scale: 1 },
    ])
    expect(() => packQuantizedVectors([
      { id: 'a', kind: 'query', vector: [1, 2] },
      { id: 'b', kind: 'chunk', vector: [1] },
    ])).toThrow(/same dimension/i)
  })

  it('shares exact-text vectors without losing per-source reference order', () => {
    const sources = [
      { id: 'a', text: 'Same passage', configId: 'tokens-512-o0' },
      { id: 'b', text: 'Same passage', configId: 'tokens-1024-o0' },
      { id: 'c', text: 'Different passage', configId: 'heading-aware' },
    ]

    expect(deduplicateByText(sources)).toEqual({
      uniqueSources: [sources[0], sources[2]],
      sourceToUniqueIndex: [0, 0, 1],
    })
  })

  it('allows several refs to share a unique binary row and rejects missing or invalid rows', () => {
    const refs = [
      { id: 'chunk-a', offset: 0, scale: 1 },
      { id: 'chunk-b', offset: 0, scale: 1 },
      { id: 'query-a', offset: 3, scale: 0.5 },
    ]
    expect(() => validateVectorIndexShape(3, 2, 6, refs)).not.toThrow()
    expect(() => validateVectorIndexShape(3, 2, 3, refs)).toThrow(/binary size/i)
    expect(() => validateVectorIndexShape(3, 2, 6, refs.slice(0, 2))).toThrow(/cover every stored row/i)
    expect(() => validateVectorIndexShape(3, 2, 6, [...refs, { id: 'bad', offset: 1, scale: 1 }])).toThrow(/offset/i)
  })

  it('groups adjacent short headings into one bounded heading-aware span', () => {
    const document = makeDocument('# Account recovery\n\nStart here.\n\n## Phone changes\n\nUpdate the number.\n\n## Confirmation\n\nCheck your email.')
    const headingChunks = createChunkDescriptors([document]).filter(({ configId }) => configId === 'heading-aware')

    expect(headingChunks).toHaveLength(1)
    expect(headingChunks[0]?.heading).toBe('Account recovery')
    expect(reconstructChunkText(document, headingChunks[0]!)).toContain('Confirmation')
  })

  it('returns a stable, duplicate-free candidate cap from the keyword/dense union', () => {
    const keyword = Array.from({ length: 80 }, (_, index) => ({ id: `c${index}`, score: 100 - index }))
    const dense = [
      { id: 'c0', score: 0.99 },
      ...Array.from({ length: 79 }, (_, index) => ({ id: `d${index}`, score: 0.98 - index / 1000 })),
    ]
    const candidates = buildRerankCandidates(keyword, dense, 50)

    expect(candidates).toHaveLength(50)
    expect(candidates[0]?.id).toBe('c0')
    expect(new Set(candidates.map(({ id }) => id)).size).toBe(50)
    expect(buildRerankCandidates(keyword, dense, 50)).toEqual(candidates)
  })
})
