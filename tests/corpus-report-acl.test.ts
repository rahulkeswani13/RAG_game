import { describe, expect, it } from 'vitest'
import { countRestrictedDocumentHits } from '../scripts/check-corpus'

describe('corpus report ACL evidence', () => {
  it('counts restricted documents reached through chunk IDs', () => {
    const chunkDocIds = new Map([
      ['chunk-public', 'help-account'],
      ['chunk-secret', 'restricted-roadmap'],
    ])
    const restrictedDocIds = new Set(['restricted-roadmap'])

    expect(countRestrictedDocumentHits(['chunk-public', 'chunk-secret'], restrictedDocIds, chunkDocIds)).toBe(1)
    expect(() => countRestrictedDocumentHits(['missing-chunk'], restrictedDocIds, chunkDocIds)).toThrow('no source document')
  })
})
