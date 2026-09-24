import type { AclRole } from './types'

const ACL_RANK: Record<AclRole, number> = {
  public: 0,
  internal: 1,
  restricted: 2,
}

/** A role can read a document at its own level or below. Public cannot see internal or restricted. */
export function canSee(role: AclRole, docAcl: AclRole): boolean {
  return ACL_RANK[role] >= ACL_RANK[docAcl]
}

export function filterByAcl<T extends { acl: AclRole }>(docs: readonly T[], role: AclRole): T[] {
  return docs.filter((doc) => canSee(role, doc.acl))
}
