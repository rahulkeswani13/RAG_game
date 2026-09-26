export type VerifiedClaimLabel = 'supported' | 'unsupported' | 'contradicted'

export interface RuntimeAnswerRecord {
  id: string
  task: string
  queryId: string
  input: { query: string; [field: string]: unknown }
  output: { text: string; [field: string]: unknown }
  provenance: {
    provider: string
    model: string
    date: string
    promptTemplateId: string
    temperature: number
    [field: string]: unknown
  }
  [field: string]: unknown
}

export interface RuntimeAnswersFile {
  schemaVersion: 1
  records: RuntimeAnswerRecord[]
  [field: string]: unknown
}

export interface RuntimeClaim {
  id: string
  claim: string
  verifiedLabel: VerifiedClaimLabel
  supportAnchor: string | null
  confidentUnsupported: boolean
  verificationStatus: 'verified'
  [field: string]: unknown
}

export interface RuntimeClaimsRecord {
  recordId: string
  task: string
  queryId: string
  claims: RuntimeClaim[]
  [field: string]: unknown
}

export interface RuntimeClaimsFile {
  schemaVersion: 1
  generatedAt: string
  records: RuntimeClaimsRecord[]
  [field: string]: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) throw new Error(`${field} must be a non-empty string`)
  return value
}

function readAnswerFile(value: unknown): RuntimeAnswersFile {
  if (!isRecord(value) || value.schemaVersion !== 1 || !Array.isArray(value.records)) {
    throw new Error('Recorded answers must have schemaVersion 1 and a records array')
  }
  const ids = new Set<string>()
  for (const [index, item] of value.records.entries()) {
    const field = `Recorded answer ${index}`
    if (!isRecord(item)) throw new Error(`${field} must be an object`)
    const id = readString(item.id, `${field}.id`)
    readString(item.task, `${field}.task`)
    readString(item.queryId, `${field}.queryId`)
    if (ids.has(id)) throw new Error(`Duplicate recorded answer ${id}`)
    ids.add(id)
    if (!isRecord(item.input)) throw new Error(`${field}.input must be an object`)
    readString(item.input.query, `${field}.input.query`)
    if (!isRecord(item.output)) throw new Error(`${field}.output must be an object`)
    readString(item.output.text, `${field}.output.text`)
    if (!isRecord(item.provenance)) throw new Error(`${field}.provenance must be an object`)
    for (const key of ['provider', 'model', 'date', 'promptTemplateId']) readString(item.provenance[key], `${field}.provenance.${key}`)
    if (typeof item.provenance.temperature !== 'number' || !Number.isFinite(item.provenance.temperature)) {
      throw new Error(`${field}.provenance.temperature must be finite`)
    }
  }
  return value as unknown as RuntimeAnswersFile
}

function readClaimsFile(value: unknown, answers: RuntimeAnswersFile): RuntimeClaimsFile {
  if (!isRecord(value) || value.schemaVersion !== 1 || !Array.isArray(value.records)) {
    throw new Error('Claims must have schemaVersion 1 and a records array')
  }
  readString(value.generatedAt, 'Claims generatedAt')
  const answersById = new Map(answers.records.map((answer) => [answer.id, answer]))
  const seenRecords = new Set<string>()
  for (const [index, item] of value.records.entries()) {
    const field = `Claims record ${index}`
    if (!isRecord(item)) throw new Error(`${field} must be an object`)
    const recordId = readString(item.recordId, `${field}.recordId`)
    const answer = answersById.get(recordId)
    if (!answer) throw new Error(`Claims record ${recordId} has no recorded answer`)
    const task = readString(item.task, `${field}.task`)
    const queryId = readString(item.queryId, `${field}.queryId`)
    if (task !== answer.task || queryId !== answer.queryId) throw new Error(`Claims record ${recordId} does not match its recorded answer`)
    if (seenRecords.has(recordId)) throw new Error(`Duplicate claims record ${recordId}`)
    seenRecords.add(recordId)
    if (!Array.isArray(item.claims)) throw new Error(`${field}.claims must be an array`)
    for (const [claimIndex, claimValue] of item.claims.entries()) {
      const claimField = `${field}.claims[${claimIndex}]`
      if (!isRecord(claimValue)) throw new Error(`${claimField} must be an object`)
      readString(claimValue.id, `${claimField}.id`)
      readString(claimValue.claim, `${claimField}.claim`)
      if (claimValue.verificationStatus !== 'verified') throw new Error(`Claim ${String(claimValue.id)} is not verified`)
      if (claimValue.verifiedLabel !== 'supported' && claimValue.verifiedLabel !== 'unsupported' && claimValue.verifiedLabel !== 'contradicted') {
        throw new Error(`Claim ${String(claimValue.id)} has an invalid verified label`)
      }
      if (claimValue.supportAnchor !== null && typeof claimValue.supportAnchor !== 'string') {
        throw new Error(`Claim ${String(claimValue.id)} has an invalid support anchor`)
      }
      if (typeof claimValue.confidentUnsupported !== 'boolean') {
        throw new Error(`Claim ${String(claimValue.id)} has an invalid confidence flag`)
      }
    }
  }
  return value as unknown as RuntimeClaimsFile
}

/** Validate and preserve actual answer contexts, outputs, provenance, and verified claim labels. */
export function parseRuntimeLabArtifacts(answersValue: unknown, claimsValue: unknown): {
  answers: RuntimeAnswersFile
  claims: RuntimeClaimsFile
} {
  const answers = readAnswerFile(answersValue)
  return { answers, claims: readClaimsFile(claimsValue, answers) }
}
