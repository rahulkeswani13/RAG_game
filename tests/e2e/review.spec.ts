import { expect, test } from '@playwright/test'
import { correctAnswerText, correctDisplayedKey, FIXED_TEST_DAY_KEY, freezeDailySeed, scenarioOption } from './shuffle-helpers'

/**
 * Review drill: seed a v3 progress blob with one due miss, then play it by keyboard.
 * The seeded item id must exist in content: rag-basics.d1.q1 is the first quiz of world 1.
 */
test('review drill plays a due miss and clears the due badge', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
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
  }, [quizId, FIXED_TEST_DAY_KEY])

  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Review, 1 due' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Review 1 due' })).toBeVisible()

  await page.goto('/review')
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  await page.keyboard.press(correctDisplayedKey(quizId))
  const submit = page.getByRole('button', { name: /^Ship$/ })
  if (await submit.isEnabled().catch(() => false)) await submit.click()
  const next = page.getByRole('button', { name: /Next|See results/ })
  await expect(next).toBeVisible()
  await next.click()
  await expect(page.getByText(/recalled/)).toBeVisible()

  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Review, 1 due' })).toHaveCount(0)
})

test('review drill plays a due scenario miss', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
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
  }, [scenarioId, FIXED_TEST_DAY_KEY])

  await page.goto('/review')
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  const opt = page.getByRole('button', { name: correctAnswerText(scenarioId), exact: true })
  await opt.click()
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  const submit = page.getByRole('button', { name: /^Ship$/ })
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(page.getByText('Illustrative example', { exact: true })).toBeVisible()
  await expect(page.getByText(scenarioOption(scenarioId, true).evidence!.consequence, { exact: true })).toBeVisible()
  await expect(page.getByText(/^Better/)).toHaveCount(0)
  const next = page.getByRole('button', { name: /Next|See results/ })
  await expect(next).toBeVisible()
  await next.click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})

test('a wrong scenario review shows both artifacts after Ship', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
  const scenarioId = 'rag-basics.d4.s1'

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
  }, [scenarioId, FIXED_TEST_DAY_KEY])

  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/review')
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  const wrong = scenarioOption(scenarioId, false)
  const best = scenarioOption(scenarioId, true)
  await page.getByRole('button', { name: wrong.label, exact: true }).click()
  await expect(page.getByText(/illustrative example/i)).toHaveCount(0)
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await expect(page.getByText('Illustrative example', { exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(
    'Illustrative example available below the choices. Your result and a better result.',
  )
  await expect(page.getByRole('heading', { name: 'Your result' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Better result' })).toBeVisible()
  await expect(page.getByText(wrong.evidence!.consequence, { exact: true })).toBeVisible()
  await expect(page.getByText(best.evidence!.lines[0]!.text, { exact: true })).toBeVisible()
  await expect(page.getByText(best.evidence!.consequence, { exact: true })).toBeVisible()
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
