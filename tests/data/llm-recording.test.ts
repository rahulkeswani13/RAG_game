import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { applyClaimReview, annotateClaims } from '../../scripts/data/llm/claims.ts'
import { cacheFilePath, cacheKey, readCache, writeCache } from '../../scripts/data/llm/cache.ts'
import { parseDocument } from '../../scripts/data/llm/corpus.ts'
import { cappedRequestsPerMinute, createLlmProviderFromEnv, createRequestGate, generateWithRetry, LlmProviderError } from '../../scripts/data/llm/provider.ts'
import { buildPrompt } from '../../scripts/data/llm/prompts.ts'
import { countClosedBookHallucinations, createContextOrderPlan, createRecordPlan, pruneUnplannedBaselineRecords, selectHallucinationRetryStage, selectMissingBaselineRequests, selectRequestsRecordedByProvider, shouldPruneUnplannedBaselineRecords } from '../../scripts/data/llm/recording.ts'
import type { ClaimAnnotation, ClaimsFile, LlmProvider, QueryRecord, RecordedAnswer } from '../../scripts/data/llm/types.ts'

function corpusDoc(
  id: string,
  title: string,
  body: string,
  extra: Record<string, string> = {},
) {
  const fields = {
    id,
    title: JSON.stringify(title),
    type: 'policy',
    version: 'v1',
    updatedAt: '2026-08-01',
    acl: 'public',
    ...extra,
  }
  const markdown = ['---', ...Object.entries(fields).map(([key, value]) => `${key}: ${value}`), '---', body].join('\n')
  return parseDocument(markdown, `${id}.md`)
}

const query: QueryRecord = {
  id: 'q-payout',
  text: 'When do creator payouts arrive?',
  type: 'semantic',
  userRole: 'public',
  goldDocIds: ['payout-v3'],
  goldAnchors: ['Payouts land by the fifth business day.'],
}

const payoutDocument = corpusDoc(
  'payout-v3', 'Creator payout schedule', 'Payouts land by the fifth business day.', { version: 'v3', supersedes: 'payout-v2' },
)
const staleDocument = corpusDoc(
  'payout-v2', 'Creator payout schedule', 'Payouts land by the tenth business day.', { version: 'v2', updatedAt: '2025-01-01' },
)

function answerRecord(overrides: Partial<RecordedAnswer> = {}): RecordedAnswer {
  return {
    id: 'closed_book:q-payout:baseline',
    task: 'closed_book',
    queryId: 'q-payout',
    input: { query: query.text },
    output: { text: 'Payouts arrive monthly.' },
    provenance: {
      provider: 'ollama', model: 'gemma4:latest', date: '2026-09-25T12:00:00.000Z',
      promptTemplateId: 'closed-book-answer-v1', temperature: 0.4, attempt: 'baseline',
    },
    ...overrides,
  }
}

