import type {
  LlmGenerationRequest,
  LlmProvider,
  LlmProviderName,
} from './types.ts'

export interface ProviderOptions {
  provider?: LlmProviderName
  model?: string
  apiKey?: string
  baseUrl?: string
  fetchImpl?: typeof fetch
}

export class LlmProviderError extends Error {
  readonly status: number | undefined
  readonly retryAfterMs: number | undefined

  constructor(message: string, options: { status?: number; retryAfterMs?: number } = {}) {
    super(message)
    this.name = 'LlmProviderError'
    this.status = options.status
    this.retryAfterMs = options.retryAfterMs
  }
}

export function createLlmProviderFromEnv(
  options: ProviderOptions = {},
  environment: NodeJS.ProcessEnv = process.env,
): LlmProvider {
  const providerName = options.provider ?? parseEnvironmentProvider(environment.LLM_PROVIDER) ?? inferProvider(environment)
  const fetchImpl = options.fetchImpl ?? fetch
  const model = options.model ?? modelFromEnv(providerName, environment)

  if (providerName === 'gemini') {
    const apiKey = options.apiKey ?? environment.GEMINI_API_KEY
    if (!apiKey) throw new Error('GEMINI_API_KEY is required for the Gemini provider')
    return new GeminiProvider(model, apiKey, fetchImpl)
  }
  if (providerName === 'openai') {
    const apiKey = options.apiKey ?? environment.OPENAI_API_KEY
    if (!apiKey) throw new Error('OPENAI_API_KEY is required for the OpenAI provider')
    return new OpenAiProvider(model, apiKey, options.baseUrl ?? environment.OPENAI_BASE_URL, fetchImpl)
  }
  return new OllamaProvider(
    model,
    options.baseUrl ?? environment.OLLAMA_BASE_URL ?? 'http://127.0.0.1:11434',
    fetchImpl,
  )
}

export function modelFromEnv(provider: LlmProviderName, environment: NodeJS.ProcessEnv): string {
  if (provider === 'gemini') return environment.GEMINI_MODEL ?? 'gemini-2.5-flash'
  if (provider === 'openai') return environment.OPENAI_MODEL ?? 'gpt-4o-mini'
  return environment.OLLAMA_MODEL ?? 'gemma4:latest'
}

function inferProvider(environment: NodeJS.ProcessEnv): LlmProviderName {
  if (environment.GEMINI_API_KEY) return 'gemini'
  if (environment.OPENAI_API_KEY) return 'openai'
  throw new Error('An external LLM provider and API key are required; no local-model fallback is allowed')
}

function parseEnvironmentProvider(value: string | undefined): LlmProviderName | undefined {
  if (value === undefined) return undefined
  if (value === 'gemini' || value === 'openai' || value === 'ollama') return value
  throw new Error('LLM_PROVIDER must be gemini, openai, or ollama')
}

class GeminiProvider implements LlmProvider {
  readonly name = 'gemini' as const

  constructor(
    readonly model: string,
    private readonly apiKey: string,
    private readonly fetchImpl: typeof fetch,
  ) {}

