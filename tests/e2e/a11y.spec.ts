import { expect, test } from '@playwright/test'
import { correctAnswerText, correctDisplayedKey, freezeDailySeed } from './shuffle-helpers'

const worldOneTitle = 'Retrieval-Augmented Generation (RAG)'

test('keyboard-only playthrough', async ({ page }) => {
  await freezeDailySeed(page)
  await page.goto('/')
  // map → world node
  await page.getByLabel(`Open world: ${worldOneTitle}`).first().focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: worldOneTitle })).toBeVisible()

  // node → first Play button (teach, open the real lab, then answer the challenge)
  await page.getByRole('button', { name: /^Play$/ }).first().focus()
  await page.keyboard.press('Enter')

  // Full play run without touching the mouse. Change a native select with the
  // keyboard, ship the matching corpus setup, then answer the three challenge items.
  const answerItemIds = ['rag-basics.d1.s1', 'rag-basics.d1.q1', 'rag-basics.d1.q2']
  let answerIndex = 0
  let labHandled = false
  for (let step = 0; step < 24; step++) {
    if (await page.getByText(/depth 1 · reflect/i).isVisible().catch(() => false)) break
    if (await page.getByText('Meet the company', { exact: true }).isVisible().catch(() => false)) {
      await page.keyboard.press('Enter')
      continue
    }
    if (!labHandled && await page.getByText(/^Real-data lab ·/i).isVisible().catch(() => false)) {
      const answerSource = page.getByLabel('Answer source', { exact: true })
      await answerSource.focus()
      await answerSource.press('u')
      await expect(answerSource).toHaveValue('1')
      const labShip = page.getByRole('button', { name: 'Ship', exact: true })
      await expect(labShip).toBeEnabled({ timeout: 5000 })
      await labShip.focus()
      await page.keyboard.press('Enter')
      labHandled = true
      continue
    }
    const primary = page.getByRole('button', { name: /^(Continue →|To the lab →|Next →|See results|Ship)$/ }).first()
    await expect(primary).toBeVisible({ timeout: 5000 })
    const label = (await primary.innerText()).trim()
    if (label === 'Ship') {
      const itemId = answerItemIds[answerIndex]
      if (!itemId) throw new Error(`No answer mapping for lesson item ${answerIndex}`)
      if (answerIndex === 0) {
        // The scenario offers a page-level number shortcut; quizzes use their
        // native answer buttons so the test follows the same focus path as a
        // keyboard user and avoids racing the hotkey listener after a step swap.
        await page.keyboard.press(correctDisplayedKey(itemId))
      } else {
        const answer = page.getByRole('button', { name: correctAnswerText(itemId), exact: true })
        await answer.focus()
        await expect(answer).toBeFocused()
        await page.keyboard.press('Space')
      }
      answerIndex++
      await expect(primary).toBeEnabled()
    }
    await primary.focus()
    await page.keyboard.press('Enter')
    if (label === 'See results') break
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
