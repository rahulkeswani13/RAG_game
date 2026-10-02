import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { QuizPrompt } from '../src/design/widgets/QuizPrompt'
import type { McqItem, MultiItem, QuizItem } from '../src/content/schema'

const base = {
  id: 'rationale-test',
  worldId: 'rag-basics',
  depth: 1,
  kind: 'quiz',
  prompt: 'Which source supports this answer?',
  explanation: 'Use a current document as evidence.',
  xpBase: 10,
} as const

const mcq: McqItem = {
  ...base,
  format: 'mcq',
  choices: ['Correct source', 'Wrong model', 'Wrong prompt', 'Wrong guess'],
  answerIndex: 0,
  rationales: ['Source rationale.', 'Model rationale.', 'Prompt rationale.', 'Guess rationale.'],
  misconceptions: [null, 'bigger-llm-fixes-retrieval', 'prompt-replaces-retrieval', 'plausibility-is-support'],
}

const multi: MultiItem = {
  ...base,
  format: 'multi',
  choices: ['Correct first', 'Wrong second', 'Correct third', 'Wrong fourth'],
  answerIndices: [0, 2],
  rationales: ['First rationale.', 'Second rationale.', 'Third rationale.', 'Fourth rationale.'],
  misconceptions: [null, 'plausibility-is-support', null, 'prompt-replaces-retrieval'],
}

function render(item: QuizItem, value: number | number[], locked: boolean, spoil = true): string {
  return renderToStaticMarkup(createElement(QuizPrompt, {
    item,
    value,
    locked,
    spoil,
    onChange: () => undefined,
  }))
}

afterEach(() => vi.unstubAllGlobals())

describe('quiz option rationales', () => {
  it('shows the chosen and correct MCQ rationales by authored index after Ship', () => {
    vi.stubGlobal('__BUILD_SHA__', 'test')
    const html = render(mcq, 3, true)
    expect(html).toMatch(/Wrong guess<\/button><p[^>]*>Guess rationale\.<\/p>/)
    expect(html).toMatch(/Correct source<span[^>]*>Correct answer<\/span><\/button><p[^>]*>Source rationale\.<\/p>/)
    expect(html).not.toContain('Model rationale.')
    expect(html).not.toContain('Prompt rationale.')
  })

  it('shows selected and missed correct rationales for multi-select', () => {
    vi.stubGlobal('__BUILD_SHA__', 'test')
    const html = render(multi, [1, 2], true)
    expect(html).toContain('First rationale.')
    expect(html).toContain('Second rationale.')
    expect(html).toContain('Third rationale.')
    expect(html).not.toContain('Fourth rationale.')
  })

  it('keeps rationales hidden before Ship and during delayed feedback', () => {
    vi.stubGlobal('__BUILD_SHA__', 'test')
    expect(render(mcq, 3, false)).not.toContain('Guess rationale.')
    expect(render(mcq, 3, true, false)).not.toContain('Guess rationale.')
    expect(render(multi, [1, 2], true, false)).not.toContain('Second rationale.')
  })
})
