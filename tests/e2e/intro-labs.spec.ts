import { expect, test } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'
import { getLab } from '../../src/content/labs'
import { chooseLabOption, completePlannedInvestigation, meetRealLab, planRealLabInvestigation, type PracticeCheckContext } from './param-helpers'
import { correctAnswerText, freezeDailySeed } from './shuffle-helpers'

interface IntroLabCase {
  worldId: string
  depth: number
  mode: 'guidedDemo' | 'evidencePractice'
  expectedArtifact: string
}

interface PersistedActivitySnapshot {
  xp: number
  totalAnswers: number
  dailyAnswers: number
  dailyCorrect: number
}

async function readPersistedActivity(page: import('@playwright/test').Page): Promise<PersistedActivitySnapshot> {
  return page.evaluate(() => {
    const persisted = JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}') as {
      state?: { progress?: {
        xp?: number
        stats?: { answers?: number }
        quests?: { counters?: { answers?: number; correct?: number } }
      } }
    }
    const progress = persisted.state?.progress
    return {
      xp: progress?.xp ?? 0,
      totalAnswers: progress?.stats?.answers ?? 0,
      dailyAnswers: progress?.quests?.counters?.answers ?? 0,
      dailyCorrect: progress?.quests?.counters?.correct ?? 0,
    }
  })
}

const introLabs: readonly IntroLabCase[] = [
  {
    worldId: 'rag-basics', depth: 1, mode: 'guidedDemo',
    expectedArtifact: 'ERR-2041 means the request body failed schema validation',
  },
  {
    worldId: 'rag-basics', depth: 2, mode: 'evidencePractice',
    expectedArtifact: 'Only paid subscriptions attributed to an eligible post enter the monthly revenue-share calculation.',
  },
  {
    worldId: 'chunking', depth: 1, mode: 'evidencePractice',
    expectedArtifact: 'The confirmation link stays valid for 30 minutes after it is issued.',
  },
  {
    worldId: 'embeddings', depth: 1, mode: 'evidencePractice',
    expectedArtifact: 'Only paid subscriptions attributed to an eligible post enter the monthly revenue-share calculation.',
  },
  {
    worldId: 'embeddings', depth: 2, mode: 'evidencePractice',
    expectedArtifact: 'Brackenpost sends approved balances on the 15th of each month; if the 15th is a bank holiday or weekend, transfer starts on the next business day.',
  },
  {
    worldId: 'vector-search', depth: 1, mode: 'evidencePractice',
    expectedArtifact: 'If you no longer have the phone on the account, choose “I can’t use this phone” and confirm the recovery email; recovery codes are not sent by SMS.',
  },
  {
    worldId: 'reranking', depth: 1, mode: 'guidedDemo',
    expectedArtifact: 'The `POST /v2/posts` endpoint accepts `text`, `audience`, and `media_ids` and returns the created `post_id`.',
  },
  {
    worldId: 'reranking', depth: 2, mode: 'evidencePractice',
    expectedArtifact: 'A webhook delivery is retried at most eight times over 24 hours before it moves to the failed-delivery queue.',
  },
  {
    worldId: 'context-eng', depth: 1, mode: 'evidencePractice',
    expectedArtifact: 'Brackenpost sends approved balances on the 15th of each month; if the 15th is a bank holiday or weekend, transfer starts on the next business day.',
  },
  {
    worldId: 'production', depth: 2, mode: 'evidencePractice',
    expectedArtifact: 'Version 3 sets the minimum cleared balance at $25 and replaces version 2’s $50 withdrawal threshold.',
  },
]

async function openFirstVisitLab(page: import('@playwright/test').Page, worldId: string, depth: number): Promise<void> {
  await page.goto(`/world/${worldId}/play/${depth}`)
  for (const panel of getLesson(worldId, depth)?.panels ?? []) {
    await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: /Continue →|To the lab →/ }).first().click()
  }
  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible().catch(() => false)) await start.click()
}

