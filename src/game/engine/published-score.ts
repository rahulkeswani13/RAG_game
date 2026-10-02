export interface PredictedAction {
  action: string
  probability: number
  weight: number
}

export interface PublishedScore {
  contributions: { action: string; value: number }[]
  subtotal: number
}

/** Isolated weighted subtotal for authored probabilities, not X's full feed score. */
export function scorePublishedActions(actions: readonly PredictedAction[]): PublishedScore {
  const contributions = actions.map(({ action, probability, weight }) => {
    if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
      throw new Error(`Invalid predicted probability for ${action}`)
    }
    if (!Number.isFinite(weight)) throw new Error(`Invalid published weight for ${action}`)
    return { action, value: probability * weight }
  })
  return { contributions, subtotal: contributions.reduce((total, item) => total + item.value, 0) }
}