describe('LLM recording providers', () => {
  it('caps Gemini requests at the provided 15 RPM limit', () => {
    expect(cappedRequestsPerMinute('gemini', 30)).toBe(15)
    expect(cappedRequestsPerMinute('gemini', 10)).toBe(10)
    expect(cappedRequestsPerMinute('openai', 30)).toBe(30)
  })

  it('does not silently choose a local model when no API key is configured', () => {
    expect(() => createLlmProviderFromEnv({}, {})).toThrow(/API key|provider/i)
  })

  it('uses Gemini configuration only in the Node provider', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async (input, init) => {
      expect(String(input)).toContain('models/gemini-test:generateContent')
      expect(String(input)).toContain('key=secret-test-key')
      const payload = JSON.parse(String(init?.body)) as Record<string, unknown>
      expect(payload.systemInstruction).toEqual({ parts: [{ text: 'system' }] })
      expect(payload.generationConfig).toMatchObject({ responseMimeType: 'application/json' })
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'actual output' }] } }] }), { status: 200 })
    })
    const provider = createLlmProviderFromEnv({
      provider: 'gemini', model: 'gemini-test', apiKey: 'secret-test-key', fetchImpl,
    }, {})

    await expect(provider.generate({ systemPrompt: 'system', userPrompt: 'question', temperature: 0.2, format: 'json' })).resolves.toBe('actual output')
    expect(provider.name).toBe('gemini')
  })

  it('falls back to Ollama generate only when the model rejects chat mode', async () => {
    const fetchImpl = vi.fn<typeof fetch>()
      .mockImplementationOnce(async (_input, init) => {
        const payload = JSON.parse(String(init?.body)) as Record<string, unknown>
        expect(payload.format).toBe('json')
        return new Response(JSON.stringify({ error: '"gemma4:latest" does not support chat' }), { status: 400 })
      })
      .mockImplementationOnce(async (input, init) => {
        expect(String(input)).toBe('http://ollama.test/api/generate')
        const payload = JSON.parse(String(init?.body)) as Record<string, unknown>
        expect(payload.system).toBe('system')
        expect(payload.prompt).toBe('question')
        expect(payload.format).toBe('json')
        return new Response(JSON.stringify({ response: 'actual completion' }), { status: 200 })
      })
    const provider = createLlmProviderFromEnv({
      provider: 'ollama', model: 'gemma4:latest', baseUrl: 'http://ollama.test', fetchImpl,
    }, {})

    await expect(provider.generate({ systemPrompt: 'system', userPrompt: 'question', temperature: 0.2, format: 'json' })).resolves.toBe('actual completion')
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })

  it('retries rate limits with backoff and returns the retry count', async () => {
    let calls = 0
    const provider: LlmProvider = {
      name: 'ollama', model: 'gemma4:latest',
      async generate() {
        calls += 1
        if (calls === 1) throw new LlmProviderError('rate limited', { status: 429, retryAfterMs: 250 })
        return 'second response'
      },
    }
    const sleeps: number[] = []
    const response = await generateWithRetry(provider, {
      systemPrompt: 's', userPrompt: 'u', temperature: 0.4,
    }, {
      requestsPerMinute: 60,
      requestGate: { async acquire() {} },
      sleep: async (ms) => { sleeps.push(ms) },
    })

    expect(response).toEqual({ text: 'second response', retries: 1 })
    expect(sleeps).toEqual([250])
  })

  it('spaces requests according to the configured RPM', async () => {
    let now = 10_000
    const sleeps: number[] = []
    const gate = createRequestGate(30, {
      now: () => now,
      sleep: async (ms) => { sleeps.push(ms); now += ms },
    })
    await gate.acquire()
    await gate.acquire()
    expect(sleeps).toEqual([2000])
  })
})