  async generate(request: LlmGenerationRequest): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`
    const response = await this.fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: request.systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: request.userPrompt }] }],
        generationConfig: {
          temperature: request.temperature,
          maxOutputTokens: request.maxOutputTokens ?? 1200,
          ...(request.format === 'json' ? { responseMimeType: 'application/json' } : {}),
        },
      }),
    })
    const payload = await readJsonResponse(response)
    if (!response.ok) throw providerResponseError(response, payload)
    const candidate = objectValue(payload).candidates
    const content = Array.isArray(candidate) ? objectValue(candidate[0]).content : undefined
    const parts = objectValue(content).parts
    const text = Array.isArray(parts)
      ? parts.map((part) => stringValue(objectValue(part).text)).filter(Boolean).join('')
      : ''
    if (!text) throw new LlmProviderError('Gemini returned no text candidate')
    return text
  }
}

class OpenAiProvider implements LlmProvider {
  readonly name = 'openai' as const
  private readonly endpoint: string

  constructor(
    readonly model: string,
    private readonly apiKey: string,
    baseUrl: string | undefined,
    private readonly fetchImpl: typeof fetch,
  ) {
    this.endpoint = `${(baseUrl ?? 'https://api.openai.com/v1').replace(/\/+$/, '')}/chat/completions`
  }

  async generate(request: LlmGenerationRequest): Promise<string> {
    const response = await this.fetchImpl(this.endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: request.systemPrompt },
          { role: 'user', content: request.userPrompt },
        ],
        temperature: request.temperature,
        max_tokens: request.maxOutputTokens ?? 1200,
      }),
    })
    const payload = await readJsonResponse(response)
    if (!response.ok) throw providerResponseError(response, payload)
    const choices = objectValue(payload).choices
    const message = Array.isArray(choices) ? objectValue(choices[0]).message : undefined
    const text = stringValue(objectValue(message).content)
    if (!text) throw new LlmProviderError('OpenAI returned no text choice')
    return text
  }
}

class OllamaProvider implements LlmProvider {
  readonly name = 'ollama' as const
  private readonly endpoint: string

  constructor(
    readonly model: string,
    baseUrl: string,
    private readonly fetchImpl: typeof fetch,
  ) {
    this.endpoint = `${baseUrl.replace(/\/+$/, '')}/api/chat`
  }

  async generate(request: LlmGenerationRequest): Promise<string> {
    const response = await this.fetchImpl(this.endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        stream: false,
        ...(request.format ? { format: request.format } : {}),
        messages: [
          { role: 'system', content: request.systemPrompt },
          { role: 'user', content: request.userPrompt },
        ],
        options: {
          temperature: request.temperature,
          num_predict: request.maxOutputTokens ?? 1200,
        },
      }),
    })
    const payload = await readJsonResponse(response)
    if (!response.ok) {
      if (response.status === 400 && ollamaDoesNotSupportChat(payload)) return this.generateCompletion(request)
      throw providerResponseError(response, payload)
    }
    const message = objectValue(payload).message
    const text = stringValue(objectValue(message).content)
    if (!text) throw new LlmProviderError('Ollama returned no message content')
    return text
  }

  private async generateCompletion(request: LlmGenerationRequest): Promise<string> {
    const url = `${this.endpoint.slice(0, -'/api/chat'.length)}/api/generate`
    const response = await this.fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        system: request.systemPrompt,
        prompt: request.userPrompt,
        stream: false,
        ...(request.format ? { format: request.format } : {}),
        options: {
          temperature: request.temperature,
          num_predict: request.maxOutputTokens ?? 1200,
        },
      }),
    })
    const payload = await readJsonResponse(response)
    if (!response.ok) throw providerResponseError(response, payload)
    const text = stringValue(objectValue(payload).response)
    if (!text) throw new LlmProviderError('Ollama returned no completion text')
    return text
  }
}

export interface RequestGate {
  acquire(): Promise<void>
}

export function cappedRequestsPerMinute(provider: LlmProviderName, requested: number): number {
  return provider === 'gemini' ? Math.min(requested, 15) : requested
}

export function createRequestGate(
  requestsPerMinute: number,
  options: { now?: () => number; sleep?: (ms: number) => Promise<void> } = {},
): RequestGate {
  if (!Number.isFinite(requestsPerMinute) || requestsPerMinute <= 0) {
    throw new Error('Requests per minute must be a positive number')
  }
  const now = options.now ?? Date.now
  const sleep = options.sleep ?? delay
  const intervalMs = Math.ceil(60_000 / requestsPerMinute)
  let nextSlotAt = 0

  return {
    async acquire() {
      const current = now()
      const slot = Math.max(current, nextSlotAt)
      nextSlotAt = slot + intervalMs
      const waitMs = slot - current
      if (waitMs > 0) await sleep(waitMs)
    },
  }
}

export async function generateWithRetry(
  provider: LlmProvider,
  request: LlmGenerationRequest,
  options: {
    requestsPerMinute: number
    maxRetries?: number
    baseBackoffMs?: number
    requestGate?: RequestGate
    sleep?: (ms: number) => Promise<void>
    random?: () => number
  },
): Promise<{ text: string; retries: number }> {
  const maxRetries = options.maxRetries ?? 5
  const baseBackoffMs = options.baseBackoffMs ?? 1000
  const sleep = options.sleep ?? delay
  const random = options.random ?? Math.random
  const gate = options.requestGate ?? createRequestGate(cappedRequestsPerMinute(provider.name, options.requestsPerMinute), { sleep })

  for (let retry = 0; ; retry += 1) {
    await gate.acquire()
    try {
      return { text: await provider.generate(request), retries: retry }
    } catch (error: unknown) {
      if (retry >= maxRetries || !isRetryable(error)) throw error
      const serverDelay = error instanceof LlmProviderError ? error.retryAfterMs : undefined
      const exponential = Math.min(60_000, baseBackoffMs * 2 ** retry)
      const jittered = exponential * (0.8 + random() * 0.4)
      await sleep(serverDelay ?? Math.ceil(jittered))
    }
  }
}

async function readJsonResponse(response: Response): Promise<unknown> {
  try {
    return await response.json() as unknown
  } catch {
    return {}
  }
}

function providerResponseError(response: Response, payload: unknown): LlmProviderError {
  const retryAfter = response.headers.get('retry-after')
  const retryAfterMs = retryAfter === null ? undefined : retryAfterMilliseconds(retryAfter)
  const error = objectValue(payload).error
  const code = typeof objectValue(error).code === 'number' ? objectValue(error).code : response.status
  return new LlmProviderError(`LLM provider returned HTTP ${code}`, {
    status: response.status,
    retryAfterMs,
  })
}

function ollamaDoesNotSupportChat(payload: unknown): boolean {
  const error = objectValue(payload).error
  return typeof error === 'string' && /does not support chat/i.test(error)
}

function retryAfterMilliseconds(value: string): number | undefined {
  const seconds = Number(value)
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds * 1000))
  const dateMs = Date.parse(value)
  return Number.isNaN(dateMs) ? undefined : Math.max(0, dateMs - Date.now())
}

function isRetryable(error: unknown): boolean {
  if (error instanceof LlmProviderError) {
    return error.status === 429 || (error.status !== undefined && error.status >= 500)
  }
  return error instanceof TypeError
}

function objectValue(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
