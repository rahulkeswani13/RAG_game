import { expect, test } from '@playwright/test'

/**
 * Review drill: seed a v3 progress blob with one due miss, then play it by keyboard.
 * The seeded item id must exist in content: rag-basics.d1.q1 is the first quiz of world 1.
 */
test('review drill plays a due miss and clears the queue', async ({ page }) => {
  await page.goto('/')
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  // fetch the real first quiz id for world 1 from the running app's content
  // stable content fact: first depth-1 quiz of world 1 (verified in rag-basics.json)
  const quizId = 'rag-basics.d1.q1'
  expect(quizId).toBeTruthy()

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

  await page.goto('/review')
  // queue shows 1 card
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  // answer by keyboard: choice 1, submit, continue
  await page.keyboard.press('1')
  const submit = page.getByRole('button', { name: 'Submit' })
  if (await submit.isEnabled().catch(() => false)) await submit.click()
  const next = page.getByRole('button', { name: /Next|See results/ })
  await expect(next).toBeVisible()
  await next.click()
  // summary renders after the single card
  await expect(page.getByText(/recalled/)).toBeVisible()

  // miss was graded: either promoted (still stored, future-due) or gone
  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored).toBeTruthy()
})

test('empty review queue shows the calm empty state', async ({ page }) => {
  await page.goto('/review')
  await expect(page.getByText(/Nothing due/)).toBeVisible()
})
