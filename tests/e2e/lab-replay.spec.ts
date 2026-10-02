import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function openLab(page: Page): Promise<void> {
  await page.goto('/world/rag-basics/play/1')
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await expect(page.getByLabel('Answer source', { exact: true })).toBeVisible()
}

test('a cleared depth keeps Ship available beside Skip for an unsolved lab', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ragquest-progress', JSON.stringify({
      version: 11,
      state: { progress: {
        labIntroSeen: true,
        nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: 100, attempts: 1 } },
        labsSolved: {},
      } },
    }))
  })
  await openLab(page)
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  await expect(ship).toBeVisible()
  await expect(ship).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Skip for now →', exact: true })).toBeVisible()
  await page.getByLabel('Answer source', { exact: true }).selectOption({ label: 'Use the retrieved source' })
  await expect(ship).toBeEnabled()
  await ship.click()
  await expect(page.getByRole('button', { name: 'Continue →', exact: true })).toBeVisible()
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  expect(progress.labsSolved['rag-basics.d1.lab']).toBeDefined()
  expect(progress.nodes['rag-basics-core'].depthsCleared).toEqual([1])
})

test('a shipped lab opens a fresh attempt after reload without losing its saved solution', async ({ page }) => {
  await page.goto('/world/rag-basics/play/1')
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await page.getByRole('button', { name: 'Start the lab', exact: true }).click()
  const source = page.getByLabel('Answer source', { exact: true })
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  await source.selectOption({ label: 'Use the retrieved source' })
  await expect(ship).toBeEnabled()
  await ship.click()
  await expect(source).toBeDisabled()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)

  await page.reload()
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  await page.getByRole('button', { name: 'To the lab →', exact: true }).click()
  await expect(source).toBeEnabled()
  await expect(source).toHaveValue('0')
  await expect(ship).toBeDisabled()
  await expect(page.getByText('The answer now uses the real source supplied for this question.', { exact: true })).toHaveCount(0)
  await source.selectOption({ label: 'Use the retrieved source' })
  await expect(ship).toBeEnabled()
  // Keyboard Ship must have the same behavior as the button.
  await source.press('Tab')
  await page.keyboard.press('Enter')
  await expect(source).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Continue →', exact: true })).toBeVisible()
  const replayed = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  expect(replayed.labsSolved['rag-basics.d1.lab']).toEqual(saved.labsSolved['rag-basics.d1.lab'])
  expect(replayed.xp - saved.xp).toBe(2)
})

test('only cleared depths can jump past teaching panels and skip the lab without solving it', async ({ page }) => {
  await page.goto('/world/rag-basics/play/1')
  const shortcut = page.getByRole('button', { name: 'Go to lab →', exact: true })
  await expect(page.getByRole('button', { name: 'Continue →', exact: true })).toBeVisible()
  await expect(shortcut).toHaveCount(0)
  await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}')
    stored.state.progress.labIntroSeen = true
    stored.state.progress.nodes['rag-basics-core'] = { depthsCleared: [1], bestScore: 100, attempts: 1 }
    localStorage.setItem('ragquest-progress', JSON.stringify(stored))
  })
  await page.reload()
  await expect(shortcut).toBeVisible()
  await shortcut.click()
  await expect(page.getByLabel('Answer source', { exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Skip for now →', exact: true }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  expect(progress.labsSolved['rag-basics.d1.lab']).toBeUndefined()
  expect(progress.nodes['rag-basics-core'].depthsCleared).toEqual([1])
})
