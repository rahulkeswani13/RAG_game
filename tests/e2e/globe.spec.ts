import { expect, test } from '@playwright/test'

test('a globe world label opens its tower by keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const globe = page.getByRole('group', { name: /Globe of .* lesson and glossary embeddings/ })
  const world = globe.getByRole('link', { name: 'Open world: Retrieval-Augmented Generation (RAG)' })
  await expect(world).toBeVisible()
  await world.focus()
  await expect(world).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page).toHaveURL(/\/world\/rag-basics$/)
  await expect(page.getByRole('heading', { name: 'Retrieval-Augmented Generation (RAG)' })).toBeVisible()
})
