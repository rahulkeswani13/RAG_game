import { expect, test } from '@playwright/test'

test('the home header fits 360px and theme choice survives reload', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/?flags=problems')

  const nav = page.getByRole('navigation', { name: 'Primary' })
  for (const name of ['Home', 'Problems', 'Review', 'Glossary']) {
    await expect(nav.getByRole('link', { name })).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)

  const system = page.getByRole('button', { name: 'Theme: system' })
  await expect(system).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark')
  await system.click()
  await expect(page.getByRole('button', { name: 'Theme: light' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light')

  await page.reload()
  await expect(page.getByRole('button', { name: 'Theme: light' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('reduced motion leaves the globe still while world labels remain playable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const globe = page.getByRole('group', { name: /Globe of .* lesson and glossary embeddings/ })
  await expect(globe).toBeVisible()
  // The first rendered lesson point is an SVG circle in the decorative point group.
  const point = globe.locator('g[aria-hidden="true"] circle').first()
  await expect(point).toBeVisible()
  const x = await point.getAttribute('cx')
  await page.waitForTimeout(250)
  expect(await point.getAttribute('cx')).toBe(x)

  const world = globe.getByRole('link', { name: 'Open world: Retrieval-Augmented Generation (RAG)' })
  await expect(world).toBeVisible()
  const hitTarget = await world.locator('circle[pointer-events="all"]').boundingBox()
  expect(hitTarget).not.toBeNull()
  expect(hitTarget!.width).toBeGreaterThanOrEqual(44)
  expect(hitTarget!.height).toBeGreaterThanOrEqual(44)
})
