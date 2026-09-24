import { expect, test } from '@playwright/test'
import { choiceOrder } from '../../src/game/engine/shuffle'
import { correctAnswerText, FIXED_TEST_DAY_KEY, freezeDailySeed } from './shuffle-helpers'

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

test('review plays a hunt contradiction clone', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss('faithfulness.d4.q11', FIXED_TEST_DAY_KEY))

  await page.goto('/review')
  await expect(page.getByText(/review · box 1/i)).toBeVisible()
  await expect(page.getByText(/one claim fights that year/i)).toBeVisible()
  await page.getByTestId('hunt-claim').filter({ hasText: correctAnswerText('faithfulness.d4.q11') }).click()
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await expect(page.getByRole('button', { name: /Next|See results/ })).toBeVisible()
  await page.getByRole('button', { name: /Next|See results/ }).click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})

test('review plays a numeric reciprocal-rank clone', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss('eval-metrics.d4.q11', FIXED_TEST_DAY_KEY))

  await page.goto('/review')
  await expect(page.getByText(/first relevant hit sits at rank 4/i)).toBeVisible()
  await page.getByLabel('numeric answer').fill('0.25')
  await expect(page.getByRole('button', { name: /^Ship$/ })).toBeEnabled()
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await page.getByRole('button', { name: /Next|See results/ }).click()
  await expect(page.getByText(/recalled/)).toBeVisible()
})

test('review plays a query-time stages clone', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss('rag-basics.d2.q12', FIXED_TEST_DAY_KEY))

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

test('bucket chips display daily order and still grade by their authored indices', async ({ page }) => {
  await freezeDailySeed(page)
  const itemId = 'faithfulness.d2.q11'
  await page.goto('/')
  await page.evaluate((blob) => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress: blob }, version: 3 }))
  }, seedMiss(itemId, FIXED_TEST_DAY_KEY))

  await page.goto('/review')
  await expect(page.getByText(/sort each symptom by which job broke/i)).toBeVisible()
  const displayedIndices = await page.getByTestId('bucket-chip').evaluateAll((chips) =>
    chips.map((chip) => Number(chip.getAttribute('data-chip-index'))),
  )
  expect(displayedIndices).toEqual(choiceOrder(itemId, 4, FIXED_TEST_DAY_KEY))

  const correctAssignments = [
    ['Needed page never arrived', 'Find broke'],
    ['Cited span does not state the claim', 'Write broke'],
    ['Index never held the exception page', 'Find broke'],
    ['Write contradicts the cited policy line', 'Write broke'],
  ] as const
  for (const [chip, bucket] of correctAssignments) {
    await page.getByRole('button', { name: `sort "${chip}" into ${bucket}`, exact: true }).click()
  }

  const ship = page.getByRole('button', { name: /^Ship$/ })
  await expect(ship).toBeEnabled()
  await ship.click()
  await page.getByRole('button', { name: /Next|See results/ }).click()
  await expect(page.getByText('1/1 recalled')).toBeVisible()
})
