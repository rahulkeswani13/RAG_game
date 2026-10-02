import { expect, test } from '@playwright/test'

test('home link opens the pinned case study and the learner checks a subtotal prediction', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')

  await page.getByRole('link', { name: /In the wild: how X's feed retrieves/i }).click()
  await expect(page).toHaveURL(/\/case-study\/x-feed$/)
  await expect(page.getByRole('heading', { level: 1, name: /How a feed retrieves and ranks posts/ })).toBeVisible()
  await expect(page.getByText(/X's For You feed is a recommender, not RAG/).first()).toBeVisible()
  await expect(page.getByText('Not affiliated with or endorsed by X Corp.')).toBeVisible()

  const parameters = page.getByRole('link', { name: 'Open the pinned parameter file' })
  await expect(parameters).toHaveAttribute('href', /\/blob\/4c5cfe8f07f1c76d4f04277e803f20e6039f5191\/home-mixer\/params\/param\.rs/)
  await expect(page.getByRole('link', { name: 'Read the pinned scoring arithmetic' })).toHaveAttribute('href', /\/blob\/4c5cfe8f07f1c76d4f04277e803f20e6039f5191\/xai-value-model\/scoring\.rs/)

  const check = page.getByRole('button', { name: 'Check calculation' })
  await expect(check).toBeDisabled()
  await page.getByRole('radio', { name: 'Candidate A' }).check()
  await check.click()
  await expect(page.getByText('Candidate A has the higher two-action subtotal.', { exact: false })).toBeVisible()
  await expect(page.getByLabel('Candidate A calculated subtotal')).toHaveText('0.60')
  await expect(page.getByLabel('Candidate B calculated subtotal')).toHaveText('0.45')

  await page.getByRole('spinbutton', { name: 'Candidate A predicted like probability, percent' }).fill('0')
  await expect(page.getByLabel('Candidate A calculated subtotal')).toHaveCount(0)
  await expect(check).toBeDisabled()
})

test('mini-feed uses binary vectors and choice controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/case-study/x-feed')

  await expect(page.getByRole('combobox', { name: 'Viewer persona' })).toBeVisible()
  await expect(page.getByRole('list', { name: /Top \d+ synthetic posts/ }).getByRole('listitem').first()).toBeVisible()
  await expect(page.getByText(/real vector arithmetic over precomputed model embeddings/i)).toBeVisible()

  const sourceMix = page.getByRole('group', { name: 'Followed-account source mix' })
  await expect(sourceMix.getByRole('radio', { name: '25% followed' })).toBeChecked()
  await sourceMix.getByRole('radio', { name: '75% followed' }).check()
  await expect(sourceMix.getByRole('radio', { name: '75% followed' })).toBeChecked()
  await sourceMix.getByRole('radio', { name: '75% followed' }).focus()
  await sourceMix.getByRole('radio', { name: '75% followed' }).press('ArrowLeft')
  await expect(sourceMix.getByRole('radio', { name: '50% followed' })).toBeChecked()

  const diversity = page.getByRole('checkbox', { name: 'Use diversity reranking' })
  await diversity.check()
  await expect(page.getByRole('group', { name: 'MMR relevance weight' }).getByRole('radio', { name: '80% relevance' })).toBeEnabled()
  await expect(page.getByRole('heading', { name: 'Selected posts' })).toBeVisible()
})

test('shipping a viewer feed survives reload and appears on the map', async ({ page }) => {
  await page.goto('/case-study/x-feed')
  await expect(page.getByRole('combobox', { name: 'Viewer persona' })).toHaveValue('search-engineer')
  await page.getByRole('group', { name: 'Maximum post age' }).getByRole('radio', { name: '168 hours' }).check()
  const ship = page.getByRole('button', { name: 'Ship this configuration' })
  await expect(ship).toBeEnabled()
  await ship.click()
  await expect(page.getByText('Search engineer completed', { exact: true })).toBeVisible()

  await page.reload()
  await expect(page.getByText('Search engineer completed', { exact: true })).toBeVisible()
  await page.goto('/')
  await expect(page.getByText('1 of 3 viewer feeds completed', { exact: true })).toBeVisible()
})

test('case-study page remains keyboard usable and fits a 360px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/case-study/x-feed')

  await expect(page.getByRole('combobox', { name: 'Viewer persona' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)

  const summary = page.getByText('See the other published default coefficients')
  await summary.focus()
  await summary.press('Enter')
  await expect(page.getByRole('link', { name: 'Source for Like weight' })).toBeVisible()

  const candidateB = page.getByRole('radio', { name: 'Candidate B' })
  await candidateB.focus()
  await candidateB.press('Space')
  await expect(candidateB).toBeChecked()
  const check = page.getByRole('button', { name: 'Check calculation' })
  await check.focus()
  await check.press('Enter')
  await expect(page.getByLabel('Candidate A calculated subtotal')).toHaveText('0.60')
  expect(await documentWidth(page)).toBeLessThanOrEqual(360)
})

async function documentWidth(page: import('@playwright/test').Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth)
}
