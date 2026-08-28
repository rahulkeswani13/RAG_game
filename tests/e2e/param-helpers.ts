import type { Page } from '@playwright/test'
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

/** Drive the ParamLab sliders to a known-passing triple so Continue unlocks. */
export async function meetParamLab(page: Page, worldId: string, depth: 1 | 2) {
  await page.getByText(/tune the pipeline/i).waitFor()
  const lab = paramLabFor(worldId, depth)
  if (!lab) throw new Error(`no param lab for ${worldId} d${depth}`)
  const triple = findPassingParams(lab)
  if (!triple) throw new Error(`no passing triple for ${worldId} d${depth}`)
  await setRange(page, 'chunk size in characters', triple.chunkSize)
  await setRange(page, 'top k passages retrieved', triple.topK)
  const rerank = page.getByLabel('toggle reranker')
  if ((await rerank.isChecked()) !== triple.rerank) await rerank.click()
}

/** Click through explain/sandbox until the param lab or the scenario. */
export async function skipLearnPreamble(page: Page) {
  for (let i = 0; i < 8; i++) {
    if (await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) return 'paramlab'
    if (await page.getByText(/scenario challenge/i).first().isVisible().catch(() => false)) return 'scenario'
    const btn = page.getByRole('button', { name: /I've got it|Continue|To the scenario/ })
    if (await btn.isEnabled().catch(() => false)) {
      await btn.click()
      continue
    }
    break
  }
  return 'unknown'
}

/** Skip explain/sandbox, satisfy the lab gate if present, land on the scenario. */
export async function advanceLearnToScenario(page: Page, worldId: string, depth: 1 | 2) {
  const where = await skipLearnPreamble(page)
  if (where === 'paramlab' || await page.getByText(/tune the pipeline/i).isVisible().catch(() => false)) {
    await meetParamLab(page, worldId, depth)
    await page.getByRole('button', { name: /To the scenario/ }).click()
  }
}
