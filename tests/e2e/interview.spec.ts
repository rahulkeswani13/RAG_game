import { expect, test } from '@playwright/test'

test('profile links to mock interview', async ({ page }) => {
  await page.goto('/profile')
  const cta = page.getByRole('link', { name: /Mock interview/ })
  await expect(cta).toBeVisible()
  await cta.click()
  await expect(page.getByText(/mock interview/i).first()).toBeVisible()
})

test('mock interview intro, three questions by input, progress advances', async ({ page }) => {
  await page.goto('/interview')
  await expect(page.getByText(/mock interview/i).first()).toBeVisible()

  for (let q = 0; q < 3; q++) {
    const submit = page.getByRole('button', { name: /^Answer$/ })
    await expect(submit).toBeVisible({ timeout: 5000 })

    const left = page.getByTestId('match-left').first()
    const moveDown = page.getByRole('button', { name: 'move down' }).first()
    const hunt = page.getByTestId('hunt-claim').first()
    if (await left.isVisible().catch(() => false)) {
      await left.click()
      await page.getByTestId('match-right').first().click()
    } else if (await moveDown.isVisible().catch(() => false)) {
      await moveDown.click()
    } else if (await hunt.isVisible().catch(() => false)) {
      await hunt.click()
    } else {
      await page.keyboard.press('1')
    }
    if (!(await submit.isEnabled().catch(() => false))) {
      await page.locator('section button').first().click().catch(() => {})
    }
    await submit.click()
    const next = page.getByRole('button', { name: /Next question/ })
    await expect(next).toBeVisible()
    await next.click()
  }

  await expect(page.getByText(/4\/15/)).toBeVisible()
})