async function inspectPracticeExcerpt(page: import('@playwright/test').Page, expectedArtifact: string): Promise<void> {
  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  const excerpts = investigation.getByRole('region', { name: 'Evidence excerpts', exact: true })
  await expect(excerpts).toBeVisible()
  await expect(excerpts).toContainText(expectedArtifact)
  const passage = excerpts.locator('article').filter({ hasText: expectedArtifact }).first()
  const disclosure = passage.locator('summary').first()
  await disclosure.focus()
  await disclosure.press('Enter')
  await expect(disclosure.locator('..')).toHaveAttribute('open', '')
  await expect(passage).toContainText(expectedArtifact)
}

async function inspectGuidedDemoBaseline(page: import('@playwright/test').Page, worldId: string): Promise<void> {
  const demonstration = page.getByRole('region', { name: 'Guided demonstration', exact: true })
  const steps = page.getByRole('navigation', { name: 'Demonstration steps', exact: true })
  if (worldId === 'rag-basics') {
    await expect(steps).toContainText('Baseline · no supplied context')
    await expect(page.getByRole('region', { name: 'Demonstration answer', exact: true })).toContainText(
      'I do not know what error code ERR-2041 means',
    )
    const source = page.getByRole('region', { name: 'Demonstration source', exact: true })
    await expect(source).toContainText('Sources supplied to this answer (0)')
    await expect(source).toContainText('No retrieved passages were supplied to this answer.')
  } else {
    await expect(steps).toContainText('Baseline · reranking off')
    await expect(demonstration).toContainText(/first.*rank.*2|rank.*2/i)
    await expect(demonstration).toContainText('Create and read posts with API v2')
  }
}

async function inspectGuidedDemoChanged(
  page: import('@playwright/test').Page,
  worldId: string,
  expectedArtifact: string,
  screenshotPath?: string,
): Promise<void> {
  const demonstration = page.getByRole('region', { name: 'Guided demonstration', exact: true })
  const steps = page.getByRole('navigation', { name: 'Demonstration steps', exact: true })
  if (worldId === 'rag-basics') {
    await expect(steps).toContainText('Changed · source supplied')
    await expect(page.getByRole('region', { name: 'Demonstration answer', exact: true })).toContainText(expectedArtifact)
    await expect(page.getByRole('region', { name: 'Demonstration source', exact: true })).toContainText(expectedArtifact)
  } else {
    await expect(steps).toContainText('Changed · reranking on')
    await expect(demonstration).toContainText('Rank 2 → Rank 1')
    await expect(page.getByRole('region', { name: 'Demonstration source', exact: true })).toContainText(expectedArtifact)
    const fullCandidate = demonstration.getByText('Full candidate and provenance', { exact: true })
    await fullCandidate.focus()
    await fullCandidate.press('Enter')
    await expect(fullCandidate.locator('..')).toHaveAttribute('open', '')
  }

  if (screenshotPath) await page.screenshot({ path: screenshotPath, fullPage: true })
  const originalControl = demonstration.getByText('Explore the original control', { exact: true })
  await originalControl.click()
  const controls = page.getByRole('region', { name: 'Lab controls', exact: true })
  await expect(controls).toBeVisible()
}

