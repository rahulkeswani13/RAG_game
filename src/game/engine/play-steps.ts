import { depthItems, quizForAttempt } from '../../content'
import { getLesson } from '../../content/lessons'
import type { Lesson, QuizItem, ScenarioItem, WorldFile } from '../../content/schema'
import { paramLabFor, type SliderGoal } from './params'

export type PlayStep =
  | { kind: 'explain'; lesson: Lesson; panel: number }
  | { kind: 'sandbox'; lesson: Lesson }
  | { kind: 'paramlab'; goals: SliderGoal[] }
  | { kind: 'scenario'; item: ScenarioItem }
  | { kind: 'quiz'; item: QuizItem }

/** 3 quiz if any teach step is present, otherwise a 4-question burst. */
export function quizBurstCount(hasTeachStep: boolean): 3 | 4 {
  return hasTeachStep ? 3 : 4
}

/**
 * Same-visit aha (sandbox / ParamLab) uses `shippedThisVisit`.
 * Scenario-first persist must not flip this until the next visit (`shippedBeforeVisit`).
 */
export function explainUnlockedForVisit(shippedBeforeVisit: boolean, shippedThisVisit: boolean): boolean {
  return shippedBeforeVisit || shippedThisVisit
}

/**
 * Action-first play path: sandbox → paramlab → optional one-panel explain →
 * scenario → quizzes. Explain is included only when unlocked for this depth.
 */
export function buildPlaySteps(
  world: WorldFile,
  depth: number,
  attempt: number,
  opts: { explainUnlocked: boolean },
): PlayStep[] {
  if (!Number.isInteger(depth) || depth < 1 || depth > 5) return []
  const scenarios = depthItems(world, depth).scenarios
  if (scenarios.length === 0) return []
  const scenario = scenarios[((attempt % scenarios.length) + scenarios.length) % scenarios.length]
  const lesson = getLesson(world.world.id, depth)
  const labGoals = paramLabFor(world.world.id, depth)
  const out: PlayStep[] = []

  if (lesson?.sandbox && lesson.sandbox !== 'none') {
    out.push({ kind: 'sandbox', lesson })
  }
  if (labGoals) out.push({ kind: 'paramlab', goals: labGoals })

  if (opts.explainUnlocked && lesson) {
    const n = Math.min(3, lesson.panels.length)
    for (let panel = 0; panel < n; panel++) {
      out.push({ kind: 'explain', lesson, panel })
    }
  }

  const hasTeach = out.some(
    (s) => s.kind === 'explain' || s.kind === 'sandbox' || s.kind === 'paramlab',
  )
  const quizN = quizBurstCount(hasTeach)
  out.push({ kind: 'scenario', item: scenario })
  for (const q of quizForAttempt(world, depth, attempt, quizN)) {
    out.push({ kind: 'quiz', item: q })
  }
  return out
}
