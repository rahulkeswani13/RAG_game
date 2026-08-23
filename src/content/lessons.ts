import type { Lesson } from './schema'

export const lessons: Lesson[] = [
  {
    worldId: 'rag-basics',
    depth: 1,
    panels: [
      {
        title: 'Look first, then answer',
        body: 'RAG is retrieval before generation. Instead of guessing from memory, the helper looks around the room for real clues, then writes the answer from what it found. Imagine a toy-room robot that checks the shelf before saying who broke the kite.',
        visual: 'pipeline',
        caption: 'Question → retrieve 3 passages → generate → cite',
      },
      {
        title: 'Why guessing fails',
        body: 'Memory can be stale or invented. A helper that trusts only its weights is like answering a closed-book test. RAG turns it into an open-book test where every claim points to a source you can check.',
        visual: 'chunks',
        caption: 'Closed-book = hallucinate. Open-book = grounded.',
      },
      {
        title: 'The tiny team',
        body: 'Librarian fetches pages, writer drafts from those pages, checker verifies the draft matches the pages. If one step slips, the answer slips. That split lets you measure retrieval vs generation separately.',
        visual: 'metrics-radar',
        caption: 'Team of 3: fetch → write → verify',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 2,
    panels: [
      {
        title: 'Freshness beats retraining',
        body: 'Prices changed Monday, model trained in January. Updating the index takes minutes and cents; retraining takes weeks and dollars. Put knowledge that moves fast in the index, not the weights.',
        visual: 'pipeline',
        caption: 'Index = mutable memory. Weights = behavior.',
      },
      {
        title: 'Three docs, not 4000',
        body: 'Stuffing every page makes answers slow, pricey, and confused. Pick the top few passages that matter. Retrieval exists to choose 3-5 needles, not to ship the haystack.',
        visual: 'rerank-bars',
        caption: 'Top-k = the few that survive the cut',
      },
      {
        title: 'Show your work',
        body: 'Citations are not decoration. They let anyone verify a claim against its source. Good RAG answers read like a lab report: claim, evidence, pointer.',
        visual: 'metrics-radar',
        caption: 'Trust = verifiability',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 3,
    panels: [
      {
        title: 'Top-k and the window',
        body: 'Context window = how much text the model can see at once. Top-k = how many passages you keep. Keep it tight: 5 ranked hits beats 50 noisy ones. Cost and latency grow with k, recall flattens.',
        visual: 'rerank-bars',
        caption: 'Recall rises, then noise dominates',
      },
      {
        title: 'Where good answers come from',
        body: 'Ingest → index → retrieve → generate → cite. Index-time work precomputes where content lives so query-time is a sub-second lookup, not a scan of every doc.',
        visual: 'pipeline',
        caption: 'Full loop, 5 steps',
      },
      {
        title: 'Diagnose before you fix',
        body: 'Gold fact missing from context? Retrieval broke. Fluent claim absent from context? Generation broke. Track recall@k and faithfulness separately; blended scores hide both.',
        visual: 'metrics-radar',
        caption: 'Two dials, two fixes',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 2,
    panels: [
      {
        title: 'Big chunks drown, tiny lose plot',
        body: 'One 40-page chunk buries the picture-day line in noise. One-sentence shards lose who did what. Paragraph-sized, idea-shaped pieces win: complete thought, no filler.',
        visual: 'chunks',
        caption: 'Drown vs lose plot',
      },
      {
        title: 'The sanity check',
        body: 'Read a chunk cold. If you can’t tell what it means alone, the model won’t either. Keep related lines together so context survives the cut.',
        visual: 'chunks',
        caption: 'Cold-read test',
      },
      {
        title: 'Your budget loves this',
        body: 'Tight context budget? Idea-shaped chunks spend tokens on signal. Bigger isn’t safer; focused is cheaper and more faithful.',
        visual: 'rerank-bars',
        caption: 'Budget = signal per token',
      },
    ],
    sandbox: 'chunkSlicer',
  },
  {
    worldId: 'chunking',
    depth: 3,
    panels: [
      {
        title: 'Boring 512 wins',
        body: 'Feb 2026 benchmark (50 real docs): recursive 512t + 50t overlap hit 69% retrieval. Fancy semantic chunks hit 54% and splintered to 43t average — too small to answer from.',
        visual: 'chunks',
        caption: '512t/50 overlap = strong default',
      },
      {
        title: 'Overlap protects boundaries',
        body: 'Facts near a cut survive in both neighbors. Keep ~10% overlap (50t on 500t target) so border sentences aren’t lost. Equal to chunk size? Waste.',
        visual: 'chunks',
        caption: '~10% overlap, not 100%',
      },
      {
        title: 'Respect structure',
        body: 'Docs with H2s deserve header-aware splits: cut on headings and carry the heading path as metadata. Generic fixed cuts shred tables and code blocks.',
        visual: 'pipeline',
        caption: 'Metadata restores lost context',
      },
    ],
    sandbox: 'chunkSlicer',
  },
  {
    worldId: 'embeddings',
    depth: 2,
    panels: [
      {
        title: 'Numbers that mean something',
        body: 'An embedder turns text into a vector — a point in high-dimensional space. Same meaning → nearby points. Closeness is cosine — smaller angle = closer meaning. Query and docs must use the same model or cosine is noise.',
        visual: 'embed-scatter',
        caption: 'Meaning ≈ angle',
      },
      {
        title: 'One rule + its partner',
        body: 'Index with nomic-embed-text, query with nomic-embed-text. Mix models and retrieval silently collapses. For exact codes like E-4471, BM25 keyword search nails what vectors blur — that’s why hybrid exists.',
        visual: 'embed-scatter',
        caption: 'Vectors for paraphrase, BM25 for codes',
      },
      {
        title: 'Storage has cost',
        body: '768 dims local (nomic) vs 3072 dims API (text-embedding-3-large). Smaller dims = faster, cheaper search. In a retrieve-then-rerank pipeline, the cross-encoder reranker cleans up what dims only approximate.',
        visual: 'metrics-radar',
        caption: 'Dims trade quality for speed',
      },
    ],
    sandbox: 'embedScatter',
  },
]

export function getLesson(worldId: string, depth: number): Lesson | undefined {
  return lessons.find((l) => l.worldId === worldId && l.depth === depth)
}

export function hasLesson(worldId: string, depth: number): boolean {
  return lessons.some((l) => l.worldId === worldId && l.depth === depth)
}
