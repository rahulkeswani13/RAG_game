import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lessons } from '../src/content/lessons'
import { worldFileSchema, type ContentItem, type QuizItem, type WorldFile } from '../src/content/schema'
import { seededOrder } from '../src/game/engine/shuffle'

const root = join(import.meta.dirname!, '..')
const worldsDir = join(root, 'src/content/worlds')
const outputDir = join(root, 'docs/content-review')
const blindDir = join(root, 'docs/content-review-blind')
const blind = process.argv.includes('--blind')
const requestedDepthArg = process.argv.find((arg) => arg.startsWith('--depth='))
const requestedDepth = requestedDepthArg ? Number(requestedDepthArg.slice('--depth='.length)) : undefined
if (requestedDepth !== undefined && (!blind || !Number.isInteger(requestedDepth) || requestedDepth < 1 || requestedDepth > 5)) {
  throw new Error('--depth requires --blind and a value from 1 to 5')
}
const requestedWorld = process.argv.slice(2).find((arg) => !arg.startsWith('--'))

function printable(value: unknown): string {
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

function choicesFor(item: QuizItem): string[] {
  switch (item.format) {
    case 'mcq':
    case 'multi':
      return item.choices
    case 'ordering':
      return item.steps
    case 'matching':
      return item.pairs.map((pair) => `${pair.left} ↔ ${pair.right}`)
    case 'numeric':
      return [`Enter a number${item.unit ? ` (${item.unit})` : ''}.`]
    case 'buckets':
      return item.chips.map((chip) => chip.label)
    case 'cloze':
      return item.options
    case 'stages':
      return item.steps ?? ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval']
    case 'hunt':
      return item.claims
    case 'judge':
      return [`A: ${item.answerA}`, `B: ${item.answerB}`]
    case 'querylab':
      return ['Free-text query rewrite']
    case 'scatter':
      return item.chips.map((chip) => chip.label)
  }
}

function answerFor(item: QuizItem): string {
  switch (item.format) {
    case 'mcq': return `${item.answerIndex + 1}: ${item.choices[item.answerIndex]}`
    case 'multi': return item.answerIndices.map((index) => `${index + 1}: ${item.choices[index]}`).join('; ')
    case 'ordering': return item.correctOrder.map((index) => item.steps[index]).join(' → ')
    case 'matching': return item.pairs.map((pair) => `${pair.left} ↔ ${pair.right}`).join('; ')
    case 'numeric': return `${item.answer}${item.unit ?? ''} (±${item.tolerance ?? 0})`
    case 'buckets': return item.chips.map((chip) => `${chip.label} → ${item.buckets[chip.to]?.label}`).join('; ')
    case 'cloze': return item.answers.map((index) => item.options[index]).join('; ')
    case 'stages': return (item.steps ?? ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval']).join(' → ')
    case 'hunt': return `${item.badIndex + 1}: ${item.claims[item.badIndex]}`
    case 'judge': return `${item.better}: ${item.why}`
    case 'querylab': return `Gold terms: ${item.goldTerms.join(', ')}; minimum coverage: ${item.minCoverage}`
    case 'scatter': return item.chips.map((chip) => `${chip.label} → (${chip.gx}, ${chip.gy})`).join('; ')
  }
}

function blindAnswerFormat(item: ContentItem): string {
  if (item.kind === 'scenario') return 'One displayed option number.'
  switch (item.format) {
    case 'mcq':
    case 'hunt': return 'One displayed option number.'
    case 'multi': return 'All correct displayed option numbers, comma separated.'
    case 'ordering':
    case 'stages': return 'Displayed option numbers in the correct sequence.'
    case 'matching': return 'For each left term in displayed order, the matching right-term number.'
    case 'numeric': return 'A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.'
    case 'buckets': return 'For each chip in displayed order, its bucket number.'
    case 'cloze': return 'For each blank in order, the displayed word-bank number.'
    case 'judge': return 'A or B.'
    case 'querylab': return 'The rewritten query text.'
    case 'scatter': return 'For each displayed chip, give [x,y] on an empty 8×6 grid (x: 0–7, y: 0–5). Any location works if related chips cluster and unrelated chips are apart.'
  }
}

function renderItem(item: ContentItem): string {
  const lines = [`### ${item.id} — ${item.kind === 'quiz' ? item.format : 'scenario'}`, '', `**Prompt:** ${item.prompt}`, '']
  if (blind) lines.push(`**Answer format:** ${blindAnswerFormat(item)}`, '')
  if (item.kind === 'scenario') {
    lines.push(`**Situation:** ${item.situation}`, '')
    if (item.evidence) lines.push(`**Input artifact:** ${item.evidence.inputLabel}: ${item.evidence.inputText}`, '')
    const order = blind ? seededOrder(item.options.length, `${item.id}:blind`) : item.options.map((_, index) => index)
    for (const [displayIndex, originalIndex] of order.entries()) {
      const option = item.options[originalIndex]!
      lines.push(`${displayIndex + 1}. ${option.label}`)
      if (!blind) {
        lines.push(`   - ${option.best ? '**Best answer.**' : 'Wrong answer.'} ${option.why ?? 'Rationale missing.'}`)
        if (option.misconception) lines.push(`   - Misconception: \`${option.misconception}\``)
        if (option.evidence) {
          for (const line of option.evidence.lines) lines.push(`   - Evidence: ${line.label}: ${line.text}`)
          lines.push(`   - Outcome: ${option.evidence.consequence}`)
        }
      }
    }
  } else {
    if (item.format === 'hunt') lines.push(`**Context:** ${item.context.join(' / ')}`, '')
    if (item.format === 'judge') lines.push(`**Context:** ${item.context}`, '')
    if (item.format === 'cloze') lines.push(`**Template:** ${item.template}`, '')
    if (item.format === 'buckets') lines.push(`**Buckets:** ${item.buckets.map((bucket, index) => `${index + 1}. ${bucket.label}`).join(' / ')}`, '')
    if (blind && item.format === 'matching') {
      lines.push('**Left terms:**')
      for (const [position, index] of seededOrder(item.pairs.length, `${item.id}:blind-left`).entries()) {
        lines.push(`${position + 1}. ${item.pairs[index]?.left}`)
      }
      lines.push('', '**Right terms:**')
      for (const [position, index] of seededOrder(item.pairs.length, `${item.id}:blind-right`).entries()) {
        lines.push(`${position + 1}. ${item.pairs[index]?.right}`)
      }
    } else {
      const choices = choicesFor(item)
      const order = blind ? seededOrder(choices.length, `${item.id}:blind`) : choices.map((_, index) => index)
      for (const [displayIndex, originalIndex] of order.entries()) {
        lines.push(`${displayIndex + 1}. ${choices[originalIndex]}`)
        if (!blind && (item.format === 'mcq' || item.format === 'multi')) {
          lines.push(`   - ${item.rationales?.[originalIndex] ?? 'Rationale missing.'}`)
          const misconception = item.misconceptions?.[originalIndex]
          if (misconception) lines.push(`   - Misconception: \`${misconception}\``)
        }
      }
    }
    if (!blind) lines.push('', `**Answer:** ${answerFor(item)}`)
  }
  if (!blind) {
    lines.push('', `**Explanation:** ${item.explanation}`)
    if (item.tags?.length) lines.push(`**Tags:** ${item.tags.map((tag) => `\`${tag}\``).join(', ')}`)
  }
  lines.push('')
  return lines.map(printable).join('\n')
}

function renderWorld(file: WorldFile): string {
  const lines = [`# ${file.world.title} — ${blind ? 'blind review' : 'content review'}`, '', `World: \`${file.world.id}\` · ${file.items.length} items`, '']
  if (blind) {
    lines.push('Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.', '')
    lines.push('Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.', '')
  }
  for (const depth of [1, 2, 3, 4, 5]) {
    if (requestedDepth !== undefined && depth !== requestedDepth) continue
    lines.push(`## Level ${depth}`, '')
    for (const lesson of lessons.filter((entry) => entry.worldId === file.world.id && entry.depth === depth)) {
      lines.push('### Teaching panels', '')
      for (const panel of lesson.panels) {
        lines.push(`**${panel.title}** — ${panel.body}`, '')
        if (panel.caption) lines.push(`**Caption:** ${panel.caption}`, '')
        if (!blind && panel.visual) lines.push(`**Visual key:** \`${panel.visual}\``, '')
        if (!blind && panel.sources?.length) lines.push(...panel.sources.map((source) => `- Source: [${source.title}](${source.url})`), '')
      }
    }
    lines.push('### Scenarios and questions', '')
    for (const item of file.items.filter((entry) => entry.depth === depth)) lines.push(renderItem(item))
  }
  if (!blind) lines.push('## Blind-solver result', '', 'Pending. Record total correct / total, ambiguous items, absurd-alternative flags, factual errors, fixes, and rerun result.', '')
  return lines.join('\n')
}

const filenames = readdirSync(worldsDir).filter((name) =>
  name.endsWith('.json') && (!requestedWorld || name === `${requestedWorld}.json`),
)
const target = blind ? blindDir : outputDir
mkdirSync(target, { recursive: true })
let exported = 0
for (const filename of filenames) {
  const parsed = worldFileSchema.parse(JSON.parse(readFileSync(join(worldsDir, filename), 'utf8')))
  if (requestedWorld && parsed.world.id !== requestedWorld) continue
  const out = join(target, `${parsed.world.id}${requestedDepth ? `-level-${requestedDepth}` : ''}.md`)
  writeFileSync(out, renderWorld(parsed))
  console.log(out)
  exported++
}
if (exported === 0) throw new Error(`No world matched ${requestedWorld}`)
