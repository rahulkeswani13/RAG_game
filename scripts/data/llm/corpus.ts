import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CorpusDocument, ContextDocument, QueryRecord } from './types.ts'

export async function readQueries(path: string): Promise<QueryRecord[]> {
  const parsed: unknown = JSON.parse(await readFile(path, 'utf8'))
  if (!Array.isArray(parsed)) throw new Error(`${path} must contain a top-level query array`)
  return parsed.map((value, index) => parseQuery(value, `${path}[${index}]`))
}

export async function readDocuments(directory: string): Promise<CorpusDocument[]> {
  const files = (await readdir(directory)).filter((file) => file.endsWith('.md')).sort()
  const documents: CorpusDocument[] = []
  for (const file of files) {
    const path = join(directory, file)
    documents.push(parseDocument(await readFile(path, 'utf8'), path))
  }
  const ids = new Set<string>()
  for (const document of documents) {
    if (ids.has(document.id)) throw new Error(`Duplicate corpus document id: ${document.id}`)
    ids.add(document.id)
  }
  return documents
}

export function toContextDocument(document: CorpusDocument): ContextDocument {
  return {
    docId: document.id,
    title: document.title,
    text: document.text,
    version: document.version,
    updatedAt: document.updatedAt,
    acl: document.acl,
  }
}

export function parseDocument(markdown: string, path = '<memory>'): CorpusDocument {
  const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)([\s\S]*)$/)
  if (!match) throw new Error(`${path} is missing YAML front matter`)
  const metadata = parseFrontmatter(match[1] ?? '', path)
  const required = ['id', 'title', 'type', 'version', 'updatedAt', 'acl'] as const
  for (const field of required) {
    if (!metadata[field]) throw new Error(`${path} front matter is missing ${field}`)
  }
  return {
    id: metadata.id!,
    title: metadata.title!,
    type: metadata.type!,
    version: metadata.version!,
    updatedAt: metadata.updatedAt!,
    acl: metadata.acl!,
    ...(metadata.supersedes ? { supersedes: metadata.supersedes } : {}),
    text: (match[2] ?? '').trim(),
    path,
  }
}

function parseQuery(value: unknown, source: string): QueryRecord {
  if (typeof value !== 'object' || value === null) throw new Error(`${source} must be an object`)
  const query = value as Record<string, unknown>
  const id = stringField(query.id, `${source}.id`)
  const text = stringField(query.text, `${source}.text`)
  const queryType = stringField(query.type, `${source}.type`)
  if (!['keyword', 'semantic', 'multi-hop', 'unanswerable', 'acl'].includes(queryType)) {
    throw new Error(`${source}.type is not a supported query type: ${queryType}`)
  }
  const goldDocIds = stringArray(query.goldDocIds, `${source}.goldDocIds`)
  const goldAnchors = stringArray(query.goldAnchors, `${source}.goldAnchors`)
  if (goldAnchors.length !== 0 && goldAnchors.length !== goldDocIds.length) {
    throw new Error(`${source} goldAnchors must align with goldDocIds`)
  }
  return {
    id,
    text,
    type: queryType as QueryRecord['type'],
    userRole: stringField(query.userRole, `${source}.userRole`),
    goldDocIds,
    goldAnchors,
  }
}

function parseFrontmatter(source: string, path: string): Record<string, string> {
  const metadata: Record<string, string> = {}
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const match = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/)
    if (!match) throw new Error(`${path} has unsupported front matter line: ${line}`)
    const [, key, rawValue] = match
    metadata[key!] = parseScalar(rawValue ?? '')
  }
  return metadata
}

function parseScalar(rawValue: string): string {
  const value = rawValue.trim()
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(value)
      return typeof parsed === 'string' ? parsed : value.slice(1, -1)
    } catch {
      return value.slice(1, -1)
    }
  }
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replaceAll("''", "'")
  return value
}

function stringField(value: unknown, source: string): string {
  if (typeof value !== 'string' || value.length === 0) throw new Error(`${source} must be a non-empty string`)
  return value
}

function stringArray(value: unknown, source: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new Error(`${source} must be an array of strings`)
  }
  return value as string[]
}
