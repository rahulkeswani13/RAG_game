import { access, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createLlmProviderFromEnv } from './llm/provider.ts'
import { readDocuments, readQueries } from './llm/corpus.ts'
import {
  countClosedBookHallucinations,
  closedBookRetryPlan,
  createRecordPlan,
  createContextOrderPlan,
  DEFAULT_RECORD_PLAN,
  pruneUnplannedBaselineRecords,
  selectMissingBaselineRequests,
  selectRequestsRecordedByProvider,
  shouldPruneUnplannedBaselineRecords,
  runRecordingPlan,
  selectClosedBookRecords,
  selectHallucinationRetryStage,
} from './llm/recording.ts'
import type { ClaimsFile, LlmProvider, LlmProviderName, RecordedAnswer, RecordedAnswersFile } from './llm/types.ts'

interface CliOptions {
  provider?: LlmProviderName
  model?: string
  baseUrl?: string
  rpm: number
  temperature: number
  retryTemperature: number
  hallucinationThreshold: number
  offset: number
  limit?: number
  attempt: 'baseline' | 'higher_temperature' | 'fallback_model'
  retryClosedBook: boolean
  fallbackProvider?: LlmProviderName
  fallbackModel?: string
  output: string
  cacheDirectory: string
  corpusDirectory: string
  companyName: string
  dryRun: boolean
  missingOnly: boolean
  replaceProvider?: LlmProviderName
  planCounts: typeof DEFAULT_RECORD_PLAN
  contextOrderQuery?: string
}

const DEFAULT_CORPUS = resolve('corpus')
const DEFAULT_OUTPUT = resolve(DEFAULT_CORPUS, 'recorded-answers.json')
const DEFAULT_CACHE = resolve(DEFAULT_CORPUS, '.cache/llm')

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  await loadLocalEnv(resolve('.env.local'))

  const queriesPath = resolve(options.corpusDirectory, 'queries.json')
  const documentsPath = resolve(options.corpusDirectory, 'docs')
  const queryRows = await readQueries(queriesPath)
  const documents = await readDocuments(documentsPath)
  const existing = await readRecordedAnswers(options.output)

  if (options.contextOrderQuery) {
    const plan = createContextOrderPlan(queryRows, documents, [options.contextOrderQuery])
    const selected = selectMissingBaselineRequests(plan, existing.records)
    if (options.dryRun) {
      console.log(`Planned ${plan.length} real context-order requests; ${selected.length} are not recorded yet.`)
      for (const request of selected) console.log(`${request.queryId} ${request.input.contextOrderVariant} ${request.variantId}`)
      return
    }
    const provider = createLlmProviderFromEnv({
      ...(options.provider ? { provider: options.provider } : {}),
      ...(options.model ? { model: options.model } : {}),
      ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}),
    })
    console.log(`Recording ${selected.length}/${plan.length} context-order requests with ${provider.name}:${provider.model}.`)
    const generated = await runRecordingPlan(selected, {
      provider,
      cacheDirectory: options.cacheDirectory,
      companyName: options.companyName,
      temperature: options.temperature,
      requestsPerMinute: options.rpm,
      attempt: options.attempt,
      onProgress: (done, total, cacheHit, record) => {
        console.log(`${done}/${total} ${cacheHit ? 'cache' : 'recorded'} ${record.id}`)
      },
    })
    const merged = mergeRecords(existing, generated)
    await writeRecordedAnswers(options.output, merged)
    console.log(`Wrote ${generated.length} actual context-order model records to ${options.output}`)
    return
  }

  if (options.dryRun) {
    const plan = createRecordPlan(queryRows, documents, options.planCounts)
    const selectedPage = selectPage(plan, options.offset, options.limit)
    const selected = options.replaceProvider
      ? selectRequestsRecordedByProvider(selectedPage, existing.records, options.replaceProvider)
      : options.missingOnly
        ? selectMissingBaselineRequests(selectedPage, existing.records)
        : selectedPage
    console.log(`Planned ${plan.length} requests; selected ${selected.length} at offset ${options.offset}.`)
    for (const task of ['closed_book', 'grounded_good', 'grounded_bad', 'rewrite', 'hyde', 'multi_query', 'multi_hop'] as const) {
      console.log(`${task}: ${selected.filter((request) => request.task === task).length}`)
    }
    return
  }

  if (options.retryClosedBook) {
    await runHallucinationRetry(existing, options)
    return
  }

  const plan = createRecordPlan(queryRows, documents, options.planCounts)
  const selectedPage = selectPage(plan, options.offset, options.limit)
  const selected = options.replaceProvider
    ? selectRequestsRecordedByProvider(selectedPage, existing.records, options.replaceProvider)
    : options.missingOnly
      ? selectMissingBaselineRequests(selectedPage, existing.records)
      : selectedPage
  const provider = createLlmProviderFromEnv({
    ...(options.provider ? { provider: options.provider } : {}),
    ...(options.model ? { model: options.model } : {}),
    ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}),
  })
  if (options.replaceProvider === provider.name) throw new Error('The replacement provider must differ from the existing provider')
  console.log(`Recording ${selected.length}/${plan.length} planned requests with ${provider.name}:${provider.model}.`)
  const generated = await runRecordingPlan(selected, {
    provider,
    cacheDirectory: options.cacheDirectory,
    companyName: options.companyName,
    temperature: options.temperature,
    requestsPerMinute: options.rpm,
    attempt: options.attempt,
    onProgress: (done, total, cacheHit, record) => {
      console.log(`${done}/${total} ${cacheHit ? 'cache' : 'recorded'} ${record.id}`)
    },
  })
  const prior = shouldPruneUnplannedBaselineRecords(plan.length, options.offset, options.limit)
    ? pruneUnplannedBaselineRecords(existing.records, plan)
    : existing.records
  const merged = mergeRecords({ ...existing, records: prior }, generated)
  await writeRecordedAnswers(options.output, merged)
  logRecordSummary(merged)
  console.log(`Wrote ${merged.length} actual model records to ${options.output}`)
}

