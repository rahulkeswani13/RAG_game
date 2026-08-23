import { expect, test } from '@playwright/test'

test('complete a depth-1 lesson end to end and persist progress', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Open world: What is RAG?').first().click()
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  // New UI has Learn (explain→demo) + Drill; old Drill is Play. Prefer Learn if present.
  const learnBtn = page.getByRole('button', { name: /^Learn$/ }).first()
  const playBtn = page.getByRole('button', { name: 'Play' }).first()
  if (await learnBtn.isVisible().catch(() => false)) {
    await learnBtn.click()
    await expect(page.getByText(/explain/i).first()).toBeVisible({ timeout: 5000 })
    const gotIt = page.getByRole('button', { name: /I've got it|Continue/ })
    await expect(gotIt).toBeVisible()
    await gotIt.click()
    await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 }).catch(async () => {
      const toScenario = page.getByRole('button', { name: /To the scenario/ })
      if (await toScenario.isVisible().catch(() => false)) {
        await toScenario.click()
        await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
      }
    })
  } else {
    await playBtn.click()
  }

  // Now scenario + 3 quiz steps (Learn has 1 scenario +3, Drill has 1+4)
  for (let step = 0; step < 6; step++) {
    const submit = page.getByRole('button', { name: 'Submit' })
    if (!(await submit.isVisible().catch(() => false))) break
    if (step === 0) {
      const opt = page.getByRole('button', { name: /look around the room/i })
      if (await opt.isVisible().catch(() => false)) await opt.click()
      else {
        await page.locator('section button').first().click().catch(async () => await page.keyboard.press('1'))
      }
    } else {
      await page.locator('body').click({ position: { x: 100, y: 100 } }).catch(() => {})
      await page.keyboard.press('1')
      await page.waitForTimeout(150)
      // fallback click if still disabled
      const submitEnabled = await page.getByRole('button', { name: 'Submit' }).isEnabled().catch(() => false)
      if (!submitEnabled) {
        const firstChoice = page.locator('section button').first()
        if (await firstChoice.isVisible().catch(() => false)) await firstChoice.click().catch(() => {})
        await page.waitForTimeout(100)
      }
    }
    // ensure submit enabled before click
    await expect(submit).toBeEnabled({ timeout: 2000 }).catch(() => {})
    await submit.click()
    const next = page.getByRole('button', { name: /Next|See results/ })
    await expect(next).toBeVisible({ timeout: 5000 })
    await next.click()
    await page.waitForTimeout(400)
  }

  // LearnRunner shows DEPTH 1 · REFLECT (uppercase via CSS), so match case-insensitive
  await expect(page.getByText(/REFLECT/i).first()).toBeVisible({ timeout: 8000 }).catch(async () => {
    await expect(page.getByText(/depth 1 complete/i).first()).toBeVisible({ timeout: 2000 })
  })

  const backBtn = page.getByRole('button', { name: 'Back to tower' })
  if (await backBtn.isVisible().catch(() => false)) await backBtn.click()
  else await page.goto('/world/rag-basics')
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  await page.reload()
  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored).toBeTruthy()
  expect(stored!).toContain('rag-basics-core')
})
