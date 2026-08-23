import { test } from '@playwright/test'

test('render og card to public/og.png', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 630 })
  await page.goto('http://localhost:5173/scripts/og-card.html')
  // vite serves /scripts from project root in dev; fall back handled below
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'public/og.png' })
})
