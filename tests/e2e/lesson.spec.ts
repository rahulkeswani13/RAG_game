import { expect, test } from '@playwright/test'
import { advanceLearnToScenario } from './param-helpers'

test('complete a depth-1 lesson end to end and persist progress', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Open world: What is RAG?').first().click()
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  await expect(page.getByRole('button', { name: /^Learn$/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Drill' })).toHaveCount(0)
  const playBtn = page.getByRole('button', { name: /^Play$/ }).first()
  await expect(playBtn).toBeVisible()
  await playBtn.click()
  await expect(page.getByText(/closed book invents/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Look up pages', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t/i)).toHaveCount(0)
  await expect(page.getByText(/idea-shaped/i)).toHaveCount(0)
  await expect(page.getByText(/tune the pipeline/i)).toHaveCount(0)
  await advanceLearnToScenario(page, 'rag-basics', 1)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/watch the meters/i)).toHaveCount(0)
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/55% is the starting score/i)).toBeVisible()

  // scenario + 3 quiz (teach path)
  for (let step = 0; step < 6; step++) {
    const ship = page.getByRole('button', { name: /^Ship$/ })
    if (!(await ship.isVisible().catch(() => false))) break
    if (step === 0) {
      const opt = page.getByRole('button', { name: /look up the handbook/i })
      if (await opt.isVisible().catch(() => false)) {
        await opt.click()
        await expect(page.getByText('55% → 80%')).toBeVisible()
        await expect(page.getByText('60% → 90%')).toBeVisible()
      }
      else {
        await page.locator('section button').first().click().catch(async () => await page.keyboard.press('1'))
      }
    } else {
      await page.locator('body').click({ position: { x: 100, y: 100 } }).catch(() => {})
      await page.keyboard.press('1')
      await page.waitForTimeout(150)
      const shipEnabled = await page.getByRole('button', { name: /^Ship$/ }).isEnabled().catch(() => false)
      if (!shipEnabled) {
        const firstChoice = page.locator('section button').first()
        if (await firstChoice.isVisible().catch(() => false)) await firstChoice.click().catch(() => {})
        await page.waitForTimeout(100)
      }
    }
    await expect(ship).toBeEnabled({ timeout: 2000 }).catch(() => {})
    await ship.click()
    const next = page.getByRole('button', { name: /Next|See results/ })
    await expect(next).toBeVisible({ timeout: 5000 })
    await next.click()
    await page.waitForTimeout(400)
  }

  await expect(page.getByText(/REFLECT/i).first()).toBeVisible({ timeout: 8000 })

  const backBtn = page.getByRole('button', { name: 'Back to tower' })
  if (await backBtn.isVisible().catch(() => false)) await backBtn.click()
  else await page.goto('/world/rag-basics')
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  await page.reload()
  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored).toBeTruthy()
  expect(stored!).toContain('rag-basics-core')
})

test('/learn redirects to /play and no-lesson depth still clears', async ({ page }) => {
  await page.goto('/world/rag-basics/learn/1')
  await expect(page).toHaveURL(/\/world\/rag-basics\/play\/1/)
  await expect(page.getByText(/closed book invents/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/tune the pipeline/i)).toHaveCount(0)

  await page.goto('/world/rag-basics/play/4')
  await expect(page.getByText(/explain · depth/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/512t|idea-shaped|ragas|bi-encoder|watch the meters/i)).toHaveCount(0)
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })

  await page.getByRole('button', { name: /Cut from 20 pages to 5/i }).click()
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await page.getByRole('button', { name: /Next/ }).click()

  // teach path: first three d4 quizzes are mcq answers 0, 1, 1
  for (const choice of [0, 1, 1]) {
    await expect(page.getByText(/check · quiz/i).first()).toBeVisible({ timeout: 5000 })
    await page.locator('section button.w-full').nth(choice).click()
    const ship = page.getByRole('button', { name: /^Ship$/ })
    await expect(ship).toBeEnabled({ timeout: 2000 })
    await ship.click()
    const next = page.getByRole('button', { name: /Next|See results/ })
    await expect(next).toBeVisible({ timeout: 5000 })
    await next.click()
  }

  await expect(page.getByText(/REFLECT/i).first()).toBeVisible({ timeout: 8000 })
  await expect(page.getByText(/100%/).first()).toBeVisible()

  await page.getByRole('button', { name: 'Back to tower' }).click()
  await expect(page.getByRole('heading', { name: 'What is RAG?' })).toBeVisible()

  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored).toBeTruthy()
  const parsed = JSON.parse(stored!) as {
    state?: {
      progress?: {
        lessonsSeen?: Record<string, number[]>
        nodes?: Record<string, { depthsCleared?: number[] }>
      }
    }
  }
  const progress = parsed.state?.progress
  expect(progress?.lessonsSeen?.['rag-basics-core']).toContain(4)
  expect(progress?.nodes?.['rag-basics-core']?.depthsCleared).toContain(4)
})

