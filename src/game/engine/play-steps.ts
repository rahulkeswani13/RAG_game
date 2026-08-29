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

function enqueueExplain(out: PlayStep[], lesson: Lesson | undefined, panelCap: number): void {
  if (!lesson) return
  const n = Math.min(panelCap, lesson.panels.length)
  for (let panel = 0; panel < n; panel++) {
    out.push({ kind: 'explain', lesson, panel })
  }
}

function enqueueChallenge(out: PlayStep[], world: WorldFile, depth: number, attempt: number, scenario: ScenarioItem, hasTeach: boolean): void {
  const quizN = quizBurstCount(hasTeach)
  out.push({ kind: 'scenario', item: scenario })
  for (const q of quizForAttempt(world, depth, attempt, quizN)) {
    out.push({ kind: 'quiz', item: q })
  }
}

function isTeachFirstWorld(worldId: string): boolean {
  return (
    worldId === 'rag-basics' ||
    worldId === 'chunking' ||
    worldId === 'embeddings' ||
    worldId === 'vector-search' ||
    worldId === 'hybrid-rrf' ||
    worldId === 'reranking' ||
    worldId === 'query-rewrite' ||
    worldId === 'eval-metrics' ||
    worldId === 'faithfulness' ||
    worldId === 'context-eng' ||
    worldId === 'agentic-rag' ||
    worldId === 'production'
  )
}

/**
 * Worlds 1–12 are teach-first: two explain panels → scenario → 3 quizzes.
 * No ParamLab or sandbox until those knobs have been taught in that world.
 * Unconverted lab worlds keep Epic 3 action-first (sandbox / lab, then optional explain).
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
  const out: PlayStep[] = []

  if (isTeachFirstWorld(world.world.id)) {
    enqueueExplain(out, lesson, 2)
    enqueueChallenge(out, world, depth, attempt, scenario, true)
    return out
  }

  const labGoals = paramLabFor(world.world.id, depth)
  if (lesson?.sandbox && lesson.sandbox !== 'none') {
    out.push({ kind: 'sandbox', lesson })
  }
  if (labGoals) out.push({ kind: 'paramlab', goals: labGoals })

  if (opts.explainUnlocked && lesson) {
    enqueueExplain(out, lesson, 3)
  }

  const hasTeach = out.some(
    (s) => s.kind === 'explain' || s.kind === 'sandbox' || s.kind === 'paramlab',
  )
  enqueueChallenge(out, world, depth, attempt, scenario, hasTeach)
  return out
}
