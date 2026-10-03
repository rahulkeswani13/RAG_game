import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'
import { meetRealLab } from './param-helpers'

async function openLab(page: Page): Promise<void> {
  await page.goto('/world/rag-basics/play/1')
  const panels = getLesson('rag-basics', 1)?.panels ?? []
  for (let index = 0; index < panels.length; index++) {
    await page.getByRole('button', { name: /Continue →|To the lab →/ }).first().click()
  }
  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible().catch(() => false)) await start.click()
  await expect(page.getByRole('region', { name: 'Guided demonstration', exact: true })).toBeVisible()
}

test('a cleared depth keeps the demonstration gated beside Skip until both steps are inspected', async ({ page }) => {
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
  const continueButton = page.getByRole('button', { name: 'Continue', exact: true })
  await expect(continueButton).toBeVisible()
  await expect(continueButton).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Skip for now →', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next demonstration step', exact: true }).click()
  await expect(continueButton).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Skip for now →', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Skip for now →', exact: true }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  expect(progress.labsSolved['rag-basics.d1.lab']).toBeUndefined()
  expect(progress.nodes['rag-basics-core'].depthsCleared).toEqual([1])
})

test('a shipped demonstration replays after reload and preserves its saved artifacts and XP reward', async ({ page }) => {
  await openLab(page)
  await meetRealLab(page, 'rag-basics', 1)
  await expect(page.getByText('Demonstration complete.', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue →', exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  const savedSolvedLab = saved.labsSolved['rag-basics.d1.lab']
  expect(savedSolvedLab).toEqual({
    bestConfig: { 'demo:baseline': true, 'demo:changed': true },
    metrics: {},
    solvedAt: expect.any(String),
  })

  await page.reload()
  await openLab(page)
  const replayBefore = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  await meetRealLab(page, 'rag-basics', 1)
  await expect(page.getByText('Demonstration complete.', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue →', exact: true })).toBeVisible()
  // Keyboard activation of the outer continuation must leave the lab through the existing lesson flow.
  const continueButton = page.getByRole('button', { name: 'Continue →', exact: true })
  await continueButton.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
  const replayed = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  expect(replayed.labsSolved['rag-basics.d1.lab']).toEqual(savedSolvedLab)
  expect(replayed.xp - replayBefore.xp).toBe(2)
  expect(replayed.stats.answers - replayBefore.stats.answers).toBe(0)
  expect(replayed.quests.counters.answers - replayBefore.quests.counters.answers).toBe(0)
  expect(replayed.quests.counters.correct - replayBefore.quests.counters.correct).toBe(0)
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
  await expect(page.getByRole('region', { name: 'Guided demonstration', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Skip for now →', exact: true }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress)
  expect(progress.labsSolved['rag-basics.d1.lab']).toBeUndefined()
  expect(progress.nodes['rag-basics-core'].depthsCleared).toEqual([1])
})
