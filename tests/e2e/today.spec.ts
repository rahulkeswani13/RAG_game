import { expect, test } from '@playwright/test'
import { generateQuests } from '../../src/game/progression/quests'
import { dayKey } from '../../src/game/progression/streaks'
import { hireCta } from '../../src/game/engine/today'

const TODAY = dayKey(new Date())

function baseProgress(over: Record<string, unknown> = {}) {
  return {
    version: 5,
    xp: 0,
    nodes: {},
    streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
    bosses: {},
    medals: [],
    skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
    quests: {
      dayKey: TODAY,
      completed: [],
      counters: { answers: 0, correct: 0, xp: 0, lessons: 0, maxDepth: 0, reviews: 0 },
    },
    settings: { sound: false, theme: 'dark' },
    stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
    lessonsSeen: {},
    misses: [],
    bossesRubric: {},
    gauntletBest: {},
    labShipped: {},
    raggyQuiet: {},
    ...over,
  }
}

async function seed(page: import('@playwright/test').Page, over: Record<string, unknown> = {}) {
  await page.goto('/')
  await page.evaluate((progress) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress }, version: 5 }))
  }, baseProgress(over))
}

test('fresh map is one Lab 01 Play door; typed hire routes still load', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: /Lab 01/ })).toHaveAttribute('href', '/world/rag-basics/play/1')
  await expect(page.getByRole('region', { name: 'Today' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /weekly/i })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /interview/i })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /incident/i })).toHaveCount(0)

  await page.goto('/weekly')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText(/Weekly Gauntlet/)).toHaveCount(0)
})

test('after first depth clear, Today replaces the hero hire row', async ({ page }) => {
  await seed(page, {
    nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: { 1: 80 }, attempts: 1 } },
  })
  await page.goto('/')

  await expect(page.getByRole('region', { name: 'Today' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Lab 01/ })).toHaveCount(0)
  await expect(page.getByText('Nothing due.')).toBeVisible()
  await expect(page.getByRole('link', { name: '3 cards · ~2 min' })).toHaveAttribute('href', '/review?save=1')
  await expect(page.getByRole('link', { name: /Next .* depth 2/ })).toHaveAttribute('href', '/world/rag-basics/play/2')

  const hire = hireCta(new Date())
  const hireOnLaunch = hire.to.startsWith('/incident')
  if (hireOnLaunch) {
    await expect(page.getByRole('link', { name: new RegExp(hire.label, 'i') })).toHaveAttribute('href', hire.to)
  } else {
    await expect(page.getByRole('link', { name: new RegExp(hire.label, 'i') })).toHaveCount(0)
  }
  for (const path of ['/weekly', '/incident', '/interview'] as const) {
    if (path === hire.to) continue
    await expect(page.locator(`header a[href="${path}"], [aria-label="Today"] a[href="${path}"]`)).toHaveCount(0)
  }

  const quests = generateQuests(TODAY)
  for (const q of quests) {
    await expect(page.getByText(q.title)).toHaveCount(0)
  }
})

test('due badge and due row go to full /review, not streak-save', async ({ page }) => {
  await seed(page, {
    nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: { 1: 80 }, attempts: 1 } },
    misses: [{ itemId: 'rag-basics.d1.q1', tag: 'seed', due: TODAY, created: TODAY, box: 1 }],
    streak: { current: 2, best: 2, lastDay: TODAY, freezes: 0 },
  })
  await page.goto('/')

  await expect(page.getByRole('link', { name: /streak .*1 due/ })).toBeVisible()
  const dueRow = page.getByRole('link', { name: 'Review 1 due' })
  await expect(dueRow).toHaveAttribute('href', '/review')
  await expect(page.getByRole('link', { name: '3 cards · ~2 min' })).toHaveAttribute('href', '/review?save=1')
})

test('streak-save pack completes without increasing XP', async ({ page }) => {
  await seed(page, {
    xp: 50,
    nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: { 1: 80 }, attempts: 1 } },
    misses: [
      { itemId: 'rag-basics.d1.q1', tag: 'seed', due: TODAY, created: TODAY, box: 1 },
      { itemId: 'rag-basics.d1.q2', tag: 'seed', due: TODAY, created: TODAY, box: 1 },
      { itemId: 'rag-basics.d1.q3', tag: 'seed', due: TODAY, created: TODAY, box: 1 },
    ],
  })
  await page.goto('/review?save=1')
  await expect(page.getByText(/streak save · ~2 min/i)).toBeVisible()

  for (let i = 0; i < 3; i++) {
    await expect(page.getByText(/streak save · ~2 min/i)).toBeVisible()
    const choice = page.locator('section button.w-full').first()
    await expect(choice).toBeVisible()
    await choice.click()
    const ship = page.getByRole('button', { name: /^Ship$/ })
    await expect(ship).toBeEnabled({ timeout: 5000 })
    await ship.click()
    const next = page.getByRole('button', { name: /Next|See results/ })
    await expect(next).toBeVisible()
    await next.click()
  }

  await expect(page.getByText(/recalled/)).toBeVisible()
  const xp = await page.evaluate(() => {
    const raw = localStorage.getItem('ragquest-progress')
    if (!raw) return null
    const parsed = JSON.parse(raw) as { state?: { progress?: { xp?: number }; xp?: number } }
    return parsed.state?.progress?.xp ?? parsed.state?.xp ?? null
  })
  expect(xp).toBe(50)
})
