import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { getLab } from '../../src/content/labs'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { evaluateLab, getCorpusConfigId } from '../../src/game/engine/labs'
import { getLabExercise, evaluateLabExercise, enumerateExerciseResponses } from '../../src/game/engine/labs/exercises'
import type { LabDefinition, LabPrimitive } from '../../src/content/labs/types'
import type { LabControlValues } from '../../src/game/engine/labs/types'
import type { LabExercise, LabExerciseResponses } from '../../src/game/engine/labs/exercises'

export async function chooseLabOption(page: Page, label: string, optionIndex: number): Promise<void> {
  const group = page.getByRole('radiogroup', { name: label, exact: true })
  if (await group.count()) {
    await group.getByRole('radio').nth(optionIndex).check()
    return
  }
  const control = page.getByLabel(label, { exact: true })
  const tagName = await control.evaluate((node) => node.tagName.toLowerCase())
  if (tagName === 'select') {
    await control.selectOption({ index: optionIndex })
    return
  }

  await control.focus()
  await control.press('Home')
  for (let index = 0; index < optionIndex; index++) await control.press('ArrowRight')
}

export async function enterWorld8RankingScores(page: Page): Promise<void> {
  await page.getByRole('radiogroup', { name: 'Recall@5', exact: true }).getByRole('radio', { name: '1.00', exact: true }).check()
  await page.getByRole('radiogroup', { name: 'Precision@5', exact: true }).getByRole('radio', { name: '0.40', exact: true }).check()
  await page.getByRole('radiogroup', { name: 'Reciprocal rank for this query', exact: true }).getByRole('radio', { name: '0.50', exact: true }).check()
  await page.getByRole('radiogroup', { name: 'Binary nDCG@5', exact: true }).getByRole('radio', { name: '0.62', exact: true }).check()
}

export interface PlannedLabInvestigation {
  exercise: LabExercise | null
  responses: LabExerciseResponses
}

const bundleCache = new WeakMap<Page, Map<string, CorpusBundle>>()

async function loadBundleForControls(page: Page, controls: LabControlValues): Promise<CorpusBundle> {
  const configId = getCorpusConfigId(controls)
  if (!configId) throw new Error(`No corpus configuration matches ${JSON.stringify(controls)}`)
  let pageBundles = bundleCache.get(page)
  if (!pageBundles) {
    pageBundles = new Map()
    bundleCache.set(page, pageBundles)
  }
  const cached = pageBundles.get(configId)
  if (cached) return cached
  const store = createCorpusStore({ fetcher: async (url) => {
    const response = await page.request.get(url)
    return new Response(new Uint8Array(await response.body()), { status: response.status() })
  } })
  const bundle = await store.getState().load(configId)
  pageBundles.set(configId, bundle)
  return bundle
}

function passingInvestigation(
  lab: LabDefinition,
  evaluation: ReturnType<typeof evaluateLab>,
  bundle: CorpusBundle,
): PlannedLabInvestigation | null {
  const exercise = getLabExercise(lab, evaluation, bundle)
  if (!exercise) return { exercise: null, responses: {} }
  if (!exercise.ready) return null
  const responses = enumerateExerciseResponses(exercise).find((candidate) => {
    if (!evaluateLabExercise(exercise, candidate).allCorrect) return false
    const order = exercise.tasks.find((task) => task.id === 'context-order')?.options.find((option) => option.value === candidate['context-order'])
    if (order && lab.resultViews.includes('recordedAnswer') && order.value !== evaluation.controls.contextOrder) return false
    return order?.contextOrderIds && !lab.resultViews.includes('recordedAnswer')
      ? evaluateLab({ lab, controls: evaluation.controls, queryId: evaluation.queryId, bundle, options: { contextOrderIds: order.contextOrderIds } }).allGoalsMet
      : true
  })
  return responses ? { exercise, responses } : null
}

/** Return authored finite answers for one query using the exact browser corpus bundle. */
export async function planRealLabInvestigation(
  page: Page,
  lab: LabDefinition,
  controls: LabControlValues,
  queryId: string,
): Promise<PlannedLabInvestigation> {
  const bundle = await loadBundleForControls(page, controls)
  const evaluation = evaluateLab({ lab, controls, queryId, bundle })
  const plan = passingInvestigation(lab, evaluation, bundle)
  if (!plan) throw new Error(`No correct finite investigation response exists for ${lab.id} / ${queryId}`)
  return plan
}

