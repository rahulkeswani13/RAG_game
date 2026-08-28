import type { ContentItem, ScenarioItem, WorldFile } from './schema'
import { itemSchema, worldFileSchema, scenarioBestIndex } from './schema'

const modules = import.meta.glob('./worlds/*.json', { eager: true })

function loadWorlds(): WorldFile[] {
  const worlds: WorldFile[] = []
  for (const [path, mod] of Object.entries(modules)) {
    const data = (mod as { default?: unknown }).default ?? mod
    const parsed = worldFileSchema.safeParse(data)
    if (!parsed.success) {
      console.error(`invalid world file ${path}`, parsed.error.issues)
      continue
    }
    worlds.push(parsed.data as unknown as WorldFile)
  }
  return worlds.sort((a, b) => a.world.order - b.world.order)
}

export const worlds = loadWorlds()

/** Flat id → item index across every world (built lazily, once). */
let itemIndex: Map<string, ContentItem> | null = null
function getItemIndex(): Map<string, ContentItem> {
  if (!itemIndex) {
    itemIndex = new Map()
    for (const w of worlds) {
      for (const item of w.items) {
        if (!itemIndex.has(item.id)) itemIndex.set(item.id, item as ContentItem)
      }
    }
  }
  return itemIndex
}

export function findItem(id: string): ContentItem | undefined {
  return getItemIndex().get(id)
}

export function getWorld(id: string | undefined): WorldFile | undefined {
  return worlds.find((w) => w.world.id === id)
}

export function depthItems(world: WorldFile, depth: number) {
  const items = world.items.filter((i) => i.depth === depth)
  return {
    scenarios: items.filter((i): i is ScenarioItem => i.kind === 'scenario'),
    quiz: items.filter((i) => i.kind === 'quiz'),
  }
}

export function quizForAttempt(world: WorldFile, depth: number, attempt: number, count = 4) {
  const { quiz } = depthItems(world, depth)
  if (quiz.length === 0) return []
  const offset = (attempt * count) % quiz.length
  return Array.from({ length: Math.min(count, quiz.length) }, (_, i) => quiz[(offset + i) % quiz.length])
}

export { itemSchema, scenarioBestIndex }
