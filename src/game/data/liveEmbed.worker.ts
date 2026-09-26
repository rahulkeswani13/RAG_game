import { chunkText } from '../engine/chunking'
import type { LiveEmbedRequestMessage, LiveEmbedResponseMessage } from './liveEmbed'

type Embedder = (
  texts: string[],
  options: { pooling: 'mean'; normalize: true },
) => Promise<{ tolist(): unknown; dispose(): void }>
let embedderPromise: Promise<Embedder> | null = null

function embedder(): Promise<Embedder> {
  embedderPromise ??= import('@huggingface/transformers').then(async ({ pipeline }) =>
    (await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'fp32' })) as Embedder,
  )
  return embedderPromise
}

async function run(request: LiveEmbedRequestMessage): Promise<LiveEmbedResponseMessage> {
  try {
    const target = Math.max(1, Math.min(2048, Math.floor(request.chunkTokens)))
    const overlap = Math.max(0, Math.min(Math.floor(target / 2), Math.floor(request.overlapTokens)))
    const chunks = chunkText(request.text, target, overlap)
    const model = await embedder()
    const output = await model([request.query, ...chunks], { pooling: 'mean', normalize: true })
    let vectors: number[][]
    try {
      vectors = output.tolist() as unknown as number[][]
    } finally {
      output.dispose()
    }
    if (vectors.length !== chunks.length + 1) throw new Error('Embedding model returned the wrong number of vectors')
    return { id: request.id, result: { chunks, queryVector: vectors[0]!, vectors: vectors.slice(1) } }
  } catch (error) {
    return { id: request.id, error: error instanceof Error ? error.message : String(error) }
  }
}

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<LiveEmbedRequestMessage>) => void) | null
  postMessage: (message: LiveEmbedResponseMessage) => void
}

scope.onmessage = (event) => {
  void run(event.data).then((response) => scope.postMessage(response))
}