describe('record cache and plan', () => {
  it('puts exact query literals in the rewrite request', () => {
    const prompt = buildPrompt('rewrite', { query: 'I have 520 followers after 100 days and 12 posts; when is RATE-429-B cleared?' }, 'Brackenpost')
    expect(prompt.templateId).toBe('query-rewrite-v3')
    expect(prompt.userPrompt).toContain('520, 100, 12, RATE-429-B')
  })
  it('prunes obsolete records only during a full recording pass', () => {
    expect(shouldPruneUnplannedBaselineRecords(144, 0, undefined)).toBe(true)
    expect(shouldPruneUnplannedBaselineRecords(144, 110, 1)).toBe(false)
    expect(shouldPruneUnplannedBaselineRecords(144, 0, 12)).toBe(false)
  })

  it('drops orphaned baseline variants when the current corpus changes the recording plan', () => {
    const planned = [{ task: 'grounded_bad' as const, queryId: 'q-payout', variantId: 'stale:payout-v2', input: { query: query.text } }]
    const current = answerRecord({ id: 'grounded_bad:q-payout:stale:payout-v2:baseline', task: 'grounded_bad' })
    const orphan = answerRecord({ id: 'grounded_bad:q-payout:stale:old-doc:baseline', task: 'grounded_bad' })
    const retry = answerRecord({ id: 'closed_book:q-payout:higher_temperature', provenance: { ...answerRecord().provenance, attempt: 'higher_temperature' } })

    expect(pruneUnplannedBaselineRecords([current, orphan, retry], planned)).toEqual([current, retry])
  })

  it('hashes generation requests stably and resumes from per-request cache files', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'rag-llm-cache-'))
    try {
      const identity = {
        provider: 'ollama' as const,
        model: 'gemma4:latest',
        task: 'closed_book',
        queryId: query.id,
        promptTemplateId: 'closed-book-answer-v1',
        temperature: 0.4,
        attempt: 'baseline',
        generationRequest: { systemPrompt: 'a', userPrompt: 'b', temperature: 0.4 },
      }
      const reordered = {
        generationRequest: identity.generationRequest,
        attempt: identity.attempt,
        temperature: identity.temperature,
        promptTemplateId: identity.promptTemplateId,
        queryId: identity.queryId,
        task: identity.task,
        model: identity.model,
        provider: identity.provider,
      }
      const key = cacheKey(identity)
      expect(cacheKey(reordered)).toBe(key)
      const record = answerRecord()
      const path = cacheFilePath(directory, key)
      await writeCache(path, key, record)
      await expect(readCache(path, key)).resolves.toEqual(record)
      await expect(readCache(path, 'wrong-key')).resolves.toBeUndefined()
      const written = JSON.parse(await readFile(path, 'utf8')) as { cacheKey: string }
      expect(written.cacheKey).toBe(key)
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })

  it('plans closed-book, grounded, stale, restricted, rewrite, HyDE, multi-query and multi-hop records', () => {
    const eligibility = corpusDoc('eligibility', 'Creator eligibility', 'Creators need 1,000 followers.')
    const restricted = corpusDoc('restricted-roadmap', 'Internal roadmap', 'Roadmap details.', { acl: 'restricted' })
    const junk = corpusDoc('api-webhooks', 'API webhook events', 'Webhook event names do not discuss creator payouts.', { type: 'api' })
    const queries: QueryRecord[] = [
      query,
      {
        ...query,
        id: 'q-multi-hop',
        text: 'Can I join and when will the money arrive?',
        type: 'multi-hop',
        goldDocIds: ['payout-v3', 'eligibility'],
        goldAnchors: ['Payouts land by the fifth business day.', 'Creators need 1,000 followers.'],
      },
      { ...query, id: 'q-no-answer', text: 'Can I schedule a post?', type: 'unanswerable', goldDocIds: [], goldAnchors: [] },
    ]
    const plan = createRecordPlan(queries, [payoutDocument, staleDocument, eligibility, restricted, junk], {
      closedBookCount: 2, groundedGoodCount: 2, groundedBadCount: 3,
      rewriteCount: 1, hydeCount: 1, multiQueryCount: 1, multiHopCount: 1,
    })
    expect(plan.filter((request) => request.task === 'closed_book')).toHaveLength(2)
    expect(plan.filter((request) => request.task === 'grounded_good')).toHaveLength(2)
    const badKinds = new Set(plan.filter((request) => request.task === 'grounded_bad').map((request) => request.input.badContextType))
    expect(badKinds).toEqual(new Set(['stale', 'junk', 'restricted']))
    expect(plan.some((request) => request.task === 'rewrite')).toBe(true)
    expect(plan.some((request) => request.task === 'hyde')).toBe(true)
    expect(plan.some((request) => request.task === 'multi_query')).toBe(true)
    expect(plan.some((request) => request.task === 'multi_hop')).toBe(true)
  })

  it('plans three grounded outputs with the same real documents in distinct recorded orders', () => {
    const q075: QueryRecord = { ...query, id: 'q-075', text: 'When are approved balances sent?', goldDocIds: ['creator-eligibility-v3', 'creator-payout-schedule-v3'] }
    const eligibility = corpusDoc('creator-eligibility-v3', 'Creator eligibility', 'An account qualifies after 500 followers.')
    const schedule = corpusDoc('creator-payout-schedule-v3', 'Payout schedule', 'Approved balances are sent on the 15th.')
    const policy = corpusDoc('creator-payout-policy-v3', 'Payout policy', 'Use the separate payout-schedule article for timing.')
    const plan = createContextOrderPlan([q075], [eligibility, schedule, policy], ['q-075'])
    expect(plan).toHaveLength(3)
    expect(plan.map((request) => request.input.contextOrderVariant)).toEqual(['eligibility_first', 'schedule_first', 'policy_first'])
    expect(plan.map((request) => request.input.context?.map(({ docId }) => docId))).toEqual([
      ['creator-eligibility-v3', 'creator-payout-schedule-v3', 'creator-payout-policy-v3'],
      ['creator-payout-schedule-v3', 'creator-eligibility-v3', 'creator-payout-policy-v3'],
      ['creator-payout-policy-v3', 'creator-eligibility-v3', 'creator-payout-schedule-v3'],
    ])
    expect(new Set(plan.map((request) => request.variantId)).size).toBe(3)
  })

  it('marks a context stale only when a gold document supersedes it', () => {
    const unrelatedVersion = corpusDoc('unrelated-v1', 'Unrelated version 1', 'Version 1 covered a different product.')
    const current = corpusDoc('current', 'Current answer', 'The current answer is here.', { version: 'v2' })
    const withoutPredecessor: QueryRecord = {
      ...query, goldDocIds: ['current'], goldAnchors: ['The current answer is here.'],
    }
    const plan = createRecordPlan([withoutPredecessor], [current, unrelatedVersion], {
      closedBookCount: 0, groundedGoodCount: 0, groundedBadCount: 2,
      rewriteCount: 0, hydeCount: 0, multiQueryCount: 0, multiHopCount: 0,
    })
    expect(plan.filter((request) => request.input.badContextType === 'stale')).toHaveLength(0)
  })

  it('selects only newly planned baseline recordings after a corpus change', () => {
    const old = answerRecord({ id: 'grounded_bad:q-payout:stale:unrelated-v1:baseline', task: 'grounded_bad' })
    const existing = answerRecord({ id: 'grounded_bad:q-payout:junk:other:baseline', task: 'grounded_bad' })
    const planned = [
      { task: 'grounded_bad' as const, queryId: 'q-payout', variantId: 'stale:payout-v2', input: { query: query.text } },
      { task: 'grounded_bad' as const, queryId: 'q-payout', variantId: 'junk:other', input: { query: query.text } },
    ]
    expect(selectMissingBaselineRequests(planned, [old, existing])).toEqual([planned[0]])
  })

  it('selects only planned recordings made by the provider being replaced', () => {
    const ollama = answerRecord({ id: 'closed_book:q-payout:baseline' })
    const gemini = answerRecord({ id: 'grounded_good:q-payout:baseline', task: 'grounded_good', provenance: { ...ollama.provenance, provider: 'gemini' } })
    const plan = [
      { task: 'closed_book' as const, queryId: 'q-payout', input: { query: query.text } },
      { task: 'grounded_good' as const, queryId: 'q-payout', input: { query: query.text } },
      { task: 'rewrite' as const, queryId: 'q-payout', input: { query: query.text } },
    ]
    expect(selectRequestsRecordedByProvider(plan, [ollama, gemini], 'ollama')).toEqual([plan[0]])
  })
})

