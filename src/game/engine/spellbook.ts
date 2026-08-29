import type { ContentItem } from '../../content/schema'
import type { SpellbookCard } from '../../content/spellbook'

export const WORLD_PRIMARY_CONCEPT: Record<string, string> = {
  'rag-basics': 'rag',
  chunking: 'chunk',
  embeddings: 'embedding',
  'vector-search': 'vector-search',
  'hybrid-rrf': 'hybrid',
  reranking: 'rerank',
  'query-rewrite': 'query-rewrite',
  'eval-metrics': 'faithfulness',
  faithfulness: 'faithfulness',
  'context-eng': 'context-eng',
  'agentic-rag': 'agentic-rag',
  production: 'production',
}

export function conceptForItem(item: Pick<ContentItem, 'worldId'> & { tags?: string[] }): string {
  const tag = item.tags?.[0]
  if (tag) return tag
  return WORLD_PRIMARY_CONCEPT[item.worldId] ?? item.worldId
}

function unique(ids: string[]): string[] {
  return [...new Set(ids)]
}

export function applyConceptMiss(
  unlocked: string[],
  counts: Record<string, number>,
  conceptId: string,
  cards: SpellbookCard[],
): { unlocked: string[]; conceptMisses: Record<string, number>; autoOpenId: string | null } {
  const card = cards.find((c) => c.id === conceptId || c.glossaryTerm === conceptId)
  if (!card) {
    return { unlocked, conceptMisses: counts, autoOpenId: null }
  }
  const nextCount = (counts[card.id] ?? 0) + 1
  const nextUnlocked = unlocked.includes(card.id) ? unlocked : [...unlocked, card.id]
  return {
    unlocked: nextUnlocked,
    conceptMisses: { ...counts, [card.id]: nextCount },
    autoOpenId: nextCount >= 2 ? card.id : null,
  }
}

export function applyWorldClear(unlocked: string[], worldId: string, cards: SpellbookCard[]): string[] {
  const add = cards.filter((c) => c.worldId === worldId).map((c) => c.id)
  return unique([...unlocked, ...add])
}
