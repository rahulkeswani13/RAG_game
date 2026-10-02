import { expect, test } from '@playwright/test'

test('direct route returns home when the xCaseStudy build flag is off', async ({ page }) => {
  await page.goto('/case-study/x-feed')

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1, name: /How a feed retrieves and ranks posts/ })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /In the wild: how X's feed retrieves/i })).toHaveCount(0)
})
