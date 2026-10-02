import { expect, test } from '@playwright/test'

test('profile links to Screen and Practice', async ({ page }) => {
  await page.goto('/profile')
  const screen = page.getByRole('link', { name: /^Screen/ })
  await expect(screen).toBeVisible()
  await expect(screen).toHaveAttribute('href', '/interview?mode=screen')
  await expect(page.getByRole('link', { name: /^Practice/ })).toHaveAttribute('href', '/interview?mode=practice')
  await screen.click()
  await expect(page.getByText(/screen/i).first()).toBeVisible()
})

test('chooser offers Practice and Screen', async ({ page }) => {
  await page.goto('/interview')
  await expect(page.getByRole('heading', { name: /Practice or Screen/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /Practice/ })).toHaveAttribute('href', '/interview?mode=practice')
  await expect(page.getByRole('link', { name: /Screen/ })).toHaveAttribute('href', '/interview?mode=screen')
})

test('practice intro, three questions by input, progress advances', async ({ page }) => {
  await page.goto('/interview?mode=practice')
  await expect(page.getByText(/practice/i).first()).toBeVisible()
  const initialCounter = (await page.locator('main').innerText()).match(/(\d+)\/15/)
  if (!initialCounter) throw new Error('Missing practice progress counter')
  const initialProgress = Number(initialCounter[1])

  for (let q = 0; q < 3; q++) {
    const submit = page.getByRole('button', { name: /^Ship$/ })
    await expect(submit).toBeVisible({ timeout: 5000 })

    const left = page.getByTestId('match-left').first()
    const moveDown = page.getByRole('button', { name: 'move down' }).first()
    if (await left.isVisible().catch(() => false)) {
      await left.click()
      await page.getByTestId('match-right').first().click()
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
    await expect(page.getByText(/interviewer asks/i)).toBeVisible()
    await next.click()
  }

  await expect.poll(async () => {
    const counter = (await page.locator('main').innerText()).match(/(\d+)\/15/)
    return counter ? Number(counter[1]) : -1
  }).toBe(initialProgress + 3)
})

test('screen locks without per-item explain and has no start over', async ({ page }) => {
  await page.goto('/interview?mode=screen')
  await expect(page.getByText(/screen/i).first()).toBeVisible()
  await expect(page.getByTestId('start-over')).toHaveCount(0)

  const submit = page.getByRole('button', { name: /^Ship$/ })
  const left = page.getByTestId('match-left').first()
  const moveDown = page.getByRole('button', { name: 'move down' }).first()
  if (await left.isVisible().catch(() => false)) {
    await left.click()
    await page.getByTestId('match-right').first().click()
  } else if (await moveDown.isVisible().catch(() => false)) {
    await moveDown.click()
  } else {
    await page.keyboard.press('1')
  }
  if (!(await submit.isEnabled().catch(() => false))) {
    await page.locator('section button').first().click().catch(() => {})
  }
  await submit.click()
  await expect(page.getByText(/Answer locked/)).toBeVisible()
  await expect(page.getByTestId('hint-ladder')).toHaveCount(0)
  await expect(page.getByText(/Trash panda|Retrieved that like a pro|side-eyes/i)).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Next question/ })).toBeVisible()
})
