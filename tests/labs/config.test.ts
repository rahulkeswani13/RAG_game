import { describe, expect, it } from 'vitest'
import { CORPUS_CONFIG_IDS, getCorpusConfigId } from '../../src/game/engine/labs/config'

describe('getCorpusConfigId', () => {
  it('uses the standard prebuilt bundle when no chunk controls are present', () => {
    expect(getCorpusConfigId({})).toBe('tokens-512-o0')
  })

  it('maps finite chunk size and overlap selections to actual build configurations', () => {
    expect(getCorpusConfigId({ chunkPreset: 128, overlap: 20 })).toBe('tokens-128-o20')
    expect(getCorpusConfigId({ chunkPreset: 'tokens-256', overlap: 0.2 })).toBe('tokens-256-o20')
    expect(getCorpusConfigId({ chunkPreset: 1024 })).toBe('tokens-1024-o0')
    expect(getCorpusConfigId({ chunkPreset: 'heading-aware' })).toBe('heading-aware')
  })

  it('rejects unsupported selections and missing built bundles instead of falling back', () => {
    expect(getCorpusConfigId({ chunkPreset: 512, overlap: 10 })).toBeNull()
    expect(getCorpusConfigId({ chunkPreset: 'tokens-128-o0' }, ['tokens-512-o0'])).toBeNull()
    expect(CORPUS_CONFIG_IDS).toContain('tokens-512-o0')
  })
})
