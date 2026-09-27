import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { z } from 'zod'
import { worldFileSchema, type ContentItem, glossaryFileSchema, spellbookFileSchema } from '../src/content/schema'
import { earlyTeachMomentTerms, evidenceTextBlob, missingScenarioEvidence } from '../src/game/engine/scenario-evidence'
import { checkTagPrerequisites } from '../src/content/prerequisites'
import { isHireHintItem } from '../src/content/hire-set'
import { lessons } from '../src/content/lessons'
import { IN_THE_WILD_CALLOUTS, validateInTheWildCallouts } from '../src/content/in-the-wild'
import { auditPhase2Item, auditPhase2Lesson, standInsInValues } from '../src/content/phase2-quality'
import { INCIDENT_CATALOG } from '../src/content/incidents'
import { raggyLines, raggyNoticing } from '../src/data/raggy-lines'
import { interviewerLines } from '../src/data/interviewer-lines'
import {
  absoluteWordWarning,
  bannedDistractorHits,
  lengthWarning,
  longestCorrectRate,
  xpBaseMismatch,
  type XpDepth,
} from '../src/content/quality'

const WORLDS_DIR = join(import.meta.dirname!, '..', 'src', 'content', 'worlds')
const GLOBE_PATH = join(import.meta.dirname!, '..', 'src', 'content', 'generated', 'globe.json')
const PHASE2_STRICT = process.env.PHASE2_STRICT === '1'
const PHASE2_WORLD = process.env.PHASE2_WORLD

const JARGON = [
  'ann',
  'rrf',
  'hnsw',
  'ndcg',
  'mrr',
  'recall@k',
  'precision@k',
  'hyde',
  'bm25',
  'cross-encoder',
  'bi-encoder',
  'quantiz',
  'ivf',
]

function containsJargon(text: string): string | null {
  const lower = text.toLowerCase()
  for (const term of JARGON) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')
    if (re.test(lower)) return term
  }
  return null
}

interface Finding {
  level: 'error' | 'warn'
  where: string
  message: string
}

function shingles(text: string, k = 3): Set<string> {
  const words = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  const out = new Set<string>()
  for (let i = 0; i <= words.length - k; i++) out.add(words.slice(i, i + k).join(' '))
  return out
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const s of a) if (b.has(s)) inter++
  return inter / (a.size + b.size - inter)
}

const findings: Finding[] = []
const allIds = new Map<string, string>()
const allItems: ContentItem[] = []
const orderByWorld = new Map<string, number>()

for (const message of validateInTheWildCallouts(IN_THE_WILD_CALLOUTS, lessons)) {
  findings.push({ level: 'error', where: 'in-the-wild.ts', message })
}

let files: string[] = []
try {
  files = readdirSync(WORLDS_DIR).filter((f) => f.endsWith('.json'))
} catch {
  console.error(`worlds directory missing: ${WORLDS_DIR}`)
  process.exit(1)
}

if (files.length === 0) {
  console.error('no world JSON files found — generate content first')
  process.exit(1)
}

for (const file of files) {
  const path = join(WORLDS_DIR, file)
  const parsed = worldFileSchema.safeParse(JSON.parse(readFileSync(path, 'utf8')))
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      findings.push({ level: 'error', where: file, message: `${issue.path.join('.')}: ${issue.message}` })
    }
    continue
  }
  const { world, items } = parsed.data
  orderByWorld.set(world.id, world.order)
  if (!file.startsWith(world.id)) {
    findings.push({ level: 'warn', where: file, message: `filename "${file}" does not start with world id "${world.id}"` })
  }
  for (const item of items) {
    const w = `${file}:${item.id}`
    if (allIds.has(item.id)) findings.push({ level: 'error', where: w, message: `duplicate id (also in ${allIds.get(item.id)})` })
    allIds.set(item.id, file)
    allItems.push(item)

    if (PHASE2_STRICT && (!PHASE2_WORLD || PHASE2_WORLD === world.id)) {
      for (const message of auditPhase2Item(item, world.order)) {
        findings.push({ level: 'error', where: w, message })
      }
    }

    if (item.worldId !== world.id) {
      findings.push({ level: 'error', where: w, message: `item.worldId "${item.worldId}" ≠ world.id "${world.id}"` })
    }
    if (item.kind === 'scenario') {
      const bestCount = item.options.filter((o) => o.best).length
      if (bestCount !== 1) findings.push({ level: 'error', where: w, message: `scenario needs exactly one best option, found ${bestCount}` })
      for (const message of missingScenarioEvidence(world.order, item)) {
        findings.push({ level: 'error', where: w, message })
      }
      if (item.evidence) {
        for (const term of earlyTeachMomentTerms(world.id, item.depth, evidenceTextBlob(item))) {
          findings.push({ level: 'error', where: w, message: `teach-moment term "${term}" before it is taught` })
        }
      }
    }
    if (item.depth <= 2 && !item.explanation.startsWith('http')) {
      const hit = containsJargon(`${item.prompt} ${item.explanation} ${item.hint1 ?? ''} ${item.hint2 ?? ''} ${item.reveal ?? ''}`)
      const taughtHere =
        (world.id === 'reranking' &&
          item.depth === 2 &&
          (hit === 'cross-encoder' || hit === 'bi-encoder')) ||
        (world.id === 'query-rewrite' && item.depth === 2 && hit === 'hyde')
      if (hit && !taughtHere) findings.push({ level: 'warn', where: w, message: `jargon "${hit}" at depth ${item.depth}` })
    }
    if (isHireHintItem(item.worldId, item.depth)) {
      if (!item.hint1 || !item.hint2 || !item.reveal) {
        findings.push({ level: 'error', where: w, message: 'hire-set item missing hint1/hint2/reveal' })
      } else if (item.hint1 === item.hint2 || item.hint2 === item.reveal) {
        findings.push({ level: 'error', where: w, message: 'hire-set hints must be three distinct rungs' })
      }
    }
  }
}

