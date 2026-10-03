import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { beforeAll, expect, it } from 'vitest'
import { createCorpusStore, type CorpusBundle } from '../../src/game/data/corpusStore'
import { reviewRecordedRelease } from '../../src/game/engine/labs/release-review'
let bundle: CorpusBundle
beforeAll(async () => {
  const store = createCorpusStore({ fetcher: async (url) => new Response(new Uint8Array(await readFile(resolve('public/data', url.split('/').at(-1) ?? '')))) })
  bundle = await store.getState().load('tokens-512-o0')
})
it('rolls back a proposed recorded path with more reviewed unsupported claims', () => {
  const review = reviewRecordedRelease(bundle, 'grounded_good:q-027:baseline', 'closed_book:q-027:baseline')
  expect(review.ready).toBe(true)
  expect(review.current?.failedClaims).toBe(0)
  expect(review.candidate?.failedClaims).toBeGreaterThan(0)
  expect(review.requiredAction).toBe('roll_back')
  expect(review.provenance).toContain('constructed')
})
it('keeps a non-degrading sample in the small trial without claiming general release safety', () => {
  const review = reviewRecordedRelease(bundle, 'grounded_good:q-027:baseline', 'grounded_good:q-027:baseline')
  expect(review.ready).toBe(true)
  expect(review.requiredAction).toBe('keep_canary')
  expect(review.provenance).toContain('does not establish')
})
it('blocks a review whose recorded answer or annotations are absent', () => {
  const review = reviewRecordedRelease(bundle, 'missing', 'closed_book:q-027:baseline')
  expect(review.ready).toBe(false)
  expect(review.requiredAction).toBeUndefined()
})
