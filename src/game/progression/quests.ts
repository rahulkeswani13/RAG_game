import { hashString } from '../engine/hash'

export type QuestMetric = 'answers' | 'correct' | 'xp' | 'lessons' | 'maxDepth' | 'reviews'

export interface Quest {
  id: string
  title: string
  metric: QuestMetric
  target: number
}

export interface DayCounters {
  answers: number
  correct: number
  xp: number
  lessons: number
  maxDepth: number
  reviews: number
}

export function emptyDayCounters(): DayCounters {
  return { answers: 0, correct: 0, xp: 0, lessons: 0, maxDepth: 0, reviews: 0 }
}

/** SUM additive metrics; MAX for maxDepth so two d2 clears do not complete a depth-4 quest. */
export function mergeDayCounters(a: DayCounters, b: DayCounters): DayCounters {
  return {
    answers: a.answers + b.answers,
    correct: a.correct + b.correct,
    xp: a.xp + b.xp,
    lessons: a.lessons + b.lessons,
    reviews: a.reviews + b.reviews,
    maxDepth: Math.max(a.maxDepth, b.maxDepth),
  }
}

export const POOL: Omit<Quest, 'id'>[] = [
  { title: 'Answer 10 questions', metric: 'answers', target: 10 },
  { title: 'Answer 20 questions', metric: 'answers', target: 20 },
  { title: 'Get 8 correct answers', metric: 'correct', target: 8 },
  { title: 'Get 15 correct answers', metric: 'correct', target: 15 },
  { title: 'Earn 150 XP', metric: 'xp', target: 150 },
  { title: 'Earn 300 XP', metric: 'xp', target: 300 },
  { title: 'Finish 2 lessons', metric: 'lessons', target: 2 },
  { title: 'Finish 3 lessons', metric: 'lessons', target: 3 },
  { title: 'Clear a depth-3 node or higher', metric: 'maxDepth', target: 3 },
  { title: 'Clear a depth-4 node or higher', metric: 'maxDepth', target: 4 },
  { title: 'Review 3 missed questions', metric: 'reviews', target: 3 },
  { title: 'Complete a lesson without skipping', metric: 'lessons', target: 1 },
]



/** Deterministic per-day quest selection: 3 distinct quests from the pool. */
export function generateQuests(dayKeyStr: string): Quest[] {
  let seed = hashString(dayKeyStr)
  const picked: Quest[] = []
  const used = new Set<number>()
  while (picked.length < 3) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const idx = seed % POOL.length
    if (used.has(idx)) continue
    used.add(idx)
    const base = POOL[idx]
    // scale targets slightly by day so not every day is identical in difficulty
    const wobble = ((seed >> 8) % 5) - 1 // -1..3
    picked.push({
      id: `${dayKeyStr}:${base.metric}-${base.target}`,
      title: base.title,
      metric: base.metric,
      target: Math.max(1, Math.round(base.target * (1 + wobble * 0.1))),
    })
  }
  return picked
}

export function evaluateQuests(quests: Quest[], counters: DayCounters): Quest[] {
  return quests.filter((q) => counters[q.metric] >= q.target)
}
