import { expect, test } from '@playwright/test'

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

test('eval-metrics play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/eval-metrics/play/1')
  await expect(page.getByText('Score the two jobs', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('faithfulness play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/faithfulness/play/1')
  await expect(page.getByText('Stay on the pages', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('context-eng play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/context-eng/play/1')
  await expect(page.getByText('Pack the few pages', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('agentic-rag play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/agentic-rag/play/1')
  await expect(page.getByText('Look, write, check', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})

test('production play path is teach-first, not a ParamLab', async ({ page }) => {
  await page.goto('/world/production/play/1')
  await expect(page.getByText('Hold the ship', { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
})