async function exerciseWrongDecisionAndRestore(
  page: import('@playwright/test').Page,
  context: PracticeCheckContext,
  correctionScreenshotPath?: string,
): Promise<void> {
  const task = context.activePlan.exercise?.tasks[0]
  if (!task) throw new Error(`No finite practice task for query ${context.activeQueryId}`)
  if (!task.wrongFeedback) throw new Error(`No authored wrong-answer feedback for query ${context.activeQueryId}`)
  const wrongOption = task.options.find((option) => !task.acceptedValues.includes(option.value))
  const correctOption = task.options.find((option) => task.acceptedValues.includes(option.value))
  if (!wrongOption || !correctOption) throw new Error(`Practice task ${task.id} needs one supported and one wrong option`)

  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  const group = investigation.getByRole('group', { name: task.prompt, exact: true })
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  const check = page.getByRole('button', { name: 'Check decision', exact: true })
  await group.getByRole('radio', { name: wrongOption.label, exact: true }).check()
  await expect(ship).toBeDisabled()
  await expect(check).toBeEnabled()
  await check.click()
  await expect(group.getByText(task.wrongFeedback, { exact: true })).toBeVisible()
  await expect(group.getByText(/^Supported choice:/)).toHaveCount(0)
  for (const quote of task.evidenceQuotes ?? []) {
    await expect(group.getByText(quote, { exact: true })).toHaveCount(0)
  }
  await expect(ship).toBeDisabled()

  const showCorrection = group.getByRole('button', { name: 'Show correction', exact: true })
  await showCorrection.click()
  const supportedLabels = task.options
    .filter((option) => task.acceptedValues.includes(option.value))
    .map((option) => option.label)
  await expect(group).toContainText(`Supported choice: ${supportedLabels.join(' or ')}.`)
  for (const quote of task.evidenceQuotes ?? []) {
    await expect(group.getByText(quote, { exact: true })).toBeVisible()
  }
  if (correctionScreenshotPath) await page.screenshot({ path: correctionScreenshotPath, fullPage: true })
  await group.getByRole('radio', { name: correctOption.label, exact: true }).check()
  await expect(ship).toBeDisabled()
  await expect(check).toBeEnabled()
}

async function finishChallenge(page: import('@playwright/test').Page, worldId: string, depth: number): Promise<void> {
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  for (const suffix of ['s1', 'q1', 'q2']) {
    const itemId = `${worldId}.d${depth}.${suffix}`
    const answer = page.getByRole('button', { name: correctAnswerText(itemId), exact: true })
    await expect(answer).toBeVisible()
    await answer.click()
    const ship = page.getByRole('button', { name: 'Ship', exact: true })
    await expect(ship).toBeEnabled()
    await ship.click()
    await page.getByRole('button', { name: /^(Next →|See results)$/ }).click()
  }
  await expect(page.getByText(/REFLECT/i).first()).toBeVisible()
  await expect(page.getByText('100%', { exact: true }).first()).toBeVisible()
}

