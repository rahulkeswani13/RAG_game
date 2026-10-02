import { access, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { applyClaimReview, annotateClaims } from './llm/claims.ts'
import { readDocuments, readQueries } from './llm/corpus.ts'
import { createLlmProviderFromEnv } from './llm/provider.ts'
import type { ClaimReviewFile, ClaimsFile, RecordedAnswersFile } from './llm/types.ts'

interface Options {
  applyReview: boolean
  rpm: number
  provider?: 'gemini' | 'openai' | 'ollama'
  model?: string
  baseUrl?: string
  corpusDirectory: string
  answersPath: string
  claimsPath: string
  reviewPath: string
  cacheDirectory: string
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  await loadLocalEnv(resolve('.env.local'))
  const documents = await readDocuments(resolve(options.corpusDirectory, 'docs'))

  if (options.applyReview) {
    const review = await readReviewFile(options.reviewPath)
    const claims = applyClaimReview(review, documents)
    await writeJson(options.claimsPath, claims)
    const pending = countPending(claims)
    console.log(`Applied review: ${claims.records.length} records, ${pending} claims still pending.`)
    return
  }

  const [queries, answers] = await Promise.all([
    readQueries(resolve(options.corpusDirectory, 'queries.json')),
    readRecordedAnswers(options.answersPath),
  ])
  const provider = createLlmProviderFromEnv({
    ...(options.provider ? { provider: options.provider } : {}),
    ...(options.model ? { model: options.model } : {}),
    ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}),
  })
  const output = await annotateClaims(answers.records, queries, documents, {
    provider,
    requestsPerMinute: options.rpm,
    cacheDirectory: options.cacheDirectory,
    onProgress: (done, total, recordId) => console.log(`${done}/${total} first-pass ${recordId}`),
  })
  const previous = await readClaimsIfPresent(options.claimsPath)
  const claims = preserveVerifiedClaims(output.claims, previous)
  const previousReview = await readReviewIfPresent(options.reviewPath)
  const reviewQueue = preserveReviewEntries(output.reviewQueue, previousReview, claims)
  await Promise.all([
    writeJson(options.claimsPath, claims),
    writeJson(options.reviewPath, reviewQueue),
  ])
  const totalClaims = claims.records.reduce((sum, record) => sum + record.claims.length, 0)
  console.log(`Wrote ${totalClaims} first-pass claims for implementing-AI review to ${options.reviewPath}.`)
  console.log(`No first-pass label is treated as verified; complete the review fields and run with --apply-review.`)
}

function parseArgs(args: string[]): Options {
  const value = (flag: string): string | undefined => {
    const index = args.indexOf(flag)
    if (index < 0) return undefined
    const next = args[index + 1]
    if (!next || next.startsWith('--')) throw new Error(`${flag} requires a value`)
    return next
  }
  const providerValue = value('--provider')
  if (providerValue && !['gemini', 'openai', 'ollama'].includes(providerValue)) {
    throw new Error('--provider must be gemini, openai, or ollama')
  }
  const rpmValue = value('--rpm')
  const rpm = rpmValue === undefined ? 15 : Number(rpmValue)
  if (!Number.isFinite(rpm) || rpm <= 0) throw new Error('--rpm must be a positive number')
  const corpusDirectory = resolve(value('--corpus-dir') ?? 'corpus')
  return {
    applyReview: args.includes('--apply-review'),
    rpm,
    ...(providerValue ? { provider: providerValue as Options['provider'] } : {}),
    ...(value('--model') ? { model: value('--model') } : {}),
    ...(value('--base-url') ? { baseUrl: value('--base-url') } : {}),
    corpusDirectory,
    answersPath: resolve(value('--answers') ?? resolve(corpusDirectory, 'recorded-answers.json')),
    claimsPath: resolve(value('--claims') ?? resolve(corpusDirectory, 'claims.json')),
    reviewPath: resolve(value('--review') ?? resolve(corpusDirectory, 'claims-review.json')),
    cacheDirectory: resolve(value('--cache-dir') ?? resolve(corpusDirectory, '.cache/claims')),
  }
}

async function readRecordedAnswers(path: string): Promise<RecordedAnswersFile> {
  const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
  if (typeof parsed !== 'object' || parsed === null || !('schemaVersion' in parsed) || parsed.schemaVersion !== 1 || !('records' in parsed) || !Array.isArray(parsed.records)) {
    throw new Error(`${path} is not a schemaVersion 1 recorded-answers file`)
  }
  return parsed as RecordedAnswersFile
}

async function readReviewFile(path: string): Promise<ClaimReviewFile> {
  const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
  if (typeof parsed !== 'object' || parsed === null || !('schemaVersion' in parsed) || parsed.schemaVersion !== 1 || !('records' in parsed) || !Array.isArray(parsed.records)) {
    throw new Error(`${path} is not a schemaVersion 1 claim review file`)
  }
  return parsed as ClaimReviewFile
}

async function readClaimsIfPresent(path: string): Promise<ClaimsFile | undefined> {
  try {
    await access(path)
  } catch {
    return undefined
  }
  const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
  if (typeof parsed !== 'object' || parsed === null || !('schemaVersion' in parsed) || parsed.schemaVersion !== 1 || !('records' in parsed) || !Array.isArray(parsed.records)) {
    return undefined
  }
  return parsed as ClaimsFile
}

async function readReviewIfPresent(path: string): Promise<ClaimReviewFile | undefined> {
  try {
    await access(path)
  } catch {
    return undefined
  }
  const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
  if (typeof parsed !== 'object' || parsed === null || !('schemaVersion' in parsed) || parsed.schemaVersion !== 1 || !('records' in parsed) || !Array.isArray(parsed.records)) {
    return undefined
  }
  return parsed as ClaimReviewFile
}

function preserveVerifiedClaims(current: ClaimsFile, previous: ClaimsFile | undefined): ClaimsFile {
  if (!previous) return current
  const previousById = new Map(previous.records.flatMap((record) => record.claims.map((claim) => [claim.id, claim] as const)))
  return {
    ...current,
    records: current.records.map((record) => ({
      ...record,
      claims: record.claims.map((claim) => {
        const old = previousById.get(claim.id)
        return old?.verificationStatus === 'verified' && old.claim === claim.claim ? old : claim
      }),
    })),
  }
}

function preserveReviewEntries(
  current: ClaimReviewFile,
  previous: ClaimReviewFile | undefined,
  claims: ClaimsFile,
): ClaimReviewFile {
  const oldEntries = new Map(previous?.records.flatMap((record) => record.claims.map((claim) => [claim.id, claim] as const)) ?? [])
  const verifiedEntries = new Map(claims.records.flatMap((record) => record.claims
    .filter((claim) => claim.verificationStatus === 'verified')
    .map((claim) => [claim.id, claim] as const)))
  return {
    ...current,
    records: current.records.map((record) => ({
      ...record,
      claims: record.claims.map((claim) => {
        const existing = verifiedEntries.get(claim.id) ?? oldEntries.get(claim.id)
        return existing?.claim === claim.claim
          ? { ...claim, verifiedLabel: existing.verifiedLabel, supportAnchor: existing.supportAnchor, verificationReason: existing.verificationReason }
          : claim
      }),
    })),
  }
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
}

function countPending(claims: ClaimsFile): number {
  return claims.records.flatMap((record) => record.claims).filter((claim) => claim.verificationStatus !== 'verified').length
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

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/'))) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Claim annotation failed')
    process.exitCode = 1
  })
}
