import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { choiceOrder } from '../src/game/engine/shuffle'
import { BucketsEditor, StagesEditor } from '../src/design/widgets/QuizEditors'

const FIXED_DATE = new Date('2026-09-15T12:00:00')
const FIXED_DAY = '2026-09-15'

afterEach(() => {
  vi.useRealTimers()
})

describe('daily structured-widget order', () => {
  it('renders bucket chips in seeded order while tagging their authored indices', () => {
    vi.useFakeTimers()
    vi.setSystemTime(FIXED_DATE)
    const item = {
      id: 'bucket-order-test',
      buckets: [{ label: 'retrieval' }, { label: 'generation' }],
      chips: [
        { label: 'retrieval one', to: 0 },
        { label: 'generation one', to: 1 },
        { label: 'retrieval two', to: 0 },
        { label: 'generation two', to: 1 },
      ],
    }
    const html = renderToStaticMarkup(createElement(BucketsEditor, {
      item,
      locked: false,
      value: null,
      onChange: () => undefined,
    }))
    const displayedOriginalIndices = [...html.matchAll(/data-chip-index="(\d+)"/g)]
      .map((match) => Number(match[1]))

    expect(displayedOriginalIndices).toEqual(choiceOrder(item.id, item.chips.length, FIXED_DAY))
    expect(displayedOriginalIndices).not.toEqual([0, 1, 2, 3])
  })

  it('gives stages a stable daily order instead of a fresh random order on mount', () => {
    vi.useFakeTimers()
    vi.setSystemTime(FIXED_DATE)
    const item = {
      id: 'stage-order-test',
      steps: ['ingest', 'embed', 'retrieve', 'generate'],
    }
    const render = () => renderToStaticMarkup(createElement(StagesEditor, {
      item,
      locked: false,
      value: null,
      onChange: () => undefined,
    }))
    const html = render()
    const displayedStages = [...html.matchAll(/data-testid="pipeline-stage"[^>]*>[\s\S]*?<span class="flex-1[^"]*">([^<]+)<\/span>/g)]
      .map((match) => match[1])

    expect(displayedStages).toEqual(
      choiceOrder(item.id, item.steps.length, FIXED_DAY).map((originalIndex) => item.steps[originalIndex]),
    )
    expect(render()).toBe(html)
  })
})
