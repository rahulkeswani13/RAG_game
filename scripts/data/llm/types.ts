export type LlmProviderName = 'gemini' | 'openai' | 'ollama'

export type RecordTask =
  | 'closed_book'
  | 'grounded_good'
  | 'grounded_bad'
  | 'rewrite'
  | 'hyde'
  | 'multi_query'
  | 'multi_hop'

export type ClaimLabel = 'supported' | 'unsupported' | 'contradicted'
export type FirstPassClaimLabel = ClaimLabel | 'unclear'

export interface QueryRecord {
  id: string
  text: string
  type: 'keyword' | 'semantic' | 'multi-hop' | 'unanswerable' | 'acl'
  userRole: string
  goldDocIds: string[]
  goldAnchors: string[]
}

export interface CorpusDocument {
  id: string
  title: string
  type: string
  version: string
  updatedAt: string
  acl: 'public' | 'internal' | 'restricted' | string
  supersedes?: string
  text: string
  path: string
}

export interface ContextDocument {
  docId: string
  title: string
  text: string
  version: string
  updatedAt: string
  acl: string
}

export interface RecordInput {
  query: string
  context?: ContextDocument[]
  /** Stable label for an intentionally permuted context-order experiment. */
  contextOrderVariant?: string
  badContextType?: 'stale' | 'junk' | 'restricted'
  userRole?: string
}

export interface RecordOutput {
  /** Exact text returned by the provider. Never rewrite this field. */
  text: string
  /** Parsed values copied from a structured provider response when available. */
  items?: string[]
  steps?: Array<{ query: string; answer: string }>
}

export interface LlmProvenance {
  provider: LlmProviderName
  model: string
  date: string
  promptTemplateId: string
  temperature: number
  attempt?: 'baseline' | 'higher_temperature' | 'fallback_model'
}

export interface RecordedAnswer {
  id: string
  task: RecordTask
  queryId: string
  input: RecordInput
  output: RecordOutput
  provenance: LlmProvenance
}

export interface RecordedAnswersFile {
  schemaVersion: 1
  records: RecordedAnswer[]
}

export interface LlmGenerationRequest {
  systemPrompt: string
  userPrompt: string
  temperature: number
  maxOutputTokens?: number
  format?: 'json'
}

export interface LlmProvider {
  readonly name: LlmProviderName
  readonly model: string
  generate(request: LlmGenerationRequest): Promise<string>
}

export interface CachedGeneration {
  cacheKey: string
  record: RecordedAnswer
}

export interface ClaimAnnotation {
  id: string
  recordId: string
  queryId: string
  claim: string
  firstPassLabel: FirstPassClaimLabel
  firstPassReason: string
  suggestedSupportAnchor: string | null
  suggestedConfidentUnsupported: boolean
  verifiedLabel: ClaimLabel | null
  supportAnchor: string | null
  verificationReason: string | null
  confidentUnsupported: boolean | null
  verificationStatus: 'needs_review' | 'verified'
  verificationMethod: 'implementing_ai' | null
}

export interface ClaimsFile {
  schemaVersion: 1
  generatedAt: string
  records: Array<{
    recordId: string
    task: RecordTask
    queryId: string
    claims: ClaimAnnotation[]
  }>
}

export interface ClaimEvidenceDocument extends ContextDocument {
  role: 'model_context' | 'reference_truth' | 'both'
}

export interface ClaimReviewFile {
  schemaVersion: 1
  generatedAt: string
  records: Array<{
    recordId: string
    task: RecordTask
    queryId: string
    question: string
    answer: string
    modelContext: ContextDocument[]
    evidence: ClaimEvidenceDocument[]
    claims: Array<{
      id: string
      claim: string
      firstPassLabel: FirstPassClaimLabel
      firstPassReason: string
      suggestedSupportAnchor: string | null
      suggestedConfidentUnsupported: boolean
      verifiedLabel: ClaimLabel | null
      supportAnchor: string | null
      verificationReason: string | null
      confidentUnsupported: boolean | null
    }>
  }>
}