const globeVectorSchema = z.tuple([z.number().finite(), z.number().finite(), z.number().finite()])
const globeSchema = z.object({
  model: z.string().min(1),
  generatedAt: z.string().datetime(),
  points: z.array(z.object({
    id: z.string().min(1),
    worldId: z.string().min(1),
    kind: z.enum(['panel', 'glossary']),
    label: z.string().min(1),
    xyz: globeVectorSchema,
  })),
  worldCentroids: z.array(z.object({ worldId: z.string().min(1), xyz: globeVectorSchema })),
})

try {
  const rawGlobe = JSON.parse(readFileSync(GLOBE_PATH, 'utf8'))
  const parsedGlobe = globeSchema.safeParse(rawGlobe)
  if (!parsedGlobe.success) {
    for (const issue of parsedGlobe.error.issues) {
      findings.push({ level: 'error', where: 'generated/globe.json', message: `${issue.path.join('.')}: ${issue.message}` })
    }
  } else {
    const globe = parsedGlobe.data
    if (globe.points.length > 400) {
      findings.push({ level: 'error', where: 'generated/globe.json', message: `has ${globe.points.length} points; maximum is 400` })
    }
    const pointIds = new Set<string>()
    const worldPointCounts = new Map<string, number>()
    for (const point of globe.points) {
      if (pointIds.has(point.id)) findings.push({ level: 'error', where: 'generated/globe.json', message: `duplicate point id "${point.id}"` })
      pointIds.add(point.id)
      worldPointCounts.set(point.worldId, (worldPointCounts.get(point.worldId) ?? 0) + 1)
      if (!orderByWorld.has(point.worldId)) {
        findings.push({ level: 'error', where: 'generated/globe.json', message: `unknown point worldId "${point.worldId}"` })
      }
      if (Math.abs(Math.hypot(...point.xyz) - 1) > 0.01) {
        findings.push({ level: 'error', where: `generated/globe.json:${point.id}`, message: 'xyz must be normalized onto the unit sphere' })
      }
    }
    for (const worldId of orderByWorld.keys()) {
      if ((worldPointCounts.get(worldId) ?? 0) === 0) {
        findings.push({ level: 'error', where: 'generated/globe.json', message: `world "${worldId}" has no points` })
      }
    }
    const centroidWorlds = new Set<string>()
    for (const centroid of globe.worldCentroids) {
      if (centroidWorlds.has(centroid.worldId)) {
        findings.push({ level: 'error', where: 'generated/globe.json', message: `duplicate world centroid "${centroid.worldId}"` })
      }
      centroidWorlds.add(centroid.worldId)
      if (!orderByWorld.has(centroid.worldId)) {
        findings.push({ level: 'error', where: 'generated/globe.json', message: `unknown centroid worldId "${centroid.worldId}"` })
      }
      if (Math.abs(Math.hypot(...centroid.xyz) - 1) > 0.01) {
        findings.push({ level: 'error', where: `generated/globe.json:${centroid.worldId}`, message: 'centroid xyz must be normalized onto the unit sphere' })
      }
    }
  }
} catch {
  findings.push({ level: 'error', where: 'generated/globe.json', message: 'missing or invalid — run npm run gen:globe' })
}

