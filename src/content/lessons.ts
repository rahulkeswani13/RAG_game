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
        visual: 'two-jobs',
        caption: 'Missed pages versus made-up claims',
      },
      {
        title: 'Name the two dials',
        body: 'Recall@k asks whether the needed page made the cut. Faithfulness asks whether the write stayed inside those pages. Track them separately. A blended score hides which job broke.',
        visual: 'two-scores',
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
        visual: 'trim-cite',
        caption: 'Rank, trim, then cite',
      },
      {
        title: 'Stuffing hurts speed and cost',
        body: 'Extra pages are not free. The model must read them before the first word of the answer — that wait is speed. Tokens you stuffed also show up on the bill — that is cost. Trim first, then measure.',
        visual: 'speed-cost',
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
        visual: 'cite-or-stop',
        caption: 'Claim plus source, or I do not know',
      },
      {
        title: 'Pick the lever that matches the change',
        body: 'Fresh facts belong in the index. Style and format belong in the weights. A one-off giant contract can sit in a long window. Do not fine-tune for yesterday’s price, and do not reload the whole corpus for every query.',
        visual: 'three-levers',
        caption: 'Index for facts. Weights for behavior. Long context for one-off reads.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 1,
    panels: [
      {
        title: 'The whole file drowns the line',
        body: 'Lookup cannot open a ninety-page policy and still find the refund sentence. The needed line drowns in noise. Split the file so retrieval can fetch one stand-alone piece, then write from that piece.',
        visual: 'why-cut',
        caption: 'Whole file hides the line. A piece can surface it.',
      },
      {
        title: 'Name the piece a chunk',
        body: 'That stand-alone piece is a chunk. A good chunk still makes sense if you read it with no other pages open. If you cannot tell which policy it belongs to, the writer cannot either.',
        visual: 'name-chunk',
        caption: 'Chunk = a piece that still makes sense alone.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 2,
    panels: [
      {
        title: 'Cut where the thought ends',
        body: 'A cut through the middle of a sentence leaves “The refund window is…” with no number. The writer then guesses. Cut at paragraph ends and headings so each chunk keeps a complete thought.',
        visual: 'clean-cut',
        caption: 'Mid-sentence cuts invent. Paragraph cuts keep the claim.',
      },
      {
        title: 'The cold-read test',
        body: 'After you cut, read a chunk with no neighbors. If you cannot say what it means, the model will not either. Keep the rule and its exception in the same chunk when they only make sense together.',
        visual: 'cold-read',
        caption: 'If you cannot read it cold, do not store it that way.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 3,
    panels: [
      {
        title: 'Too big drowns, too small loses the plot',
        body: 'One forty-page chunk buries the refund line under travel policy. One-sentence shards lose who, when, and the exception. Aim for a paragraph or short section — enough to answer, not the whole handbook.',
        visual: 'too-big-small',
        caption: 'Giant file vs one lonely sentence vs a usable section.',
      },
      {
        title: 'Size is a trade, not a virtue',
        body: 'Bigger is not safer. Smaller is not sharper if the surrounding sentence is gone. After you pick a size, read a few retrieved chunks against real questions and adjust.',
        visual: 'idea-size',
        caption: 'Tune size by what retrieval actually returns.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 4,
    panels: [
      {
        title: 'Facts on the cut need both sides',
        body: 'A warranty clause can sit on one side of a cut and its exception on the other. Retrieval then quotes the rule and misses the exception. Overlap keeps the border sentences in both neighbors.',
        visual: 'overlap-border',
        caption: 'Shared border text survives the cut.',
      },
      {
        title: 'A little overlap, not a second copy',
        body: 'Models count tokens, not pages. A common start is about 10% of the chunk size — 50 tokens on a 500-token target. Overlap equal to the whole chunk stores everything twice and raises wait and cost.',
        visual: 'overlap-waste',
        caption: 'About 10% overlap. 100% is waste.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 5,
    panels: [
      {
        title: 'Respect headings and tables',
        body: 'API pages with Authentication and Errors deserve cuts on those headings. Store the heading path with the chunk so “it covers 14 days” still names the policy. Do not slice a refund table across cells.',
        visual: 'header-path',
        caption: 'Keep section titles and table rows intact.',
      },
      {
        title: 'Start simple, then measure',
        body: 'For mixed prose, start near 512 tokens with a little overlap, and prefer paragraph then sentence cuts before a hard character cut. Meaning-only splits often produce shards too small to answer from. Measure on your own questions before you change the default.',
        visual: 'start-default',
        caption: 'Start near 512 with a little overlap. Then measure.',
      },
    ],
    sandbox: 'none',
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
