import { emptyDayCounters, type DayCounters } from './quests'

export interface ProgressShape {
  version: number
  xp: number
  nodes: Record<string, NodeProgress>
  streak: Streak
  bosses: Record<string, number>
  medals: string[]
  skins: { unlocked: string[]; active: string }
  quests: { dayKey: string | null; completed: string[]; counters: DayCounters }
  settings: Settings
  stats: Stats
  // v2 learn-first extensions
  lessonsSeen: Record<string, number[]>
  misses: MissItem[]
  bossesRubric: Record<string, number>
  // v3 spaced-repetition + weekly gauntlet
  gauntletBest: Record<string, number>
  // v5 action-first aha + RAGgy quiet counters
  labShipped: Record<string, number[]>
  raggyQuiet: Record<string, number>
  // v6 Screen interview best (0–100). Practice does not write this.
  interviewBest: number
  // v7 incident catalog best grade per graph id.
  incidentBest: Record<string, StoredIncidentGrade>
  // v8 spellbook collectible + per-concept miss counts
  spellbookUnlocked: string[]
  conceptMisses: Record<string, number>
  // v10 real corpus labs. Never inferred from the legacy labShipped flag.
  labsSolved: Record<string, SolvedLab>
  labIntroSeen: boolean
  // v11 optional X feed case-study completion, keyed by fictional viewer id.
  xFeedShipped: string[]
}

export type LabStoredValue = string | number | boolean | null

export interface SolvedLab {
  bestConfig: Record<string, LabStoredValue>
  metrics: Record<string, LabStoredValue>
  solvedAt: string
}

export type StoredIncidentGrade = 'S' | 'A' | 'B' | 'C'

export interface MissItem {
  itemId: string
  tag: string
  due: string // dayKey YYYY-MM-DD
  created: string // dayKey
  /** Leitner box 1..5; GRADUATED_BOX when retired from the schedule. v3 */
  box: number
}

/** Sentinel box meaning "graduated" — JSON-safe plain number (not Infinity). */
export const GRADUATED_BOX = 99

export interface Stats {
  bestCombo: number
  lessons: number
  perfectLessons: number
  answers: number
}

export interface NodeProgress {
  depthsCleared: number[]
  bestScore: Record<number, number>
  attempts: number
}

export interface Streak {
  current: number
  best: number
  lastDay: string | null
  freezes: number
}

export interface Settings {
  sound: boolean
  theme: ThemePreference
}

export type ThemePreference = 'system' | 'light' | 'dark'

export const PROGRESS_VERSION = 11

const DEFAULTS: Omit<ProgressShape, 'version'> = {
  xp: 0,
  nodes: {},
  streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
  bosses: {},
  medals: [],
  skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
  quests: { dayKey: null, completed: [], counters: emptyDayCounters() },
  settings: { sound: true, theme: 'system' },
  stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
  lessonsSeen: {},
  misses: [],
  bossesRubric: {},
  gauntletBest: {},
  labShipped: {},
  raggyQuiet: {},
  interviewBest: 0,
  incidentBest: {},
  spellbookUnlocked: [],
  conceptMisses: {},
  labsSolved: {},
  labIntroSeen: false,
  xFeedShipped: [],
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function str(v: unknown): string | null {
  return typeof v === 'string' ? v : null
}

function bool(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback
}

function rawNodes(v: unknown): Record<string, NodeProgress> {
  if (typeof v !== 'object' || v === null) return {}
  const out: Record<string, NodeProgress> = {}
  for (const [key, value] of Object.entries(v as Record<string, unknown>)) {
    const n = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>
    out[key] = {
      depthsCleared: Array.isArray(n.depthsCleared)
        ? n.depthsCleared.filter((d): d is number => typeof d === 'number')
        : [],
      bestScore: numRecord(n.bestScore),
      attempts: num(n.attempts),
    }
  }
  return out
}

function numRecord(v: unknown): Record<string, number> {
  if (typeof v !== 'object' || v === null) return {}
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>)
      .filter(([k, val]) => /^\d+$/.test(k) && typeof val === 'number')
      .map(([k, val]) => [k, val as number]),
  )
}

function stringNumRecord(v: unknown): Record<string, number> {
  if (typeof v !== 'object' || v === null) return {}
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>)
      .filter(([, val]) => typeof val === 'number' && Number.isFinite(val as number))
      .map(([k, val]) => [k, val as number]),
  )
}

function lessonsSeenRecord(v: unknown): Record<string, number[]> {
  if (typeof v !== 'object' || v === null) return {}
  const out: Record<string, number[]> = {}
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (Array.isArray(val)) out[k] = val.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5)
  }
  return out
}

/** Depth lists per node (same sanitizer as lessonsSeen). */
function depthListRecord(v: unknown): Record<string, number[]> {
  return lessonsSeenRecord(v)
}

function quietRecord(v: unknown): Record<string, number> {
  if (typeof v !== 'object' || v === null) return {}
  const out: Record<string, number> = {}
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      out[k] = Math.round(val)
    }
  }
  return out
}

function stringList(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return [...new Set(v.filter((s): s is string => typeof s === 'string' && s.length > 0))]
}

function scalarRecord(v: unknown): Record<string, LabStoredValue> | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const out: Record<string, LabStoredValue> = {}
  for (const [key, value] of Object.entries(v as Record<string, unknown>)) {
    if (value === null || typeof value === 'string' || typeof value === 'boolean') {
      out[key] = value
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      out[key] = value
    } else {
      return null
    }
  }
  return out
}

