import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'
import { advanceLearnToScenario } from './param-helpers'
import { correctAnswerText, freezeDailySeed } from './shuffle-helpers'

const worldOneTitle = 'Retrieval-Augmented Generation (RAG)'

async function expectPanel(page: Page, worldId: string, depth: number, index: number): Promise<void> {
  const title = getLesson(worldId, depth)?.panels[index]?.title
  if (!title) throw new Error(`Missing ${worldId} Level ${depth} panel ${index + 1}`)
  await expect(page.getByText(title, { exact: true })).toBeVisible({ timeout: 5000 })
}

async function expectScenarioProvenance(page: Page, worldId: string, depth: number): Promise<void> {
  if (worldId === 'reranking' && depth === 3) {
    await expect(page.getByText(/Measured on the corpus/i).first()).toBeVisible()
  } else {
    await expect(page.getByText(/Illustrative direction/i).first()).toBeVisible()
  }
  await expect(page.getByText(/55%|60%|→ 80%|→ 90%/)).toHaveCount(0)
}

test.beforeEach(async ({ page }) => {
  await freezeDailySeed(page)
})

test('complete a depth-1 lesson end to end and persist progress', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel(`Open world: ${worldOneTitle}`).first().click()
  await expect(page.getByRole('heading', { name: worldOneTitle })).toBeVisible()

  await expect(page.getByRole('button', { name: /^Learn$/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Drill' })).toHaveCount(0)
  const playBtn = page.getByRole('button', { name: /^Play$/ }).first()
  await expect(playBtn).toBeVisible()
  await playBtn.click()
  await expectPanel(page, 'rag-basics', 1, 0)
  await expect(page.getByText('Look up pages', { exact: true })).toBeVisible()
  await expect(page.getByText(/512t/i)).toHaveCount(0)
  await expect(page.getByText(/idea-shaped/i)).toHaveCount(0)
  await expect(page.getByText(/tune the pipeline/i)).toHaveCount(0)
  await advanceLearnToScenario(page, 'rag-basics', 1)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/watch the meters/i)).toHaveCount(0)
  await expect(page.getByText(/higher is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'rag-basics', 1)

  // The real lab is already shipped; answer the scenario and its two quiz checks.
  const answerIds = ['rag-basics.d1.s1', 'rag-basics.d1.q1', 'rag-basics.d1.q2']
  for (let step = 0; step < answerIds.length; step++) {
    const ship = page.getByRole('button', { name: /^Ship$/ })
    if (!(await ship.isVisible().catch(() => false))) break
    const answerId = answerIds[step]
    if (answerId === undefined) break
    await page.getByRole('button', { name: correctAnswerText(answerId), exact: true }).click()
    if (step === 0) await expect(page.getByText(/↑ Up|↓ Down|→ No change/).first()).toBeVisible()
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
  await expect(page.getByRole('heading', { name: worldOneTitle })).toBeVisible()

  await page.reload()
  const stored = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  expect(stored).toBeTruthy()
  expect(stored!).toContain('rag-basics-core')
  expect(stored!).toContain('rag-basics.d1.lab')
})

test('/learn redirects to /play and no-lesson depth still clears', async ({ page }) => {
  await page.goto('/world/rag-basics/learn/1')
  await expect(page).toHaveURL(/\/world\/rag-basics\/play\/1/)
  await expectPanel(page, 'rag-basics', 1, 0)
  await expect(page.getByText(/tune the pipeline/i)).toHaveCount(0)

  await page.goto('/world/rag-basics/play/4')
  await expect(page.getByText(/explain · depth/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/512t|idea-shaped|ragas|bi-encoder|watch the meters/i)).toHaveCount(0)
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'rag-basics', 4)

  await page.getByRole('button', { name: correctAnswerText('rag-basics.d4.s1'), exact: true }).click()
  await page.getByRole('button', { name: /^Ship$/ }).click()
  await page.getByRole('button', { name: /Next/ }).click()

  // Scenario plus two depth-4 quiz checks.
  for (const itemId of ['rag-basics.d4.q1', 'rag-basics.d4.q2']) {
    await expect(page.getByText(/check · quiz/i).first()).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: correctAnswerText(itemId), exact: true }).click()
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
  await expect(page.getByRole('heading', { name: worldOneTitle })).toBeVisible()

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
  await expectPanel(page, 'rag-basics', 3, 0)
  await expect(page.getByText('Missed page', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'rag-basics', 3, 1)
  await expect(page.getByText('Recall@k').first()).toBeVisible()
  await advanceLearnToScenario(page, 'rag-basics', 3)
  await expect(page.getByText(/higher is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'rag-basics', 3)
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/rag-basics/play/4')
  await expectPanel(page, 'rag-basics', 4, 0)
  await expect(page.getByText(/few pages, then cite/i)).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'rag-basics', 4, 1)
  await expect(page.getByText('Lower wait is better.')).toBeVisible()
  await advanceLearnToScenario(page, 'rag-basics', 4)
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'rag-basics', 4)
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/rag-basics/play/5')
  await expectPanel(page, 'rag-basics', 5, 0)
  await expect(page.getByText('Cite or stop')).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'rag-basics', 5, 1)
  await expect(page.getByText('Long window', { exact: true })).toBeVisible()
  await advanceLearnToScenario(page, 'rag-basics', 5)
  await expectScenarioProvenance(page, 'rag-basics', 5)
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 2 L1 teaches before a real lab and direction-only scenario', async ({ page }) => {
  await page.goto('/world/chunking/play/1')
  await expectPanel(page, 'chunking', 1, 0)
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|ingest|69%|watch the meters/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'chunking', 1, 1)
  await advanceLearnToScenario(page, 'chunking', 1)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'chunking', 1)
  await page.getByRole('button', { name: correctAnswerText('chunking.d1.s1'), exact: true }).click()
  await expect(page.getByText(/↑ Up|↓ Down|→ No change/).first()).toBeVisible()
})

