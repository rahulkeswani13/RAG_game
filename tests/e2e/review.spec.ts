import { expect, test } from '@playwright/test'

/**
 * Review drill: seed a v3 progress blob with one due miss, then play it by keyboard.
 * The seeded item id must exist in content: rag-basics.d1.q1 is the first quiz of world 1.
 */
test('review drill plays a due miss and decrements profile due count', async ({ page }) => {
  await page.goto('/')
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  const quizId = 'rag-basics.d1.q1'

  await page.evaluate(([id, dayKey]) => {
    const progress = {
      version: 3,
      xp: 0,
      nodes: {},
      streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
      bosses: {},
      medals: [],
      skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
      quests: { dayKey: null, completed: [] },
      settings: { sound: false, theme: 'dark' },
      stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
      lessonsSeen: {},
      misses: [{ itemId: id, tag: 'seed', due: dayKey, created: dayKey, box: 1 }],
      bossesRubric: {},
      gauntletBest: {},
    }
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress }, version: 3 }))
  }, [quizId, key])

  await page.goto('/profile')
  await expect(page.getByLabel(/Review 1 due misses/)).toBeVisible()

  await page.goto('/review')
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  await page.keyboard.press('1')
  const submit = page.getByRole('button', { name: /^Ship$/ })
  if (await submit.isEnabled().catch(() => false)) await submit.click()
  const next = page.getByRole('button', { name: /Next|See results/ })
  await expect(next).toBeVisible()
  await next.click()
  await expect(page.getByText(/recalled/)).toBeVisible()

  await page.goto('/profile')
  await expect(page.getByLabel(/Review 0 due misses/)).toBeVisible()
})

test('review drill plays a due scenario miss', async ({ page }) => {
  await page.goto('/')
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  const scenarioId = 'rag-basics.d1.s1'

  await page.evaluate(([id, dayKey]) => {
    const progress = {
      version: 3,
      xp: 0,
      nodes: {},
      streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
      bosses: {},
      medals: [],
      skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
      quests: { dayKey: null, completed: [] },
      settings: { sound: false, theme: 'dark' },
      stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
      lessonsSeen: {},
      misses: [{ itemId: id, tag: 'scenario-miss', due: dayKey, created: dayKey, box: 1 }],
      bossesRubric: {},
      gauntletBest: {},
    }
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress }, version: 3 }))
  }, [scenarioId, key])

  await page.goto('/review')
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  const opt = page.getByRole('button', { name: /look up the handbook/i })
  if (await opt.isVisible().catch(() => false)) await opt.click()
  else await page.locator('section button').first().click()
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  const submit = page.getByRole('button', { name: /^Ship$/ })
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(page.getByText('Illustrative example', { exact: true })).toBeVisible()
  await expect(page.getByText('The reply quotes the page that was opened.')).toBeVisible()
  await expect(page.getByText(/^Better/)).toHaveCount(0)
  const next = page.getByRole('button', { name: /Next|See results/ })
  await expect(next).toBeVisible()
  await next.click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})

test('a wrong scenario review shows both artifacts after Ship', async ({ page }) => {
  await page.goto('/')
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

  await page.evaluate(([id, dayKey]) => {
    const progress = {
      version: 3,
      xp: 0,
      nodes: {},
      streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
      bosses: {},
      medals: [],
      skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
      quests: { dayKey: null, completed: [] },
      settings: { sound: false, theme: 'dark' },
      stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
      lessonsSeen: {},
      misses: [{ itemId: id, tag: 'scenario-miss', due: dayKey, created: dayKey, box: 1 }],
      bossesRubric: {},
      gauntletBest: {},
    }
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress }, version: 3 }))
  }, ['rag-basics.d4.s1', key])

  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/review')
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  await page.getByRole('button', { name: /precompute cached answers/i }).click()
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await expect(page.getByText('Illustrative example', { exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(
    'Illustrative example available below the choices. Your result and a better result.',
  )
  await expect(page.getByRole('heading', { name: 'Your result' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Better result' })).toBeVisible()
  await expect(page.getByText('The cached reply skips the wait and skips the current page.')).toBeVisible()
  await expect(page.getByText('5 pages. The return line is near the top.')).toBeVisible()
  await expect(page.getByText('Less to read before the first token. The useful line remains.')).toBeVisible()
  const outcomes = page.locator('[data-evidence-outcomes]')
  const columnsAt360 = await outcomes.evaluate((el) => getComputedStyle(el).gridTemplateColumns)
  expect(columnsAt360.trim().split(/\s+/).filter(Boolean)).toHaveLength(1)
  await page.setViewportSize({ width: 1024, height: 800 })
  const columnsAt1024 = await outcomes.evaluate((el) => getComputedStyle(el).gridTemplateColumns)
  expect(columnsAt1024.trim().split(/\s+/).filter(Boolean)).toHaveLength(2)
  const focused = await page.evaluate(() => document.activeElement?.tagName ?? '')
  expect(focused).not.toBe('DIV')
  await expect(page.getByRole('status')).toHaveCount(1)
})

test('empty review queue shows the calm empty state', async ({ page }) => {
  await page.goto('/review')
  await expect(page.getByText(/Nothing due — come back tomorrow/)).toBeVisible()
  await expect(page.getByText(/1 \/ 2 \/ 5 \/ 12 \/ 30/)).toBeVisible()
})

test('quests drawer shows counter progress and has no clear-due button', async ({ page }) => {
  await page.goto('/')
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

  await page.evaluate((dayKey) => {
    const progress = {
      version: 4,
      xp: 0,
      nodes: {},
      streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
      bosses: {},
      medals: [],
      skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
      quests: {
        dayKey,
        completed: [],
        counters: { answers: 1, correct: 0, xp: 0, lessons: 1, maxDepth: 2, reviews: 0 },
      },
      settings: { sound: false, theme: 'dark' },
      stats: { bestCombo: 0, lessons: 0, perfectLessons: 0, answers: 0 },
      lessonsSeen: {},
      misses: [{ itemId: 'rag-basics.d1.q1', tag: 'seed', due: dayKey, created: dayKey, box: 1 }],
      bossesRubric: {},
      gauntletBest: {},
    }
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress }, version: 4 }))
  }, key)

  await page.goto('/profile')
  await page.getByRole('button', { name: /QUESTS/ }).click()
  await expect(page.getByRole('dialog', { name: 'Daily quests' })).toBeVisible()
  await expect(page.getByText(/\d+\/\d+/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Clear due' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Drill \d+ now/ })).toBeVisible()
  await expect(page.getByText(/Any play keeps your streak/i)).toBeVisible()
})
