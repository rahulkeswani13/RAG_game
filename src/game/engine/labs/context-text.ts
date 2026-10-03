/** Whitespace-token counting preserves the source's actual layout and cut. */
export function retainContextTokens(text: string, budget: number): {
  includedText: string; excludedText: string; includedTokens: number
} {
  const tokens = [...text.matchAll(/\S+/g)]
  const includedTokens = Math.min(tokens.length, Math.max(0, Math.floor(budget)))
  const last = tokens[includedTokens - 1]
  const end = includedTokens === tokens.length ? text.length : last ? last.index + last[0].length : 0
  return { includedTokens, includedText: text.slice(0, end), excludedText: text.slice(end) }
}
