import type { CorpusBundle } from '../../data/corpusStore'

export interface ReleaseSample {
  recordId: string
  answer: string
  claimCount: number
  failedClaims: number
  failureShare: number
}
export interface RecordedReleaseReview {
  ready: boolean
  current?: ReleaseSample
  candidate?: ReleaseSample
  requiredAction?: 'roll_back' | 'keep_canary'
  provenance: string
}
const PROVENANCE = 'A constructed single-case replay of exact recorded answers and reviewed claim labels. It is not live traffic and does not establish general release safety.'

/** Practice a release decision using an explicit reviewed sample, without inventing traffic. */
export function reviewRecordedRelease(bundle: CorpusBundle, currentId: string, candidateId: string): RecordedReleaseReview {
  const currentRecord = bundle.recordedAnswers.get(currentId)
  const candidateRecord = bundle.recordedAnswers.get(candidateId)
  if (!currentRecord || !candidateRecord || currentRecord.queryId !== candidateRecord.queryId) return { ready: false, provenance: PROVENANCE }
  const sample = (recordId: string): ReleaseSample | undefined => {
    const record = bundle.recordedAnswers.get(recordId)
    const claims = bundle.claimsByRecord.get(recordId)
    if (!record || !claims?.length) return undefined
    const failedClaims = claims.filter((claim) => claim.verifiedLabel !== 'supported').length
    return { recordId, answer: record.output.text, claimCount: claims.length, failedClaims, failureShare: failedClaims / claims.length }
  }
  const current = sample(currentId)
  const candidate = sample(candidateId)
  if (!current || !candidate) return { ready: false, provenance: PROVENANCE }
  return { ready: true, current, candidate,
    requiredAction: candidate.failureShare > current.failureShare ? 'roll_back' : 'keep_canary', provenance: PROVENANCE }
}
