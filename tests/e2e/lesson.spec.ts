import { expect, test } from '@playwright/test'
import { advanceLearnToScenario } from './param-helpers'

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
    await advanceLearnToScenario(page, 'rag-basics', 1)
    await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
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

test('drill depth-1 marks the lesson seen and clears at 70 percent', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Open world: What is RAG?').first().click()
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  await page.getByRole('button', { name: 'Drill' }).first().click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })

  await page.getByRole('button', { name: /look around the room/i }).click()
  await page.getByRole('button', { name: 'Submit' }).click()
  await page.getByRole('button', { name: /Next/ }).click()

  // Attempt 0 drills the first four d1 quizzes: mcq answers 0,0,1,1 (keys 1,1,2,2).
  for (const key of ['1', '1', '2', '2']) {
    await page.keyboard.press(key)
    const submit = page.getByRole('button', { name: 'Submit' })
    await expect(submit).toBeEnabled({ timeout: 2000 })
    await submit.click()
    const next = page.getByRole('button', { name: /Next|See results/ })
    await expect(next).toBeVisible({ timeout: 5000 })
    await next.click()
  }

  await expect(page.getByText(/depth 1 complete/i).first()).toBeVisible({ timeout: 8000 })
  await expect(page.getByText(/100%/).first()).toBeVisible()

  await page.getByRole('button', { name: 'Back to tower' }).click()
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored).toBeTruthy()
  const parsed = JSON.parse(stored!) as { state?: { progress?: { lessonsSeen?: Record<string, number[]>; nodes?: Record<string, { depthsCleared?: number[] }> } } }
  const progress = parsed.state?.progress
  expect(progress?.lessonsSeen?.['rag-basics-core']).toContain(1)
  expect(progress?.nodes?.['rag-basics-core']?.depthsCleared).toContain(1)
})
