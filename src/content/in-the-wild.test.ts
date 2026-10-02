import { describe, expect, it } from 'vitest'
import { lessons } from './lessons'
import {
  IN_THE_WILD_CALLOUTS,
  PUBLISHED_WEIGHTS,
  X_SOURCE,
  getInTheWildCallout,
  validateInTheWildCallouts,
  xSourceUrl,
} from './in-the-wild'

describe('Phase 5b source-pinned content', () => {
  it('places seven short callouts after lessons that exist', () => {
    expect(IN_THE_WILD_CALLOUTS).toHaveLength(7)
    expect(validateInTheWildCallouts(IN_THE_WILD_CALLOUTS, lessons)).toEqual([])
    expect(getInTheWildCallout('eval-metrics', 3)?.id).toBe('x-evaluation')
    expect(getInTheWildCallout('eval-metrics', 1)).toBeUndefined()
  })

  it('rejects missing evidence anchors and premature or oversized callouts', () => {
    const original = IN_THE_WILD_CALLOUTS[0]!
    expect(validateInTheWildCallouts([
      { ...original, sha: 'main', depth: 0, repoPath: '../other', body: 'x'.repeat(201) },
    ], lessons)).toEqual(expect.arrayContaining([
      expect.stringContaining('commit SHA'),
      expect.stringContaining('lesson'),
      expect.stringContaining('repository path'),
      expect.stringContaining('200 characters'),
    ]))
  })

  it('rejects two callouts on the same lesson', () => {
    const original = IN_THE_WILD_CALLOUTS[0]!
    expect(validateInTheWildCallouts([
      original,
      { ...original, id: 'another-x-embedding' },
    ], lessons)).toContain(`${original.worldId}.d${original.depth}: duplicate callout placement`)
  })

  it('keeps published defaults tied to the exact source snapshot', () => {
    expect(X_SOURCE.sha).toMatch(/^[0-9a-f]{40}$/)
    expect(X_SOURCE.license).toBe('Apache License 2.0')
    expect(xSourceUrl('home-mixer/params/param.rs', 285)).toContain(`/blob/${X_SOURCE.sha}/home-mixer/params/param.rs#L285`)
    const weights = Object.fromEntries(PUBLISHED_WEIGHTS.map(({ id, weight }) => [id, weight]))
    expect(weights.favorite).toBe(0.5)
    expect(weights.shareViaCopyLink).toBe(20)
    expect(PUBLISHED_WEIGHTS.every(({ url }) => url.includes(`/blob/${X_SOURCE.sha}/`))).toBe(true)
  })
})
