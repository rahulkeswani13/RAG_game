import { describe, expect, it } from 'vitest'
import { selectUsableVariantOutputs } from './recordedVariants'

describe('selectUsableVariantOutputs', () => {
  it('keeps parsed multi-query strings and excludes their raw JSON envelope', () => {
    const outputs = [
      { itemIndex: 0, text: '{"items":["How are creators paid?","When is a payout sent?"]}' },
      { itemIndex: 1, text: 'How are creators paid?' },
      { itemIndex: 2, text: 'When is a payout sent?' },
    ]

    expect(selectUsableVariantOutputs({ task: 'multi_query', outputs })).toEqual(outputs.slice(1))
  })

  it('keeps plain rewrite and HyDE outputs even when they contain ordinary JSON prose', () => {
    const outputs = [{ itemIndex: 0, text: '{"status":"retry the request"}' }]
    expect(selectUsableVariantOutputs({ task: 'rewrite', outputs })).toEqual(outputs)
    expect(selectUsableVariantOutputs({ task: 'hyde', outputs })).toEqual(outputs)
  })
})
