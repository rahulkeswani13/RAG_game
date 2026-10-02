import { describe, expect, it } from 'vitest'
import { reportAnswer, reportIssueUrl } from './report'

describe('reportIssueUrl', () => {
  it('prefills a content report with item context and build SHA', () => {
    const url = new URL(reportIssueUrl({
      id: 'rag-basics.d2.q3', worldId: 'rag-basics', depth: 2,
      answer: 'Retrieve the current policy', sha: 'abc123def456',
    }))
    expect(url.origin + url.pathname).toBe('https://github.com/rahulkeswani13/RAG_game/issues/new')
    expect(url.searchParams.get('labels')).toBe('content-report')
    expect(url.searchParams.get('title')).toContain('rag-basics.d2.q3')
    expect(url.searchParams.get('body')).toContain('World: rag-basics')
    expect(url.searchParams.get('body')).toContain('Depth: 2')
    expect(url.searchParams.get('body')).toContain('Answer picked: Retrieve the current policy')
    expect(url.searchParams.get('body')).toContain('Build: abc123def456')
  })
})

describe('reportAnswer', () => {
  it('uses the picked choice text for a scenario', () => {
    expect(reportAnswer({ kind: 'scenario', options: [{ label: 'Search first' }, { label: 'Guess' }] }, 1)).toBe('Guess')
  })

  it('uses the picked choice text for a multiple-choice quiz', () => {
    expect(reportAnswer({ kind: 'quiz', format: 'mcq', choices: ['Search first', 'Guess'] }, 0)).toBe('Search first')
  })

  it('includes all selected texts for multi-select', () => {
    expect(reportAnswer({ kind: 'quiz', format: 'multi', choices: ['A', 'B', 'C'] }, [0, 2])).toBe('A; C')
  })
})
