import { describe, expect, it } from 'vitest'
import { itemSchema } from './schema'

const metrics = { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 }

function scenario(extra: Record<string, unknown> = {}) {
  const raw = {
    id: 'rag-basics.d1.s1',
    worldId: 'rag-basics',
    depth: 1,
    kind: 'scenario',
    prompt: 'The assistant invented a policy that does not exist.',
    situation: 'A customer asks about returns. The handbook was never opened.',
    options: [
      { label: 'Guess', metrics, best: false },
      { label: 'Look up the page', metrics, best: true },
      { label: 'Answer faster', metrics, best: false },
    ],
    explanation: 'Look up first, then write.',
    xpBase: 20,
    ...extra,
  }
  const options = raw.options as Array<Record<string, unknown>>
  return {
    ...raw,
    options: options.map((option) => ({
      ...option,
      why: 'The choice changes whether the claim has a checked source.',
      ...(option.best ? {} : { misconception: 'prompt-replaces-retrieval' }),
    })),
  }
}

describe('scenario evidence schema', () => {
  it('keeps scenario and option evidence when present', () => {
    const parsed = itemSchema.parse(
      scenario({
        evidence: {
          kind: 'source-answer',
          inputLabel: 'Question',
          inputText: 'What is the return window?',
        },
        options: [
          {
            label: 'Guess',
            metrics,
            best: false,
            evidence: {
              lines: [{ label: 'Reply', text: 'Free returns for a year.' }],
              consequence: 'The handbook stays closed.',
            },
          },
          {
            label: 'Look up the page',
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
      }),
    )
    expect(parsed.kind).toBe('scenario')
    if (parsed.kind !== 'scenario') return
    expect(parsed.evidence?.kind).toBe('source-answer')
    expect(parsed.options[1]?.evidence?.lines).toHaveLength(2)
    expect(parsed.options[1]?.evidence?.consequence).toBe('The reply quotes the page.')
  })

  it('rejects an empty artifact line', () => {
    const result = itemSchema.safeParse(
      scenario({
        evidence: {
          kind: 'chunk-split',
          inputLabel: 'Page',
          inputText: 'Refunds are allowed for 14 days.',
        },
        options: [
          {
            label: 'Guess',
            metrics,
            best: false,
            evidence: { lines: [{ label: 'Piece', text: '   ' }], consequence: 'Nothing usable was stored.' },
          },
          {
            label: 'Look up the page',
            metrics,
            best: true,
            evidence: { lines: [{ label: 'Piece', text: '14 days.' }], consequence: 'The window stays with the rule.' },
          },
          {
            label: 'Answer faster',
            metrics,
            best: false,
            evidence: { lines: [{ label: 'Piece', text: 'days' }], consequence: 'A lone word cannot answer.' },
          },
        ],
      }),
    )
    expect(result.success).toBe(false)
  })

  it('accepts claim-support, scorecard, context-pack, and step-trace', () => {
    for (const kind of ['claim-support', 'scorecard', 'context-pack', 'step-trace']) {
      const parsed = itemSchema.parse(
        scenario({
          evidence: { kind, inputLabel: 'Ask', inputText: 'Where is the exception?' },
          options: [
            {
              label: 'Guess',
              metrics,
              best: false,
              evidence: {
                lines: [{ label: 'Claim', text: 'Free for a year.' }],
                consequence: 'The span does not say that.',
              },
            },
            {
              label: 'Cite the span',
              metrics,
              best: true,
              evidence: {
                lines: [
                  { label: 'Claim', text: '30 days.' },
                  { label: 'Span', text: 'Returns: 30 days.' },
                ],
                consequence: 'The span states the claim.',
              },
            },
            {
              label: 'Skip the page',
              metrics,
              best: false,
              evidence: {
                lines: [{ label: 'Claim', text: 'No span checked.' }],
                consequence: 'The claim was never checked.',
              },
            },
          ],
        }),
      )
      expect(parsed.kind).toBe('scenario')
      if (parsed.kind !== 'scenario') return
      expect(parsed.evidence?.kind).toBe(kind)
    }
  })

  it('still parses a scenario with no evidence', () => {
    const parsed = itemSchema.parse(scenario())
    expect(parsed.kind).toBe('scenario')
    if (parsed.kind !== 'scenario') return
    expect(parsed.evidence).toBeUndefined()
    expect(parsed.options[0]?.evidence).toBeUndefined()
  })
})
