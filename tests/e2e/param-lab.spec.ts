import { expect, test } from '@playwright/test'
import { getLab } from '../../src/content/labs'
import { getLesson } from '../../src/content/lessons'
import { enterWorld8RankingScores } from './param-helpers'

const worlds = [
  'hybrid-rrf', 'vector-search', 'reranking', 'query-rewrite',
  'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production',
] as const

for (const worldId of worlds) {
  test(`${worldId} play path teaches, introduces, then opens its real lab`, async ({ page }) => {
    await page.goto(`/world/${worldId}/play/1`)
    const title = getLesson(worldId, 1)?.panels[0]?.title
    const secondTitle = getLesson(worldId, 1)?.panels[1]?.title
    if (!title) throw new Error(`Missing ${worldId} Level 1 lesson`)
    if (!secondTitle) throw new Error(`Missing ${worldId} Level 1 second lesson panel`)
    const lab = getLab(worldId, 1)
    if (!lab) throw new Error(`Missing ${worldId} Level 1 real-data lab`)
    await expect(page.getByText(title, { exact: true })).toBeVisible({ timeout: 10_000 })
    await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
    await page.getByRole('button', { name: 'Continue →', exact: true }).click()
    await expect(page.getByText(secondTitle, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
    await expect(page.getByText('Meet the company', { exact: true })).toBeVisible()
    await expect(page.getByText(lab.title, { exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Start the lab', exact: true }).click()
    await expect(page.getByText(/^Real-data lab ·/i)).toBeVisible()
    await expect(page.getByRole('heading', { name: lab.title, exact: true })).toBeVisible()
    await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
  })
}

test('query-rewrite Level 1 previews only its selected recorded rewrite', async ({ page }) => {
  const worldId = 'query-rewrite'
  const firstTitle = getLesson(worldId, 1)?.panels[0]?.title
  const secondTitle = getLesson(worldId, 1)?.panels[1]?.title
  const lab = getLab(worldId, 1)
  if (!firstTitle || !secondTitle || !lab) throw new Error('Missing query-rewrite Level 1 content')

  await page.goto(`/world/${worldId}/play/1`)
  await expect(page.getByText(firstTitle, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await expect(page.getByText(secondTitle, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await page.getByRole('button', { name: 'Start the lab', exact: true }).click()

  const variants = page.getByRole('region', { name: 'Recorded query variants' })
  await expect(variants).toHaveCount(0)
  await page.getByRole('radiogroup', { name: 'Search input', exact: true }).getByRole('radio').nth(1).check()
  await expect(variants).toBeVisible()
  await expect(variants.getByText(/search input, not answer evidence/i)).toBeVisible()
  await expect(variants.getByText('Rewritten query 1', { exact: true })).toBeVisible()
  await expect(variants.getByText('Hypothetical search document 1', { exact: true })).toHaveCount(0)
  await expect(variants.getByText('Query variant 1', { exact: true })).toHaveCount(0)
})

test('query-rewrite Level 3 previews parsed multi-query inputs without the JSON envelope', async ({ page }) => {
  const worldId = 'query-rewrite'
  const firstTitle = getLesson(worldId, 3)?.panels[0]?.title
  const secondTitle = getLesson(worldId, 3)?.panels[1]?.title
  const lab = getLab(worldId, 3)
  if (!firstTitle || !secondTitle || !lab) throw new Error('Missing query-rewrite Level 3 content')

  await page.goto(`/world/${worldId}/play/3`)
  await expect(page.getByText(firstTitle, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await expect(page.getByText(secondTitle, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await page.getByRole('button', { name: 'Start the lab', exact: true }).click()

  await page.getByRole('radiogroup', { name: 'Search inputs', exact: true }).getByRole('radio').nth(1).check()
  const variants = page.getByRole('region', { name: 'Recorded query variants' })
  await expect(variants).toBeVisible()
  await expect(variants.getByText('Query variant 1', { exact: true })).toBeVisible()
  await expect(variants.getByText('Query variant 2', { exact: true })).toBeVisible()
  await expect(variants.getByText('Query variant 3', { exact: true })).toBeVisible()
  await expect(variants.getByText(/"items"/)).toHaveCount(0)
})

test('context Level 4 compares exact recorded answers across three source orders', async ({ page }) => {
  const worldId = 'context-eng'
  const lesson = getLesson(worldId, 4)
  if (!lesson?.panels[0]?.title || !lesson.panels[1]?.title) throw new Error('Missing context Level 4 teach panels')

  await page.goto(`/world/${worldId}/play/4`)
  await expect(page.getByText(lesson.panels[0].title, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await expect(page.getByText(lesson.panels[1].title, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await page.getByRole('button', { name: 'Start the lab', exact: true }).click()

  const order = page.getByRole('radiogroup', { name: 'Recorded source order', exact: true })
  await expect(page.getByRole('heading', { name: 'Compare three recorded context orders' })).toBeVisible()
  await expect(page.getByText(/Brackenpost sends approved balances on the 15th of each month/i).first()).toBeVisible()
  await expect(page.getByText(/gemini-3\.5-flash-lite/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeDisabled()

  await order.getByRole('radio', { name: 'Payout schedule first', exact: true }).check()
  await page.getByRole('region', { name: 'Your investigation', exact: true }).getByRole('radio', { name: 'Payout schedule first', exact: true }).check()
  await expect(page.getByText(/Brackenpost sends approved balances on the 15th of each month/i).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await expect(page.getByText(/A needed source comes first in this saved input/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue →', exact: true })).toBeEnabled()
})

test('evaluation Level 3 computes four scores from a labeled real ranking', async ({ page }) => {
  const lesson = getLesson('eval-metrics', 3)
  if (!lesson?.panels[0]?.title || !lesson.panels[1]?.title) throw new Error('Missing evaluation Level 3 teach panels')

  await page.goto('/world/eval-metrics/play/3')
  await expect(page.getByText(lesson.panels[0].title, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await expect(page.getByText(lesson.panels[1].title, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await page.getByRole('button', { name: 'Start the lab', exact: true }).click()

  const ranking = page.getByRole('region', { name: 'Labeled ranking for calculation' })
  await expect(ranking.getByRole('listitem')).toHaveCount(5)
  await expect(ranking.getByText('Relevant', { exact: true })).toHaveCount(2)
  await expect(ranking.getByText(/2 labeled relevant passages in the corpus/)).toBeVisible()
  await expect(ranking.getByText(/Measured on this list:/)).toHaveCount(0)
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  await expect(ship).toBeDisabled()

  await enterWorld8RankingScores(page)
  await expect(ship).toBeEnabled()
  await ship.click()
  await expect(ranking.getByText(/Measured on this list: Recall@5/)).toBeVisible()
})
