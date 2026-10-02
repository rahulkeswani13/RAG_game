import { expect, test } from '@playwright/test'
import { freezeDailySeed, FIXED_TEST_DAY_KEY } from './shuffle-helpers'

test('wrong matching pairs reveal their correct partners after Ship at mobile width', async ({ page }) => {
  await freezeDailySeed(page)
  await page.addInitScript((day) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ version: 11, state: { progress: {
      misses: [{ itemId: 'agentic-rag.d1.q7', tag: 'matching', due: day, created: day, box: 1 }],
    } } }))
  }, FIXED_TEST_DAY_KEY)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/review')
  const solution = page.getByRole('region', { name: 'Correct solution', exact: true })
  await expect(solution).toHaveCount(0)
  const pairings = [
    ['Drafted from memory first', 'Skipped evidence check', 'Skipped initial retrieval'],
    ['Sent an unsupported claim', 'Added an unnecessary call', 'Skipped evidence check'],
    ['Searched after full support', 'Skipped initial retrieval', 'Added an unnecessary call'],
  ]
  for (const [left, wrong] of pairings) {
    await page.getByRole('button', { name: `${left}, not paired`, exact: true }).click()
    await page.getByRole('button', { name: `partner option ${wrong}`, exact: true }).click()
  }
  await expect(solution).toHaveCount(0)
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await expect(solution).toBeVisible()
  for (const [left, wrong, correct] of pairings) {
    const submitted = page.getByRole('button', { name: `${left}, paired with ${wrong}`, exact: true })
    await expect(submitted).toBeVisible()
    await expect(submitted).toBeDisabled()
    await expect(solution.getByText(`Correct answer: ${correct}`, { exact: true })).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('a wrong map shows a valid example without replacing the submitted positions', async ({ page }) => {
  await freezeDailySeed(page)
  await page.addInitScript((day) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ version: 11, state: { progress: {
      misses: [{ itemId: 'embeddings.d2.q11', tag: 'scatter', due: day, created: day, box: 1 }],
    } } }))
  }, FIXED_TEST_DAY_KEY)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/review')
  const example = page.getByRole('list', { name: 'Example map positions', exact: true })
  await expect(example).toHaveCount(0)
  for (const chip of await page.getByTestId('scatter-chip').all()) {
    await chip.click()
    await page.getByRole('button', { name: /^cell x0 y0/ }).click()
  }
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Example valid arrangement', exact: true })).toBeVisible()
  await expect(example.getByRole('listitem')).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'cell x0 y0, holds Refund policy', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
