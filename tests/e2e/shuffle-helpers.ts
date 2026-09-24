import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Page } from '@playwright/test'
import { choiceOrder } from '../../src/game/engine/shuffle'

export const FIXED_TEST_DAY_KEY = '2026-09-15'

type ChoiceOption = { label: string; best?: boolean }
type ContentItem = {
  id: string
  kind: 'quiz' | 'scenario'
  format?: string
  choices?: string[]
  answerIndex?: number
  answerIndices?: number[]
  options?: ChoiceOption[]
  claims?: string[]
  badIndex?: number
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