async function runHallucinationRetry(existing: RecordedAnswersFile, options: CliOptions): Promise<void> {
  const claimsPath = resolve(options.corpusDirectory, 'claims.json')
  const claims = await readClaimsFile(claimsPath)
  const stage = selectHallucinationRetryStage(claims, existing.records, options.hallucinationThreshold)
  if (stage === 'needs_review') {
    throw new Error(`Claim review is incomplete. Verify every closed-book claim in ${resolve(options.corpusDirectory, 'claims-review.json')} and run annotate-claims.ts --apply-review first.`)
  }
  if (stage === 'done') {
    console.log(`At least ${options.hallucinationThreshold} of ${countClosedBookHallucinations(claims, existing.records).totalQueries} selected closed-book answers contain a verified confident unsupported claim; no retry needed.`)
    return
  }
  const count = countClosedBookHallucinations(claims, existing.records)
  if (stage === 'insufficient') {
    console.log(`Only ${count.unsupportedQueryIds.length} of ${count.totalQueries} selected closed-book answers contain a verified confident unsupported claim after all retry stages.`)
    return
  }

  const closedBook = selectClosedBookRecords(existing.records)
  let provider: LlmProvider
  let attempt: 'higher_temperature' | 'fallback_model'
  let temperature = options.retryTemperature
  if (stage === 'higher_temperature') {
    const baseline = closedBook.filter((record) => !record.provenance.attempt || record.provenance.attempt === 'baseline')
    if (baseline.length === 0) throw new Error('No baseline closed-book records are available to retry')
    const plan = closedBookRetryPlan(baseline)
    provider = createLlmProviderFromEnv({
      ...(options.provider ? { provider: options.provider } : {}),
      ...(options.model ? { model: options.model } : {}),
      ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}),
    })
    console.log(`Verified ${count.unsupportedQueryIds.length}/${count.totalQueries} distinct closed-book answers with confident unsupported claims; retrying ${plan.length} baseline answers at temperature ${temperature}.`)
    await recordRetries(plan, provider, attempt = 'higher_temperature', temperature, existing, options)
    return
  }

  const highTemperature = closedBook.filter((record) => record.provenance.attempt === 'higher_temperature')
  if (highTemperature.length === 0) throw new Error('No higher-temperature closed-book records are available for the fallback stage')
  const fallbackProvider = options.fallbackProvider ?? envProviderName(process.env.LLM_HALLUCINATION_FALLBACK_PROVIDER)
  const fallbackModel = options.fallbackModel ?? process.env.LLM_HALLUCINATION_FALLBACK_MODEL
  if (!fallbackProvider || !fallbackModel) {
    throw new Error('Fewer than 15 unsupported claims remain after the higher-temperature pass. Set LLM_HALLUCINATION_FALLBACK_PROVIDER and LLM_HALLUCINATION_FALLBACK_MODEL to a smaller available model, then run annotate-claims.ts and retry.')
  }
  provider = createLlmProviderFromEnv({ provider: fallbackProvider, model: fallbackModel })
  attempt = 'fallback_model'
  const plan = closedBookRetryPlan(highTemperature)
  console.log(`Verified ${count.unsupportedQueryIds.length}/${count.totalQueries} distinct closed-book answers with confident unsupported claims after the high-temperature pass; retrying ${plan.length} with ${provider.name}:${provider.model}.`)
  temperature = options.retryTemperature
  await recordRetries(plan, provider, attempt, temperature, existing, options)
}

