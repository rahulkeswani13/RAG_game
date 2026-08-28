import { describe, expect, it } from 'vitest'

/**
 * Drag-and-drop reorder contract for OrderingEditor:
 * dropping a card at position `to` must produce the same permutation as
 * Array.prototype.toSorted-style splice semantics used by the arrows.
 */
function reorder(list: number[], from: number, to: number): number[] {
  const copy = [...list]
  const [moved] = copy.splice(from, 1)
  copy.splice(to, 0, moved)
  return copy
}

describe('ordering drag-drop permutation', () => {
  const identity = [0, 1, 2, 3, 4]

  it('moving first item to the end shifts everything left', () => {
    expect(reorder(identity, 0, 4)).toEqual([1, 2, 3, 4, 0])
  })

  it('moving last item to front shifts everything right', () => {
    expect(reorder(identity, 4, 0)).toEqual([4, 0, 1, 2, 3])
  })

  it('is equivalent to adjacent arrow moves', () => {
    // dragging 0 -> 2 equals two down-arrow presses
    let viaArrows = [...identity]
    const swap = (pos: number) => {
      const j = pos + 1;
      [viaArrows[pos], viaArrows[j]] = [viaArrows[j], viaArrows[pos]]
    }
    swap(0); swap(1)
    expect(reorder(identity, 0, 2)).toEqual(viaArrows)
  })

  it('dropping onto itself is a no-op', () => {
    expect(reorder(identity, 2, 2)).toEqual(identity)
  })

  it('never loses or duplicates indices over many random drags', () => {
    let state = [...identity]
    for (let i = 0; i < 50; i++) {
      const from = Math.floor(Math.random() * 5)
      let to = Math.floor(Math.random() * 5)
      if (Math.random() < 0.5 && to > 0) to -= 1 // simulate drop-below-gap targeting
      state = reorder(state, from, to)
      expect([...state].sort()).toEqual(identity)
    }
  })
})
