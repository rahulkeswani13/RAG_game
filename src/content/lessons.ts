import type { Lesson } from './schema'

export const lessons: Lesson[] = [
  {
    worldId: 'rag-basics',
    depth: 1,
    panels: [
      {
        title: 'Closed book invents',
        body: 'A model that answers from memory alone is taking a closed-book test. When the fact is missing, it invents a fluent one. RAG changes the job: look up real pages first, then write from what you found.',
        visual: 'look-first',
        caption: 'Question → look up pages → write from those pages',
      },
      {
        title: 'Look first, then write',
        body: 'Retrieval is the lookup. Generation is the write. Skip the lookup and the writer fills gaps from training weights. That is how confident wrong answers ship. Open-book work points at a page you can check.',
        visual: 'closed-open',
        caption: 'Closed book guesses. Open book cites a page.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 2,
    panels: [
      {
        title: 'Moving facts live in the index',
        body: 'Prices and policies change after the model is trained. Refreshing an index takes minutes. Retraining weights takes weeks. Put facts that move in the index, then look them up at answer time.',
        visual: 'look-first',
        caption: 'Index holds current facts. Weights hold writing skill.',
      },
      {
        title: 'Do not dump the whole corpus',
        body: 'Pasting every page into the prompt makes answers slow, muddy, and expensive. Lookup exists to pick the few pages that matter for this question, not to ship the whole library.',
        visual: 'few-pages',
        caption: 'A few relevant pages beat the whole pile',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 3,
    panels: [
      {
        title: 'Two different jobs',
        body: 'Sometimes the right page never arrives. Sometimes the page is there and the writer still invents. Those are different failures. You cannot fix a miss by telling the writer to try harder, or a made-up claim by fetching more junk.',
        visual: 'metrics-radar',
        caption: 'Missed pages versus made-up claims',
      },
      {
        title: 'Name the two dials',
        body: 'Recall@k asks whether the needed page made the cut. Faithfulness asks whether the write stayed inside those pages. Track them separately. A blended score hides which job broke.',
        visual: 'metrics-radar',
        caption: 'Recall@k = found it. Faithfulness = stuck to it.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 4,
    panels: [
      {
        title: 'Tight context and citations',
        body: 'Keep only the few ranked pages the writer needs, and make every claim point at a page. Stuffing twenty noisy pages buries the useful line and invites fluent extras the pages never said.',
        visual: 'rerank-bars',
        caption: 'Rank, trim, then cite',
      },
      {
        title: 'Stuffing hurts speed and cost',
        body: 'Extra pages are not free. The model must read them before the first word of the answer — that wait is speed. Tokens you stuffed also show up on the bill — that is cost. Trim first, then measure.',
        visual: 'metrics-radar',
        caption: 'Speed = wait. Cost = tokens you paid for.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 5,
    panels: [
      {
        title: 'Cite or say you do not know',
        body: 'If the pages do not support a claim, do not invent one. A correct RAG answer is a claim plus a pointer, or an honest gap. Fluency without a source is still a miss.',
        visual: 'pipeline',
        caption: 'Claim plus source, or I do not know',
      },
      {
        title: 'Pick the lever that matches the change',
        body: 'Fresh facts belong in the index. Style and format belong in the weights. A one-off giant contract can sit in a long window. Do not fine-tune for yesterday’s price, and do not reload the whole corpus for every query.',
        visual: 'pipeline',
        caption: 'Index for facts. Weights for behavior. Long context for one-off reads.',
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
