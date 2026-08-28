import { expect, test } from '@playwright/test'
import { findPassingParams, paramLabFor } from '../../src/game/engine/params'

async function setRange(page: import('@playwright/test').Page, label: string, value: number) {
  const el = page.getByLabel(label)
  await el.evaluate((input, v) => {
    const node = input as HTMLInputElement
    const proto = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')
    proto?.set?.call(node, String(v))
    node.dispatchEvent(new Event('input', { bubbles: true }))
    node.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}

test('param lab is gated until goals are met, then advances', async ({ page }) => {
  await page.goto('/world/chunking/learn/1')

  for (let i = 0; i < 6; i++) {
    if (await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) break
    const btn = page.getByRole('button', { name: /I've got it|Continue|To the scenario/ })
    if (await btn.isEnabled().catch(() => false)) await btn.click()
  }
  await expect(page.getByText(/tune the pipeline/i)).toBeVisible()

  const continueBtn = page.getByRole('button', { name: /To the scenario/ })
  await expect(continueBtn).toBeDisabled()

  const goals = paramLabFor('chunking', 1)
  expect(goals).toBeTruthy()
  const hit = findPassingParams(goals!)
  expect(hit).toBeTruthy()

  await setRange(page, 'chunk size in characters', hit!.chunkSize)
  await setRange(page, 'top k passages retrieved', hit!.topK)
  const rerank = page.getByLabel('toggle reranker')
  const checked = await rerank.isChecked()
  if (checked !== hit!.rerank) await rerank.click()

  await expect(continueBtn).toBeEnabled()
  await continueBtn.click()
  await expect(page.getByText(/scenario challenge/i).first()).toBeVisible({ timeout: 5000 })
})
