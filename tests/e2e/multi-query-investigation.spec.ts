import { expect, test, type Page } from '@playwright/test'
import { getLab } from '../../src/content/labs'
import { getLesson } from '../../src/content/lessons'
import { chooseLabOption, completePlannedInvestigation, planRealLabInvestigation } from './param-helpers'

async function openLab(page: Page, worldId: string, depth: number): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('ragquest-progress', JSON.stringify({
    version: 11,
    state: { progress: { labIntroSeen: true } },
  })))
  await page.goto(`/world/${worldId}/play/${depth}`)
  const panels = getLesson(worldId, depth)?.panels ?? []
  if (panels.length === 0) throw new Error(`Missing ${worldId} level ${depth} lesson`)
  for (let index = 0; index < panels.length - 1; index++) {
    await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  }
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible().catch(() => false)) await start.click()
}

test('multi-query investigations keep Ship gated until every trace and claim is checked', async ({ page }) => {
  const lab = getLab('agentic-rag', 5)
  if (!lab) throw new Error('Missing the agentic RAG Level 5 lab')
  const queryMode = lab.controls.find(({ id }) => id === 'queryMode')
  if (!queryMode) throw new Error('Missing the recorded-run control')

  await openLab(page, 'agentic-rag', 5)
  await chooseLabOption(page, queryMode.label, 1)
  const controls = { ...lab.defaults, queryMode: queryMode.options[1]!.value }
  const plans = []
  for (const queryId of lab.queryIds) plans.push(await planRealLabInvestigation(page, lab, controls, queryId))
  expect(plans).toHaveLength(3)
  for (const plan of plans) {
    expect(plan.exercise?.ready).toBe(true)
    expect(plan.exercise?.tasks.some(({ prompt }) => prompt.startsWith('Claim:'))).toBe(true)
    expect(plan.exercise?.tasks.some(({ prompt }) => prompt.startsWith('For claim'))).toBe(true)
  }

  const benchmark = page.getByRole('region', { name: 'Benchmark suite', exact: true })
  const progress = page.getByRole('region', { name: 'Investigation progress', exact: true })
  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  await expect(progress.getByText('0 of 3 investigations complete', { exact: true })).toBeVisible()
  await expect(ship).toBeDisabled()

  const selectQuery = async (queryIndex: number): Promise<void> => {
    const button = benchmark.getByRole('button', { name: `Query ${queryIndex + 1}`, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  }

  await selectQuery(0)
  await completePlannedInvestigation(page, plans[0]!)
  await expect(progress.getByText('1 of 3 investigations complete', { exact: true })).toBeVisible()
  await expect(ship).toBeDisabled()

  await selectQuery(1)
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(0)
  await selectQuery(0)
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(plans[0]!.exercise!.tasks.length)

  await chooseLabOption(page, queryMode.label, 0)
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(0)
  await expect(progress.getByText('0 of 3 investigations complete', { exact: true })).toBeVisible()
  await chooseLabOption(page, queryMode.label, 1)
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(plans[0]!.exercise!.tasks.length)
  await expect(progress.getByText('1 of 3 investigations complete', { exact: true })).toBeVisible()

  await selectQuery(1)
  await completePlannedInvestigation(page, plans[1]!)
  await expect(progress.getByText('2 of 3 investigations complete', { exact: true })).toBeVisible()
  await expect(ship).toBeDisabled()

  await selectQuery(2)
  await completePlannedInvestigation(page, plans[2]!)
  await expect(progress.getByText('3 of 3 investigations complete', { exact: true })).toBeVisible()
  await expect(ship).toBeEnabled()
})

test('changing the visible context order clears a custom manual arrangement', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openLab(page, 'context-eng', 2)

  const order = page.getByRole('radiogroup', { name: 'Passage order', exact: true })
  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  await expect(investigation.getByRole('list', { name: 'Arrange search context', exact: true })).toBeVisible()
  await expect(ship).toBeDisabled()

  await investigation.getByRole('button', { name: 'Move passage 4 up', exact: true }).click()
  await investigation.getByRole('button', { name: 'Move passage 3 up', exact: true }).click()
  await investigation.getByRole('button', { name: 'Use this order', exact: true }).click()
  await expect(ship).toBeEnabled()

  await order.getByRole('radio', { name: 'Reverse order', exact: true }).check()
  await expect(ship).toBeDisabled()
  await expect(investigation.getByRole('status')).toHaveCount(0)
})
