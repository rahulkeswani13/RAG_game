import { isDue } from './srs'
import type { MissItem } from '../progression/migrations'

/** Worlds 1–3 each need ≥1 depth clear before W4+ unlock. */
export const GATE_WORLD_IDS = ['rag-basics', 'chunking', 'embeddings'] as const

export interface TodayWorld {
  id: string
  order: number
}

export interface TodayNode {
  depthsCleared?: number[]
  bestScore?: Record<number, number>
}

export type TodayNodes = Record<string, TodayNode | undefined>

export type HirePath = '/weekly' | '/incident' | '/interview'

export interface HireCta {
  to: HirePath
  label: string
}

export interface RecommendedPlay {
  worldId: string
  depth: number
  kind: 'next' | 'replay'
}

export interface StreakPackItem {
  itemId: string
  fromMiss: boolean
}

export function nodeKey(worldId: string): string {
  return `${worldId}-core`
}

function clearedDepths(node: TodayNode | undefined): number[] {
  const arr = node?.depthsCleared
  if (!Array.isArray(arr)) return []
  return arr.filter((d): d is number => typeof d === 'number' && d >= 1 && d <= 5)
}

export function hasClearedAnyDepth(nodes: TodayNodes): boolean {
  return Object.values(nodes).some((n) => clearedDepths(n).length > 0)
}

export function dueMisses(misses: MissItem[], todayKey: string): MissItem[] {
  return misses.filter((m) => isDue(m, todayKey))
}

export function dueCount(misses: MissItem[], todayKey: string): number {
  return dueMisses(misses, todayKey).length
}

/** Local weekday: Sun–Mon weekly, Tue–Thu incident, Fri–Sat interview. */
export function hireCta(date: Date): HireCta {
  const day = date.getDay()
  if (day === 0 || day === 1) return { to: '/weekly', label: 'Weekly gauntlet' }
  if (day >= 2 && day <= 4) return { to: '/incident', label: 'Incident sim' }
  return { to: '/interview', label: 'Mock interview' }
}

function gateOpen(nodes: TodayNodes): boolean {
  return GATE_WORLD_IDS.every((id) => clearedDepths(nodes[nodeKey(id)]).length >= 1)
}

function worldLocked(world: TodayWorld, nodes: TodayNodes): boolean {
  if ((GATE_WORLD_IDS as readonly string[]).includes(world.id)) return false
  return !gateOpen(nodes)
}

function depthUnlocked(cleared: number[], depth: number): boolean {
  return depth === 1 || cleared.includes(depth - 1)
}

function allFiveCleared(cleared: number[]): boolean {
  return [1, 2, 3, 4, 5].every((d) => cleared.includes(d))
}

function scoreAt(node: TodayNode | undefined, depth: number): number {
  const rec = node?.bestScore
  if (!rec) return 0
  const raw = rec as Record<string | number, number | undefined>
  const v = raw[depth] ?? raw[String(depth)]
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

/**
 * First reachable uncleared depth in curriculum order.
 * Skips locked worlds (W1–3 gate) and locked depths (need previous clear).
 * A 5/5 world is skipped (boss is not a Today row).
 * If every reachable depth is clear, replay the lowest bestScore. Null if none.
 */
export function nextRecommendedPlay(nodes: TodayNodes, worlds: TodayWorld[]): RecommendedPlay | null {
  const ordered = [...worlds].sort((a, b) => a.order - b.order)
  if (ordered.length === 0) return null

  for (const w of ordered) {
    if (worldLocked(w, nodes)) continue
    const cleared = clearedDepths(nodes[nodeKey(w.id)])
    if (allFiveCleared(cleared)) continue
    for (let depth = 1; depth <= 5; depth++) {
      if (cleared.includes(depth)) continue
      if (!depthUnlocked(cleared, depth)) continue
      return { worldId: w.id, depth, kind: 'next' }
    }
  }

  let weakest: { worldId: string; depth: number; score: number; order: number } | null = null
  for (const w of ordered) {
    if (worldLocked(w, nodes)) continue
    const node = nodes[nodeKey(w.id)]
    for (const depth of clearedDepths(node)) {
      const score = scoreAt(node, depth)
      if (
        !weakest ||
        score < weakest.score ||
        (score === weakest.score && (w.order < weakest.order || (w.order === weakest.order && depth < weakest.depth)))
      ) {
        weakest = { worldId: w.id, depth, score, order: w.order }
      }
    }
  }
  if (!weakest) return null
  return { worldId: weakest.worldId, depth: weakest.depth, kind: 'replay' }
}

/** Highest-order world with any clear; else rag-basics. */
export function latestClearedWorldId(nodes: TodayNodes, worlds: TodayWorld[]): string {
  const cleared = worlds
    .filter((w) => clearedDepths(nodes[nodeKey(w.id)]).length > 0)
    .sort((a, b) => b.order - a.order)
  return cleared[0]?.id ?? 'rag-basics'
}

/**
 * Up to 3 cards: due misses, then other queued misses, then filler quizzes.
 * Length is 1–3 when any of those sources have items.
 */
export function buildStreakPack(args: {
  misses: MissItem[]
  todayKey: string
  itemsForWorld: { id: string; kind?: string }[]
}): StreakPackItem[] {
  const out: StreakPackItem[] = []
  const used = new Set<string>()

  const take = (itemId: string, fromMiss: boolean) => {
    if (out.length >= 3 || used.has(itemId)) return
    used.add(itemId)
    out.push({ itemId, fromMiss })
  }

  for (const m of args.misses) {
    if (isDue(m, args.todayKey)) take(m.itemId, true)
  }
  for (const m of args.misses) {
    if (!isDue(m, args.todayKey)) take(m.itemId, true)
  }
  for (const item of args.itemsForWorld) {
    if (item.kind && item.kind !== 'quiz') continue
    take(item.id, false)
  }
  return out
}
