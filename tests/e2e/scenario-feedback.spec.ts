import { expect, test } from '@playwright/test'

test('a wrong scenario answer reveals and highlights the correct choice after Ship', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ragquest-progress', JSON.stringify({
      version: 11,
      state: { progress: {
        labIntroSeen: true,
        nodes: { 'rag-basics-core': { depthsCleared: [4], bestScore: 100, attempts: 0 } },
        labsSolved: {},
      } },
    }))
  })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/world/rag-basics/play/4')
  await page.getByRole('button', { name: 'Go to lab →', exact: true }).click()
  await page.getByRole('button', { name: 'Skip for now →', exact: true }).click()
  const correct = page.getByRole('button', { name: /Keep the five passages most relevant to the query and remeasure\./ })
  const wrong = page.getByRole('button', { name: 'Keep all twenty passages to give the answer more context.', exact: true })
  const initialBackground = await correct.evaluate((element) => getComputedStyle(element).backgroundColor)
  await expect(page.getByText('Correct answer', { exact: true })).toHaveCount(0)
  await wrong.click()
  await expect(page.getByText('Correct answer', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await expect(correct.getByText('Correct answer', { exact: true })).toBeVisible()
  await expect(correct).toBeDisabled()
  await expect(correct).toHaveAttribute('aria-pressed', 'false')
  await expect(correct).not.toHaveCSS('background-color', initialBackground)
  await expect(wrong).toHaveCSS('text-decoration-line', 'line-through')
  await expect(page.getByRole('heading', { name: 'Better result', exact: true })).toBeVisible()
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(fits).toBe(true)
})
