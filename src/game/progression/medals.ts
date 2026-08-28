import { worlds } from '../../content'
import type { ProgressShape } from './migrations'

export interface MedalDef {
  id: string
  title: string
  description: string
  icon: string
  test: (p: ProgressShape) => boolean
}

export const MEDALS: MedalDef[] = [
  { id: 'first-lesson', title: 'First Contact', description: 'Finish your first lesson', icon: '🎓', test: (p) => p.stats.lessons >= 1 },
  { id: 'lessons-10', title: 'Regular', description: 'Finish 10 lessons', icon: '📚', test: (p) => p.stats.lessons >= 10 },
  { id: 'lessons-50', title: 'Scholar of the Chunks', description: 'Finish 50 lessons', icon: '🏛️', test: (p) => p.stats.lessons >= 50 },
  { id: 'perfect-lesson', title: 'Flawless', description: 'Score 100% on a lesson', icon: '💯', test: (p) => p.stats.perfectLessons >= 1 },
  { id: 'perfect-5', title: 'Perfectionist', description: 'Score 100% on 5 lessons', icon: '✨', test: (p) => p.stats.perfectLessons >= 5 },
  { id: 'combo-5', title: 'Warming Up', description: 'Reach a ×5 answer streak', icon: '🔥', test: (p) => p.stats.bestCombo >= 5 },
  { id: 'combo-10', title: 'On Fire', description: 'Reach a ×10 answer streak', icon: '🌋', test: (p) => p.stats.bestCombo >= 10 },
  { id: 'combo-20', title: 'Unstoppable', description: 'Reach a ×20 answer streak', icon: '☄️', test: (p) => p.stats.bestCombo >= 20 },
  { id: 'streak-3', title: 'Habit Forming', description: 'Play 3 days in a row', icon: '📆', test: (p) => p.streak.best >= 3 },
  { id: 'streak-7', title: 'Week Warrior', description: '7-day play streak', icon: '🗡️', test: (p) => p.streak.best >= 7 },
  { id: 'streak-30', title: 'Unbreakable', description: '30-day play streak', icon: '🏆', test: (p) => p.streak.best >= 30 },
  { id: 'answers-100', title: 'Century', description: 'Answer 100 questions', icon: '🧮', test: (p) => p.stats.answers >= 100 },
  { id: 'answers-500', title: 'Deep Diver', description: 'Answer 500 questions', icon: '🌊', test: (p) => p.stats.answers >= 500 },
  { id: 'xp-1000', title: 'XP Collector', description: 'Earn 1,000 XP', icon: '⭐', test: (p) => p.xp >= 1000 },
  { id: 'xp-5000', title: 'XP Baron', description: 'Earn 5,000 XP', icon: '🌟', test: (p) => p.xp >= 5000 },
  { id: 'depth-first', title: 'Going Deeper', description: 'Clear any depth ring', icon: '🕳️', test: (p) => Object.values(p.nodes).some((n) => n.depthsCleared.length > 0) },
  { id: 'depth-sweep-any', title: 'Full Descent', description: 'Clear all 5 depths of one world', icon: '⛏️', test: (p) => Object.values(p.nodes).some((n) => n.depthsCleared.length === 5) },
  { id: 'boss-first', title: 'Interview Survivor', description: 'Beat any boss battle', icon: '🎯', test: (p) => Object.keys(p.bosses).length >= 1 },
  { id: 'boss-perfect', title: 'Flawless Interview', description: 'Score 100% on a boss battle', icon: '👑', test: (p) => Object.values(p.bosses).some((s) => s === 100) },
  { id: 'boss-all', title: 'Panel Cleared', description: 'Beat every world boss', icon: '🎖️', test: (p) => worlds.every((w) => (p.bosses[w.world.id] ?? 0) >= 70) },
  { id: 'explorer-6', title: 'Cartographer', description: 'Play in 6 different worlds', icon: '🗺️', test: (p) => new Set(Object.keys(p.nodes).map((k) => k.replace(/-core$/, ''))).size >= 6 },
  { id: 'explorer-12', title: 'World Walker', description: 'Play in all 12 worlds', icon: '🌍', test: (p) => new Set(Object.keys(p.nodes).map((k) => k.replace(/-core$/, ''))).size >= 12 },
]

/** Returns ids of medals earned but not yet owned. */
export function evaluateMedals(progress: ProgressShape): string[] {
  const owned = new Set(progress.medals)
  return MEDALS.filter((m) => !owned.has(m.id) && m.test(progress)).map((m) => m.id)
}
