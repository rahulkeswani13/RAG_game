import { readFileSync } from 'node:fs'
import { test } from '@playwright/test'

test('render og card as a test artifact', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1200, height: 630 })
  // Self-contained HTML — load via setContent so this never depends on the
  // Vite port or on /scripts being served as a static route.
  await page.setContent(readFileSync('scripts/og-card.html', 'utf8'))
  await page.waitForTimeout(400)
  // Keep test output outside runtime assets shared by concurrent lessons.
  await page.screenshot({ path: testInfo.outputPath('og.png') })
})
