import { describe, expect, it } from 'vitest'
import { isPlayFocusPath } from '../src/game/engine/focus-path'

describe('isPlayFocusPath', () => {
  it('hides chrome on play, learn, boss, and rubric (boss/rubric have no trailing slash)', () => {
    expect(isPlayFocusPath('/world/rag-basics/play/1')).toBe(true)
    expect(isPlayFocusPath('/world/rag-basics/learn/2')).toBe(true)
    expect(isPlayFocusPath('/world/rag-basics/boss')).toBe(true)
    expect(isPlayFocusPath('/world/rag-basics/boss/')).toBe(true)
    expect(isPlayFocusPath('/world/chunking/rubric')).toBe(true)
  })

  it('keeps chrome on map, profile, interview, and incident', () => {
    expect(isPlayFocusPath('/')).toBe(false)
    expect(isPlayFocusPath('/profile')).toBe(false)
    expect(isPlayFocusPath('/interview')).toBe(false)
    expect(isPlayFocusPath('/interview?mode=screen')).toBe(false)
    expect(isPlayFocusPath('/incident/stale-index')).toBe(false)
    expect(isPlayFocusPath('/world/rag-basics')).toBe(false)
  })
})
