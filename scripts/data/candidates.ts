import { filterByAcl } from '../../src/game/engine/retrieval/acl.ts'
import { rankBm25 } from '../../src/game/engine/retrieval/bm25.ts'
import { rankDense } from '../../src/game/engine/retrieval/dense.ts'
import { weightedRrf } from '../../src/game/engine/retrieval/fuse.ts'
import type { AclRole, DenseVectorInput, RankedHit } from '../../src/game/engine/retrieval/types.ts'

export interface CandidateDocument {
  id: string
  text: string
  acl: AclRole
  vector?: DenseVectorInput
}

/** Rank the top keyword/dense union only after applying the runtime ACL filter. */
export function rankRerankCandidates(
  documents: readonly CandidateDocument[],
  queryText: string,
  queryVector: DenseVectorInput,
  role: AclRole,
  options: { sourceLimit?: number; candidateLimit?: number } = {},
): RankedHit[] {
  const sourceLimit = Math.max(0, Math.floor(options.sourceLimit ?? 50))
  const candidateLimit = Math.max(0, Math.floor(options.candidateLimit ?? 50))
  if (sourceLimit === 0 || candidateLimit === 0) return []
  const visible = filterByAcl(documents, role)
  const keyword = rankBm25(visible, queryText).slice(0, sourceLimit)
  const denseDocuments = visible.flatMap((document) =>
    document.vector ? [{ id: document.id, vector: document.vector }] : [],
  )
  const dense = rankDense(denseDocuments, queryVector).slice(0, sourceLimit)
  return weightedRrf(keyword, dense, 0.5).slice(0, candidateLimit)
}
