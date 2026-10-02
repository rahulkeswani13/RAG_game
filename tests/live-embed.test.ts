import { describe, expect, it, vi } from 'vitest'
import { createLiveEmbedClient, type LiveEmbedWorker } from '../src/game/data/liveEmbed'

function fakeWorker() {
  const worker: LiveEmbedWorker = {
    onmessage: null,
    onerror: null,
    postMessage: vi.fn(),
    terminate: vi.fn(),
  }
  return worker
}

describe('Live mode embedding client', () => {
  it('does not create a worker when the feature is off', async () => {
    const createWorker = vi.fn(() => fakeWorker())
    const client = createLiveEmbedClient({ enabled: false, createWorker })

    await expect(client.embed({ query: 'why did payout fail?', text: 'A payout guide.' })).rejects.toThrow('Live mode is off')
    expect(createWorker).not.toHaveBeenCalled()
  })

  it('starts lazily and returns only embeddings and chunks', async () => {
    const worker = fakeWorker()
    const createWorker = vi.fn(() => worker)
    const client = createLiveEmbedClient({ enabled: true, createWorker })
    expect(createWorker).not.toHaveBeenCalled()

    const result = client.embed({ query: 'when paid?', text: 'Payouts arrive monthly.', chunkTokens: 128 })
    expect(createWorker).toHaveBeenCalledOnce()
    expect(worker.postMessage).toHaveBeenCalledWith({
      id: 1,
      query: 'when paid?',
      text: 'Payouts arrive monthly.',
      chunkTokens: 128,
      overlapTokens: 0,
    })
    worker.onmessage?.({ data: { id: 1, result: { chunks: ['Payouts arrive monthly.'], vectors: [[0, 1]], queryVector: [1, 0] } } } as MessageEvent)
    await expect(result).resolves.toEqual({ chunks: ['Payouts arrive monthly.'], vectors: [[0, 1]], queryVector: [1, 0] })
    client.dispose()
    expect(worker.terminate).toHaveBeenCalledOnce()
  })

  it('propagates worker errors and rejects pending work on disposal', async () => {
    const worker = fakeWorker()
    const client = createLiveEmbedClient({ enabled: true, createWorker: () => worker })
    const failed = client.embed({ query: 'x', text: 'y' })
    worker.onmessage?.({ data: { id: 1, error: 'Model unavailable' } } as MessageEvent)
    await expect(failed).rejects.toThrow('Model unavailable')

    const pending = client.embed({ query: 'z', text: 'w' })
    client.dispose()
    await expect(pending).rejects.toThrow('Live mode closed')
  })
})
