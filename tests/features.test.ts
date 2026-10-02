import { describe, expect, it } from 'vitest'
import { FEATURE_FLAGS, FEATURES, isFeatureFlag, parseDevFlags, resolveFeatureSet } from '../src/config/features'

describe('resolveFeatureSet', () => {
  it('enables the completed X case study by default and keeps other switches off', () => {
    const set = resolveFeatureSet(undefined)
    for (const flag of FEATURE_FLAGS) expect(set[flag]).toBe(flag === 'xCaseStudy')
    expect(resolveFeatureSet('')).toEqual(set)
    expect(resolveFeatureSet('   ')).toEqual(set)
  })

  it('turns every switch on for VITE_FEATURES=all', () => {
    const set = resolveFeatureSet('all')
    for (const flag of FEATURE_FLAGS) expect(set[flag]).toBe(true)
  })

  it('turns on only the named switches', () => {
    const set = resolveFeatureSet('boss, medals')
    expect(set.boss).toBe(true)
    expect(set.medals).toBe(true)
    expect(set.hints).toBe(false)
    expect(set.profile).toBe(false)
    expect(set.xCaseStudy).toBe(false)
  })

  it('ignores unknown names', () => {
    const set = resolveFeatureSet('boss,not-a-flag')
    expect(set.boss).toBe(true)
    expect(FEATURE_FLAGS.every((flag) => flag === 'boss' || set[flag] === false)).toBe(true)
  })
})

describe('parseDevFlags', () => {
  it('reads a comma list and drops unknown tokens', () => {
    expect(parseDevFlags('?flags=boss,medals,nope')).toEqual(['boss', 'medals'])
    expect(parseDevFlags('')).toEqual([])
    expect(parseDevFlags('?other=1')).toEqual([])
  })

  it('dedupes flags', () => {
    expect(parseDevFlags('flags=hints,hints')).toEqual(['hints'])
  })
})

describe('isFeatureFlag', () => {
  it('accepts the catalog and rejects other strings', () => {
    expect(isFeatureFlag('daily')).toBe(true)
    expect(isFeatureFlag('Daily')).toBe(false)
  })
})

describe('FEATURES', () => {
  it('matches the build-time env (unset in unit tests)', () => {
    expect(FEATURES).toEqual(resolveFeatureSet(undefined))
  })
})