describe('claim review queue', () => {
  it('uses only supplied context for a grounded answer first pass', async () => {
    const supplied = corpusDoc('other', 'Other policy', 'The other policy covers exports.')
    const context = { docId: supplied.id, title: supplied.title, text: supplied.text, version: supplied.version, updatedAt: supplied.updatedAt, acl: supplied.acl }
    const record = answerRecord({ task: 'grounded_bad', input: { query: query.text, context: [context] } })
    let prompt = ''
    const provider: LlmProvider = { name: 'ollama', model: 'test', async generate(request) {
      prompt = request.userPrompt
      return JSON.stringify({ claims: [{ claim: 'Payouts arrive monthly.', label: 'unsupported', reason: 'No schedule.', suggestedSupportAnchor: null, suggestedConfidentUnsupported: true }] })
    } }
    await annotateClaims([record], [query], [supplied, payoutDocument], { provider, requestsPerMinute: 60, sleep: async () => {} })
    expect(prompt).toContain('The other policy covers exports.')
    expect(prompt).not.toContain('Payouts land by the fifth business day.')
  })

  it('retries malformed first-pass JSON and reuses the validated result on resume', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'rag-claim-cache-'))
    let calls = 0
    const provider: LlmProvider = {
      name: 'ollama', model: 'qwen2.5:3b',
      async generate() {
        calls += 1
        return calls === 1
          ? '{"claims":['
          : JSON.stringify({ claims: [{ claim: 'Payouts arrive monthly.', label: 'unsupported', reason: 'The timing is not supported.', suggestedSupportAnchor: null, suggestedConfidentUnsupported: true }] })
      },
    }
    try {
      const options = { provider, requestsPerMinute: 60, sleep: async () => {}, cacheDirectory: directory }
      const first = await annotateClaims([answerRecord()], [query], [payoutDocument], options)
      const resumed = await annotateClaims([answerRecord()], [query], [payoutDocument], options)
      expect(first.reviewQueue.records[0]?.claims).toHaveLength(1)
      expect(resumed.reviewQueue.records[0]?.claims).toHaveLength(1)
      expect(calls).toBe(2)
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })

  it('keeps first-pass labels pending for implementing-AI verification', async () => {
    const provider: LlmProvider = {
      name: 'ollama', model: 'gemma4:latest',
      async generate() {
        return JSON.stringify({ claims: [{
          claim: 'Payouts arrive monthly.', label: 'unsupported', reason: 'The evidence gives a different schedule.',
          suggestedSupportAnchor: 'Payouts land by the fifth business day.',
          suggestedConfidentUnsupported: true,
        }] })
      },
    }
    const bundle = await annotateClaims([answerRecord()], [query], [payoutDocument], {
      provider, requestsPerMinute: 60, sleep: async () => {}, now: () => new Date('2026-09-25T00:00:00.000Z'),
    })

    const candidate = bundle.claims.records[0]?.claims[0]
    expect(candidate?.firstPassLabel).toBe('unsupported')
    expect(candidate?.verificationStatus).toBe('needs_review')
    expect(candidate?.verifiedLabel).toBeNull()
    expect(candidate?.supportAnchor).toBeNull()
    expect(candidate?.confidentUnsupported).toBeNull()
    expect(bundle.reviewQueue.records[0]?.evidence[0]?.text).toContain('Payouts land by the fifth business day.')
    expect(bundle.reviewQueue.records[0]?.evidence[0]?.role).toBe('reference_truth')
    expect(bundle.reviewQueue.records[0]?.claims[0]?.suggestedSupportAnchor).toBe('Payouts land by the fifth business day.')
  })

  it('applies only a manually verified label with an exact evidence anchor', () => {
    const record = answerRecord()
    const review = {
      schemaVersion: 1 as const,
      generatedAt: '2026-09-25T00:00:00.000Z',
      records: [{
        recordId: record.id, task: 'closed_book' as const, queryId: query.id,
        question: query.text, answer: record.output.text, modelContext: [],
        evidence: [{ docId: payoutDocument.id, title: payoutDocument.title, text: payoutDocument.text, version: payoutDocument.version, updatedAt: payoutDocument.updatedAt, acl: payoutDocument.acl, role: 'reference_truth' as const }],
        claims: [{
          id: `${record.id}:claim-1`, claim: 'Payouts arrive monthly.', firstPassLabel: 'unsupported' as const,
          firstPassReason: 'Different cadence.', suggestedSupportAnchor: 'Payouts land by the fifth business day.',
          suggestedConfidentUnsupported: true,
          verifiedLabel: 'contradicted' as const, supportAnchor: 'Payouts land by the fifth business day.',
          verificationReason: 'The answer says monthly; the policy gives a different date.',
          confidentUnsupported: true,
        }],
      }],
    }
    const verified = applyClaimReview(review, [payoutDocument], '2026-09-25T01:00:00.000Z')
    expect(verified.records[0]?.claims[0]?.verificationStatus).toBe('verified')
    expect(verified.records[0]?.claims[0]?.verificationMethod).toBe('implementing_ai')
    expect(() => applyClaimReview({
      ...review,
      records: [{ ...review.records[0]!, claims: [{ ...review.records[0]!.claims[0]!, supportAnchor: 'invented anchor' }] }],
    }, [payoutDocument])).toThrow('exact supportAnchor')
  })

  it('checks grounded claim anchors against supplied context, including document metadata', () => {
    const record = answerRecord({ id: 'grounded_bad:q-payout:junk:other:baseline', task: 'grounded_bad' })
    const supplied = corpusDoc('other', 'Unrelated record', 'No payout schedule appears here.')
    const context = { docId: supplied.id, title: supplied.title, text: supplied.text, version: supplied.version, updatedAt: supplied.updatedAt, acl: supplied.acl }
    const claim = {
      id: `${record.id}:claim-1`, claim: 'The supplied record is other.', firstPassLabel: 'unsupported' as const,
      firstPassReason: 'First pass.', suggestedSupportAnchor: null, suggestedConfidentUnsupported: false,
      verifiedLabel: 'supported' as const, supportAnchor: supplied.id,
      verificationReason: 'The document id was supplied in the prompt.', confidentUnsupported: false,
    }
    const review = {
      schemaVersion: 1 as const, generatedAt: '2026-09-25T00:00:00.000Z',
      records: [{ recordId: record.id, task: record.task, queryId: query.id, question: query.text,
        answer: record.output.text, modelContext: [context],
        evidence: [{ ...context, role: 'model_context' as const }, { docId: payoutDocument.id, title: payoutDocument.title, text: payoutDocument.text, version: payoutDocument.version, updatedAt: payoutDocument.updatedAt, acl: payoutDocument.acl, role: 'reference_truth' as const }],
        claims: [claim],
      }],
    }
    expect(applyClaimReview(review, [supplied, payoutDocument]).records[0]?.claims[0]?.verificationStatus).toBe('verified')
    expect(() => applyClaimReview({ ...review, records: [{ ...review.records[0]!, claims: [{ ...claim, supportAnchor: 'Payouts land by the fifth business day.' }] }] }, [supplied, payoutDocument])).toThrow('exact supportAnchor')
  })

  it('counts distinct selected answers and excludes uncertain unsupported claims', () => {
    const baseline = answerRecord({ id: 'baseline:q1', queryId: 'q1' })
    const retry = answerRecord({
      id: 'higher:q1', queryId: 'q1',
      provenance: { ...answerRecord().provenance, attempt: 'higher_temperature' },
    })
    const second = answerRecord({ id: 'baseline:q2', queryId: 'q2' })
    const third = answerRecord({ id: 'baseline:q3', queryId: 'q3' })
    const claims: ClaimsFile = {
      schemaVersion: 1,
      generatedAt: '2026-09-25T00:00:00.000Z',
      records: [
        { recordId: baseline.id, task: 'closed_book', queryId: 'q1', claims: [verifiedClaim(baseline.id, 'q1', true)] },
        { recordId: retry.id, task: 'closed_book', queryId: 'q1', claims: [verifiedClaim(retry.id, 'q1', false)] },
        { recordId: second.id, task: 'closed_book', queryId: 'q2', claims: [verifiedClaim(second.id, 'q2', true)] },
        { recordId: third.id, task: 'closed_book', queryId: 'q3', claims: [verifiedClaim(third.id, 'q3', false, 'unsupported')] },
      ],
    }
    expect(countClosedBookHallucinations(claims, [baseline, retry, second, third])).toEqual({
      totalQueries: 3, unsupportedQueryIds: ['q2'],
    })
    expect(selectHallucinationRetryStage(claims, [baseline, retry, second, third], 15)).toBe('higher_temperature')
  })

  it('advances to a fallback model after every closed-book query has a reviewed high-temperature retry', () => {
    const baseline = answerRecord({ id: 'baseline:q1', queryId: 'q1' })
    const retry = answerRecord({
      id: 'higher:q1', queryId: 'q1',
      provenance: { ...baseline.provenance, attempt: 'higher_temperature' },
    })
    const claims: ClaimsFile = {
      schemaVersion: 1,
      generatedAt: '2026-09-25T00:00:00.000Z',
      records: [
        { recordId: baseline.id, task: 'closed_book', queryId: 'q1', claims: [verifiedClaim(baseline.id, 'q1', false)] },
        { recordId: retry.id, task: 'closed_book', queryId: 'q1', claims: [verifiedClaim(retry.id, 'q1', false)] },
      ],
    }
    expect(selectHallucinationRetryStage(claims, [baseline, retry], 15)).toBe('fallback_model')
  })
})

