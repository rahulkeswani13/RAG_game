/** Flip later to restore the sequential climb on World 1. */
export const unlockAllDepths = (worldId: string): boolean => worldId === 'rag-basics'

export function depthUnlocked(worldId: string, depth: number, cleared: readonly number[]): boolean {
  if (!Number.isInteger(depth) || depth < 1 || depth > 5) return false
  if (unlockAllDepths(worldId)) return true
  return depth === 1 || cleared.includes(depth - 1)
}

const WORLD1_TITLES = ['Look first', 'Why look', 'Two scores', 'Two failures', 'Cite or stop'] as const

/** Short adult placeholders — not age grades. Five altitudes of the same topic. */
const WORLD_TITLES: Record<string, readonly string[]> = {
  'rag-basics': WORLD1_TITLES,
  chunking: ['Slice text', 'Size tradeoff', 'Overlap cuts', 'Header splits', 'Production cuts'],
  embeddings: ['Meaning vectors', 'Same model', 'Dims cost', 'Hybrid codes', 'Rerank cleanup'],
  'vector-search': ['Nearest neighbors', 'Index types', 'ANN tradeoff', 'Filter first', 'Scale search'],
  'hybrid-rrf': ['Mix rankings', 'RRF fuse', 'Weight knobs', 'Failure cases', 'Production mix'],
  reranking: ['Second pass', 'Cross encoder', 'Latency cost', 'When to skip', 'Cascade rank'],
  'query-rewrite': ['Rewrite query', 'HyDE expand', 'Multi query', 'Follow-ups', 'Rewrite eval'],
  'eval-metrics': ['Score answers', 'Gold sets', 'Offline eval', 'Online signals', 'Gate changes'],
  faithfulness: ['Stay grounded', 'Cite claims', 'Hallucination', 'Judge models', 'Guard rails'],
  'context-eng': ['Pack context', 'Lost middle', 'Budget tokens', 'Order matters', 'Context policy'],
  'agentic-rag': ['Tool loops', 'Plan then act', 'Multi hop', 'Stop rules', 'Agent eval'],
  production: ['Ship safely', 'Freshness SLA', 'ACL filters', 'Cost budgets', 'Ops playbook'],
}

const FALLBACK_TITLES = ['First pass', 'Why it matters', 'Named knobs', 'Failure modes', 'When to choose'] as const

export function levelTitle(worldId: string, depth: number): string {
  const words = WORLD_TITLES[worldId]?.[depth - 1] ?? FALLBACK_TITLES[depth - 1] ?? 'Next step'
  return `Level ${depth} ${words}`
}
