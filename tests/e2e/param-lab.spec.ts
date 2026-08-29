import { expect, test } from '@playwright/test'
import { meetParamLab } from './param-helpers'

test('param lab Ship is gated until goals are met, then advances', async ({ page }) => {
  await page.goto('/world/eval-metrics/play/1')
  await expect(page.getByText(/lab · tune the pipeline/i)).toBeVisible({ timeout: 10_000 })

  await expect(page.getByLabel('chunk overlap percent')).toBeVisible()
  await expect(page.getByLabel('hybrid lexical mix')).toBeVisible()

  const shipBtn = page.getByRole('button', { name: /^Ship$/ })
  await expect(shipBtn).toBeDisabled()

  await meetParamLab(page, 'eval-metrics', 1)

  await expect(shipBtn).toBeEnabled()
  await shipBtn.click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
})

test('hybrid-rrf play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/hybrid-rrf/play/1')
  await expect(page.getByText(/one list always misses/i)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('vector-search play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/vector-search/play/1')
  await expect(page.getByText(/check nearby, not everyone/i)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('reranking play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/reranking/play/1')
  await expect(page.getByText('Coverage is not order', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('query-rewrite play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/query-rewrite/play/1')
  await expect(page.getByText('Say the ask plainly', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})
