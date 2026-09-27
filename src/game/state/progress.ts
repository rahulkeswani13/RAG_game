import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import {
  migrateProgress,
  PROGRESS_VERSION,
  GRADUATED_BOX,
  type NodeProgress,
  type ProgressShape,
  type SolvedLab,
  type ThemePreference,
} from '../progression/migrations'
import { advanceStreak, dayKey } from '../progression/streaks'
import { generateQuests, evaluateQuests, emptyDayCounters, mergeDayCounters, type DayCounters } from '../progression/quests'
import { scheduleReview } from '../engine/srs'
import { evaluateMedals } from '../progression/medals'
import { betterGrade, type IncidentGrade } from '../engine/incident'
import { SPELLBOOK } from '../../content/spellbook'
import { applyConceptMiss, applyWorldClear } from '../engine/spellbook'

export interface LessonResult {
  nodeId: string
  labId?: string
  depth: number
  scorePct: number
  xpEarned: number
  answers: number
  correct: number
  bestCombo: number
}

export interface ReviewResult {
  itemId: string
  correct: boolean
  xpEach: number
}

interface Actions {
  recordLesson: (r: LessonResult) => void
  recordActivity: (r: { answers: number; correct: number; xpEarned: number }) => void
  recordReview: (results: ReviewResult[]) => void
  recordBoss: (worldId: string, scorePct: number) => void
  recordLessonSeen: (nodeId: string, depth: number) => void
  recordLabSolved: (labId: string, result: SolvedLab) => void
  recordLabIntroSeen: () => void
  recordXFeedShip: (viewerId: string) => void
  recordLabShip: (nodeId: string, depth: number) => void
  recordRaggyQuiet: (mechanicId: string) => void
  addMiss: (itemId: string, tag: string) => void
  clearMisses: (itemIds: string[]) => void
  recordBossRubric: (worldId: string, score: number) => void
  recordGauntlet: (week: string, scorePct: number) => void
  recordScreen: (r: { scorePct: number; xpEarned: number; answers: number; correct: number }) => void
  recordIncident: (r: {
    id: string
    grade: IncidentGrade
    xpEarned: number
    answers: number
    correct: number
  }) => void
  noteSpellbookMiss: (conceptId: string) => string | null
  setSkin: (skinId: string) => void
  setTheme: (theme: ThemePreference) => void
  toggleSound: () => void
  reset: () => void
}

type Store = ProgressShape & Actions

function freshState(): ProgressShape {
  return migrateProgress(undefined, 0)
}

function withMeta(progress: ProgressShape): ProgressShape {
  const next = { ...progress }
  next.medals = [...next.medals, ...evaluateMedals(next)]
  return next
}

function rollDay(quests: ProgressShape['quests']) {
  const t = dayKey(new Date())
  if (quests.dayKey === t) {
    return {
      dayKey: t,
      completed: quests.completed,
      counters: quests.counters ?? emptyDayCounters(),
    }
  }
  return { dayKey: t, completed: [] as string[], counters: emptyDayCounters() }
}

function bumpStreak(p: ProgressShape): ProgressShape {
  return { ...p, streak: advanceStreak(p.streak, p.streak.lastDay, dayKey(new Date())) }
}

function addQuestProgress(p: ProgressShape, event: DayCounters): ProgressShape {
  const base = rollDay(p.quests)
  const counters = mergeDayCounters(base.counters, event)
  const completed = new Set(base.completed)
  for (const q of evaluateQuests(generateQuests(base.dayKey!), counters)) completed.add(q.id)
  return { ...p, quests: { ...base, completed: [...completed], counters } }
}

