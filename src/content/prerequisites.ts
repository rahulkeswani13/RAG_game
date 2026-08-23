import type { ContentItem, GlossaryEntry } from './schema'

export interface Finding {
  level: 'error' | 'warn'
  where: string
  message: string
}

export function ordinalFor(worldId: string, depth: number, orderByWorld: Map<string, number>): number {
  const order = orderByWorld.get(worldId) ?? 999
  return order * 10 + depth
}

export function checkTagPrerequisites(
  items: ContentItem[],
  glossary: GlossaryEntry[],
  orderByWorld: Map<string, number>,
): Finding[] {
  const findings: Finding[] = []
  const glossByTag = new Map(glossary.map((e) => [e.tag, e]))

  // duplicate tag
  const seen = new Set<string>()
  for (const e of glossary) {
    if (seen.has(e.tag)) findings.push({ level: 'error', where: 'glossary.json', message: `duplicate tag "${e.tag}"` })
    else seen.add(e.tag)
    if (!orderByWorld.has(e.firstIntroduced.worldId)) {
      findings.push({ level: 'error', where: `glossary.json:${e.tag}`, message: `unknown worldId "${e.firstIntroduced.worldId}" in firstIntroduced` })
    }
    if (e.related) for (const r of e.related) {
      if (!glossByTag.has(r) && !['retrieval', 'vector-search'].includes(r)) {
        // related may be tag not strictly required to exist, warn only
      }
    }
    // prerequisites strictly earlier than entry itself
    // if entry has related as prereqs? we use related as soft prereq check if we had prerequisites field — keep simple
  }

  for (const item of items) {
    const tags = (item as unknown as { tags?: string[] }).tags
    if (!tags || tags.length === 0) continue
    for (const tag of tags) {
      const entry = glossByTag.get(tag)
      if (!entry) {
        findings.push({ level: 'error', where: `${item.worldId}:${item.id}`, message: `unknown tag "${tag}" not in glossary.json` })
        continue
      }
      const itemOrd = ordinalFor(item.worldId, item.depth, orderByWorld)
      const glossOrd = ordinalFor(entry.firstIntroduced.worldId, entry.firstIntroduced.depth, orderByWorld)
      if (itemOrd < glossOrd) {
        findings.push({
          level: 'error',
          where: `${item.worldId}:${item.id}`,
          message: `tag "${tag}" at ${item.worldId} d${item.depth} precedes firstIntroduced ${entry.firstIntroduced.worldId} d${entry.firstIntroduced.depth}`,
        })
      }
    }
  }

  return findings
}

export function glossaryCoverage(glossary: GlossaryEntry[], lessonsSeen: Record<string, number[]>): { seen: number; total: number; pct: number } {
  // coverage = how many glossary tags have been introduced via lessonsSeen containing their firstIntroduced
  let seen = 0
  for (const e of glossary) {
    const key = `${e.firstIntroduced.worldId}-core`
    const arr = lessonsSeen[key] ?? []
    if (arr.includes(e.firstIntroduced.depth) || arr.some((d) => d > e.firstIntroduced.depth)) seen++
  }
  return { seen, total: glossary.length, pct: glossary.length === 0 ? 0 : Math.round((seen / glossary.length) * 100) }
}
