import type { CostEstimate, CostInput } from './types'

/**
 * Rough planning rates for one generated answer.
 * The UI must label every latency and cost figure Estimated.
 * These constants are not a provider invoice.
 *
 * latencyMs = overheadMs
 *   + msPerPromptToken * promptTokens
 *   + msPerRetrievedToken * retrievedTokens
 *   + msPerCompletionToken * completionTokens
 *   + msPerRerankPair * rerankPairs
 * costUsd = promptTokens / 1000 * usdPerThousandPromptTokens
 *   + retrievedTokens / 1000 * usdPerThousandRetrievedTokens
 *   + completionTokens / 1000 * usdPerThousandCompletionTokens
 *   + rerankPairs / 1000 * usdPerThousandRerankPairs
 */
export const COST_MODEL = {
  overheadMs: 50,
  msPerPromptToken: 1,
  msPerRetrievedToken: 2,
  msPerCompletionToken: 20,
  msPerRerankPair: 8,
  usdPerThousandPromptTokens: 0.002,
  usdPerThousandRetrievedTokens: 0.002,
  usdPerThousandCompletionTokens: 0.006,
  usdPerThousandRerankPairs: 0.002,
} as const

function usableTokens(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  return value
}

export function estimateCost(input: CostInput): CostEstimate {
  const promptTokens = usableTokens(input.promptTokens)
  const completionTokens = usableTokens(input.completionTokens)
  const retrievedTokens = usableTokens(input.retrievedTokens)
  const rerankPairs = usableTokens(input.rerankPairs ?? 0)
  return {
    latencyMs:
      COST_MODEL.overheadMs +
      COST_MODEL.msPerPromptToken * promptTokens +
      COST_MODEL.msPerRetrievedToken * retrievedTokens +
      COST_MODEL.msPerCompletionToken * completionTokens +
      COST_MODEL.msPerRerankPair * rerankPairs,
    costUsd:
      (promptTokens / 1000) * COST_MODEL.usdPerThousandPromptTokens +
      (retrievedTokens / 1000) * COST_MODEL.usdPerThousandRetrievedTokens +
      (completionTokens / 1000) * COST_MODEL.usdPerThousandCompletionTokens +
      (rerankPairs / 1000) * COST_MODEL.usdPerThousandRerankPairs,
  }
}