if (PHASE2_STRICT) {
  for (const lesson of lessons) {
    if (PHASE2_WORLD && lesson.worldId !== PHASE2_WORLD) continue
    const order = orderByWorld.get(lesson.worldId)
    if (order === undefined) continue
    for (const message of auditPhase2Lesson(lesson, order)) {
      findings.push({ level: 'error', where: `${lesson.worldId}:Level ${lesson.depth}`, message })
    }
  }
}

for (let i = 0; i < allItems.length; i++) {
  for (let j = i + 1; j < allItems.length; j++) {
    const a = allItems[i]
    const b = allItems[j]
    if (a.worldId !== b.worldId || a.depth !== b.depth) continue
    const sim = jaccard(shingles(a.prompt), shingles(b.prompt))
    if (sim >= 0.85) {
      findings.push({ level: 'warn', where: `${a.id} ~ ${b.id}`, message: `near-duplicate prompts (similarity ${(sim * 100).toFixed(0)}%)` })
    }
  }
}

// — prereq guarantee: every tagged item's glossary entry was introduced earlier (Q5:C, Q12) —
try {
  const glossPath = join(import.meta.dirname!, '..', 'src', 'content', 'glossary.json')
  const raw = JSON.parse(readFileSync(glossPath, 'utf8'))
  const parsedGloss = glossaryFileSchema.safeParse(raw)
  if (!parsedGloss.success) {
    for (const iss of parsedGloss.error.issues) findings.push({ level: 'error', where: 'glossary.json', message: `${iss.path.join('.')}: ${iss.message}` })
  } else {
    const glossary = Array.isArray(parsedGloss.data) ? parsedGloss.data : parsedGloss.data.terms
    if (PHASE2_STRICT && !PHASE2_WORLD) {
      for (const entry of glossary) {
        for (const hit of standInsInValues([entry.shortDef, entry.longDef], 3)) {
          findings.push({ level: 'error', where: `glossary.json:${entry.tag}`, message: `stand-in "${hit}"` })
        }
      }
    }
    const prereqFindings = checkTagPrerequisites(allItems, glossary, orderByWorld)
    // respect A warn-first: missing glossary is already handled above; prereq errors stay errors
    findings.push(...prereqFindings)
  }
} catch {
  findings.push({ level: 'warn', where: 'glossary.json', message: 'missing — prerequisite checks skipped until glossary ships' })
}

try {
  const spellPath = join(import.meta.dirname!, '..', 'src/content/spellbook.json')
  const rawSpell = JSON.parse(readFileSync(spellPath, 'utf8'))
  const parsedSpell = spellbookFileSchema.safeParse(rawSpell)
  if (!parsedSpell.success) {
    for (const iss of parsedSpell.error.issues) {
      findings.push({ level: 'error', where: 'spellbook.json', message: `${iss.path.join('.')}: ${iss.message}` })
    }
  } else {
    const cards = parsedSpell.data
    const ids = new Set<string>()
    const terms = new Set<string>()
    let glossTags = new Set<string>()
    try {
      const glossRaw = JSON.parse(readFileSync(join(import.meta.dirname!, '..', 'src/content/glossary.json'), 'utf8'))
      const gloss = Array.isArray(glossRaw) ? glossRaw : glossRaw.terms
      glossTags = new Set((gloss as { tag: string }[]).map((e) => e.tag))
    } catch {
      glossTags = new Set()
    }
    for (const c of cards) {
      if (PHASE2_STRICT && !PHASE2_WORLD) {
        for (const hit of standInsInValues([c.definition, c.example, c.antiPattern], 3)) {
          findings.push({ level: 'error', where: `spellbook.json:${c.id}`, message: `stand-in "${hit}"` })
        }
      }
      if (ids.has(c.id)) findings.push({ level: 'error', where: `spellbook.json:${c.id}`, message: 'duplicate card id' })
      ids.add(c.id)
      if (terms.has(c.glossaryTerm)) findings.push({ level: 'error', where: `spellbook.json:${c.id}`, message: `duplicate glossaryTerm "${c.glossaryTerm}"` })
      terms.add(c.glossaryTerm)
      if (glossTags.size > 0 && !glossTags.has(c.glossaryTerm)) {
        findings.push({ level: 'error', where: `spellbook.json:${c.id}`, message: `glossaryTerm "${c.glossaryTerm}" not in glossary.json` })
      }
      if (!orderByWorld.has(c.worldId)) {
        findings.push({ level: 'error', where: `spellbook.json:${c.id}`, message: `unknown worldId "${c.worldId}"` })
      }
    }
  }
} catch {
  findings.push({ level: 'error', where: 'spellbook.json', message: 'missing spellbook catalog' })
}

