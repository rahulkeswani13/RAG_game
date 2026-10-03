import { expect, test } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'
import { getLab } from '../../src/content/labs'
import { meetRealLab } from './param-helpers'
import { correctAnswerText, freezeDailySeed } from './shuffle-helpers'

const cases = [
  ['tune', 'reranking', 5],
  ['trace', 'vector-search', 2],
  ['claimHunt', 'faithfulness', 2],
  ['rewrite', 'query-rewrite', 4],
  ['compute', 'eval-metrics', 3],
  ['order', 'context-eng', 2],
] as const

for (const mobile of [false, true]) {
  for (const [family, world, depth] of cases) {
    test(`${family} complete level with result inspection on ${mobile ? 'mobile' : 'desktop'}`, async ({ page }, testInfo) => {
      await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 })
      await page.emulateMedia({ reducedMotion: mobile ? 'reduce' : 'no-preference' })
      await freezeDailySeed(page)
      const lab = getLab(world, depth)!
      expect(lab.kind).toBe(family)
      await page.goto(`/world/${world}/play/${depth}`)
      for (const panel of getLesson(world, depth)!.panels) {
        await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
        const next = page.getByRole('button', { name: /Continue →|To the lab →/ }).first()
        await next.focus()
        await next.press('Enter')
      }
      await meetRealLab(page, world, depth)
      await expect(page.getByText(lab.successCopy, { exact: true })).toBeVisible()
      const results = family === 'compute'
        ? page.getByRole('region', { name: 'Labeled ranking for calculation' })
        : family === 'claimHunt'
          ? page.getByRole('heading', { name: 'Recorded answer', exact: true }).locator('..')
          : page.getByRole('region', { name: 'Ranked corpus results', exact: true })
      await expect(results).toBeVisible()
      if (family === 'claimHunt') {
        await expect(results.locator('article').first()).toContainText('15th')
      } else if (family !== 'compute') {
        const passage = results.locator('summary').first()
        await passage.focus()
        await passage.press('Enter')
        await expect(passage.locator('..')).toHaveAttribute('open', '')
        await expect(passage.locator('..').getByRole('paragraph').first()).toBeVisible()
        expect((await passage.locator('..').getByRole('paragraph').first().innerText()).length).toBeGreaterThan(80)
        if (family === 'order') await expect(passage.locator('..')).toContainText('Full passage retained in this search context.')
      }
      if (family === 'compute') {
        await expect(page.getByRole('region', { name: 'Labeled ranking for calculation' })).toContainText('Measured on this list')
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await results.screenshot({ path: testInfo.outputPath('inspected-results.png') })
      await page.getByRole('button', { name: 'Continue →', exact: true }).click()
      for (const suffix of ['s1', 'q1', 'q2']) {
        const answer = page.getByRole('button', { name: correctAnswerText(`${world}.d${depth}.${suffix}`), exact: true })
        await answer.focus()
        await answer.press('Enter')
        const ship = page.getByRole('button', { name: 'Ship', exact: true })
        await expect(ship).toBeEnabled()
        await ship.focus()
        await ship.press('Enter')
        const next = page.getByRole('button', { name: /Next|See results/ })
        await next.focus()
        await next.press('Enter')
      }
      await expect(page.getByText(/REFLECT/i).first()).toBeVisible()
      await expect(page.getByText('100%', { exact: true }).first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.reload()
      const saved = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
      expect(saved).toContain(lab.id)
      expect(saved).toContain(`${world}-core`)
    })
  }
}
