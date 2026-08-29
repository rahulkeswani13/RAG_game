import { expect, test } from '@playwright/test'
import { meetParamLab, skipLearnPreamble } from './param-helpers'

test('param lab Ship is gated until goals are met, then advances', async ({ page }) => {
  await page.goto('/world/chunking/play/1')
  await expect(page.getByText(/lab · tune the pipeline/i)).toBeVisible({ timeout: 10_000 })

  await expect(page.getByLabel('chunk overlap percent')).toBeVisible()
  await expect(page.getByLabel('hybrid lexical mix')).toBeVisible()

  const shipBtn = page.getByRole('button', { name: /^Ship$/ })
  await expect(shipBtn).toBeDisabled()

  await meetParamLab(page, 'chunking', 1)

  await expect(shipBtn).toBeEnabled()
  await shipBtn.click()
  // chunking d1 has no lesson explain — land on scenario
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
})

test('hybrid-rrf lab stays gated until hybrid mix-in, then Ships', async ({ page }) => {
  await page.goto('/world/hybrid-rrf/play/1')
  await expect(page.getByText(/lab · tune the pipeline/i)).toBeVisible({ timeout: 10_000 })
  const shipBtn = page.getByRole('button', { name: /^Ship$/ })
  await expect(shipBtn).toBeDisabled()
  await meetParamLab(page, 'hybrid-rrf', 1)
  await expect(shipBtn).toBeEnabled()
  await shipBtn.click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
})

test('chunking d3 lab is reachable with the new knobs', async ({ page }) => {
  await page.goto('/world/chunking/play/3')
  await skipLearnPreamble(page)
  await expect(page.getByText(/lab · tune the pipeline/i)).toBeVisible({ timeout: 10_000 })
  const shipBtn = page.getByRole('button', { name: /^Ship$/ })
  await expect(shipBtn).toBeDisabled()
  await meetParamLab(page, 'chunking', 3)
  await expect(shipBtn).toBeEnabled()
})