async function recordRetries(
  plan: ReturnType<typeof closedBookRetryPlan>,
  provider: LlmProvider,
  attempt: 'higher_temperature' | 'fallback_model',
  temperature: number,
  existing: RecordedAnswersFile,
  options: CliOptions,
): Promise<void> {
  const selected = selectPage(plan, options.offset, options.limit)
  const generated = await runRecordingPlan(selected, {
    provider,
    cacheDirectory: options.cacheDirectory,
    companyName: options.companyName,
    temperature,
    requestsPerMinute: options.rpm,
    attempt,
    onProgress: (done, total, cacheHit, record) => {
      console.log(`${done}/${total} ${cacheHit ? 'cache' : 'recorded'} ${record.id}`)
    },
  })
  const merged = mergeRecords(existing, generated)
  await writeRecordedAnswers(options.output, merged)
  logRecordSummary(merged)
  console.log(`Wrote ${merged.length} actual model records to ${options.output}`)
}

function parseArgs(args: string[]): CliOptions {
  const value = (flag: string): string | undefined => {
    const index = args.indexOf(flag)
    if (index < 0) return undefined
    const next = args[index + 1]
    if (!next || next.startsWith('--')) throw new Error(`${flag} requires a value`)
    return next
  }
  const has = (flag: string): boolean => args.includes(flag)
  const readCount = (flag: string, fallback: number): number => numberArg(value(flag), flag, fallback, 0)
  const counts = {
    closedBookCount: readCount('--closed-book-count', DEFAULT_RECORD_PLAN.closedBookCount),
    groundedGoodCount: readCount('--grounded-good-count', DEFAULT_RECORD_PLAN.groundedGoodCount),
    groundedBadCount: readCount('--grounded-bad-count', DEFAULT_RECORD_PLAN.groundedBadCount),
    rewriteCount: readCount('--rewrite-count', DEFAULT_RECORD_PLAN.rewriteCount),
    hydeCount: readCount('--hyde-count', DEFAULT_RECORD_PLAN.hydeCount),
    multiQueryCount: readCount('--multi-query-count', DEFAULT_RECORD_PLAN.multiQueryCount),
    multiHopCount: readCount('--multi-hop-count', DEFAULT_RECORD_PLAN.multiHopCount),
  }
  const limitValue = value('--limit')
  const attempt = value('--attempt') ?? 'baseline'
  if (attempt !== 'baseline' && attempt !== 'higher_temperature' && attempt !== 'fallback_model') {
    throw new Error('--attempt must be baseline, higher_temperature, or fallback_model')
  }
  const provider = parseProvider(value('--provider'))
  const fallbackProvider = parseProvider(value('--fallback-provider'))
  const replaceProvider = parseProvider(value('--replace-provider'))
  if (replaceProvider && has('--missing-only')) throw new Error('--replace-provider and --missing-only cannot be used together')
  if (has('--context-order-query') && has('--retry-closed-book')) throw new Error('--context-order-query cannot be used with --retry-closed-book')
  return {
    ...(provider ? { provider } : {}),
    ...(fallbackProvider ? { fallbackProvider } : {}),
    ...(replaceProvider ? { replaceProvider } : {}),
    ...(value('--model') ? { model: value('--model') } : {}),
    ...(value('--fallback-model') ? { fallbackModel: value('--fallback-model') } : {}),
    ...(value('--base-url') ? { baseUrl: value('--base-url') } : {}),
    rpm: numberArg(value('--rpm'), '--rpm', 15, 0.0001),
    temperature: numberArg(value('--temperature'), '--temperature', 0.4, 0, 2),
    retryTemperature: numberArg(value('--retry-temperature'), '--retry-temperature', 0.9, 0, 2),
    hallucinationThreshold: numberArg(value('--hallucination-threshold'), '--hallucination-threshold', 15, 1),
    offset: readCount('--offset', 0),
    ...(limitValue === undefined ? {} : { limit: numberArg(limitValue, '--limit', 0, 0) }),
    attempt,
    retryClosedBook: has('--retry-closed-book'),
    output: resolve(value('--output') ?? DEFAULT_OUTPUT),
    cacheDirectory: resolve(value('--cache-dir') ?? DEFAULT_CACHE),
    corpusDirectory: resolve(value('--corpus-dir') ?? DEFAULT_CORPUS),
    companyName: value('--company') ?? process.env.RAG_COMPANY_NAME ?? 'Brackenpost',
    dryRun: has('--dry-run'),
    missingOnly: has('--missing-only'),
    ...(value('--context-order-query') ? { contextOrderQuery: value('--context-order-query') } : {}),
    planCounts: counts,
  }
}