export function createProgressStore(storage: StateStorage) {
  return create<Store>()(
    persist(
      (set, get) => ({
        ...freshState(),

        recordLesson: (r) =>
          set((s) => {
            const base: NodeProgress = s.nodes[r.nodeId] ?? { depthsCleared: [], bestScore: {}, attempts: 0 }
            const alreadyCleared = base.depthsCleared.includes(r.depth)
            const labSolved = r.labId != null && s.labsSolved[r.labId] != null
            const hasClearScore = r.answers === 3 && r.correct >= 2
            const qualifiesForClear = labSolved && hasClearScore
            const isFirstClear = !alreadyCleared && qualifiesForClear
            // XP retune: repeats 20% (Q16:A)
            const xpAward = isFirstClear ? r.xpEarned : Math.round(r.xpEarned * 0.2)
            // soft gate: must have seen lesson to clear (Q9) - still allow but we track separately
            const seen = (s.lessonsSeen[r.nodeId] ?? []).includes(r.depth)
            const canClear = seen && (alreadyCleared || qualifiesForClear)
            const nextCleared =
              canClear && !base.depthsCleared.includes(r.depth)
                ? [...base.depthsCleared, r.depth].sort((a, b) => a - b)
                : base.depthsCleared
            let next: ProgressShape = {
              ...s,
              xp: s.xp + xpAward,
              nodes: {
                ...s.nodes,
                [r.nodeId]: {
                  depthsCleared: nextCleared,
                  bestScore: { ...base.bestScore, [r.depth]: Math.max(base.bestScore[r.depth] ?? 0, r.scorePct) },
                  attempts: base.attempts + 1,
                },
              },
              streak: advanceStreak(s.streak, s.streak.lastDay, dayKey(new Date())),
              stats: {
                bestCombo: Math.max(s.stats.bestCombo, r.bestCombo),
                lessons: s.stats.lessons + 1,
                perfectLessons: s.stats.perfectLessons + (r.scorePct === 100 ? 1 : 0),
                answers: s.stats.answers + r.answers,
              },
            }
            next = addQuestProgress(next, {
              answers: r.answers,
              correct: r.correct,
              xp: xpAward,
              lessons: 1,
              maxDepth: canClear ? r.depth : 0,
              reviews: 0,
            })
            if (nextCleared.length === 5) {
              const worldId = r.nodeId.replace(/-core$/, '')
              next = {
                ...next,
                spellbookUnlocked: applyWorldClear(next.spellbookUnlocked, worldId, SPELLBOOK),
              }
            }
            return withMeta(next)
          }),

        recordLessonSeen: (nodeId, depth) =>
          set((s) => {
            const seen = s.lessonsSeen[nodeId] ?? []
            if (seen.includes(depth)) return s
            return { ...s, lessonsSeen: { ...s.lessonsSeen, [nodeId]: [...seen, depth].sort((a, b) => a - b) } }
          }),

        recordLabSolved: (labId, result) =>
          set((s) => ({
            ...s,
            labsSolved: { ...s.labsSolved, [labId]: result },
          })),

        recordLabIntroSeen: () => set((s) => (s.labIntroSeen ? s : { ...s, labIntroSeen: true })),

        recordXFeedShip: (viewerId) =>
          set((s) => s.xFeedShipped.includes(viewerId)
            ? s
            : { ...s, xFeedShipped: [...s.xFeedShipped, viewerId] }),

        recordLabShip: (nodeId, depth) =>
          set((s) => {
            const shipped = s.labShipped[nodeId] ?? []
            if (shipped.includes(depth)) return s
            return {
              ...s,
              labShipped: {
                ...s.labShipped,
                [nodeId]: [...shipped, depth].sort((a, b) => a - b),
              },
            }
          }),

        recordRaggyQuiet: (mechanicId) =>
          set((s) => {
            const prev = s.raggyQuiet[mechanicId] ?? 0
            return {
              ...s,
              raggyQuiet: { ...s.raggyQuiet, [mechanicId]: prev + 1 },
            }
          }),

        addMiss: (itemId, tag) =>
          set((s) => {
            // dedupe: same item already queued (any due) -> no dup
            if (s.misses.some((m) => m.itemId === itemId)) return s
            const today = dayKey(new Date())
            const d = new Date()
            d.setDate(d.getDate() + 1)
            const due = dayKey(d)
            return { ...s, misses: [...s.misses, { itemId, tag, due, created: today, box: 1 }] }
          }),

        noteSpellbookMiss: (conceptId) => {
          const s = get()
          const result = applyConceptMiss(s.spellbookUnlocked, s.conceptMisses, conceptId, SPELLBOOK)
          set({
            spellbookUnlocked: result.unlocked,
            conceptMisses: result.conceptMisses,
          })
          if (result.autoOpenId) useSpellbookPeek.getState().open(result.autoOpenId)
          return result.autoOpenId
        },

        clearMisses: (itemIds) =>
          set((s) => ({
            ...s,
            misses: s.misses.filter((m) => !itemIds.includes(m.itemId)),
          })),

        recordReview: (results) =>
          set((s) => {
            const today = dayKey(new Date())
            let xpGain = 0
            let answers = 0
            let correct = 0
            const nextMisses: typeof s.misses = []
            for (const m of s.misses) {
              const hit = results.find((r) => r.itemId === m.itemId)
              if (!hit) {
                nextMisses.push(m)
                continue
              }
              answers += 1
              if (hit.correct) correct += 1
              xpGain += hit.xpEach
              const rescheduled = scheduleReview(m, hit.correct, today)
              if (rescheduled.box !== GRADUATED_BOX) nextMisses.push(rescheduled)
            }
            let next: ProgressShape = {
              ...bumpStreak(s),
              misses: nextMisses,
              xp: s.xp + xpGain,
              stats: { ...s.stats, answers: s.stats.answers + answers },
            }
            next = addQuestProgress(next, {
              answers,
              correct,
              xp: xpGain,
              lessons: 0,
              maxDepth: 0,
              reviews: answers,
            })
            return withMeta(next)
          }),

        recordBossRubric: (worldId, score) =>
          set((s) => ({
            ...s,
            bossesRubric: { ...s.bossesRubric, [worldId]: Math.max(s.bossesRubric[worldId] ?? 0, score) },
          })),

        recordActivity: (r) =>
          set((s) => {
            let next: ProgressShape = {
              ...bumpStreak(s),
              xp: s.xp + r.xpEarned,
              stats: {
                ...s.stats,
                answers: s.stats.answers + r.answers,
              },
            }
            next = addQuestProgress(next, {
              answers: r.answers,
              correct: r.correct,
              xp: r.xpEarned,
              lessons: 0,
              maxDepth: 0,
              reviews: 0,
            })
            return withMeta(next)
          }),

        recordGauntlet: (week, scorePct) =>
          set((s) => ({
            ...s,
            gauntletBest: { ...s.gauntletBest, [week]: Math.max(s.gauntletBest[week] ?? 0, scorePct) },
          })),

        recordScreen: (r) =>
          set((s) => {
            const pct = Math.max(0, Math.min(100, Math.round(r.scorePct)))
            const hadBest = s.interviewBest > 0
            const xpAward = hadBest ? Math.round(r.xpEarned * 0.2) : r.xpEarned
            let next: ProgressShape = {
              ...bumpStreak(s),
              interviewBest: Math.max(s.interviewBest, pct),
              xp: s.xp + xpAward,
              stats: {
                ...s.stats,
                answers: s.stats.answers + r.answers,
              },
            }
            next = addQuestProgress(next, {
              answers: r.answers,
              correct: r.correct,
              xp: xpAward,
              lessons: 0,
              maxDepth: 0,
              reviews: 0,
            })
            return withMeta(next)
          }),

        recordIncident: (r) =>
          set((s) => {
            const prev = s.incidentBest[r.id]
            const hadBest = Boolean(prev)
            const xpAward = hadBest ? Math.round(r.xpEarned * 0.2) : r.xpEarned
            const grade = prev ? betterGrade(prev, r.grade) : r.grade
            let next: ProgressShape = {
              ...bumpStreak(s),
              incidentBest: { ...s.incidentBest, [r.id]: grade },
              xp: s.xp + xpAward,
              stats: {
                ...s.stats,
                answers: s.stats.answers + r.answers,
              },
            }
            next = addQuestProgress(next, {
              answers: r.answers,
              correct: r.correct,
              xp: xpAward,
              lessons: 0,
              maxDepth: 0,
              reviews: 0,
            })
            return withMeta(next)
          }),

        recordBoss: (worldId, scorePct) =>
          set((s) => {
            const next: ProgressShape = {
              ...bumpStreak(s),
              bosses: { ...s.bosses, [worldId]: Math.max(s.bosses[worldId] ?? 0, scorePct) },
            }
            return withMeta(next)
          }),

        setSkin: (skinId) =>
          set((s) => ({ skins: { ...s.skins, active: skinId } })),

        setTheme: (theme) =>
          set((s) => ({ settings: { ...s.settings, theme } })),

        toggleSound: () =>
          set((s) => ({ settings: { ...s.settings, sound: !s.settings.sound } })),

        reset: () => set(freshState()),
      }),
      {
        name: 'ragquest-progress',
        version: PROGRESS_VERSION,
        storage: createJSONStorage(() => storage),
        partialize: (s) => ({ progress: s as ProgressShape }) as never,
        merge: (persisted, current) => {
          const p = (persisted as { progress?: Partial<ProgressShape> })?.progress
          return { ...current, ...(p ? migrateProgress(p, PROGRESS_VERSION) : {}) }
        },
        migrate: (persisted, fromVersion) => {
          const p = (persisted as { progress?: unknown } | undefined)?.progress ?? persisted
          return { progress: migrateProgress(p, fromVersion) } as never
        },
      },
    ),
  )
}

const memoryStub: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

const browserStorage: StateStorage | undefined =
  typeof window !== 'undefined' ? window.localStorage : undefined

export const useProgress = createProgressStore(browserStorage ?? memoryStub)

export const useSpellbookPeek = create<{
  id: string | null
  open: (id: string) => void
  close: () => void
}>((set) => ({
  id: null,
  open: (id) => set({ id }),
  close: () => set({ id: null }),
}))