test('world 1 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|hybrid \+ rrf|watch the meters/i

  await page.goto('/world/rag-basics/play/3')
  await expect(page.getByText(/two different jobs/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Missed page', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the two dials/i)).toBeVisible()
  await expect(page.getByText('Recall@k').first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/needed page making the cut/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/rag-basics/play/4')
  await expect(page.getByText(/tight context and citations/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/few pages, then cite/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/stuffing hurts speed and cost/i)).toBeVisible()
  await expect(page.getByText('Lower wait is better.')).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/rag-basics/play/5')
  await expect(page.getByText(/cite or say you do not know/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Cite or stop')).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/pick the lever/i)).toBeVisible()
  await expect(page.getByText('Long window', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 2 L1 teach-first: explain, starting scores, no lab chrome', async ({ page }) => {
  await page.goto('/world/chunking/play/1')
  await expect(page.getByText(/the whole file drowns the line/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Whole file', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|ingest|69%|watch the meters/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the piece a chunk/i)).toBeVisible()
  await expect(page.getByText('Chunk', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/55% is the starting score/i)).toBeVisible()
  await expect(page.getByText(/found the right piece/i)).toBeVisible()
  await page.getByRole('button', { name: /split the policy so lookup/i }).click()
  await expect(page.getByText('55% → 80%')).toBeVisible()
  await expect(page.getByText('60% → 90%')).toBeVisible()
})

test('world 2 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|hybrid \+ rrf|watch the meters|tune the pipeline|69%/i

  await page.goto('/world/chunking/play/3')
  await expect(page.getByText(/too big drowns, too small loses the plot/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Too big', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await expect(page.getByText(/overlap/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/size is a trade, not a virtue/i)).toBeVisible()
  await expect(page.getByText('Recall@k').first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expect(page.getByText(/needed chunk making the cut/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/chunking/play/4')
  await expect(page.getByText(/facts on the cut need both sides/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/shared border/i).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/a little overlap, not a second copy/i)).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/chunking/play/5')
  await expect(page.getByText(/respect headings and tables/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Heading path', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/start simple, then measure/i)).toBeVisible()
  await expect(page.getByText(/512 tokens/i).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 3 L1 teach-first: explain, starting scores, no lab chrome', async ({ page }) => {
  await page.goto('/world/embeddings/play/1')
  await expect(page.getByText(/keywords miss the same idea/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Nearby meaning', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|nomic|bm25|watch the meters/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the point an embedding/i)).toBeVisible()
  await expect(page.getByText('Embedding', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/55% is the starting score/i)).toBeVisible()
  await expect(page.getByText(/found the right pages/i)).toBeVisible()
  await page.getByRole('button', { name: /place each page by what it is about/i }).click()
  await expect(page.getByText('55% → 80%')).toBeVisible()
  await expect(page.getByText('60% → 80%')).toBeVisible()
})

test('world 3 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|hybrid \+ rrf|watch the meters|tune the pipeline|nomic|bm25/i

  await page.goto('/world/embeddings/play/3')
  await expect(page.getByText(/length is not meaning/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Raw length', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the vector and the angle/i)).toBeVisible()
  await expect(page.getByText('Cosine').first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expect(page.getByText(/needed page making the cut/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/embeddings/play/4')
  await expect(page.getByText(/each extra number has a bill/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/short list/i).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/measure before you pay for leftovers/i)).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/embeddings/play/5')
  await expect(page.getByText(/one frozen space in production/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Freeze, then rebuild', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/your questions beat a public board/i)).toBeVisible()
  await expect(page.getByText('Your questions', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 4 L1 teach-first: explain, starting scores, no lab chrome', async ({ page }) => {
  await page.goto('/world/vector-search/play/1')
  await expect(page.getByText(/check nearby, not everyone/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Nearby first', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|nomic|bm25|watch the meters|hnsw|\bann\b/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the nearest neighbors/i)).toBeVisible()
  await expect(page.getByText('Nearest neighbors', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/55% is the starting score/i)).toBeVisible()
  await expect(page.getByText(/found the right pages/i)).toBeVisible()
  await page.getByRole('button', { name: /start at the question and take the closest pages/i }).click()
  await expect(page.getByText('55% → 80%')).toBeVisible()
  await expect(page.getByText('60% → 80%')).toBeVisible()
})

test('world 4 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|hybrid \+ rrf|watch the meters|tune the pipeline|nomic|bm25/i

  await page.goto('/world/vector-search/play/3')
  await expect(page.getByText(/skipping pages can miss/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Exact scan', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name approximate search/i)).toBeVisible()
  await expect(page.getByText('ANN').first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expect(page.getByText(/needed page making the cut/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/vector-search/play/4')
  await expect(page.getByText('Hard rules belong in the search', { exact: true })).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Filter first', { exact: true }).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/search then drop can starve/i)).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/vector-search/play/5')
  await expect(page.getByText(/two indexes at scale/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('HNSW', { exact: true }).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/pick the scan that fits/i)).toBeVisible()
  await expect(page.getByText('Pick the scan', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 5 L1 teach-first: explain, starting scores, no lab chrome', async ({ page }) => {
  await page.goto('/world/hybrid-rrf/play/1')
  await expect(page.getByText(/one list always misses/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Keyword list', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|nomic|bm25|watch the meters|hnsw|\brrf\b/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the pair hybrid/i)).toBeVisible()
  await expect(page.getByText('Hybrid', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/55% is the starting score/i)).toBeVisible()
  await expect(page.getByText(/found the right pages/i)).toBeVisible()
  await page.getByRole('button', { name: /run keyword lookup beside meaning lookup/i }).click()
  await expect(page.getByText('55% → 80%')).toBeVisible()
  await expect(page.getByText('60% → 80%')).toBeVisible()
})

test('world 5 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|watch the meters|tune the pipeline|nomic|hnsw|colbert|splade/i

  await page.goto('/world/hybrid-rrf/play/3')
  await expect(page.getByText(/lean on the list that fits/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/weight the useful list/i).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name bm25 and the two scores/i)).toBeVisible()
  await expect(page.getByText('BM25').first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expect(page.getByText(/needed page making the cut/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/hybrid-rrf/play/4')
  await expect(page.getByText(/a bad fuse hides the page/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/empty list/i).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/two lookups wait and bill/i)).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/hybrid-rrf/play/5')
  await expect(page.getByText(/ship the mix you measured/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Your labeled asks', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/lean lexical or meaning on purpose/i)).toBeVisible()
  await expect(page.getByText('Codes lean keyword', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 6 L1 teach-first: explain, starting scores, no lab chrome', async ({ page }) => {
  await page.goto('/world/reranking/play/1')
  await expect(page.getByText('Coverage is not order', { exact: true })).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Second pass', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|cross-encoder|bi-encoder|watch the meters/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the second pass rerank/i)).toBeVisible()
  await expect(page.getByText('Rerank', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i)).toBeVisible()
  await expect(page.getByText(/55% is the starting score/i)).toBeVisible()
  await expect(page.getByText(/found the right pages/i)).toBeVisible()
  await page.getByRole('button', { name: /re-score the shortlist against this question/i }).click()
  await expect(page.getByText('55% → 77%')).toBeVisible()
  await expect(page.getByText('60% → 80%')).toBeVisible()
})

test('world 6 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|hyde|colbert|watch the meters|tune the pipeline|hybrid \+ rrf/i

  await page.goto('/world/reranking/play/3')
  await expect(page.getByText(/each pair has a wait/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('200 pairs', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await expect(page.getByText(/cascade/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/name the two jobs again/i)).toBeVisible()
  await expect(page.getByText('Recall@k').first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expect(page.getByText(/needed page making the first-grab cut/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/reranking/play/4')
  await expect(page.getByText(/skip the easy path/i)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Skip', { exact: true }).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await expect(page.getByText(/cascade/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/wait and bill are the skip meters/i)).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/reranking/play/5')
  await expect(page.getByText('Cheap shrink, then expensive order', { exact: true })).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Cascade', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expect(page.getByText(/spend the costly pass on fewer survivors/i)).toBeVisible()
  await expect(page.getByText(/fewest expensive pairs/i).first()).toBeVisible()
  await page.getByRole('button', { name: /To the scenario →/ }).click()
  await expect(page.getByText('0.9s', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
})
