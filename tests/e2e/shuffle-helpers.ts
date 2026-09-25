import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Page } from '@playwright/test'
import { choiceOrder } from '../../src/game/engine/shuffle'

export const FIXED_TEST_DAY_KEY = '2026-09-15'

type ChoiceOption = {
  label: string
  best?: boolean
  evidence?: { lines: { label: string; text: string }[]; consequence: string }
}
type ContentItem = {
  id: string
  prompt: string
  kind: 'quiz' | 'scenario'
  format?: string
  choices?: string[]
  answerIndex?: number
  answerIndices?: number[]
  options?: ChoiceOption[]
  claims?: string[]
  badIndex?: number
  steps?: string[]
  buckets?: { label: string }[]
  chips?: { label: string; to: number }[]
}
type WorldFile = { items: ContentItem[] }

const itemsById = new Map<string, ContentItem>()
const worldsDir = resolve(process.cwd(), 'src/content/worlds')
for (const file of readdirSync(worldsDir).filter((name) => name.endsWith('.json'))) {
  const world = JSON.parse(readFileSync(join(worldsDir, file), 'utf8')) as WorldFile
  for (const item of world.items) itemsById.set(item.id, item)
}

function getItem(itemId: string): ContentItem {
  const item = itemsById.get(itemId)
  if (!item) throw new Error(`Unknown test content item: ${itemId}`)
  return item
}

function choicesFor(item: ContentItem): string[] {
  if (item.kind === 'scenario' && item.options) return item.options.map((option) => option.label)
  if (item.format === 'mcq' || item.format === 'multi') return item.choices ?? []
  if (item.format === 'hunt') return item.claims ?? []
  throw new Error(`Item ${item.id} has no displayed answer choices`)
}

function correctOriginalIndices(item: ContentItem): number[] {
  if (item.kind === 'scenario' && item.options) {
    return item.options.flatMap((option, index) => option.best ? [index] : [])
  }
  if (item.format === 'mcq' && item.answerIndex != null) return [item.answerIndex]
  if (item.format === 'multi') return item.answerIndices ?? []
  if (item.format === 'hunt' && item.badIndex != null) return [item.badIndex]
  throw new Error(`Item ${item.id} has no supported correct answer index`)
}

export function fixedDate(): Date {
  return new Date(`${FIXED_TEST_DAY_KEY}T12:00:00`)
}

export async function freezeDailySeed(page: Page): Promise<void> {
  await page.clock.setFixedTime(fixedDate())
}

export function correctAnswerText(itemId: string): string {
  const item = getItem(itemId)
  const [originalIndex] = correctOriginalIndices(item)
  const text = originalIndex == null ? undefined : choicesFor(item)[originalIndex]
  if (text === undefined) throw new Error(`Item ${itemId} has no single displayed correct answer`)
  return text
}

export function itemPrompt(itemId: string): string {
  return getItem(itemId).prompt
}

export function stageOrder(itemId: string): string[] {
  const item = getItem(itemId)
  if (item.format !== 'stages' || !item.steps) throw new Error(`Item ${itemId} has no authored stage order`)
  return item.steps
}

export function scenarioOption(itemId: string, best: boolean): ChoiceOption {
  const item = getItem(itemId)
  if (item.kind !== 'scenario' || !item.options) throw new Error(`Item ${itemId} is not a scenario`)
  const option = item.options.find((entry) => (entry.best === true) === best)
  if (!option) throw new Error(`Item ${itemId} has no ${best ? 'best' : 'wrong'} option`)
  return option
}

/** Return the digit key for a correct option after the item's daily shuffle. */
export function correctDisplayedKey(itemId: string): string {
  const item = getItem(itemId)
  const [originalIndex] = correctOriginalIndices(item)
  const choices = choicesFor(item)
  if (originalIndex == null || correctOriginalIndices(item).length !== 1) {
    throw new Error(`Item ${itemId} does not have exactly one correct answer`)
  }
  const displayedIndex = choiceOrder(itemId, choices.length, FIXED_TEST_DAY_KEY).indexOf(originalIndex)
  if (displayedIndex < 0) throw new Error(`Correct answer for ${itemId} is not in its displayed order`)
  return String(displayedIndex + 1)
}

export function bucketAssignments(itemId: string): [string, string][] {
  const item = getItem(itemId)
  if (item.format !== 'buckets' || !item.buckets || !item.chips) {
    throw new Error(`Item ${itemId} has no bucket assignments`)
  }
  return item.chips.map((chip) => {
    const bucket = item.buckets?.[chip.to]?.label
    if (!bucket) throw new Error(`Invalid bucket for ${itemId}`)
    return [chip.label, bucket]
  })
}

export function numericAnswer(itemId: string): number {
  const item = getItem(itemId) as ContentItem & { answer?: number }
  if (item.format !== 'numeric' || item.answer == null) throw new Error(`Item ${itemId} is not numeric`)
  return item.answer
}