test('world 2 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|hybrid \+ rrf|watch the meters|tune the pipeline|69%/i

  await page.goto('/world/chunking/play/3')
  await expectPanel(page, 'chunking', 3, 0)
  await expect(page.getByText('Too big', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await expect(page.getByText(/overlap/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'chunking', 3, 1)
  await expect(page.getByText('Recall@k').first()).toBeVisible()
  await advanceLearnToScenario(page, 'chunking', 3)
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'chunking', 3)
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/chunking/play/4')
  await expectPanel(page, 'chunking', 4, 0)
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'chunking', 4, 1)
  await advanceLearnToScenario(page, 'chunking', 4)
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'chunking', 4)
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/chunking/play/5')
  await expectPanel(page, 'chunking', 5, 0)
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'chunking', 5, 1)
  await expect(page.getByText(/512 tokens/i).first()).toBeVisible()
  await advanceLearnToScenario(page, 'chunking', 5)
  await expectScenarioProvenance(page, 'chunking', 5)
  await expect(page.getByText(banned)).toHaveCount(0)
})

test('world 3 L1 teaches before a real lab and direction-only scenario', async ({ page }) => {
  await page.goto('/world/embeddings/play/1')
  await expectPanel(page, 'embeddings', 1, 0)
  await expect(page.getByText(/512t|idea-shaped|tune the pipeline|nomic|bm25|watch the meters/i)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'embeddings', 1, 1)
  await advanceLearnToScenario(page, 'embeddings', 1)
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/higher is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'embeddings', 1)
  await page.getByRole('button', { name: correctAnswerText('embeddings.d1.s1'), exact: true }).click()
  await expect(page.getByText(/↑ Up|↓ Down|→ No change/).first()).toBeVisible()
})

test('world 3 L3–5 explain and scenario stay teach-first', async ({ page }) => {
  const banned = /512t|idea-shaped|ragas|bi-encoder|hybrid \+ rrf|watch the meters|tune the pipeline|nomic|bm25/i

  await page.goto('/world/embeddings/play/3')
  await expectPanel(page, 'embeddings', 3, 0)
  await expect(page.getByText('Raw length', { exact: true })).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'embeddings', 3, 1)
  await expect(page.getByText('Cosine').first()).toBeVisible()
  await advanceLearnToScenario(page, 'embeddings', 3)
  await expect(page.getByText(/recall@k/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'embeddings', 3)
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/embeddings/play/4')
  await expectPanel(page, 'embeddings', 4, 0)
  await expect(page.getByText(/short list/i).first()).toBeVisible()
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'embeddings', 4, 1)
  await advanceLearnToScenario(page, 'embeddings', 4)
  await expect(page.getByText(/lower is better/i).first()).toBeVisible()
  await expectScenarioProvenance(page, 'embeddings', 4)
  await expect(page.getByText(banned)).toHaveCount(0)

  await page.goto('/world/embeddings/play/5')
  await expectPanel(page, 'embeddings', 5, 0)
  await expect(page.getByText(banned)).toHaveCount(0)
  await page.getByRole('button', { name: /Continue →/ }).click()
  await expectPanel(page, 'embeddings', 5, 1)
  await advanceLearnToScenario(page, 'embeddings', 5)
  await expectScenarioProvenance(page, 'embeddings', 5)
  await expect(page.getByText(banned)).toHaveCount(0)
})

const laterWorlds = [
  'vector-search', 'hybrid-rrf', 'reranking', 'query-rewrite',
  'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production',
] as const

for (const worldId of laterWorlds) {
  test(`${worldId} Level 1 teaches before the scenario`, async ({ page }) => {
    await page.goto(`/world/${worldId}/play/1`)
    await expectPanel(page, worldId, 1, 0)
    await expect(page.getByText(/lab · tune the pipeline/i)).toHaveCount(0)
    await page.getByRole('button', { name: /Continue →/ }).click()
    await expectPanel(page, worldId, 1, 1)
    await advanceLearnToScenario(page, worldId, 1)
    await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
    await expect(page.getByText(/higher is better/i).first()).toBeVisible()
    await expectScenarioProvenance(page, worldId, 1)
  })

  test(`${worldId} Levels 3–5 teach before the scenario`, async ({ page }) => {
    for (const depth of [3, 4, 5]) {
      await page.goto(`/world/${worldId}/play/${depth}`)
      await expectPanel(page, worldId, depth, 0)
      await expect(page.getByText(/lab · tune the pipeline|watch the meters/i)).toHaveCount(0)
      await page.getByRole('button', { name: /Continue →/ }).click()
      await expectPanel(page, worldId, depth, 1)
      await advanceLearnToScenario(page, worldId, depth)
      await expect(page.getByText(/scenario challenge/i).first()).toBeVisible()
      await expectScenarioProvenance(page, worldId, depth)
      if (depth >= 4) await expect(page.getByText(/lower is better/i).first()).toBeVisible()
    }
  })
}
