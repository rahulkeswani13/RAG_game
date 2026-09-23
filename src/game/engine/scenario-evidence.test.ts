import { describe, expect, it } from 'vitest'
import type { ScenarioItem } from '../../content/schema'
import { missingScenarioEvidence, scenarioEvidenceView } from './scenario-evidence'

const metrics = { recallAtK: 0.1, faithfulness: 0.1, latencyMs: 0, costUsdPer1k: 0 }

function item(partial: Partial<ScenarioItem> = {}): ScenarioItem {
  return {
    id: 'rag-basics.d1.s1',
    worldId: 'rag-basics',
    depth: 1,
    kind: 'scenario',
    prompt: 'The assistant invented a policy that does not exist.',
    situation: 'A customer asks about returns. The handbook was never opened.',
    explanation: 'Look up first, then write.',
    xpBase: 20,
    evidence: {
      kind: 'source-answer',
      inputLabel: 'Question',
      inputText: 'What is the return window?',
    },
    options: [
      {
        label: 'Guess from memory',
        metrics,
        best: false,
        evidence: {
          lines: [{ label: 'Reply', text: 'Free returns for a year.' }],
          consequence: 'The handbook stays closed.',
        },
      },
      {
        label: 'Look up the handbook',
        metrics,
        best: true,
        evidence: {
          lines: [
            { label: 'Page', text: 'Returns: 30 days.' },
            { label: 'Reply', text: 'Returns are 30 days.' },
          ],
          consequence: 'The reply quotes the page.',
        },
      },
      {
        label: 'Answer faster',
        metrics,
        best: false,
        evidence: {
          lines: [{ label: 'Reply', text: 'Free returns for a year.' }],
          consequence: 'A faster guess is still a guess.',
        },
      },
    ],
    ...partial,
  }
}

describe('scenario evidence after Ship', () => {
  it('shows nothing before Ship', () => {
    expect(scenarioEvidenceView(item(), 0, false)).toBeNull()
  })

  it('shows the selected artifact after a correct Ship', () => {
    const view = scenarioEvidenceView(item(), 1, true)
    expect(view?.label).toBe('Illustrative example')
    expect(view?.lines.map((line) => line.text)).toEqual(['Returns: 30 days.', 'Returns are 30 days.'])
    expect(view?.consequence).toBe('The reply quotes the page.')
    expect(view?.comparison).toBeNull()
  })

  it('adds only the best option label and consequence after a wrong Ship', () => {
    const view = scenarioEvidenceView(item(), 0, true)
    expect(view?.lines).toEqual([{ label: 'Reply', text: 'Free returns for a year.' }])
    expect(view?.consequence).toBe('The handbook stays closed.')
    expect(view?.comparison).toEqual({
      optionLabel: 'Look up the handbook',
      consequence: 'The reply quotes the page.',
    })
  })

  it('keeps the old explanation path when a scenario has no evidence', () => {
    const bare = item({
      evidence: undefined,
      options: [
        { label: 'Guess from memory', metrics, best: false },
        { label: 'Look up the handbook', metrics, best: true },
        { label: 'Answer faster', metrics, best: false },
      ],
    })
    expect(scenarioEvidenceView(bare, 0, true)).toBeNull()
  })
})

describe('scenario evidence requirements', () => {
  it('requires evidence on every option in worlds 1–3', () => {
    const bare = item({ evidence: undefined, options: item().options.map(({ evidence: _e, ...option }) => option) })
    expect(missingScenarioEvidence(1, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(4, bare)).toEqual([])
  })

  it('accepts a complete world 1–3 scenario', () => {
    expect(missingScenarioEvidence(2, item())).toEqual([])
  })
})
