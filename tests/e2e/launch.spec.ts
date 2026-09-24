import { expect, test } from '@playwright/test'

test('launch nav keeps Home and Glossary and hides hire-bar links', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Primary' })
  await expect(nav.getByRole('link', { name: 'MAP' })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'GLOSSARY' })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'PROFILE' })).toHaveCount(0)
  await expect(nav.getByRole('link', { name: 'MEDALS' })).toHaveCount(0)
  await expect(nav.getByRole('link', { name: 'LOCKER' })).toHaveCount(0)
  await expect(page.getByText(/LVL /)).toHaveCount(0)
})

test('hidden routes redirect home', async ({ page }) => {
  for (const path of ['/profile', '/medals', '/locker', '/weekly', '/interview', '/spellbook', '/world/rag-basics/boss', '/world/rag-basics/rubric']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/$/)
  }
  await expect(page.getByRole('heading', { name: /Learn RAG/ })).toBeVisible()
})
