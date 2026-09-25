import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { scoreBlindResponse } from '../src/content/blind-score'
import { worldFileSchema, type ContentItem } from '../src/content/schema'

interface BlindAnswer {
  id: string
  response: unknown
  flags?: ('ambiguous' | 'absurd' | 'factual' | 'not-taught')[]
  note?: string
}

interface BlindLevel {
  worldId: string
  depth: number
  answers: BlindAnswer[]
}

const root = join(import.meta.dirname!, '..')
const worldId = process.argv[2]
if (!worldId || !/^[a-z0-9-]+$/.test(worldId)) throw new Error('Usage: score-blind-review.ts <world-id>')
const contentPath = join(root, 'src/content/worlds', `${worldId}.json`)
const reviewPath = join(root, 'docs/content-review', `${worldId}.md`)
const world = worldFileSchema.parse(JSON.parse(readFileSync(contentPath, 'utf8')))
const byId = new Map<string, ContentItem>(world.items.map((item) => [item.id, item]))
const answers = new Map<string, BlindAnswer>()

for (const depth of [1, 2, 3, 4, 5]) {
  const path = join(root, 'docs/content-review-blind-results', `${worldId}-level-${depth}.json`)
  if (!existsSync(path)) throw new Error(`Missing blind response file: ${path}`)
  const level = JSON.parse(readFileSync(path, 'utf8')) as BlindLevel
  if (level.worldId !== worldId || level.depth !== depth || !Array.isArray(level.answers)) {
    throw new Error(`Invalid blind response header: ${path}`)
  }
  for (const answer of level.answers) {
    const item = byId.get(answer.id)
    if (!item || item.depth !== depth) throw new Error(`Unknown or wrong-level id: ${answer.id}`)
    if (answers.has(answer.id)) throw new Error(`Duplicate blind answer: ${answer.id}`)
    answers.set(answer.id, answer)
  }
}

const missing = world.items.filter((item) => !answers.has(item.id)).map((item) => item.id)
if (missing.length) throw new Error(`Missing ${missing.length} answers: ${missing.join(', ')}`)

const wrong: string[] = []
const flagged: Record<'ambiguous' | 'absurd' | 'factual' | 'not-taught', string[]> = {
  ambiguous: [], absurd: [], factual: [], 'not-taught': [],
}
const notes: string[] = []
for (const item of world.items) {
  const answer = answers.get(item.id)!
  if (!scoreBlindResponse(item, answer.response)) wrong.push(item.id)
  for (const flag of answer.flags ?? []) {
    if (!(flag in flagged)) throw new Error(`Unknown flag ${flag} on ${item.id}`)
    flagged[flag].push(item.id)
  }
  if (answer.note) notes.push(`- ${item.id}: ${answer.note}`)
}

const total = world.items.length
const correct = total - wrong.length
const accuracy = correct / total
const absurdRate = flagged.absurd.length / total
const passing = accuracy >= 0.9 && absurdRate <= 0.05 && flagged.factual.length === 0 &&
  flagged.ambiguous.length === 0 && flagged['not-taught'].length === 0
const section = [
  '## Blind-solver result', '',
  `Fresh blind review: **${correct}/${total} correct (${(accuracy * 100).toFixed(1)}%)**.`,
  `Ambiguous: ${flagged.ambiguous.length}; guessable from absurd alternatives: ${flagged.absurd.length} (${(absurdRate * 100).toFixed(1)}%); factual errors: ${flagged.factual.length}; not taught: ${flagged['not-taught'].length}.`,
  `Gate: **${passing ? 'passed' : 'needs fixes and a fresh rerun'}**.`, '',
  `Wrong answers: ${wrong.length ? wrong.join(', ') : 'none'}.`,
  ...Object.entries(flagged).map(([flag, ids]) => `${flag} flags: ${ids.length ? ids.join(', ') : 'none'}.`),
  ...(notes.length ? ['', 'Reviewer notes:', '', ...notes] : []),
  '',
].join('\n')

if (!existsSync(reviewPath)) throw new Error(`Run export-review.ts first: ${reviewPath}`)
const review = readFileSync(reviewPath, 'utf8')
const marker = '## Blind-solver result'
if (!review.includes(marker)) throw new Error(`Review file lacks blind-solver section: ${reviewPath}`)
writeFileSync(reviewPath, review.slice(0, review.indexOf(marker)) + section)
console.log(`${worldId}: ${correct}/${total} (${(accuracy * 100).toFixed(1)}%); absurd ${flagged.absurd.length}/${total}; factual ${flagged.factual.length}; ${passing ? 'PASS' : 'FAIL'}`)
if (!passing) process.exitCode = 1
