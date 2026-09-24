import { describe, expect, it } from 'vitest'
import { canSee, filterByAcl } from '../../src/game/engine/retrieval/acl'

const docs = [
  { id: 'pub', acl: 'public' as const },
  { id: 'int', acl: 'internal' as const },
  { id: 'res', acl: 'restricted' as const },
]

describe('filterByAcl', () => {
  it('hides internal and restricted docs from a public role', () => {
    expect(filterByAcl(docs, 'public').map((doc) => doc.id)).toEqual(['pub'])
    expect(canSee('public', 'internal')).toBe(false)
    expect(canSee('public', 'restricted')).toBe(false)
  })

  it('lets internal read public and internal, and restricted read all', () => {
    expect(filterByAcl(docs, 'internal').map((doc) => doc.id)).toEqual(['pub', 'int'])
    expect(filterByAcl(docs, 'restricted').map((doc) => doc.id)).toEqual(['pub', 'int', 'res'])
    expect(canSee('internal', 'restricted')).toBe(false)
    expect(canSee('restricted', 'restricted')).toBe(true)
  })
})
