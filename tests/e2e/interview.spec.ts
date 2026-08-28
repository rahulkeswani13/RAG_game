import { expect, test } from '@playwright/test'

test('mock interview intro, three questions by input, progress advances', async ({ page }) => {
  await page.goto('/interview')
  await expect(page.getByText(/mock interview/i).first()).toBeVisible()

  for (let q = 0; q < 3; q++) {
    const submit = page.getByRole('button', { name: /^Answer$/ })
    await expect(submit).toBeVisible({ timeout: 5000 })

    // respond according to the rendered widget
    const select = page.locator('select').first()
    const moveDown = page.getByRole('button', { name: 'move down' }).first()
    if (await select.isVisible().catch(() => false)) {
      await select.selectOption({ index: 1 })
    } else if (await moveDown.isVisible().catch(() => false)) {
      await moveDown.click()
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

  // advanced to at least question 4 of 15
  await expect(page.getByText(/4\/15/)).toBeVisible()
})
