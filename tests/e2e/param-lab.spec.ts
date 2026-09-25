import { expect, test } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'

const worlds = [
  'hybrid-rrf', 'vector-search', 'reranking', 'query-rewrite',
  'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production',
] as const

for (const worldId of worlds) {
  test(`${worldId} play path starts with a lesson`, async ({ page }) => {
    await page.goto(`/world/${worldId}/play/1`)
    const title = getLesson(worldId, 1)?.panels[0]?.title
    if (!title) throw new Error(`Missing ${worldId} Level 1 lesson`)
    await expect(page.getByText(title, { exact: true })).toBeVisible({ timeout: 10_000 })
    await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
  })
}
