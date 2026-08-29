import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { findPassingParams, paramLabFor } from '../../src/game/engine/params'

export async function setRange(page: Page, label: string, value: number) {
  const el = page.getByLabel(label)
  await el.evaluate((input, v) => {
    const node = input as HTMLInputElement
    const proto = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')
    proto?.set?.call(node, String(v))
    node.dispatchEvent(new Event('input', { bubbles: true }))
    node.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}

/** Drive the ParamLab sliders to a known-passing config so Ship unlocks. */
export async function meetParamLab(page: Page, worldId: string, depth: number) {
  await page.getByText(/tune the pipeline/i).waitFor()
  const lab = paramLabFor(worldId, depth)
  if (!lab) throw new Error(`no param lab for ${worldId} d${depth}`)
  const hit = findPassingParams(lab)
  if (!hit) throw new Error(`no passing config for ${worldId} d${depth}`)
  await setRange(page, 'chunk size in characters', hit.chunkSize)
  await setRange(page, 'top k passages retrieved', hit.topK)
  await setRange(page, 'chunk overlap percent', hit.overlap)
  await setRange(page, 'hybrid lexical mix', hit.hybrid)
  const rerank = page.getByLabel('toggle reranker')
  if ((await rerank.isChecked()) !== hit.rerank) await rerank.click()
}

/** Click through sandbox/explain until the param lab or the scenario. */
export async function skipLearnPreamble(page: Page) {
  for (let i = 0; i < 8; i++) {
    if (await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) return 'paramlab'
    if (await page.getByText(/scenario challenge/i).first().isVisible().catch(() => false)) return 'scenario'
    const btn = page.getByRole('button', { name: /Continue|To the scenario|I've got it/ })
    if (await btn.isEnabled().catch(() => false)) {
      await btn.click()
      continue
    }
    break
  }
  return 'unknown'
}

/** Skip optional sandbox, Ship the lab if present, Continue through explain panels to the scenario. */
export async function advanceLearnToScenario(page: Page, worldId: string, depth: number) {
  const where = await skipLearnPreamble(page)
  if (where === 'paramlab' || await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) {
    await meetParamLab(page, worldId, depth)
    const ship = page.getByRole('button', { name: /^Ship$/ })
    await expect(ship).toBeEnabled({ timeout: 5000 })
    await ship.click()
  }
  for (let i = 0; i < 6; i++) {
    if (await page.getByText(/scenario challenge/i).first().isVisible().catch(() => false)) return
    const btn = page.getByRole('button', { name: /Continue →|To the scenario →/ })
    if (await btn.isVisible().catch(() => false) && await btn.isEnabled().catch(() => false)) {
      await btn.click()
      continue
    }
    break
  }
}
