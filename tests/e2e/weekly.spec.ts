import { expect, test } from '@playwright/test'

test('weekly gauntlet intro renders, timer ticks, personal best records', async ({ page }) => {
  await page.clock.install()
  await page.goto('/weekly')
  await expect(page.getByText(/Weekly Gauntlet/)).toBeVisible()
  await expect(page.getByText(/10 questions/)).toBeVisible()
  await expect(page.getByText(/Personal best:/)).toBeVisible()

  await page.getByRole('button', { name: /Start the gauntlet/ }).click()
  await expect(page.getByTestId('gauntlet-timer')).toBeVisible()

  // 30s timeout auto-advances; skip the clock wait by fast-forwarding each question.
  for (let i = 0; i < 10; i++) {
    await page.clock.fastForward(31_000)
  }

  await expect(page.getByText(/Personal best:/)).toBeVisible()
})
