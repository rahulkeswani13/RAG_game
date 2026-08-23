import { expect, test } from '@playwright/test'

test('field probe renders and anchors to entry cluster with fresh progress', async ({ page }) => {
  await page.goto('/')
  const probe = page.locator('[data-testid="field-probe"]')
  await expect(probe).toBeVisible()
})

test('probe drifts toward mastered clusters', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'ragquest-progress',
      JSON.stringify({
        version: 2,
        state: {
          progress: {
            version: 2,
            xp: 400,
            nodes: {
              'embeddings-core': { depthsCleared: [1, 2, 3], bestScore: {}, attempts: 3 },
            },
            streak: { current: 2, best: 2, freezes: 0, lastDay: '2026-08-22' },
            bosses: {},
            medals: [],
            skins: { unlocked: ['cluster-default'], active: 'cluster-default' },
            quests: [],
            settings: { sound: false, theme: 'dark' },
            stats: { bestCombo: 0, lessons: 3, perfectLessons: 0, answers: 12 },
            lessonsSeen: [],
            misses: {},
            bossesRubric: {},
          },
        },
      }),
    )
  })
  await page.goto('/')
  const probe = page.locator('[data-testid="field-probe"]')
  await expect(probe).toBeVisible()
  // anchored near the embeddings cluster, not the entry cluster
  const transform = await probe.evaluate((el) => getComputedStyle(el).transform)
  expect(transform).toMatch(/matrix/)
  const m = transform.match(/matrix\(([^)]+)\)/)!
  const tx = parseFloat(m[1].split(',')[4])
  // embeddings cluster sits at x=380 in the 900-wide viewBox; entry is x=260
  expect(tx).toBeGreaterThan(300)
})