for (const labCase of introLabs) {
  for (const mobile of [false, true]) {
    test(`${labCase.worldId} Level ${labCase.depth} ${labCase.mode} completes on ${mobile ? 'mobile' : 'desktop'}`, async ({ page }, testInfo) => {
      test.setTimeout(60_000)
      await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 })
      await page.emulateMedia({ reducedMotion: mobile ? 'reduce' : 'no-preference' })
      await freezeDailySeed(page)
      await openFirstVisitLab(page, labCase.worldId, labCase.depth)

      const lab = getLab(labCase.worldId, labCase.depth)
      if (!lab) throw new Error(`Missing agreed intro lab ${labCase.worldId}.d${labCase.depth}`)
      expect(lab.activityMode).toBe(labCase.mode)
      const activityBeforeDemo = labCase.mode === 'guidedDemo' ? await readPersistedActivity(page) : null
      const captureChangedDemo = ['rag-basics.d1.lab', 'reranking.d1.lab'].includes(lab.id)
      const captureBeforeCheck = ['embeddings.d1.lab', 'context-eng.d1.lab'].includes(lab.id)
      const hooks = labCase.mode === 'guidedDemo'
        ? {
            beforeDemoNext: () => inspectGuidedDemoBaseline(page, labCase.worldId),
            beforeDemoContinue: () => inspectGuidedDemoChanged(
              page,
              labCase.worldId,
              labCase.expectedArtifact,
              captureChangedDemo ? testInfo.outputPath('changed-step.png') : undefined,
            ),
          }
        : {
            keyboardPractice: captureBeforeCheck,
            beforePracticeCheck: async (context: PracticeCheckContext) => {
              await inspectPracticeExcerpt(page, labCase.expectedArtifact)
              if (captureBeforeCheck) await page.screenshot({ path: testInfo.outputPath('before-check.png'), fullPage: true })
              const captureCorrection = lab.id === 'context-eng.d1.lab' && !mobile
                ? testInfo.outputPath('revealed-correction.png')
                : undefined
              await exerciseWrongDecisionAndRestore(page, context, captureCorrection)
            },
          }

      await meetRealLab(page, labCase.worldId, labCase.depth, hooks)
      if (labCase.mode === 'guidedDemo') {
        await expect(page.getByText('Demonstration complete.', { exact: true })).toBeVisible()
        const activityAfterDemo = await readPersistedActivity(page)
        expect(activityAfterDemo.totalAnswers).toBe(activityBeforeDemo?.totalAnswers)
        expect(activityAfterDemo.dailyAnswers).toBe(activityBeforeDemo?.dailyAnswers)
        expect(activityAfterDemo.dailyCorrect).toBe(activityBeforeDemo?.dailyCorrect)
        expect(activityAfterDemo.xp).toBeGreaterThan(activityBeforeDemo?.xp ?? 0)
        const solvedDemo = await page.evaluate((labId) => {
          const persisted = JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}') as {
            state?: { progress?: { labsSolved?: Record<string, {
              bestConfig?: Record<string, unknown>
              metrics?: Record<string, unknown>
            }> } }
          }
          return persisted.state?.progress?.labsSolved?.[labId] ?? null
        }, lab.id)
        expect(solvedDemo).not.toBeNull()
        expect(solvedDemo?.bestConfig).toEqual({ 'demo:baseline': true, 'demo:changed': true })
        expect(solvedDemo?.metrics).toEqual({})
      }
      await finishChallenge(page, labCase.worldId, labCase.depth)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      await page.reload()
      const saved = await page.evaluate(() => localStorage.getItem('ragquest-progress') ?? '')
      expect(saved).toContain(lab.id)
      expect(saved).toContain(`${labCase.worldId}-core`)

      const savedProgress = await page.evaluate((labId) => {
        const persisted = JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}') as {
          state?: { progress?: {
            xp?: number
            stats?: { answers?: number }
            quests?: { counters?: { answers?: number; correct?: number } }
            labsSolved?: Record<string, unknown>
          } }
        }
        const progress = persisted.state?.progress
        return {
          xp: progress?.xp ?? 0,
          answers: progress?.stats?.answers ?? 0,
          dailyAnswers: progress?.quests?.counters?.answers ?? 0,
          dailyCorrect: progress?.quests?.counters?.correct ?? 0,
          solvedLab: progress?.labsSolved?.[labId] ?? null,
        }
      }, lab.id)
      await openFirstVisitLab(page, labCase.worldId, labCase.depth)
      if (labCase.mode === 'guidedDemo') {
        await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeDisabled()
        await expect(page.getByRole('button', { name: 'Skip for now →', exact: true })).toBeVisible()
      } else {
        await expect(page.getByRole('button', { name: 'Check decision', exact: true })).toBeDisabled()
        await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeDisabled()
      }
      await meetRealLab(page, labCase.worldId, labCase.depth)
      const replayedProgress = await page.evaluate((labId) => {
        const persisted = JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}') as {
          state?: { progress?: {
            xp?: number
            stats?: { answers?: number }
            quests?: { counters?: { answers?: number; correct?: number } }
            labsSolved?: Record<string, unknown>
          } }
        }
        const progress = persisted.state?.progress
        return {
          xp: progress?.xp ?? 0,
          answers: progress?.stats?.answers ?? 0,
          dailyAnswers: progress?.quests?.counters?.answers ?? 0,
          dailyCorrect: progress?.quests?.counters?.correct ?? 0,
          solvedLab: progress?.labsSolved?.[labId] ?? null,
        }
      }, lab.id)
      expect(replayedProgress.solvedLab).toEqual(savedProgress.solvedLab)
      expect(replayedProgress.xp - savedProgress.xp).toBe(2)
      const expectedCounterDelta = labCase.mode === 'guidedDemo' ? 0 : 1
      expect(replayedProgress.answers - savedProgress.answers).toBe(expectedCounterDelta)
      expect(replayedProgress.dailyAnswers - savedProgress.dailyAnswers).toBe(expectedCounterDelta)
      expect(replayedProgress.dailyCorrect - savedProgress.dailyCorrect).toBe(expectedCounterDelta)
    })
  }
}