if (PHASE2_STRICT && !PHASE2_WORLD) {
  for (const graph of INCIDENT_CATALOG) {
    const copy = [graph.title, graph.blurb, graph.classLabel, graph.hint1, graph.hint2, graph.reveal]
    for (const [nodeId, node] of Object.entries(graph.nodes)) {
      for (const hit of standInsInValues([node.text, node.choices?.map((choice) => [choice.label, choice.note]), node.verdict], 3)) {
        findings.push({ level: 'error', where: `incidents.ts:${graph.id}.${nodeId}`, message: `stand-in "${hit}"` })
      }
    }
    for (const hit of standInsInValues(copy, 3)) findings.push({ level: 'error', where: `incidents.ts:${graph.id}`, message: `stand-in "${hit}"` })
  }
  for (const [file, copy] of [['raggy-lines.ts', [raggyLines, raggyNoticing]], ['interviewer-lines.ts', interviewerLines]] as const) {
    for (const hit of standInsInValues(copy, 3)) findings.push({ level: 'error', where: file, message: `stand-in "${hit}"` })
  }
}

function optionPair(item: ContentItem): { correct: string | null; wrongs: string[] } | null {
  if (item.kind === 'scenario') {
    const best = item.options.filter((o) => o.best)
    if (best.length !== 1) return null
    return {
      correct: best[0]!.label,
      wrongs: item.options.filter((o) => !o.best).map((o) => o.label),
    }
  }
  if (item.kind !== 'quiz') return null
  if (item.format === 'mcq') {
    const correct = item.choices[item.answerIndex]
    if (correct === undefined) return null
    return { correct, wrongs: item.choices.filter((_, i) => i !== item.answerIndex) }
  }
  if (item.format === 'multi') {
    return { correct: null, wrongs: item.choices.filter((_, i) => !item.answerIndices.includes(i)) }
  }
  return null
}

const byWorld = new Map<string, ContentItem[]>()
for (const item of allItems) {
  const list = byWorld.get(item.worldId) ?? []
  list.push(item)
  byWorld.set(item.worldId, list)
}

for (const [worldId, items] of byWorld) {
  const rate = longestCorrectRate(items)
  if (rate > 0.4) {
    findings.push({
      level: 'error',
      where: worldId,
      message: `correct option is strictly longest on ${Math.round(rate * 100)}% of mcq and scenario items (maximum 40%)`,
    })
  }
  let lengthFlags = 0
  let absoluteFlags = 0
  for (const item of items) {
    const pair = optionPair(item)
    if (!pair) continue
    for (const wrong of pair.wrongs) {
      for (const hit of bannedDistractorHits(wrong)) {
        findings.push({
          level: 'error',
          where: `${worldId}:${item.id}`,
          message: `banned distractor "${hit}"`,
        })
      }
      if (absoluteWordWarning(wrong)) absoluteFlags += 1
    }
    if (pair.correct !== null && lengthWarning(pair.correct, pair.wrongs)) lengthFlags += 1
  }
  if (lengthFlags > 0) {
    findings.push({
      level: 'warn',
      where: worldId,
      message: `${lengthFlags} items have a correct option outside 0.6–1.5× the average wrong-option length`,
    })
  }
  if (absoluteFlags > 0) {
    findings.push({
      level: 'warn',
      where: worldId,
      message: `${absoluteFlags} wrong options use always or never`,
    })
  }
}

const xpChecked = allItems.flatMap((item) => {
  if (item.depth < 1 || item.depth > 5) return []
  return [{ id: item.id, depth: item.depth as XpDepth, xpBase: item.xpBase }]
})
const xpMiss = xpBaseMismatch(xpChecked)
if (xpMiss.length > 0) {
  findings.push({
    level: 'error',
    where: 'xpBase',
    message: `${xpMiss.length} items do not match the 10/18/26/36/50 ladder`,
  })
}

const errors = findings.filter((f) => f.level === 'error')
const warns = findings.filter((f) => f.level === 'warn')
for (const f of warns) console.warn(`WARN [${f.where}] ${f.message}`)
for (const f of errors) console.error(`ERROR [${f.where}] ${f.message}`)

console.log(`\nvalidated ${files.length} worlds, ${allItems.length} items — ${errors.length} errors, ${warns.length} warnings (${Math.round(performance.now())}ms)`)
if (errors.length > 0) process.exit(1)
