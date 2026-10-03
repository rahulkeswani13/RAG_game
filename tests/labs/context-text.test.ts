import { expect, it } from 'vitest'
import { retainContextTokens } from '../../src/game/engine/labs/context-text'
it('keeps markdown rows and newlines intact before an exact token boundary', () => {
  const text = '# Policy\nRefunds take five days\nunless flagged for review.'
  const result = retainContextTokens(text, 6)
  expect(result).toEqual({ includedTokens: 6, includedText: '# Policy\nRefunds take five days', excludedText: '\nunless flagged for review.' })
  expect(result.includedText + result.excludedText).toBe(text)
})
it('keeps a complete source byte-for-byte when it fits and excludes everything at zero', () => {
  const text = '  | Plan | Price |\n\t| Annual | $20 |\n'
  expect(retainContextTokens(text, Infinity).includedText).toBe(text)
  expect(retainContextTokens(text, 0)).toEqual({ includedTokens: 0, includedText: '', excludedText: text })
})
