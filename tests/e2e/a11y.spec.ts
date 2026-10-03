import { expect, test } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'
import { correctAnswerText, correctDisplayedKey, freezeDailySeed } from './shuffle-helpers'

const worldOneTitle = 'Retrieval-Augmented Generation (RAG)'

test('keyboard-only playthrough', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await freezeDailySeed(page)
  await page.goto('/')
  // map → world node
  await page.getByLabel(`Open world: ${worldOneTitle}`).first().focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: worldOneTitle })).toBeVisible()

  // node → first Play button (teach, open the real lab, then answer the challenge)
  await page.getByRole('button', { name: /^Play$/ }).first().focus()
  await page.keyboard.press('Enter')

  const activate = async (name: string | RegExp) => {
    const button = page.getByRole('button', { name, exact: typeof name === 'string' }).first()
    await expect(button).toBeVisible()
    await button.focus()
    await page.keyboard.press('Enter')
  }
  const panels = getLesson('rag-basics', 1)!.panels
  for (const [index, panel] of panels.entries()) {
    await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
    await activate(index === panels.length - 1 ? 'To the lab →' : 'Continue →')
  }
  await activate('Start the lab')
  const demonstration = page.getByRole('region', { name: 'Guided demonstration', exact: true })
  const demoContinue = page.getByRole('button', { name: 'Continue', exact: true })
  const demoSteps = page.getByRole('navigation', { name: 'Demonstration steps', exact: true })
  await expect(demoContinue).toBeDisabled()
  await expect(demoSteps).toContainText('Baseline · no supplied context')
  await expect(page.getByRole('region', { name: 'Demonstration answer', exact: true })).toContainText(
    'I do not know what error code ERR-2041 means',
  )
  const baselineSource = page.getByRole('region', { name: 'Demonstration source', exact: true })
  await expect(baselineSource).toContainText('Sources supplied to this answer (0)')
  await expect(baselineSource).toContainText('No retrieved passages were supplied to this answer.')
  await activate('Next demonstration step')
  await expect(demoSteps).toContainText('Changed · source supplied')
  await expect(page.getByRole('region', { name: 'Demonstration answer', exact: true })).toContainText(
    'ERR-2041 means the request body failed schema validation',
  )
  const fullSource = demonstration.getByText('Full source and provenance', { exact: true })
  await fullSource.focus()
  await page.keyboard.press('Enter')
  await expect(fullSource.locator('..')).toHaveAttribute('open', '')
  await expect(demoContinue).toBeEnabled()
  await activate('Continue')
  await expect(page.getByText('Demonstration complete.', { exact: true })).toBeVisible()
  await activate('Continue →')

  for (const [index, itemId] of ['rag-basics.d1.s1', 'rag-basics.d1.q1', 'rag-basics.d1.q2'].entries()) {
    const answer = page.getByRole('button', { name: correctAnswerText(itemId), exact: true })
    await expect(answer).toBeVisible()
    if (index === 0) {
      await page.keyboard.press(correctDisplayedKey(itemId))
    } else {
      await answer.focus()
      await page.keyboard.press('Space')
    }
    await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeEnabled()
    await activate('Ship')
    await activate(/^(Next →|See results)$/)
  }

  await expect(page.getByText(/depth 1 · reflect/i)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('reduced motion strips animations', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/world/rag-basics/play/1')
  await expect(page.locator('.card-in').first()).toBeVisible()
  const dur = await page.locator('.card-in').first().evaluate((el) => getComputedStyle(el).animationDuration)
  expect(parseFloat(dur)).toBeLessThanOrEqual(0.02)
  const press = page.locator('button.press').first()
  await expect(press).toBeVisible()
  await press.hover()
  await page.mouse.down()
  expect(await press.evaluate((el) => getComputedStyle(el).transform)).toBe('none')
  expect(await press.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none')
  await page.mouse.up()
  await ctx.close()
})
