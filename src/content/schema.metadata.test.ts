import { describe, expect, it } from 'vitest'
import { itemSchema, lessonPanelSchema } from './schema'

const metrics = { recallAtK: 0, faithfulness: 0, latencyMs: 0, costUsdPer1k: 0 }

describe('Phase 2 content metadata', () => {
  it('preserves parallel rationales and controlled misconception tags', () => {
    const parsed = itemSchema.parse({
      id: 'rag-basics.d1.q1', worldId: 'rag-basics', depth: 1, kind: 'quiz', format: 'mcq',
      prompt: 'Which change gives an answer a source to check?',
      explanation: 'Retrieval supplies source text before generation writes the answer.',
      xpBase: 10, choices: ['Retrieve a document', 'Use a larger model', 'Lower temperature'], answerIndex: 0,
      rationales: [
        'The retrieved document supplies a checkable source.',
        'Model size does not retrieve a missing document.',
        'Temperature does not add missing source text.',
      ],
      misconceptions: [null, 'bigger-llm-fixes-retrieval', 'plausibility-is-support'],
    })
    expect(parsed.kind).toBe('quiz')
    if (parsed.kind !== 'quiz' || parsed.format !== 'mcq') return
    expect(parsed.rationales).toHaveLength(3)
    expect(parsed.misconceptions?.[1]).toBe('bigger-llm-fixes-retrieval')
  })

  it('rejects mismatched rationale arrays and unknown tags', () => {
    const base = {
      id: 'rag-basics.d1.q1', worldId: 'rag-basics', depth: 1, kind: 'quiz', format: 'mcq',
      prompt: 'Which change gives an answer a source to check?',
      explanation: 'Retrieval supplies source text before generation writes the answer.',
      xpBase: 10, choices: ['Retrieve a document', 'Use a larger model', 'Lower temperature'], answerIndex: 0,
    }
    expect(itemSchema.safeParse({ ...base, rationales: ['Only one.'] }).success).toBe(false)
    expect(itemSchema.safeParse({ ...base, misconceptions: [null, 'made-up-tag', 'plausibility-is-support'] }).success).toBe(false)
  })

  it('requires complete quiz metadata with null only on correct choices', () => {
    const base = {
      id: 'rag-basics.d1.q1', worldId: 'rag-basics', depth: 1, kind: 'quiz', format: 'mcq',
      prompt: 'Which change gives an answer a source to check?',
      explanation: 'Retrieval supplies source text before generation writes the answer.',
      xpBase: 10, choices: ['Retrieve a document', 'Use a larger model', 'Lower temperature'], answerIndex: 0,
    }
    const rationales = ['Retrieval supplies a source.', 'Model size does not retrieve it.', 'Temperature does not retrieve it.']
    expect(itemSchema.safeParse(base).success).toBe(false)
    expect(itemSchema.safeParse({ ...base, rationales }).success).toBe(false)
    expect(itemSchema.safeParse({ ...base, rationales, misconceptions: ['prompt-replaces-retrieval', null, null] }).success).toBe(false)
  })

  it('requires scenario why and wrong-option tags plus panel sources', () => {
    const scenario = {
      id: 'rag-basics.d1.s1', worldId: 'rag-basics', depth: 1, kind: 'scenario',
      prompt: 'A bot answers without opening its handbook.',
      situation: 'The support policy is in a handbook that the bot can retrieve.',
      explanation: 'Retrieving the handbook grounds the response in the current policy.', xpBase: 10,
      options: [
        { label: 'Retrieve the policy', metrics, best: true },
        { label: 'Use a larger model', metrics },
        { label: 'Lower temperature', metrics },
      ],
    }
    expect(itemSchema.safeParse(scenario).success).toBe(false)
    expect(itemSchema.safeParse({ ...scenario, options: scenario.options.map((option) => ({ ...option, why: 'This action changes the available evidence.' })) }).success).toBe(false)
    expect(lessonPanelSchema.safeParse({ title: 'Find the current policy', body: 'Retrieval looks up a current source before generation answers.' }).success).toBe(false)
  })

  it('preserves scenario why and panel sources', () => {
    const parsed = itemSchema.parse({
      id: 'rag-basics.d1.s1', worldId: 'rag-basics', depth: 1, kind: 'scenario',
      prompt: 'A bot answers without opening its handbook.',
      situation: 'The support policy is in a handbook that the bot can retrieve.',
      explanation: 'Retrieving the handbook grounds the response in the current policy.', xpBase: 10,
      options: [
        { label: 'Retrieve the policy', metrics, best: true, why: 'The current policy can support the answer.' },
        { label: 'Use a larger model', metrics, why: 'A larger model still lacks the current policy.', misconception: 'bigger-llm-fixes-retrieval' },
        { label: 'Lower temperature', metrics, why: 'Temperature does not supply the missing policy.', misconception: 'plausibility-is-support' },
      ],
    })
    expect(parsed.kind).toBe('scenario')
    if (parsed.kind !== 'scenario') return
    expect(parsed.options[1]?.why).toContain('current policy')

    const panel = lessonPanelSchema.parse({
      title: 'Find the current policy', body: 'Retrieval looks up a current source before generation answers.',
      sources: [{ title: 'Retrieval-Augmented Generation', url: 'https://arxiv.org/abs/2005.11401' }],
    })
    expect(panel.sources?.[0]?.url).toBe('https://arxiv.org/abs/2005.11401')
  })
})