export async function completePlannedInvestigation(
  page: Page,
  plan: PlannedLabInvestigation,
  options: { keyboard?: boolean } = {},
): Promise<void> {
  const exercise = plan.exercise
  if (!exercise) return
  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  await expect(investigation).toBeVisible()
  for (const task of exercise.tasks) {
    const selected = task.options.find((option) => option.value === plan.responses[task.id])
    if (!selected) throw new Error(`No authored response for investigation task ${task.id}`)
    if (task.id === 'context-order' && typeof selected.value === 'string' && selected.value.startsWith('[') && selected.contextOrderIds) {
      for (const [targetIndex, id] of selected.contextOrderIds.entries()) {
        let ids = await investigation.locator('[data-passage-id]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-passage-id')))
        let position = ids.indexOf(id)
        while (position > targetIndex) {
          await investigation.getByRole('button', { name: `Move passage ${position + 1} up`, exact: true }).click()
          ids = await investigation.locator('[data-passage-id]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-passage-id')))
          position = ids.indexOf(id)
        }
      }
      await investigation.getByRole('button', { name: 'Use this order', exact: true }).click()
    } else {
      const radio = investigation.getByRole('group', { name: task.prompt, exact: true }).getByRole('radio', { name: selected.label, exact: true })
      if (options.keyboard) {
        await radio.focus()
        await radio.press('Space')
      } else {
        await radio.check()
      }
    }
  }
}

export interface PracticeCheckContext {
  plans: ReadonlyMap<string, PlannedLabInvestigation>
  activeQueryId: string
  activePlan: PlannedLabInvestigation
}

export interface IntroLabWalkthroughHooks {
  beforeDemoNext?: () => Promise<void>
  beforeDemoContinue?: () => Promise<void>
  beforePracticeCheck?: (context: PracticeCheckContext) => Promise<void>
  keyboardPractice?: boolean
}

