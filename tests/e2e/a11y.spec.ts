import { expect, test } from '@playwright/test'
import { meetParamLab } from './param-helpers'

test('keyboard-only playthrough', async ({ page }) => {
  await page.goto('/')
  // map → world node
  await page.getByLabel('Open world: What is RAG?').first().focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  // node → first Play button (one path: explain when present, then scenario + quiz)
  await page.getByRole('button', { name: /^Play$/ }).first().focus()
  await page.keyboard.press('Enter')

  // full play run without touching the mouse: sandbox/lab/explain advance with
  // Enter, answerable steps pick an option (1) then Enter to ship/advance.
  // ParamLab Ship is hard-gated; set a known-passing triple then Enter.
  for (let step = 0; step < 24; step++) {
    if (await page.getByText(/depth 1 · reflect/i).isVisible().catch(() => false)) break
    const primary = page.getByRole('button', { name: /^(I've got it →|Continue →|To the scenario →|Next →|See results|Ship)$/ }).first()
    await expect(primary).toBeVisible({ timeout: 5000 })
    const label = (await primary.innerText()).trim()
    if (label === 'Ship' && !(await primary.isEnabled())) {
      if (await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) {
        await meetParamLab(page, 'rag-basics', 1)
        await expect(primary).toBeEnabled()
      } else {
        await page.keyboard.press('1')
        await expect(primary).toBeEnabled({ timeout: 3000 })
      }
    } else if (label === 'Ship') {
      const isLab = await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)
      if (!isLab) {
        await page.keyboard.press('1')
        await expect(primary).toBeEnabled({ timeout: 3000 })
      }
    }
    await primary.focus()
    await page.keyboard.press('Enter')
    if (label === 'See results') break
    await page.waitForTimeout(150)
  }

  await expect(page.getByText(/depth 1 · reflect/i)).toBeVisible()
})

test('reduced motion strips animations', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/world/rag-basics/play/1')
  await expect(page.locator('.card-in').first()).toBeVisible()
  const dur = await page.locator('.card-in').first().evaluate((el) => getComputedStyle(el).animationDuration)
  expect(parseFloat(dur)).toBeLessThanOrEqual(0.02)
  await ctx.close()
})
