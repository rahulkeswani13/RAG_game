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
 * costUsd = promptTokens / 1000 * usdPerThousandPromptTokens
 *   + retrievedTokens / 1000 * usdPerThousandRetrievedTokens
 *   + completionTokens / 1000 * usdPerThousandCompletionTokens
 */
export const COST_MODEL = {
  overheadMs: 50,
  msPerPromptToken: 1,
  msPerRetrievedToken: 2,
  msPerCompletionToken: 20,
  usdPerThousandPromptTokens: 0.002,
  usdPerThousandRetrievedTokens: 0.002,
  usdPerThousandCompletionTokens: 0.006,
} as const

function usableTokens(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  return value
}

export function estimateCost(input: CostInput): CostEstimate {
  const promptTokens = usableTokens(input.promptTokens)
  const completionTokens = usableTokens(input.completionTokens)
  const retrievedTokens = usableTokens(input.retrievedTokens)
  return {
    latencyMs:
      COST_MODEL.overheadMs +
      COST_MODEL.msPerPromptToken * promptTokens +
      COST_MODEL.msPerRetrievedToken * retrievedTokens +
      COST_MODEL.msPerCompletionToken * completionTokens,
    costUsd:
      (promptTokens / 1000) * COST_MODEL.usdPerThousandPromptTokens +
      (retrievedTokens / 1000) * COST_MODEL.usdPerThousandRetrievedTokens +
      (completionTokens / 1000) * COST_MODEL.usdPerThousandCompletionTokens,
  }
}
