import { expect, test } from '@playwright/test'
import { generateQuests } from '../../src/game/progression/quests'
import { dayKey } from '../../src/game/progression/streaks'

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

test('fresh map starts the course and shows the full unlocked path', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Learn RAG by running it.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Start: What is RAG?' })).toHaveAttribute('href', '/world/rag-basics/play/1')
  await expect(page.getByText('Every dot is a lesson or glossary term placed by all-MiniLM-L6-v2. Drag the globe to explore.')).toBeVisible()
  await expect(page.locator('section[aria-labelledby="world-path-title"] a[aria-label^="Open world:"]')).toHaveCount(12)
  await expect(page.getByRole('region', { name: 'Today' })).toHaveCount(0)
  await expect(page.getByText('Nothing due')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Daily challenge' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /In the wild:/ })).toHaveAttribute('href', '/case-study/x-feed')
  await expect(page.getByRole('link', { name: /weekly/i })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /interview/i })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /incident/i })).toHaveCount(0)
  await expect(page.getByText(/blueprint|lab notebook|gate: finish|vector field/i)).toHaveCount(0)

  await page.goto('/weekly')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText(/Weekly Gauntlet/)).toHaveCount(0)
})

test('continue opens the next uncleared level in curriculum order', async ({ page }) => {
  await seed(page, {
    nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: { 1: 80 }, attempts: 1 } },
  })
  await page.goto('/')

  await expect(page.getByRole('region', { name: 'Today' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Continue to .* Level 2/ }).first()).toHaveAttribute('href', '/world/rag-basics/play/2')
  await expect(page.getByText('Nothing due')).toBeVisible()
  await expect(page.locator('section[aria-labelledby="world-path-title"] a[aria-label^="Open world:"]')).toHaveCount(12)

  const quests = generateQuests(TODAY)
  for (const q of quests) {
    await expect(page.getByText(q.title)).toHaveCount(0)
  }
})

test('daily and case-study home links follow their feature switches', async ({ page }) => {
  await page.goto('/?flags=daily,xCaseStudy')

  await expect(page.getByRole('link', { name: 'Daily challenge' })).toHaveAttribute('href', '/daily')
  await expect(page.getByRole('link', { name: /In the wild: how X.s feed retrieves/ })).toHaveAttribute('href', '/case-study/x-feed')
})

test('home fits a 360px viewport and keeps world links touch-sized', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Learn RAG by running it.' })).toBeVisible()
  const pageWidths = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }))
  expect(pageWidths.document).toBeLessThanOrEqual(pageWidths.viewport)

  const globeBox = await page.locator('figure > div > svg').boundingBox()
  expect(globeBox?.width).toBeLessThanOrEqual(324)
  expect(globeBox?.width).toBeGreaterThan(300)

  const worldLinks = page.locator('section[aria-labelledby="world-path-title"] a[aria-label^="Open world:"]')
  await expect(worldLinks).toHaveCount(12)
  for (const box of await worldLinks.evaluateAll((links) => links.map((link) => {
    const rect = link.getBoundingClientRect()
    return { width: rect.width, height: rect.height }
  }))) {
    expect(box.width).toBeGreaterThanOrEqual(44)
    expect(box.height).toBeGreaterThanOrEqual(44)
  }
})

test('the world gate only locks later stops when enabled', async ({ page }) => {
  await seed(page, {
    nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: { 1: 80 }, attempts: 1 } },
  })
  await page.goto('/?flags=worldGate')

  await expect(page.getByRole('link', { name: /Continue to .* Level 2/ }).first()).toHaveAttribute('href', '/world/rag-basics/play/2')
  await expect(page.locator('section[aria-labelledby="world-path-title"] a[aria-label="Locked world: Vector Search"]')).toHaveAttribute('aria-disabled', 'true')
})

test('due-review chip opens the full review queue', async ({ page }) => {
  await seed(page, {
    nodes: { 'rag-basics-core': { depthsCleared: [1], bestScore: { 1: 80 }, attempts: 1 } },
    misses: [{ itemId: 'rag-basics.d1.q1', tag: 'seed', due: TODAY, created: TODAY, box: 1 }],
    streak: { current: 2, best: 2, lastDay: TODAY, freezes: 0 },
  })
  await page.goto('/')

  const dueRow = page.getByRole('link', { name: 'Review 1 due' })
  await expect(dueRow).toHaveAttribute('href', '/review')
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
