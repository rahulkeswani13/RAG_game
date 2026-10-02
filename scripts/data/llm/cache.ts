import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { CachedGeneration, LlmGenerationRequest, LlmProviderName, RecordedAnswer } from './types.ts'

export interface CacheIdentity {
  provider: LlmProviderName
  model: string
  task: string
  queryId: string
  promptTemplateId: string
  temperature: number
  attempt: string
  generationRequest: LlmGenerationRequest
}

export function cacheKey(identity: CacheIdentity): string {
  return createHash('sha256').update(stableStringify(identity)).digest('hex')
}

export function cacheFilePath(cacheDirectory: string, key: string): string {
  return join(cacheDirectory, `${key}.json`)
}

export async function readCache(path: string, expectedKey: string): Promise<RecordedAnswer | undefined> {
  try {
    const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
    if (!isCachedGeneration(parsed) || parsed.cacheKey !== expectedKey) return undefined
    return parsed.record
  } catch {
    return undefined
  }
}

export async function writeCache(path: string, key: string, record: RecordedAnswer): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  const temporaryPath = `${path}.${process.pid}.${Date.now()}.tmp`
  await writeFile(temporaryPath, `${JSON.stringify({ cacheKey: key, record } satisfies CachedGeneration, null, 2)}\n`, 'utf8')
  await rename(temporaryPath, path)
}

export async function cachedRecord(
  cacheDirectory: string,
  identity: CacheIdentity,
): Promise<{ key: string; path: string; record?: RecordedAnswer }> {
  const key = cacheKey(identity)
  const path = cacheFilePath(cacheDirectory, key)
  return { key, path, record: await readCache(path, key) }
}

function isCachedGeneration(value: unknown): value is CachedGeneration {
  if (typeof value !== 'object' || value === null) return false
  const cache = value as Record<string, unknown>
  if (typeof cache.cacheKey !== 'string' || typeof cache.record !== 'object' || cache.record === null) return false
  const record = cache.record as Record<string, unknown>
  return typeof record.id === 'string' && typeof record.task === 'string' && typeof record.queryId === 'string'
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) => left.localeCompare(right))
    return `{${entries.map(([key, entryValue]) => `${JSON.stringify(key)}:${stableStringify(entryValue)}`).join(',')}}`
  }
  return JSON.stringify(value)
}