test('a guided demonstration cannot continue when its real corpus artifacts fail to load', async ({ page }) => {
  await page.route('**/data/manifest.json', (route) => route.fulfill({ status: 503, body: 'unavailable' }))
  await openFirstVisitLab(page, 'rag-basics', 1)

  const demonstration = page.getByRole('region', { name: 'Guided demonstration', exact: true })
  await expect(demonstration).toContainText('The demonstration data could not be loaded.')
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Next demonstration step', exact: true })).toHaveCount(0)
  await expect(page.getByText('Demonstration complete.', { exact: true })).toHaveCount(0)
})

test('W3 Level 1 checks the evidence decision before Ship and clears it after an edit', async ({ page }) => {
  const worldId = 'embeddings'
  const depth = 1
  const lab = getLab(worldId, depth)
  if (!lab) throw new Error('Missing W3 Level 1 lab')

  await page.addInitScript(() => {
    localStorage.setItem('ragquest-progress', JSON.stringify({ version: 11, state: { progress: { labIntroSeen: true } } }))
  })
  await page.goto(`/world/${worldId}/play/${depth}`)

  for (const panel of getLesson(worldId, depth)?.panels ?? []) {
    await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: /Continue →|To the lab →/ }).first().click()
  }

  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  await expect(ship).toBeDisabled()
  await chooseLabOption(page, 'Search method', 1)

  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  await expect(investigation).toBeVisible()
  await expect(investigation).toContainText('Only paid subscriptions attributed to an eligible post enter the monthly revenue-share calculation.')

  const check = page.getByRole('button', { name: 'Check decision', exact: true })
  await expect(check).toBeDisabled()

  const plan = await planRealLabInvestigation(page, lab, { retriever: 'dense' }, 'q-025')
  await completePlannedInvestigation(page, plan)

  await expect(check).toBeEnabled()
  await expect(investigation.getByText('Matches the evidence.', { exact: true })).toHaveCount(0)
  await check.click()
  await expect(investigation.getByText('Matches the evidence.', { exact: true }).first()).toBeVisible()
  await expect(ship).toBeEnabled()

  const firstTask = plan.exercise?.tasks[0]
  if (!firstTask) throw new Error('Expected a finite evidence task for W3 Level 1')
  const wrongOption = firstTask.options.find((option) => !firstTask.acceptedValues.includes(option.value))
  if (!wrongOption) throw new Error('Expected a wrong response option for W3 Level 1')
  const correctOption = firstTask.options.find((option) => firstTask.acceptedValues.includes(option.value))
  if (!correctOption) throw new Error('Expected a supported response option for W3 Level 1')
  await investigation.getByRole('group', { name: firstTask.prompt, exact: true })
    .getByRole('radio', { name: wrongOption.label, exact: true })
    .check()

  await expect(ship).toBeDisabled()
  await expect(check).toBeEnabled()
  await expect(investigation.getByText('Matches the evidence.', { exact: true })).toHaveCount(0)
  await check.click()
  if (!firstTask.wrongFeedback) throw new Error('Expected authored wrong-answer feedback for W3 Level 1')
  await expect(investigation.getByText(firstTask.wrongFeedback, { exact: true })).toBeVisible()
  await expect(ship).toBeDisabled()
  const showCorrection = investigation.getByRole('button', { name: 'Show correction', exact: true }).first()
  await showCorrection.click()
  await expect(investigation).toContainText(`Supported choice: ${correctOption.label}.`)

  await investigation.getByRole('group', { name: firstTask.prompt, exact: true })
    .getByRole('radio', { name: correctOption.label, exact: true })
    .check()
  await expect(ship).toBeDisabled()
  await expect(check).toBeEnabled()
  await check.click()
  await expect(ship).toBeEnabled()
})