async function completeGuidedDemonstration(page: Page, hooks: IntroLabWalkthroughHooks): Promise<void> {
  const demonstration = page.getByRole('region', { name: 'Guided demonstration', exact: true })
  await expect(demonstration).toBeVisible()
  const continueButton = page.getByRole('button', { name: 'Continue', exact: true })
  await expect(continueButton).toBeDisabled()

  const nextStep = demonstration.getByRole('button', { name: 'Next demonstration step', exact: true })
  await expect(nextStep).toBeVisible()
  await hooks.beforeDemoNext?.()
  await nextStep.click()
  await expect(demonstration).toContainText(/changed/i)
  await expect(continueButton).toBeEnabled()
  await hooks.beforeDemoContinue?.()

  await continueButton.click()
  await expect(page.getByText('Demonstration complete.', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ship', exact: true })).toHaveCount(0)
}

/** Ship a passing finite authored configuration through the actual lab controls. */
export async function meetRealLab(page: Page, worldId: string, depth: number, hooks: IntroLabWalkthroughHooks = {}): Promise<void> {
  const lab = getLab(worldId, depth)
  if (!lab) throw new Error(`No authored real-data lab for ${worldId} d${depth}`)
  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible().catch(() => false)) await start.click()

  if (lab.activityMode === 'guidedDemo') {
    await completeGuidedDemonstration(page, hooks)
    return
  }
  if (await page.getByText(lab.successCopy, { exact: true }).isVisible().catch(() => false)) return

  if (lab.id === 'eval-metrics.d3.lab') {
    await enterWorld8RankingScores(page)
    const ship = page.getByRole('button', { name: 'Ship', exact: true })
    await expect(ship).toBeEnabled()
    await ship.click()
    return
  }

  const combinations: number[][] = []
  const buildCombinations = (prefix: number[], position: number) => {
    if (position === lab.controls.length) {
      if (combinations.length < 1_000) combinations.push(prefix)
      return
    }
    const control = lab.controls[position]
    if (!control) return
    for (let optionIndex = 0; optionIndex < control.options.length && combinations.length < 1_000; optionIndex++) {
      buildCombinations([...prefix, optionIndex], position + 1)
    }
  }
  buildCombinations([], 0)
  if (combinations.length === 0) combinations.push([])

  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  for (const combination of combinations) {
    const controls: Record<string, LabPrimitive> = { ...lab.defaults }
    for (const [index, control] of lab.controls.entries()) controls[control.id] = control.options[combination[index]!]!.value
    const firstQuery = lab.queryIds[0]
    if (!firstQuery) continue
    const bundle = await loadBundleForControls(page, controls)
    const evaluation = evaluateLab({ lab, controls, queryId: firstQuery, bundle })
    const plans = new Map<string, PlannedLabInvestigation>()
    let everyExerciseCanPass = true
    for (const queryId of lab.queryIds) {
      const queryEvaluation = queryId === firstQuery
        ? evaluation
        : evaluateLab({ lab, controls, queryId, bundle })
      const plan = passingInvestigation(lab, queryEvaluation, bundle)
      if (!plan) {
        everyExerciseCanPass = false
        break
      }
      plans.set(queryId, plan)
    }
    let goalsCanPass = evaluation.allGoalsMet
    if (lab.queryIds.length === 1) {
      const plan = plans.get(firstQuery)
      const order = plan?.exercise?.tasks.find((task) => task.id === 'context-order')?.options.find((option) => option.value === plan.responses['context-order'])
      if (order?.contextOrderIds && !lab.resultViews.includes('recordedAnswer')) {
        goalsCanPass = evaluateLab({ lab, controls, queryId: firstQuery, bundle, options: { contextOrderIds: order.contextOrderIds } }).allGoalsMet
      }
    }
    if (!everyExerciseCanPass || !goalsCanPass) continue
    for (const [controlIndex, control] of lab.controls.entries()) {
      const optionIndex = combination[controlIndex]
      if (optionIndex !== undefined) await chooseLabOption(page, control.label, optionIndex)
    }
    const plannedCases = [...plans.entries()].filter(([, plan]) => plan.exercise !== null)
    for (const [caseIndex, [queryId, plan]] of plannedCases.entries()) {
      const queryIndex = lab.queryIds.indexOf(queryId)
      if (lab.queryIds.length > 1) {
        const benchmark = page.getByRole('region', { name: 'Benchmark suite', exact: true })
        const queryButton = benchmark.getByRole('button', { name: `Query ${queryIndex + 1}`, exact: true })
        await expect(queryButton).toBeVisible()
        await queryButton.click()
        await expect(queryButton).toHaveAttribute('aria-pressed', 'true')
      }
      const exercise = plan.exercise
      if (!exercise) continue
      await completePlannedInvestigation(page, plan, { keyboard: hooks.keyboardPractice === true })
      if (lab.queryIds.length > 1) {
        const progress = page.getByRole('region', { name: 'Investigation progress', exact: true })
        await expect(progress).toContainText(`${caseIndex + 1} of ${plannedCases.length} investigations ${lab.activityMode === 'evidencePractice' ? 'answered' : 'complete'}`)
      }
    }
    if (lab.activityMode === 'evidencePractice') {
      const activeQueryId = plannedCases[plannedCases.length - 1]?.[0] ?? firstQuery
      const activePlan = plans.get(activeQueryId)
      if (!activePlan) throw new Error(`Missing active practice plan for ${lab.id} / ${activeQueryId}`)
      await hooks.beforePracticeCheck?.({ plans, activeQueryId, activePlan })
      const checkDecision = page.getByRole('button', { name: 'Check decision', exact: true })
      await expect(checkDecision).toBeEnabled()
      if (hooks.keyboardPractice) {
        await checkDecision.focus()
        await page.keyboard.press('Enter')
      } else {
        await checkDecision.click()
      }
      await expect(page.getByRole('region', { name: 'Your investigation', exact: true }).getByText(/^Decision checked for this setup\./)).toBeVisible()
    }
    await expect(ship).toBeEnabled()
    await ship.click()
    return
  }

  throw new Error(`No passing authored configuration found through controls for ${lab.id}`)
}

/** Continue through teach panels and ship the real lab before the scenario. */
export async function advanceLearnToScenario(page: Page, worldId: string, depth: number): Promise<void> {
  for (let i = 0; i < 8; i++) {
    if (await page.getByText(/scenario challenge/i).first().isVisible().catch(() => false)) return
    const intro = page.getByText('Meet the company', { exact: true })
    const realLab = page.getByText(/^Real-data lab ·/i)
    if (await intro.isVisible().catch(() => false) || await realLab.isVisible().catch(() => false)) {
      await meetRealLab(page, worldId, depth)
      const continueButton = page.getByRole('button', { name: 'Continue →', exact: true })
      await expect(continueButton).toBeVisible({ timeout: 5000 })
      await continueButton.click()
      continue
    }

    const next = page.getByRole('button', { name: /Continue →|To the lab →/ }).first()
    if (!(await next.isVisible().catch(() => false))) break
    await next.click()
  }
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
}
