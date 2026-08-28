import { expect, test } from '@playwright/test'

test('incident catalog lists eight classes and a graph advances', async ({ page }) => {
  await page.goto('/incident')
  await expect(page.getByRole('heading', { name: /pick an incident/i })).toBeVisible()
  await expect(page.getByText('Stale index')).toBeVisible()
  await expect(page.getByText('ACL leak at retrieve')).toBeVisible()
  await expect(page.getByText('Cost / latency SLO')).toBeVisible()
  await page.getByRole('link', { name: /saturday pricing page/i }).click()
  await expect(page.getByText(/PagerDuty/i)).toBeVisible()
  await page.getByRole('button', { name: /Read three sample answers/ }).click()
  await expect(page.getByText(/Confirmed: the index still serves/i)).toBeVisible()
})

test('incident play accepts number keys', async ({ page }) => {
  await page.goto('/incident/acl-leak')
  await expect(page.getByText(/Customer A’s copilot/i)).toBeVisible()
  await page.keyboard.press('1')
  await expect(page.getByText(/Shared index, prompt-only ACL/i)).toBeVisible()
})
