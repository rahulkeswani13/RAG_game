import { expect, test } from '@playwright/test'
import { advanceLearnToScenario } from './param-helpers'

test('play shows a sequential hint ladder with XP haircut labels', async ({ page }) => {
  await page.goto('/world/rag-basics/play/4')
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  const ladder = page.getByTestId('hint-ladder')
  await expect(ladder).toBeVisible()
  await expect(page.getByTestId('hint-1')).toBeEnabled()
  await expect(page.getByTestId('hint-2')).toBeDisabled()
  await expect(page.getByTestId('hint-3')).toBeDisabled()
  await page.getByTestId('hint-1').click()
  await expect(page.getByTestId('hint-text')).toBeVisible()
  await expect(page.getByTestId('hint-2')).toBeEnabled()
  await expect(page.getByTestId('hint-2')).toHaveText(/75% XP/)
  await expect(page.getByTestId('hint-3')).toHaveText(/50% XP/)
})

test('holding H does not climb past the first hint rung', async ({ page }) => {
  await page.goto('/world/rag-basics/play/4')
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByTestId('hint-ladder')).toBeVisible()
  await page.keyboard.press('h')
  await expect(page.getByTestId('hint-text')).toBeVisible()
  await expect(page.getByTestId('hint-3')).toBeDisabled()
  await page.evaluate(() => {
    for (let i = 0; i < 4; i++) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', repeat: true, bubbles: true }))
    }
  })
  await expect(page.getByTestId('hint-3')).toBeDisabled()
})

test('Screen hides the hint ladder', async ({ page }) => {
  await page.goto('/interview?mode=screen')
  await expect(page.getByText(/screen/i).first()).toBeVisible()
  await expect(page.getByTestId('hint-ladder')).toHaveCount(0)
})

test('spellbook starts locked and is linked from Profile', async ({ page }) => {
  await page.goto('/spellbook')
  await expect(page.getByRole('heading', { name: /Concepts you have earned/i })).toBeVisible()
  await expect(page.getByText('0/30')).toBeVisible()
  await expect(page.getByTestId('spell-card-chunk')).toContainText('LOCKED')

  await page.goto('/profile')
  const link = page.getByRole('link', { name: /Spellbook/ })
  await expect(link).toHaveAttribute('href', '/spellbook')
  await link.click()
  await expect(page).toHaveURL(/\/spellbook/)
})
