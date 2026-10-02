import { describe, expect, it } from 'vitest'
import { migrateProgress, PROGRESS_VERSION } from '../src/game/progression/migrations'
import { createProgressStore } from '../src/game/state/progress'

describe('X feed case-study completion', () => {
  it('adds a separate completion record when an older progress blob migrates', () => {
    const progress = migrateProgress({ xp: 37, labsSolved: {} }, 10)
    expect(progress.version).toBe(PROGRESS_VERSION)
    expect(progress.xp).toBe(37)
    expect(progress.xFeedShipped).toEqual([])
  })

  it('saves each viewer once without changing XP or streak', async () => {
    const saved = new Map<string, string>()
    const storage = {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => { saved.set(key, value) },
      removeItem: (key: string) => { saved.delete(key) },
    }
    const useProgress = createProgressStore(storage)
    useProgress.getState().recordXFeedShip('search-engineer')
    useProgress.getState().recordXFeedShip('search-engineer')
    useProgress.getState().recordXFeedShip('data-analyst')

    expect(useProgress.getState().xFeedShipped).toEqual(['search-engineer', 'data-analyst'])
    expect(useProgress.getState().xp).toBe(0)
    expect(useProgress.getState().streak.current).toBe(0)

    const restored = createProgressStore(storage)
    await restored.persist.rehydrate()
    expect(restored.getState().xFeedShipped).toEqual(['search-engineer', 'data-analyst'])
  })
})
