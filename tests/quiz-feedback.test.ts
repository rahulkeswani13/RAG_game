import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { QuizPrompt } from '../src/design/widgets/QuizPrompt'
import { QuizSolution } from '../src/design/widgets/QuizSolution'
import type { MatchingItem } from '../src/content/schema'
import { worlds } from '../src/content'
import { isCorrect, type Response } from '../src/game/engine/scoring'
import type { QuizItem } from '../src/content/schema'

const matching: MatchingItem = {
  id: 'feedback.matching', worldId: 'rag-basics', depth: 1, kind: 'quiz', format: 'matching',
  prompt: 'Match the two jobs.', explanation: 'Retrieval finds sources; generation writes the answer.', xpBase: 10,
  pairs: [{ left: 'Retrieval', right: 'Find sources' }, { left: 'Generation', right: 'Write the answer' }],
}

describe('post-Ship quiz solutions', () => {
  it('shows the correct partner beside each wrong submitted pairing', () => {
    const html = renderToStaticMarkup(createElement(QuizPrompt, {
      item: matching, locked: true, value: { 0: 1, 1: 0 }, onChange: () => {},
    }))
    expect(html).toContain('Correct answer')
    expect(html).toContain('Your answer: ')
    const solution = html.slice(html.indexOf('<section aria-label="Correct solution"')).replace(/<[^>]+>/g, '')
    expect(solution).toContain('RetrievalYour answer: Write the answerCorrect answer: Find sources')
    expect(solution).toContain('GenerationYour answer: Find sourcesCorrect answer: Write the answer')
  })

  const cases: { id: string; value: Response; heading: string; answer: string }[] = [
    { id: 'agentic-rag.d1.q1', value: 1, heading: 'Correct answer', answer: 'Retrieve evidence, draft, check support, then search for a gap' },
    { id: 'agentic-rag.d1.q5', value: [2], heading: 'Correct answer', answer: 'A required policy source is missing' },
    { id: 'agentic-rag.d1.q6', value: [0, 1, 2, 3], heading: 'Correct order', answer: 'Retrieve the source evidence' },
    { id: 'agentic-rag.d2.q11', value: ['generate', 'retrieve', 'check grounding', 'retrieve again', 'generate final'] as unknown as Response, heading: 'Correct order', answer: 'retrieve again' },
    { id: 'chunking.d2.q11', value: [1, 2], heading: 'Correct answer', answer: 'cold' },
    { id: 'context-eng.d3.q11', value: 0, heading: 'Correct answer', answer: 'Pro includes a custom domain.' },
    { id: 'context-eng.d3.q12', value: 'B', heading: 'Correct answer', answer: 'A custom domain is listed for Enterprise, not Pro.' },
    { id: 'eval-metrics.d2.q11', value: { 0: 1, 1: 0, 2: 1, 3: 0 }, heading: 'Correct answer', answer: 'Gold set' },
    { id: 'eval-metrics.d3.q11', value: 0, heading: 'Correct answer', answer: '75' },
    { id: 'query-rewrite.d2.q11', value: 'slow??', heading: 'One valid rewrite', answer: 'refund processing time' },
    { id: 'embeddings.d2.q11', value: { 0: { gx: 0, gy: 0 }, 1: { gx: 0, gy: 0 }, 2: { gx: 0, gy: 0 } }, heading: 'Example valid arrangement', answer: 'Refund policy' },
  ]
  function itemFor(id: string): QuizItem {
    const item = worlds.flatMap((world) => world.items).find((candidate) => candidate.id === id)
    if (!item || item.kind !== 'quiz') throw new Error(`Missing quiz ${id}`)
    return item
  }
  function render(item: QuizItem, value: Response, locked: boolean, spoil = true): string {
    return renderToStaticMarkup(createElement(QuizPrompt, { item, value, locked, spoil, onChange: () => {} }))
  }
  for (const example of cases) {
    it(`reveals the solution to ${example.id} after a wrong submission`, () => {
      const item = itemFor(example.id)
      expect(isCorrect(item, example.value)).toBe(false)
      const html = render(item, example.value, true)
      expect(html).toContain(example.heading)
      expect(html).toContain(example.answer)
    })
  }
  for (const item of [matching, ...cases.map((example) => itemFor(example.id))]) {
    it(`keeps new ${item.format} solutions hidden before Ship and in Screen mode`, () => {
      const example = cases.find((candidate) => candidate.id === item.id)
      const value = example?.value ?? { 0: 1, 1: 0 }
      for (const html of [render(item, value, false), render(item, value, true, false)]) {
        expect(html).not.toMatch(/Correct answer|Correct order|One valid rewrite|Example valid arrangement|aria-label="Correct solution"/)
      }
    })
  }

  for (const item of worlds.flatMap((world) => world.items)) {
    if (item.kind !== 'quiz' || (item.format !== 'querylab' && item.format !== 'scatter')) continue
    it(`renders an example accepted by the real grader for ${item.id}`, () => {
      const html = renderToStaticMarkup(createElement(QuizSolution, { item, value: null }))
      if (item.format === 'querylab') {
        const text = html.replace(/<[^>]+>/g, '')
        const query = text.split('One valid rewrite')[1]!.split('Other wording')[0]!
        expect(isCorrect(item, query)).toBe(true)
      } else {
        const positions = [...html.matchAll(/aria-label="([^"]+): column (\d+), row (\d+)"/g)]
        const response = Object.fromEntries(item.chips.map((chip, index) => {
          const position = positions.find((match) => match[1] === chip.label)
          if (!position) throw new Error(`Example omits ${chip.label}`)
          return [index, { gx: Number(position[2]) - 1, gy: Number(position[3]) - 1 }]
        }))
        expect(isCorrect(item, response)).toBe(true)
      }
    })
  }
})
