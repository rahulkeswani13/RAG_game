import { isOn } from '../../config/features'

export interface LiveEmbedRequest {
  query: string
  text: string
  chunkTokens?: number
  overlapTokens?: number
}

export interface LiveEmbedResult {
  chunks: string[]
  queryVector: number[]
  vectors: number[][]
}

export interface LiveEmbedRequestMessage extends Required<LiveEmbedRequest> {
  id: number
}

export type LiveEmbedResponseMessage =
  | { id: number; result: LiveEmbedResult; error?: never }
  | { id: number; error: string; result?: never }

/** The small Worker boundary makes the optional mode mockable without loading a model in tests. */
export interface LiveEmbedWorker {
  onmessage: ((event: MessageEvent<LiveEmbedResponseMessage>) => void) | null
  onerror: ((event: ErrorEvent) => void) | null
  postMessage(message: LiveEmbedRequestMessage): void
  terminate(): void
}

export interface LiveEmbedClient {
  embed(request: LiveEmbedRequest): Promise<LiveEmbedResult>
  dispose(): void
}

export function createLiveEmbedClient(options: {
  enabled?: boolean
  createWorker?: () => LiveEmbedWorker
} = {}): LiveEmbedClient {
  const enabled = options.enabled ?? isOn('liveMode')
  const createWorker = options.createWorker ?? (() => new Worker(new URL('./liveEmbed.worker.ts', import.meta.url), { type: 'module' }))
  const pending = new Map<number, { resolve: (value: LiveEmbedResult) => void; reject: (error: Error) => void }>()
  let worker: LiveEmbedWorker | null = null
  let nextId = 1
  let closed = false

  const rejectPending = (reason: string) => {
    for (const waiter of pending.values()) waiter.reject(new Error(reason))
    pending.clear()
  }

  const ensureWorker = (): LiveEmbedWorker => {
    if (worker) return worker
    worker = createWorker()
    worker.onmessage = (event) => {
      const response = event.data
      const waiter = pending.get(response.id)
      if (!waiter) return
      pending.delete(response.id)
      if (response.error) waiter.reject(new Error(response.error))
      else if (response.result) waiter.resolve(response.result)
      else waiter.reject(new Error('Live mode returned no result'))
    }
    worker.onerror = (event) => rejectPending(event.message || 'Live mode worker failed')
    return worker
  }

  return {
    embed(request) {
      if (!enabled) return Promise.reject(new Error('Live mode is off'))
      if (closed) return Promise.reject(new Error('Live mode closed'))
      if (!request.query.trim() || !request.text.trim()) return Promise.reject(new Error('Query and text are required'))
      const id = nextId++
      return new Promise<LiveEmbedResult>((resolve, reject) => {
        pending.set(id, { resolve, reject })
        try {
          ensureWorker().postMessage({
            id,
            query: request.query,
            text: request.text,
            chunkTokens: request.chunkTokens ?? 512,
            overlapTokens: request.overlapTokens ?? 0,
          })
        } catch (error) {
          pending.delete(id)
          reject(error instanceof Error ? error : new Error(String(error)))
        }
      })
    },
    dispose() {
      if (closed) return
      closed = true
      rejectPending('Live mode closed')
      worker?.terminate()
      worker = null
    },
  }
}