function selectPage<T>(values: readonly T[], offset: number, limit: number | undefined): T[] {
  return values.slice(offset, limit === undefined ? undefined : offset + limit)
}

async function readRecordedAnswers(path: string): Promise<RecordedAnswersFile> {
  try {
    const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
    if (!isRecordedAnswersFile(parsed)) throw new Error(`${path} has an unsupported recorded-answer schema`)
    return parsed
  } catch (error: unknown) {
    if (isMissingFile(error)) return { schemaVersion: 1, records: [] }
    throw error
  }
}

async function readClaimsFile(path: string): Promise<ClaimsFile> {
  const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
  if (!isClaimsFile(parsed)) throw new Error(`${path} is missing verified claim annotations`)
  return parsed
}

async function writeRecordedAnswers(path: string, records: RecordedAnswer[]): Promise<void> {
  await writeFile(path, `${JSON.stringify({ schemaVersion: 1, records } satisfies RecordedAnswersFile, null, 2)}\n`, 'utf8')
}

function mergeRecords(existing: RecordedAnswersFile, generated: readonly RecordedAnswer[]): RecordedAnswer[] {
  const records = new Map(existing.records.map((record) => [record.id, record]))
  for (const record of generated) records.set(record.id, record)
  return [...records.values()]
}

function logRecordSummary(records: readonly RecordedAnswer[]): void {
  const tasks = new Map<string, number>()
  const provenance = new Set<string>()
  for (const record of records) {
    tasks.set(record.task, (tasks.get(record.task) ?? 0) + 1)
    provenance.add(`${record.provenance.provider}:${record.provenance.model} (${record.provenance.date.slice(0, 10)}, ${record.provenance.attempt ?? 'baseline'}, t=${record.provenance.temperature})`)
  }
  console.log(`Task counts: ${[...tasks].map(([task, count]) => `${task}=${count}`).join(', ')}`)
  for (const source of provenance) console.log(`Provenance: ${source}`)
}

async function loadLocalEnv(path: string): Promise<void> {
  try {
    await access(path)
  } catch {
    return
  }
  const source = await readFile(path, 'utf8')
  for (const line of source.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match) continue
    const key = match[1]!
    if (process.env[key] !== undefined) continue
    let content = match[2] ?? ''
    if ((content.startsWith('"') && content.endsWith('"')) || (content.startsWith("'") && content.endsWith("'"))) {
      content = content.slice(1, -1)
    } else {
      content = content.replace(/\s+#.*$/, '').trim()
    }
    process.env[key] = content
  }
}

function numberArg(
  value: string | undefined,
  flag: string,
  fallback: number,
  minimum: number,
  maximum = Number.POSITIVE_INFINITY,
): number {
  if (value === undefined) return fallback
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < minimum || parsed > maximum) {
    throw new Error(`${flag} must be a number between ${minimum} and ${maximum}`)
  }
  return parsed
}

function parseProvider(value: string | undefined): LlmProviderName | undefined {
  if (value === undefined) return undefined
  if (value !== 'gemini' && value !== 'openai' && value !== 'ollama') {
    throw new Error(`Unsupported provider: ${value}`)
  }
  return value
}

function envProviderName(value: string | undefined): LlmProviderName | undefined {
  return parseProvider(value)
}

function isRecordedAnswersFile(value: unknown): value is RecordedAnswersFile {
  if (typeof value !== 'object' || value === null) return false
  const file = value as Record<string, unknown>
  return file.schemaVersion === 1 && Array.isArray(file.records)
}

function isClaimsFile(value: unknown): value is ClaimsFile {
  if (typeof value !== 'object' || value === null) return false
  const file = value as Record<string, unknown>
  return file.schemaVersion === 1 && Array.isArray(file.records)
}

function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT'
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/'))) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Recording failed')
    process.exitCode = 1
  })
}
