import { describe, expect, it } from 'vitest'
import { checkFeedLabBundle, loadFeedLabBundle } from '../scripts/check-labs'
import { analyzeFeedReachability, DEFAULT_FEED_CONTROLS, type FeedViewer } from '../src/game/engine/feed'

describe('synthetic feed lab reachability', () => {
  it('loads the authored corpus and checks every goal, control effect, default, and access invariant', async () => {
    const bundle = await loadFeedLabBundle()
    expect(bundle.corpus.accounts).toHaveLength(60)
    expect(bundle.corpus.posts).toHaveLength(400)
    expect(bundle.corpus.posts.every((post) => !post.text.includes('undefined'))).toBe(true)
    expect(bundle.viewers).toHaveLength(3)
    expect(bundle.embeddings.model).toBe('Xenova/all-MiniLM-L6-v2')
    expect(bundle.embeddings.revision).toBe('751bff37182d3f1213fa05d7196b954e230abad9')

    expect(checkFeedLabBundle(bundle)).toEqual([])
  }, 60_000)

  it('flags an already-satisfied default goal without replaying the full corpus grid', () => {
    const viewer: FeedViewer = {
      id: 'fixture-viewer', label: 'Fixture', profileText: '', interests: [], follows: [],
      engagedPostIds: [], engagedAuthorIds: [], subscriber: false,
      goals: [{ id: 'variety', label: 'At least four topics', metric: 'topicCount', operator: 'gte', target: 4 }],
    }
    const observation = {
      controls: DEFAULT_FEED_CONTROLS,
      goals: [{ id: 'variety', label: 'At least four topics', metric: 'topicCount' as const, target: 4, actual: 4, passed: true }],
      allGoalsMet: true,
      visibleSignature: 'fixture',
      subscriberAccessSafe: true,
    }
    expect(analyzeFeedReachability(viewer, [observation])).toContain('default goal variety already passes')
    expect(analyzeFeedReachability(viewer, [])).toContain('the authored default feed configuration was not evaluated')
  })
})
