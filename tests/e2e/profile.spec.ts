import { expect, test } from '@playwright/test'
import { dayKey } from '../../src/game/progression/streaks'

const TODAY = dayKey(new Date())

test('profile dial and copy match readiness v4', async ({ page }) => {
  await page.goto('/')
  await page.evaluate((today) => {
    const progress = {
      version: 7,
      xp: 0,
      nodes: {},
      streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
      bosses: {},
      medals: [],
      skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
      quests: {
        dayKey: today,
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
      interviewBest: 80,
      incidentBest: { 'stale-index': 'A', 'acl-leak': 'A', 'cost-slo': 'A' },
    }
    localStorage.setItem('ragquest-progress', JSON.stringify({ state: { progress }, version: 7 }))
  }, TODAY)
  await page.goto('/profile')
  await expect(page.getByRole('img', { name: /READINESS % 31 percent/i })).toBeVisible()
  await expect(page.getByText(/30% depths \(0\)/)).toBeVisible()
  await expect(page.getByText(/20% Screen \(80\)/)).toBeVisible()
  await expect(page.getByText(/15% incidents \(100\)/)).toBeVisible()
  await expect(page.getByText(/rubric does not count/i)).toBeVisible()
  await expect(page.getByText(/lessons seen \/ 60/i)).toBeVisible()
  await expect(page.getByText(/not in this dial yet/i)).toHaveCount(0)
})
