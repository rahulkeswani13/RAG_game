import { expect, test } from '@playwright/test'
import { advanceLearnToScenario } from './param-helpers'

function todayKey() {
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
}

test('double-click Ship grades once (no second XP enter)', async ({ page }) => {
  await page.goto('/world/rag-basics/play/4')
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await page.getByRole('button', { name: /Cut from 20 pages to 5/i }).click()
  const ship = page.getByRole('button', { name: /^Ship$/ })
  await expect(ship).toBeEnabled()
  await ship.dblclick()
  // One grade: either recap Next on the scenario, or the first quiz after a ship+next.
  await expect(page.getByText(/See results/i)).toHaveCount(0)
  const recap = page.getByRole('button', { name: /^Next/ })
  const firstQuiz = page.getByText(/check · quiz/i)
  await expect(recap.or(firstQuiz).first()).toBeVisible({ timeout: 5000 })
})

test('holding H does not climb past the first hint rung', async ({ page }) => {
  await page.goto('/world/rag-basics/play/4')
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByTestId('hint-ladder')).toBeVisible()
  await page.keyboard.press('h')
  await expect(page.getByTestId('hint-text')).toBeVisible()
  await expect(page.getByTestId('hint-3')).toBeDisabled()
  await page.evaluate(() => {
    for (let i = 0; i < 4; i++) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', repeat: true, bubbles: true }))
    }
  })
  await expect(page.getByTestId('hint-3')).toBeDisabled()
})

test('cleared numeric field keeps Ship disabled', async ({ page }) => {
  await page.goto('/')
  const key = todayKey()
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, {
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
    misses: [{ itemId: 'eval-metrics.d4.q11', tag: 'seed', due: key, created: key, box: 1 }],
    bossesRubric: {},
    gauntletBest: {},
  })

  await page.goto('/review')
  const input = page.getByLabel('numeric answer')
  await expect(input).toBeVisible()
  const ship = page.getByRole('button', { name: /^Ship$/ })
  await expect(ship).toBeDisabled()
  await input.fill('0.25')
  await expect(ship).toBeEnabled()
  await input.fill('')
  await expect(ship).toBeDisabled()
  await input.pressSequentially('0.25')
  await expect(input).toHaveValue('0.25')
  await expect(ship).toBeEnabled()
})