function solvedLabsRecord(v: unknown): Record<string, SolvedLab> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return {}
  const out: Record<string, SolvedLab> = {}
  for (const [labId, value] of Object.entries(v as Record<string, unknown>)) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) continue
    const raw = value as Record<string, unknown>
    const bestConfig = scalarRecord(raw.bestConfig)
    const metrics = scalarRecord(raw.metrics)
    if (!bestConfig || !metrics || typeof raw.solvedAt !== 'string' || raw.solvedAt.length === 0) continue
    out[labId] = { bestConfig, metrics, solvedAt: raw.solvedAt }
  }
  return out
}

function dayCounters(v: unknown): DayCounters {
  const r = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>
  return {
    answers: num(r.answers),
    correct: num(r.correct),
    xp: num(r.xp),
    lessons: num(r.lessons),
    maxDepth: num(r.maxDepth),
    reviews: num(r.reviews),
  }
}

function missesArray(v: unknown): MissItem[] {
  if (!Array.isArray(v)) return []
  return v.filter((m): m is MissItem => {
    if (typeof m !== 'object' || m === null) return false
    const r = m as Record<string, unknown>
    const base = typeof r.itemId === 'string' && typeof r.tag === 'string' && typeof r.due === 'string' && typeof r.created === 'string'
    return base
  }).map((m) => {
    const rawBox = (m as unknown as Record<string, unknown>).box
    let box = typeof rawBox === 'number' && Number.isFinite(rawBox) ? Math.round(rawBox) : 1
    if (box < 1 || (box > 5 && box !== GRADUATED_BOX)) box = 1
    return { ...m, box }
  })
}

export function migrateProgress(raw: unknown, _fromVersion: number): ProgressShape {
  void _fromVersion
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  const skinsRaw = (typeof r.skins === 'object' && r.skins !== null ? r.skins : {}) as Record<string, unknown>
  const questsRaw = (typeof r.quests === 'object' && r.quests !== null ? r.quests : {}) as Record<string, unknown>
  const settingsRaw = (typeof r.settings === 'object' && r.settings !== null ? r.settings : {}) as Record<string, unknown>
  const streakRaw = (typeof r.streak === 'object' && r.streak !== null ? r.streak : {}) as Record<string, unknown>

  return {
    version: PROGRESS_VERSION,
    xp: num(r.xp),
    nodes: rawNodes(r.nodes),
    streak: {
      current: num(streakRaw.current),
      best: num(streakRaw.best),
      lastDay: str(streakRaw.lastDay),
      freezes: num(streakRaw.freezes),
    },
    bosses: stringNumRecord(r.bosses),
    medals: Array.isArray(r.medals) ? r.medals.filter((m): m is string => typeof m === 'string') : [],
    skins: {
      unlocked: Array.isArray(skinsRaw.unlocked)
        ? skinsRaw.unlocked.filter((s): s is string => typeof s === 'string')
        : [...DEFAULTS.skins.unlocked],
      active: str(skinsRaw.active) ?? DEFAULTS.skins.active,
    },
    quests: {
      dayKey: str(questsRaw.dayKey),
      completed: Array.isArray(questsRaw.completed)
        ? questsRaw.completed.filter((q): q is string => typeof q === 'string')
        : [],
      counters: dayCounters(questsRaw.counters),
    },
    settings: {
      sound: bool(settingsRaw.sound, true),
      theme:
        settingsRaw.theme === 'light' || settingsRaw.theme === 'dark' || settingsRaw.theme === 'system'
          ? settingsRaw.theme
          : 'system',
    },
    stats: (() => {
      const s = (typeof r.stats === 'object' && r.stats !== null ? r.stats : {}) as Record<string, unknown>
      return {
        bestCombo: num(s.bestCombo),
        lessons: num(s.lessons),
        perfectLessons: num(s.perfectLessons),
        answers: num(s.answers),
      }
    })(),
    lessonsSeen: lessonsSeenRecord(r.lessonsSeen),
    misses: missesArray(r.misses),
    bossesRubric: stringNumRecord(r.bossesRubric),
    gauntletBest: stringNumRecord(r.gauntletBest),
    labShipped: depthListRecord(r.labShipped),
    raggyQuiet: quietRecord(r.raggyQuiet),
    interviewBest: clampPct(r.interviewBest),
    incidentBest: incidentBestRecord(r.incidentBest),
    spellbookUnlocked: stringList(r.spellbookUnlocked),
    conceptMisses: quietRecord(r.conceptMisses),
    labsSolved: solvedLabsRecord(r.labsSolved),
    labIntroSeen: bool(r.labIntroSeen, false),
    xFeedShipped: stringList(r.xFeedShipped),
  }
}

function incidentBestRecord(v: unknown): Record<string, StoredIncidentGrade> {
  if (typeof v !== 'object' || v === null) return {}
  const out: Record<string, StoredIncidentGrade> = {}
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (val === 'S' || val === 'A' || val === 'B' || val === 'C') out[k] = val
  }
  return out
}

function clampPct(v: unknown): number {
  const n = num(v)
  if (n <= 0) return 0
  if (n >= 100) return 100
  return Math.round(n)
}

export function coveragePct(shape: Pick<ProgressShape, 'lessonsSeen'>): number {
  const total = 12 * 5
  const seen = Object.values(shape.lessonsSeen).reduce((acc, arr) => acc + arr.length, 0)
  return Math.round((seen / total) * 100)
}

export function isLessonSeen(shape: ProgressShape, nodeId: string, depth: number): boolean {
  return (shape.lessonsSeen[nodeId] ?? []).includes(depth)
}

export function isLabShipped(shape: ProgressShape, nodeId: string, depth: number): boolean {
  return (shape.labShipped[nodeId] ?? []).includes(depth)
}
