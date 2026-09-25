import { expect, test } from '@playwright/test'
import { correctDisplayedKey, freezeDailySeed } from './shuffle-helpers'

const worldOneTitle = 'Retrieval-Augmented Generation (RAG)'

test('keyboard-only playthrough', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
  // map → world node
  await page.getByLabel(`Open world: ${worldOneTitle}`).first().focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: worldOneTitle })).toBeVisible()

  // node → first Play button (one path: explain when present, then scenario + quiz)
  await page.getByRole('button', { name: /^Play$/ }).first().focus()
  await page.keyboard.press('Enter')

  // Full play run without touching the mouse: advance with Enter and choose
  // the visible correct option's displayed digit before shipping.
  const answerItemIds = ['rag-basics.d1.s1', 'rag-basics.d1.q1', 'rag-basics.d1.q2', 'rag-basics.d1.q3']
  let answerIndex = 0
  // ParamLab Ship is hard-gated; set a known-passing triple then Enter.
  for (let step = 0; step < 24; step++) {
    if (await page.getByText(/depth 1 · reflect/i).isVisible().catch(() => false)) break
    const primary = page.getByRole('button', { name: /^(I've got it →|Continue →|To the scenario →|Next →|See results|Ship)$/ }).first()
    await expect(primary).toBeVisible({ timeout: 5000 })
    const label = (await primary.innerText()).trim()
    if (label === 'Ship' && !(await primary.isEnabled())) {
      if (await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) {
        throw new Error('World 1 must not open on ParamLab')
      } else {
        const itemId = answerItemIds[answerIndex]
        if (!itemId) throw new Error(`No answer mapping for lesson item ${answerIndex}`)
        await page.keyboard.press(correctDisplayedKey(itemId))
        answerIndex++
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
