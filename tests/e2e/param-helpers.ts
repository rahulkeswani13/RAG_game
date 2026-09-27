import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { getLab } from '../../src/content/labs'

async function chooseLabOption(page: Page, label: string, optionIndex: number): Promise<void> {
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
  await page.getByLabel('Recall@5', { exact: true }).selectOption({ label: '1.00' })
  await page.getByLabel('Precision@5', { exact: true }).selectOption({ label: '0.40' })
  await page.getByLabel('Reciprocal rank for this query', { exact: true }).selectOption({ label: '0.50' })
  await page.getByLabel('Binary nDCG@5', { exact: true }).selectOption({ label: '0.62' })
}

/** Ship a passing finite authored configuration through the actual lab controls. */
export async function meetRealLab(page: Page, worldId: string, depth: number): Promise<void> {
  const lab = getLab(worldId, depth)
  if (!lab) throw new Error(`No authored real-data lab for ${worldId} d${depth}`)
  if (await page.getByText(lab.successCopy, { exact: true }).isVisible().catch(() => false)) return

  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible().catch(() => false)) await start.click()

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
      if (combinations.length < 128) combinations.push(prefix)
      return
    }
    const control = lab.controls[position]
    if (!control) return
    for (let optionIndex = 0; optionIndex < control.options.length && combinations.length < 128; optionIndex++) {
      buildCombinations([...prefix, optionIndex], position + 1)
    }
  }
  buildCombinations([], 0)
  if (combinations.length === 0) combinations.push([])

  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  for (const combination of combinations) {
    for (const [controlIndex, control] of lab.controls.entries()) {
      const optionIndex = combination[controlIndex]
      if (optionIndex !== undefined) await chooseLabOption(page, control.label, optionIndex)
    }
    const passes = await expect(ship).toBeEnabled({ timeout: 300 }).then(() => true).catch(() => false)
    if (!passes) continue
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
