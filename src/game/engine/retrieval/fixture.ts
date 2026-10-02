import { quantize } from './dense'
import type { RetrievalDocument } from './types'

/**
 * Five-document stand-in for the company corpus.
 * ERR-2041 is on the public runbook, the internal oncall note, and the restricted key note.
 * The public FAQ only says "error", so keyword search for the code must prefer the runbook.
 * Axis-aligned vectors make dense search prefer `pricing` for query vector [0, 0, 1].
 */
export const FIXTURE_DOCUMENTS: readonly RetrievalDocument[] = [
  {
    id: 'runbook-err',
    acl: 'public',
    text: 'Shard saturation returns ERR-2041. Retry after the queue drains.',
    vector: quantize([1, 0, 0]),
  },
  {
    id: 'faq-error',
    acl: 'public',
    text: 'An error message can mean the request was rejected.',
    vector: quantize([0, 1, 0]),
  },
  {
    id: 'pricing',
    acl: 'public',
    text: 'Public pricing lists the team plan at forty dollars a month.',
    vector: quantize([0, 0, 1]),
  },
  {
    id: 'oncall',
    acl: 'internal',
    text: 'Oncall rotates weekly. Page the storage primary for ERR-2041 storms.',
    vector: quantize([0.5, 0.5, 0]),
  },
  {
    id: 'signing-key',
    acl: 'restricted',
    text: 'The root signing key lives in the vault. ERR-2041 may also indicate a bad signature.',
    vector: quantize([0, 0, 0.5]),
  },
]
