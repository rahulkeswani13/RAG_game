import { expect, test } from '@playwright/test'

test('incident sim renders and a choice advances the story', async ({ page }) => {
  await page.goto('/incident')
  await expect(page.getByText(/incident simulator/i)).toBeVisible()
  await expect(page.getByText(/PagerDuty/i)).toBeVisible()
  await page.getByRole('button', { name: /Read three sample answers/ }).click()
  await expect(page.getByText(/Confirmed: the index still serves/i)).toBeVisible()
})
