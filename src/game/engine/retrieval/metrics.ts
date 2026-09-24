import type { Claim } from './types'

function deduped(rankedIds: readonly string[]): string[] {
  const seen = new Set<string>()
  const ids: string[] = []
  for (const id of rankedIds) {
    if (seen.has(id)) continue
    seen.add(id)
    ids.push(id)
  }
  return ids
}

function cutoff(k: number): number {
  if (!Number.isFinite(k) || k <= 0) return 0
  return Math.floor(k)
}

/** |gold ∩ top k| / |gold|. Empty gold is 0. A repeated id counts once. */
export function recallAtK(rankedIds: readonly string[], gold: ReadonlySet<string>, k: number): number {
  const window = cutoff(k)
  if (gold.size === 0 || window === 0) return 0
  let hits = 0
  for (const id of deduped(rankedIds).slice(0, window)) {
    if (gold.has(id)) hits += 1
  }
  return hits / gold.size
}

/** |gold ∩ top k| / k. The denominator stays k when the list is shorter. */
export function precisionAtK(rankedIds: readonly string[], gold: ReadonlySet<string>, k: number): number {
  const window = cutoff(k)
  if (window === 0) return 0
  let hits = 0
  for (const id of deduped(rankedIds).slice(0, window)) {
    if (gold.has(id)) hits += 1
  }
  return hits / window
}

/** Reciprocal rank of the first gold id. One ranked list, so this is that list's RR. */
export function mrr(rankedIds: readonly string[], gold: ReadonlySet<string>): number {
  if (gold.size === 0) return 0
  const ids = deduped(rankedIds)
  for (let index = 0; index < ids.length; index += 1) {
    if (gold.has(ids[index] ?? '')) return 1 / (index + 1)
  }
  return 0
}

/**
 * Binary nDCG@k. Gain is 1 for a gold id and 0 otherwise.
 * Discount at 1-based rank i is log2(i + 1). Empty gold is 0.
 */
export function ndcgAtK(rankedIds: readonly string[], gold: ReadonlySet<string>, k: number): number {
  const window = cutoff(k)
  if (gold.size === 0 || window === 0) return 0
  const ids = deduped(rankedIds).slice(0, window)
  let dcg = 0
  for (let index = 0; index < ids.length; index += 1) {
    if (gold.has(ids[index] ?? '')) dcg += 1 / Math.log2(index + 2)
  }
  const idealCount = Math.min(window, gold.size)
  let idcg = 0
  for (let index = 0; index < idealCount; index += 1) idcg += 1 / Math.log2(index + 2)
  if (idcg === 0) return 0
  return dcg / idcg
}

/** supported / total. Unsupported and contradicted claims are not supported. Empty input is 0. */
export function faithfulness(claims: readonly Claim[]): number {
  if (claims.length === 0) return 0
  let supported = 0
  for (const claim of claims) {
    if (claim.label === 'supported') supported += 1
  }
  return supported / claims.length
}
