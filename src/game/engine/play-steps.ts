import { depthItems, quizForAttempt } from '../../content'
import { getLab } from '../../content/labs'
import type { LabDefinition } from '../../content/labs/types'
import { getLesson } from '../../content/lessons'
import type { Lesson, QuizItem, ScenarioItem, WorldFile } from '../../content/schema'
import type { SliderGoal } from './params'

export type PlayStep =
  | { kind: 'explain'; lesson: Lesson; panel: number }
  | { kind: 'sandbox'; lesson: Lesson }
  | { kind: 'paramlab'; goals: SliderGoal[] }
  | { kind: 'lab'; lab: LabDefinition }
  | { kind: 'labUnavailable'; worldId: string; depth: number }
  | { kind: 'scenario'; item: ScenarioItem }
  | { kind: 'quiz'; item: QuizItem }

/** Real labs shorten the challenge to one scenario and two quiz questions. */
export function quizBurstCount(hasLab: boolean, hasTeachStep = true): 2 | 3 | 4 {
  if (hasLab) return 2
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

function enqueueChallenge(
  out: PlayStep[],
  world: WorldFile,
  depth: number,
  attempt: number,
  scenario: ScenarioItem,
  hasTeach: boolean,
  hasLab: boolean,
): void {
  const quizN = quizBurstCount(hasLab, hasTeach)
  out.push({ kind: 'scenario', item: scenario })
  for (const q of quizForAttempt(world, depth, attempt, quizN)) {
    out.push({ kind: 'quiz', item: q })
  }
}

/**
 * Phase 5 levels teach first, then run the authored real-data lab, one scenario,
 * and two quiz questions. Missing lab content is explicit; no simulated lab is
 * substituted for a real one.
 */
export function buildPlaySteps(
  world: WorldFile,
  depth: number,
  attempt: number,
  opts: { explainUnlocked: boolean; simParamLab?: boolean },
): PlayStep[] {
  // Kept in the signature so callers can pass the existing feature configuration;
  // the simulated widget is never substituted for an unavailable real lab.
  void opts
  if (!Number.isInteger(depth) || depth < 1 || depth > 5) return []
  const scenarios = depthItems(world, depth).scenarios
  if (scenarios.length === 0) return []
  const scenario = scenarios[((attempt % scenarios.length) + scenarios.length) % scenarios.length]
  const lesson = getLesson(world.world.id, depth)
  const lab = getLab(world.world.id, depth)
  if (!lab) {
    return [{ kind: 'labUnavailable', worldId: world.world.id, depth }]
  }

  const out: PlayStep[] = []
  enqueueExplain(out, lesson, 2)
  out.push({ kind: 'lab', lab })
  enqueueChallenge(out, world, depth, attempt, scenario, true, true)
  return out
}