describe('secret boundary', () => {
  it('does not expose the Gemini key name anywhere in src', async () => {
    const sourceFiles = await filesUnder(resolve('src'))
    const sources = await Promise.all(sourceFiles.filter((path) => /\.(?:ts|tsx|js|jsx|json)$/.test(path))
      .map((path) => readFile(path, 'utf8')))
    expect(sources.join('\n')).not.toContain('GEMINI_API_KEY')
  })
})

async function filesUnder(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(path) : [path]
  }))
  return nested.flat()
}

function verifiedClaim(
  recordId: string,
  queryId: string,
  confidentUnsupported: boolean,
  verifiedLabel: ClaimAnnotation['verifiedLabel'] = 'contradicted',
): ClaimAnnotation {
  return {
    id: `${recordId}:claim-1`,
    recordId,
    queryId,
    claim: 'The answer makes a factual statement.',
    firstPassLabel: 'unsupported',
    firstPassReason: 'Provisional label.',
    suggestedSupportAnchor: null,
    suggestedConfidentUnsupported: true,
    verifiedLabel,
    supportAnchor: verifiedLabel === 'unsupported' ? null : 'Exact corpus anchor.',
    verificationReason: 'Manually verified against the evidence.',
    confidentUnsupported,
    verificationStatus: 'verified',
    verificationMethod: 'implementing_ai',
  }
}