test('W3 Level 2 requires a new global check after switching query tabs or controls', async ({ page }) => {
  const worldId = 'embeddings'
  const depth = 2
  const lab = getLab(worldId, depth)
  if (!lab) throw new Error('Missing W3 Level 2 lab')
  const coordinateControl = lab.controls.find(({ id }) => id === 'embeddingVariant')
  if (!coordinateControl) throw new Error('Missing W3 Level 2 coordinate control')
  const alignedIndex = coordinateControl.options.findIndex(({ value }) => value === 'aligned-384')
  const shiftedIndex = coordinateControl.options.findIndex(({ value }) => value === 'query-permuted-384')
  if (alignedIndex < 0 || shiftedIndex < 0) throw new Error('Missing both W3 Level 2 coordinate setups')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await freezeDailySeed(page)
  await page.addInitScript(() => localStorage.setItem('ragquest-progress', JSON.stringify({ version: 11, state: { progress: { labIntroSeen: true } } })))
  await openFirstVisitLab(page, worldId, depth)
  await chooseLabOption(page, coordinateControl.label, alignedIndex)
  const controls = { ...lab.defaults, embeddingVariant: 'aligned-384' }
  const plans = await Promise.all(lab.queryIds.map((queryId) => planRealLabInvestigation(page, lab, controls, queryId)))
  for (const [index, plan] of plans.entries()) {
    if (!plan.exercise?.ready) throw new Error(`Missing ready practice for ${lab.queryIds[index]}`)
  }

  const benchmark = page.getByRole('region', { name: 'Benchmark suite', exact: true })
  const progress = page.getByRole('region', { name: 'Investigation progress', exact: true })
  const investigation = page.getByRole('region', { name: 'Your investigation', exact: true })
  const ship = page.getByRole('button', { name: 'Ship', exact: true })
  const check = page.getByRole('button', { name: 'Check decision', exact: true })
  for (const [index, plan] of plans.entries()) {
    const queryButton = benchmark.getByRole('button', { name: `Query ${index + 1}`, exact: true })
    if (index > 0) await queryButton.click()
    await expect(queryButton).toHaveAttribute('aria-pressed', 'true')
    await completePlannedInvestigation(page, plan, { keyboard: true })
    await expect(progress).toContainText(`${index + 1} of ${lab.queryIds.length} investigations answered`)
  }

  await expect(check).toBeEnabled()
  await check.click()
  await expect(investigation.getByText(/^Decision checked for this setup\./)).toBeVisible()
  await expect(ship).toBeEnabled()

  await benchmark.getByRole('button', { name: 'Query 1', exact: true }).click()
  await expect(investigation.getByText(/^Decision checked for this setup\./)).toHaveCount(0)
  await expect(ship).toBeDisabled()
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(plans[0]!.exercise!.tasks.length)
  await benchmark.getByRole('button', { name: `Query ${lab.queryIds.length}`, exact: true }).click()
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(plans[plans.length - 1]!.exercise!.tasks.length)
  await expect(ship).toBeDisabled()
  await expect(check).toBeEnabled()
  await check.focus()
  await page.keyboard.press('Enter')
  await expect(ship).toBeEnabled()

  await chooseLabOption(page, coordinateControl.label, shiftedIndex)
  await expect(ship).toBeDisabled()
  await expect(investigation.getByText(/^Decision checked for this setup\./)).toHaveCount(0)
  await chooseLabOption(page, coordinateControl.label, alignedIndex)
  await expect(investigation.getByRole('radio', { checked: true })).toHaveCount(plans[plans.length - 1]!.exercise!.tasks.length)
  await expect(ship).toBeDisabled()
  await expect(check).toBeEnabled()
  await check.click()
  await expect(investigation.getByText(/^Decision checked for this setup\./)).toBeVisible()
  await expect(ship).toBeEnabled()
})
