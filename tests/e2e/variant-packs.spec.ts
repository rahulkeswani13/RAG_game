import { expect, test } from '@playwright/test'

function seedMiss(id: string, dayKey: string) {
  return {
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
}

function todayKey() {
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
}

test('review plays a hunt contradiction clone', async ({ page }) => {
  await page.goto('/')
  const key = todayKey()
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss('faithfulness.d4.q11', key))

  await page.goto('/review')
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  await expect(page.getByText(/exactly one claim contradicts/i)).toBeVisible()
  await page.getByTestId('hunt-claim').nth(2).click()
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await expect(page.getByRole('button', { name: /Next|See results/ })).toBeVisible()
  await page.getByRole('button', { name: /Next|See results/ }).click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})

test('review plays a numeric reciprocal-rank clone', async ({ page }) => {
  await page.goto('/')
  const key = todayKey()
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss('eval-metrics.d4.q11', key))

  await page.goto('/review')
  await expect(page.getByText(/first relevant hit sits at rank 4/i)).toBeVisible()
  await page.getByLabel('numeric answer').fill('0.25')
  await expect(page.getByRole('button', { name: /^Ship$/ })).toBeEnabled()
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await page.getByRole('button', { name: /Next|See results/ }).click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})

test('review plays a query-time stages clone', async ({ page }) => {
  await page.goto('/')
  const key = todayKey()
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss('rag-basics.d2.q12', key))

  await page.goto('/review')
  await expect(page.getByText(/the index already exists/i)).toBeVisible()
  const stages = page.getByTestId('pipeline-stage')
  await expect(stages).toHaveCount(4)
  await expect(page.getByText(/^ingest$/i)).toHaveCount(0)
  const want = ['look up matching pages', 'write from those pages', 'name the sources', 'check the answer']
  const read = async () =>
    (await stages.locator('span.flex-1').allTextContents()).map((s) => s.trim().toLowerCase())
  const nudge = page.locator('button[aria-label^="move "][aria-label$=" down"]:not([disabled])').first()
  if (await nudge.count()) await nudge.click()
  else await page.locator('button[aria-label^="move "][aria-label$=" up"]:not([disabled])').first().click()
  for (let pos = 0; pos < want.length; pos++) {
    for (let guard = 0; guard < 10; guard++) {
      const now = await read()
      if (now[pos] === want[pos]) break
      const at = now.indexOf(want[pos])
      const dir = at > pos ? 'up' : 'down'
      await page.getByRole('button', { name: new RegExp(`move ${want[pos]} ${dir}`, 'i') }).click()
    }
  }
  await expect.poll(async () => (await read()).join('|')).toBe(want.join('|'))
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await page.getByRole('button', { name: /Next|See results/ }).click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})
