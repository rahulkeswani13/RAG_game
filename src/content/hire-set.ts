const HIRE_ALL_DEPTHS = new Set(['eval-metrics', 'query-rewrite', 'faithfulness'])
const HIRE_D45 = new Set(['rag-basics', 'chunking', 'embeddings'])

/** Authored hint ladder required for this hire-bar set. */
export function isHireHintItem(worldId: string, depth: number): boolean {
  if (HIRE_ALL_DEPTHS.has(worldId)) return true
  return HIRE_D45.has(worldId) && (depth === 4 || depth === 5)
}
