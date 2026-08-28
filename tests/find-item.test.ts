import { describe, expect, it } from 'vitest'
import { findItem } from '../src/content'

describe('findItem', () => {
  it('resolves an id to an item across all worlds', () => {
    const item = findItem('rag-basics.d1.q1')
    expect(item).toBeDefined()
    expect(item?.worldId).toBe('rag-basics')
  })

  it('returns undefined for unknown ids', () => {
    expect(findItem('nope-nope')).toBeUndefined()
  })
})
