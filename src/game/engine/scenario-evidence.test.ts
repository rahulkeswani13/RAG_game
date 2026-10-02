import { describe, expect, it } from 'vitest'
import type { ScenarioItem } from '../../content/schema'
import { earlyTeachMomentTerms, missingScenarioEvidence, scenarioEvidenceView } from './scenario-evidence'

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
        why: 'Guessing does not check the policy.',
        best: false,
        evidence: {
          lines: [{ label: 'Reply', text: 'Free returns for a year.' }],
          consequence: 'The handbook stays closed.',
        },
      },
      {
        label: 'Look up the handbook',
        metrics,
        why: 'The handbook gives the current rule.',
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
        why: 'Speed does not verify the claim.',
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

  it('shows the chosen artifact after a correct Ship', () => {
    const view = scenarioEvidenceView(item(), 1, true)
    expect(view?.label).toBe('Illustrative example')
    expect(view?.inputText).toBe('What is the return window?')
    expect(view?.chosen).toEqual({
      optionLabel: 'Look up the handbook',
      lines: [
        { label: 'Page', text: 'Returns: 30 days.' },
        { label: 'Reply', text: 'Returns are 30 days.' },
      ],
      consequence: 'The reply quotes the page.',
    })
    expect(view?.better).toBeNull()
  })

  it('shows the chosen artifact and the best artifact after a wrong Ship', () => {
    const view = scenarioEvidenceView(item(), 0, true)
    expect(view?.inputText).toBe('What is the return window?')
    expect(view?.chosen).toEqual({
      optionLabel: 'Guess from memory',
      lines: [{ label: 'Reply', text: 'Free returns for a year.' }],
      consequence: 'The handbook stays closed.',
    })
    expect(view?.better).toEqual({
      optionLabel: 'Look up the handbook',
      lines: [
        { label: 'Page', text: 'Returns: 30 days.' },
        { label: 'Reply', text: 'Returns are 30 days.' },
      ],
      consequence: 'The reply quotes the page.',
    })
  })

  it('returns nothing for a missing selection or an incomplete option', () => {
    expect(scenarioEvidenceView(item(), null, true)).toBeNull()
    expect(scenarioEvidenceView(item(), 9, true)).toBeNull()
    const partial = item()
    partial.options[0] = { label: 'Guess from memory', metrics, best: false, why: 'Guessing does not check the policy.' }
    expect(scenarioEvidenceView(partial, 0, true)).toBeNull()
  })

  it('keeps the old explanation path when a scenario has no evidence', () => {
    const bare = item({
      evidence: undefined,
      options: [
        { label: 'Guess from memory', metrics, best: false, why: 'Guessing does not check the policy.' },
        { label: 'Look up the handbook', metrics, best: true, why: 'The handbook gives the current rule.' },
        { label: 'Answer faster', metrics, best: false, why: 'Speed does not verify the claim.' },
      ],
    })
    expect(scenarioEvidenceView(bare, 0, true)).toBeNull()
  })
})

describe('scenario evidence requirements', () => {
  it('requires evidence on every option in worlds 1–12', () => {
    const bare = item({ evidence: undefined, options: item().options.map(({ evidence: _e, ...option }) => option) })
    expect(missingScenarioEvidence(1, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(4, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(5, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(6, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(7, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(8, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(9, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(10, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(11, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
    expect(missingScenarioEvidence(12, bare)).toEqual([
      'missing scenario evidence',
      'option 1 missing evidence',
      'option 2 missing evidence',
      'option 3 missing evidence',
    ])
  })

  it('accepts a complete world 1–3 scenario', () => {
    expect(missingScenarioEvidence(2, item())).toEqual([])
  })

  it('rejects a wrong option whose artifact lines match the best option', () => {
    const copied = item()
    copied.options[0] = {
      ...copied.options[0]!,
      evidence: copied.options[1]!.evidence,
    }
    expect(missingScenarioEvidence(1, copied)).toEqual(['option 1 artifact lines match the best option'])
  })
})

describe('teach-moment words in evidence', () => {
  it('flags a term before that world has taught it', () => {
    expect(earlyTeachMomentTerms('rag-basics', 5, 'Use ANN here.')).toEqual(['ANN'])
    expect(earlyTeachMomentTerms('vector-search', 2, 'Use ANN here.')).toEqual(['ANN'])
    expect(earlyTeachMomentTerms('vector-search', 3, 'Use ANN here.')).toEqual([])
    expect(earlyTeachMomentTerms('vector-search', 3, 'Filter by tenant.')).toEqual(['tenant'])
    expect(earlyTeachMomentTerms('vector-search', 4, 'Filter by tenant.')).toEqual([])
    expect(earlyTeachMomentTerms('hybrid-rrf', 1, 'Fuse with RRF.')).toEqual(['RRF'])
    expect(earlyTeachMomentTerms('hybrid-rrf', 2, 'Fuse with RRF.')).toEqual([])
    expect(earlyTeachMomentTerms('rag-basics', 1, 'Open the page.')).toEqual([])
  })
})
