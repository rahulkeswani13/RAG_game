import { describe, expect, it } from 'vitest'
import { quantize } from '../src/game/engine/retrieval/dense'
import { rankRerankCandidates } from '../scripts/data/candidates'

describe('build-time rerank candidate selection', () => {
  it('filters restricted chunks before keyword and dense ranking for a public query', () => {
    const candidates = rankRerankCandidates(
      [
        { id: 'public-help', acl: 'public', text: 'General account help.', vector: quantize([0, 1]) },
        { id: 'restricted-runbook', acl: 'restricted', text: 'Unique phrase ERR-2041 access key.', vector: quantize([1, 0]) },
      ],
      'Unique phrase ERR-2041 access key',
      quantize([1, 0]),
      'public',
    )

    expect(candidates.map(({ id }) => id)).toEqual(['public-help'])
    expect(candidates.some(({ id }) => id === 'restricted-runbook')).toBe(false)
  })

  it('caps the merged keyword and dense candidate set', () => {
    const documents = Array.from({ length: 100 }, (_, index) => ({
      id: `doc-${index}`,
      acl: 'public' as const,
      text: `common topic ${index}`,
      vector: quantize(index === 0 ? [1, 0] : [0, 1]),
    }))

    expect(rankRerankCandidates(documents, 'common topic', quantize([1, 0]), 'public', {
      sourceLimit: 50,
      candidateLimit: 20,
    })).toHaveLength(20)
  })

  it('maps compact candidate rows and float32 sidecar scores to PipelineData scores', () => {
    const artifact = {
      queryIds: ['q-payout'],
      configIds: ['tokens-128-o0', 'heading-aware'],
      chunkIds: ['c_current', 'c_stale'],
      candidateChunkIndexesByQueryConfig: [[0], [1]],
    }
    const scoreBytes = new Uint8Array(new Float32Array([0.25, 0.9]).buffer)
    const scoreView = new DataView(scoreBytes.buffer, scoreBytes.byteOffset, scoreBytes.byteLength)
    const queryIndex = artifact.queryIds.indexOf('q-payout')
    const configIndex = artifact.configIds.indexOf('heading-aware')
    const rowIndex = queryIndex * artifact.configIds.length + configIndex
    const row = artifact.candidateChunkIndexesByQueryConfig[rowIndex] ?? []
    const scoreOffset = artifact.candidateChunkIndexesByQueryConfig.slice(0, rowIndex).reduce((sum, previous) => sum + previous.length, 0)
    const queryToChunkScores = Object.fromEntries(row.map((chunkIndex, candidateIndex) => {
      const chunkId = artifact.chunkIds[chunkIndex]
      if (!chunkId) throw new Error(`Missing chunk id at ${chunkIndex}`)
      const score = scoreView.getFloat32((scoreOffset + candidateIndex) * Float32Array.BYTES_PER_ELEMENT, true)
      return [chunkId, score]
    }))

    expect(queryToChunkScores.c_stale).toBeCloseTo(0.9, 6)
  })
})
