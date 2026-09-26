import { describe, expect, it } from 'vitest'
import { directionCopy, formatLabMetric, formatLabTarget } from './lab-format'

describe('lab metric display precision', () => {
  it('rounds estimated latency to tenths of a second', () => {
    expect(formatLabMetric('latencyMs', 1_499)).toBe('1.5 s')
    expect(formatLabMetric('latencyMs', 12)).toBe('<0.1 s')
  })

  it('shows sub-cent planning costs per thousand requests', () => {
    expect(formatLabMetric('costUsd', 0)).toBe('$0 per 1,000 requests')
    expect(formatLabMetric('costUsd', 0.00147)).toBe('≈$1.5 per 1,000 requests')
    expect(formatLabMetric('costUsd', 0.00339)).toBe('≈$3.5 per 1,000 requests')
    expect(formatLabMetric('costUsd', 0.002366)).toBe('≈$2.5 per 1,000 requests')
    expect(formatLabMetric('costUsd', 0.026)).toBe('$0.03 per request')
  })

  it('keeps authored cost thresholds exact while estimate displays remain rounded', () => {
    expect(formatLabMetric('costUsd', 0.00147)).toBe('≈$1.5 per 1,000 requests')
    expect(formatLabTarget('costUsd', 0.0017)).toBe('$1.70 per 1,000 requests')
  })

  it('keeps recorded counts as counts', () => {
    expect(formatLabMetric('recordedContextCount', 1)).toBe('1')
  })

  it('explains the favorable direction for rank metrics', () => {
    expect(directionCopy('firstGoldRank')).toBe('Lower rank is better; 1 is first.')
    expect(directionCopy('firstGoldContextRank')).toBe('Lower rank is better; 1 is first.')
  })
})
