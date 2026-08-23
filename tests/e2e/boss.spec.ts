import { expect, test } from '@playwright/test'

test('boss battle runs to a verdict and records a score', async ({ page }) => {
  await page.goto('/world/rag-basics/boss')
  await expect(page.getByText(/interviewer/i).first()).toBeVisible()

  const verdict = page.getByText(/HIRED|WE REGRET TO INFORM YOU/)

  // Drive entirely by keyboard (mcq: single pick; multi: toggles then submit).
  // Wrong answers cost lives but every road leads to a verdict.
  for (let i = 0; i < 24 && !(await verdict.count()); i++) {
    const lockIn = page.getByRole('button', { name: 'Lock it in' })
    const advance = page.getByRole('button', { name: /Next question|Final verdict|See the damage/ })

    if (await advance.isVisible().catch(() => false)) {
      await advance.click()
      await page.waitForTimeout(200)
      continue
    }
    if (await lockIn.isEnabled().catch(() => false)) {
      await lockIn.click()
      await expect(advance.or(verdict)).toBeVisible({ timeout: 5000 })
      continue
    }
    // nothing locked in yet — pick option 1 (selects for mcq, toggles for multi)
    await page.keyboard.press('1')
    await expect(lockIn).toBeEnabled({ timeout: 3000 })
  }

  await expect(verdict).toBeVisible({ timeout: 15_000 })

  await page.getByRole('button', { name: 'Back to profile' }).click()
  await page.reload()
  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored!).toContain('"bosses"')
})
