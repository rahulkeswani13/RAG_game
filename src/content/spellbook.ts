import type { SpellbookCard } from './schema'
import { spellbookFileSchema } from './schema'
import raw from './spellbook.json'
import glossary from './glossary.json'

const parsed = spellbookFileSchema.parse(raw)

export const SPELLBOOK: SpellbookCard[] = parsed

export type { SpellbookCard }

export function getSpellbookCard(id: string | undefined): SpellbookCard | undefined {
  if (!id) return undefined
  return SPELLBOOK.find((c) => c.id === id || c.glossaryTerm === id)
}

const titleByTag = new Map(glossary.map((entry) => [entry.tag, entry.term]))

export function spellbookTitle(card: SpellbookCard): string {
  return titleByTag.get(card.glossaryTerm) ?? card.glossaryTerm
}
