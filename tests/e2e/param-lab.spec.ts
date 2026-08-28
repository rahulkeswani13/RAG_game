import { expect, test } from '@playwright/test'

test('param lab appears between explain and do, sliders respond, advance works', async ({ page }) => {
  // chunking depth 1 has a goal-constraint lab seeded
  await page.goto('/world/chunking/learn/1')

  const labHeading = page.getByText(/tune the pipeline/i)
  await expect(labHeading).toBeVisible()

  // three controls + four meters render
  await expect(page.getByLabel('chunk size in characters')).toBeVisible()
  await expect(page.getByLabel('top k passages retrieved')).toBeVisible()
  await expect(page.getByLabel('toggle reranker')).toBeVisible()
  await expect(page.getByText(/recall@k/).first()).toBeVisible()

  // move the top-k slider by keyboard; its numeric readout must change
  const topK = page.getByLabel('top k passages retrieved')
  await topK.focus()
  await topK.press('ArrowRight')
  await topK.press('ArrowRight')
  await expect(page.locator('label', { hasText: 'top-k' })).toContainText(/\b[6-9]\b|\b1\d\b/)

  // constraints listed as chips
  await expect(page.getByText(/Recall@k of at least/i)).toBeVisible()

  // advance past the lab into the scenario
  await page.getByRole('button', { name: /To the scenario/ }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
})
