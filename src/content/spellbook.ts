import type { SpellbookCard } from './schema'
import { spellbookFileSchema } from './schema'
import raw from './spellbook.json'

const parsed = spellbookFileSchema.parse(raw)

export const SPELLBOOK: SpellbookCard[] = parsed

export type { SpellbookCard }

export function getSpellbookCard(id: string | undefined): SpellbookCard | undefined {
  if (!id) return undefined
  return SPELLBOOK.find((c) => c.id === id || c.glossaryTerm === id)
}
