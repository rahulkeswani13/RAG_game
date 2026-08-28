import { expect, test } from '@playwright/test'

test('weekly gauntlet intro renders and plays one question by keyboard', async ({ page }) => {
  await page.goto('/weekly')
  // seeded intro
  await expect(page.getByText(/Weekly Gauntlet/)).toBeVisible()
  await expect(page.getByText(/10 questions/)).toBeVisible()

  await page.getByRole('button', { name: /Start the gauntlet/ }).click()
  const submit = page.getByRole('button', { name: 'Submit' })
  await expect(submit).toBeVisible({ timeout: 5000 })

  // The seeded first question may be any format; produce a response accordingly.
  const left = page.getByTestId('match-left').first()
  const moveDown = page.getByRole('button', { name: 'move down' }).first()
  if (await left.isVisible().catch(() => false)) {
    await left.click() // pick a left card...
    await page.getByTestId('match-right').first().click() // ...then its partner
  } else if (await moveDown.isVisible().catch(() => false)) {
    await moveDown.click() // perturb order -> response becomes non-null
  } else {
    await page.keyboard.press('1')
  }
  if (await submit.isEnabled().catch(() => false)) await submit.click()
  await expect(page.getByRole('button', { name: /Next|See results/ })).toBeVisible()
})
