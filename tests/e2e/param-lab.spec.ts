import { expect, test } from '@playwright/test'
import { meetParamLab } from './param-helpers'

test('param lab Ship is gated until goals are met, then advances', async ({ page }) => {
  await page.goto('/world/chunking/play/1')
  await expect(page.getByText(/lab · tune the pipeline/i)).toBeVisible({ timeout: 10_000 })

  const shipBtn = page.getByRole('button', { name: /^Ship$/ })
  await expect(shipBtn).toBeDisabled()

  await meetParamLab(page, 'chunking', 1)

  await expect(shipBtn).toBeEnabled()
  await shipBtn.click()
  // chunking d1 has no lesson explain — land on scenario
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
})
