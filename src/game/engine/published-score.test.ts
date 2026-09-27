import { describe, expect, it } from 'vitest'
import { scorePublishedActions } from './published-score'

describe('published-weight calculation exercise', () => {
  it('multiplies predicted probabilities by published coefficients, not action counts', () => {
    expect(scorePublishedActions([
      { action: 'favorite', probability: 0.4, weight: 0.5 },
      { action: 'shareViaCopyLink', probability: 0.01, weight: 20 },
    ])).toEqual({
      contributions: [
        { action: 'favorite', value: 0.2 },
        { action: 'shareViaCopyLink', value: 0.2 },
      ],
      subtotal: 0.4,
    })
  })

  it('rejects invented probabilities outside zero to one', () => {
    expect(() => scorePublishedActions([{ action: 'favorite', probability: 1.2, weight: 0.5 }])).toThrow(/probability/i)
  })
})
