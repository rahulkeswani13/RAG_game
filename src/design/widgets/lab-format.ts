/** Display a lab metric with units and the precision used by the interface. */
export function formatLabMetric(metric: string, value: number | string | boolean | undefined): string {
  if (value === undefined) return 'Unavailable'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'string') return value
  if (metric === 'latencyMs') {
    if (value >= 0 && value < 50) return '<0.1 s'
    return `${(Math.round(value / 100) / 10).toFixed(1)} s`
  }
  if (metric === 'costUsd') {
    if (value === 0) return '$0 per 1,000 requests'
    if (value > 0 && value < 0.01) {
      const perThousand = Math.round(value * 2_000) / 2
      if (perThousand === 0) return '<$0.5 per 1,000 requests'
      const roundedDollars = Number.isInteger(perThousand) ? String(perThousand) : perThousand.toFixed(1)
      return `≈$${roundedDollars} per 1,000 requests`
    }
    return `$${value.toFixed(2)} per request`
  }
  if (['recallAtK', 'precisionAtK', 'mrr', 'ndcgAtK', 'faithfulness', 'citationCoverage', 'neighborRecallAtK'].includes(metric)) {
    return `${Math.round(value * 100)}%`
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(3)
}

/** Authored pass thresholds are exact even when measured estimates display coarsely. */
export function formatLabTarget(metric: string, value: number | string | boolean): string {
  if (metric === 'costUsd' && typeof value === 'number') {
    return value < 0.01
      ? `$${(value * 1_000).toFixed(2)} per 1,000 requests`
      : `$${value.toFixed(2)} per request`
  }
  return formatLabMetric(metric, value)
}

export function directionCopy(metric: string): string | null {
  if (['latencyMs', 'costUsd'].includes(metric)) return 'Lower is better.'
  if (['firstGoldRank', 'firstGoldContextRank', 'firstGoldRecordedContextRank'].includes(metric)) return 'Lower rank is better; 1 is first.'
  if (['recallAtK', 'precisionAtK', 'mrr', 'ndcgAtK', 'faithfulness', 'citationCoverage', 'neighborRecallAtK'].includes(metric)) {
    return 'Higher is better.'
  }
  return null
}
