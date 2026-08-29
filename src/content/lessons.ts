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
        body: 'Bigger is not safer. After you pick a size, score Recall@k — did the needed chunk arrive? — and Faithfulness — did the write stay on it? Then adjust.',
        visual: 'idea-size',
        caption: 'Recall@k = found it. Faithfulness = stuck to it.',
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
    depth: 1,
    panels: [
      {
        title: 'Keywords miss the same idea',
        body: 'A page can answer the question in other words and still never arrive. Shared-word lookup only finds matching strings. Place each page by what it is about, then take the nearest points.',
        visual: 'meaning-nearby',
        caption: 'Same idea sits close. Shared words are optional.',
      },
      {
        title: 'Name the point an embedding',
        body: 'That meaning point is an embedding. Nearby embeddings are alike even when the wording differs. Refund and money-back should sit together. Unrelated topics should sit far apart.',
        visual: 'name-embedding',
        caption: 'Embedding = a meaning point for one piece of text.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 2,
    panels: [
      {
        title: 'One embedder, one map',
        body: 'Pages and the live question must be placed by the same embedder. Two tools draw two maps. Nearby on mixed maps is noise, even if both lists have the same length.',
        visual: 'same-embedder',
        caption: 'Query and pages share one embedder.',
      },
      {
        title: 'A swap needs a rebuild',
        body: 'If you change the embedder, place every stored page again. Adding a constant or keeping the old index does not translate the maps. Upgrade both sides, or upgrade neither.',
        visual: 'mixed-spaces',
        caption: 'Mixed leftover pages quietly rot lookup.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 3,
    panels: [
      {
        title: 'Length is not meaning',
        body: 'A long page can win because its list is huge, not because the idea matches. Compare the direction of the two lists. Or make every list the same length first, then compare.',
        visual: 'angle-not-length',
        caption: 'Angle matches meaning. Raw length does not.',
      },
      {
        title: 'Name the vector and the angle',
        body: 'The list is a vector. The angle between two vectors is cosine — closer angle, closer meaning. Then score two jobs: Recall@k (needed page arrived) and Faithfulness (write stayed on it).',
        visual: 'name-cosine',
        caption: 'Vector = the list. Cosine = the angle.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 4,
    panels: [
      {
        title: 'Each extra number has a bill',
        body: 'A dimension is one number in the vector. A longer list can separate closer ideas. It also raises wait before the first word and what you pay to store and scan the list.',
        visual: 'dims-cost',
        caption: 'More dimensions can help. They always cost.',
      },
      {
        title: 'Measure before you pay for leftovers',
        body: 'Quality often plateaus while the bill keeps climbing. Score your own questions, then keep the shorter list if the bars hold. Do not delete random numbers to save space.',
        visual: 'dims-waste',
        caption: 'Speed = wait. Cost = the list you stored and read.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 5,
    panels: [
      {
        title: 'One frozen space in production',
        body: 'Changing embedders means placing every page again. Leftover old points do not sit on the new map. Freeze the version until the next planned rebuild.',
        visual: 'one-space',
        caption: 'Swap the embedder only with a full rebuild.',
      },
      {
        title: 'Your questions beat a public board',
        body: 'A public leaderboard is a starting guess on other people’s tasks. Label your real queries and score candidates there. Domain jargon may need a model that saw that language.',
        visual: 'your-evals',
        caption: 'Shortlist publicly. Decide on your labeled set.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 1,
    panels: [
      {
        title: 'Check nearby, not everyone',
        body: 'A question already has a meaning point. The pages that answer it sit near that point. You do not need to walk the whole pile. Start at the question and take the closest pages.',
        visual: 'look-nearby',
        caption: 'Closest pages beat a full walk.',
      },
      {
        title: 'Name the nearest neighbors',
        body: 'Those closest pages are the nearest neighbors. How many you keep is k. Comparing every page is exact and slow. Taking the nearest k is the same idea, cheaper.',
        visual: 'name-neighbors',
        caption: 'Nearest neighbors = the closest k pages.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 2,
    panels: [
      {
        title: 'A full scan does not scale',
        body: 'Twice the pages, twice the compares. When the pile is huge, checking everyone is the wait. You need a map of the points so search can skip most pages.',
        visual: 'full-scan',
        caption: 'More pages, more compares. That is the bill.',
      },
      {
        title: 'Two ways to organize',
        body: 'Build an index. A neighbor graph lets the query hop to closer points. Cluster buckets group similar pages so search only opens promising groups. A flat store still means check everyone.',
        visual: 'two-indexes',
        caption: 'Graph hops, cluster buckets, or a flat scan.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 3,
    panels: [
      {
        title: 'Skipping pages can miss',
        body: 'An index that skips pages can miss a true neighbor. That miss is the cost of not checking everyone. Exact search is the ground truth you measure against.',
        visual: 'skip-can-miss',
        caption: 'Faster search can drop a real neighbor.',
      },
      {
        title: 'Name approximate search',
        body: 'Approximate nearest neighbors — ANN — trades a little Recall@k for much less wait. Widen how far the index looks until your questions clear, then pin it. Faithfulness still asks whether the write stayed on those pages.',
        visual: 'name-ann',
        caption: 'ANN = fast, not exact. Measure both jobs.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 4,
    panels: [
      {
        title: 'Hard rules belong in the search',
        body: 'Tenant, region, date, and who may see a page are not hints for the writer. Apply them when you search so illegal pages never make the shortlist. Speed and cost move when the allowed set changes.',
        visual: 'filter-first',
        caption: 'Filter first. Do not hope the write hides a leak.',
      },
      {
        title: 'Search then drop can starve',
        body: 'Take the nearest ten, then drop the ones that fail the rule, and you can return two — or none — even when legal neighbors exist. Filter first, or scan just the allowed set. Over-fetch then drop is a workaround, not a guarantee.',
        visual: 'postfilter-starve',
        caption: 'Postfilter can empty a shortlist that should be full.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 5,
    panels: [
      {
        title: 'Two indexes at scale',
        body: 'The neighbor-graph index is HNSW: hop search, high recall, extra memory for links. The bucket index is IVF: group by cluster, search a few groups. Widen the hop search or visit more groups to buy Recall@k at the cost of wait.',
        visual: 'hnsw-vs-ivf',
        caption: 'HNSW spends RAM. IVF spends cluster training.',
      },
      {
        title: 'Pick the scan that fits',
        body: 'Millions of pages: use ANN. Hundreds: exact scan is simpler and correct. A tiny allowed set after a hard filter: scan that set. Split extreme tenants into their own indexes. Measure Recall@k on your questions when you change the width.',
        visual: 'scale-choice',
        caption: 'Size and filters pick the index, not fashion.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 1,
    panels: [
      {
        title: 'One list always misses',
        body: 'Keyword lookup needs the same words. Meaning lookup needs the same idea. A part number and a paraphrase fail on opposite lists. Run both, then merge into one ranking.',
        visual: 'two-lists',
        caption: 'Keyword list and meaning list. Each misses what the other finds.',
      },
      {
        title: 'Name the pair hybrid',
        body: 'Running both lookups and merging into one ranking is hybrid search. Neither list is the whole system. How you merge is a later lesson. First, keep both doors open.',
        visual: 'name-hybrid',
        caption: 'Hybrid = both lists, then one ranking.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 2,
    panels: [
      {
        title: 'Do not add the two scores',
        body: 'Keyword scores and meaning scores live on different scales. Adding them is noise. Use each page’s place on each list, then add those place-votes.',
        visual: 'rank-not-score',
        caption: 'Place on the list counts. Raw scores do not mix.',
      },
      {
        title: 'Name the fuse RRF',
        body: 'Reciprocal rank fusion scores a page as 1 over (60 plus its rank), once per list, then sums. A page missing a list adds nothing. Agreement from both lists rises.',
        visual: 'name-rrf',
        caption: 'RRF = sum of 1 / (60 + rank) from each list.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 3,
    panels: [
      {
        title: 'Lean on the list that fits',
        body: 'Equal votes treat a noisy list like a sharp one. Give more weight to the list that usually finds the page. Keyword weight helps codes. Meaning weight helps reworded asks.',
        visual: 'weight-knobs',
        caption: 'Weight the useful list. Do not mute the other.',
      },
      {
        title: 'Name BM25 and the two scores',
        body: 'The keyword scorer is BM25. Then track two jobs: Recall@k — did the needed page make the cut? Faithfulness — did the write stay on those pages?',
        visual: 'named-scores-hybrid',
        caption: 'BM25 = keyword ranker. Recall@k = found it. Faithfulness = stuck to it.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 4,
    panels: [
      {
        title: 'A bad fuse hides the page',
        body: 'Adding raw scores, inventing a rank for an empty list, or using no smoother can bury the hit. A missing list must add zero. A smoother near 60 stops one lucky first place from dominating.',
        visual: 'fuse-fail',
        caption: 'Bad mix: raw scores, empty list, or no smoother.',
      },
      {
        title: 'Two lookups wait and bill',
        body: 'You run two lookups before the write. Wait is time to the first word. Cost is what you paid to query both indexes and read the merged pages. Parallel helps; the slower list still sets the floor.',
        visual: 'dual-retrieve',
        caption: 'Speed = wait. Cost = both lookups plus the pages you read.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 5,
    panels: [
      {
        title: 'Ship the mix you measured',
        body: 'Copying someone else’s weights is a guess. Label real queries. Score keyword-only, meaning-only, and the fused mix. Keep the mix that moves your bars.',
        visual: 'measure-mix',
        caption: 'Your labeled asks pick the weights.',
      },
      {
        title: 'Lean lexical or meaning on purpose',
        body: 'Catalog codes want more keyword weight. Support paraphrases want more meaning weight. Freeze the mix until the next measured change. Do not retune from one complaint.',
        visual: 'lean-mix',
        caption: 'Codes lean keyword. Rewords lean meaning. Then freeze.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 1,
    panels: [
      {
        title: 'Coverage is not order',
        body: 'A fast first grab can land the needed page in a pile of forty and still leave it at twelve. The writer reads the top few. Re-score that shortlist against this question and put the best pages first.',
        visual: 'second-pass',
        caption: 'Wide grab, then a careful re-order.',
      },
      {
        title: 'Name the second pass rerank',
        body: 'That re-score is rerank. It only sees what the first grab sent. A miss outside the shortlist stays a miss. Do not scan the whole library with the careful pass, and do not grab more pages instead of ordering.',
        visual: 'name-rerank',
        caption: 'Rerank = re-order a shortlist. It cannot recover a miss.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 2,
    panels: [
      {
        title: 'Separate lists flatten the pair',
        body: 'The first grab encodes the question and each page on its own, then compares the two lists. “Causes nausea” sits near “treatment for nausea.” Those lists never met, so negation and conditions disappear.',
        visual: 'pair-score',
        caption: 'Alone-then-compare misses “not” and conditions.',
      },
      {
        title: 'Name the joint reader',
        body: 'A bi-encoder is that cheap first grab — page lists can be stored. A cross-encoder reads question and page together and emits one score. One full pass per pair, at question time. Use it on the shortlist, not the library.',
        visual: 'name-cross',
        caption: 'Bi-encoder grabs. Cross-encoder re-scores pairs.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 3,
    panels: [
      {
        title: 'Each pair has a wait',
        body: 'A cross-encoder re-pays on every pair. Score two hundred candidates and users feel the pause before the first word. Quality often flattens long before a thousand pairs. Right-size the shortlist.',
        visual: 'pair-wait',
        caption: 'Wait and bill scale with pair count.',
      },
      {
        title: 'Name the two jobs again',
        body: 'Recall@k asks whether the needed page made the first-grab cut. Rerank cannot add a miss. Faithfulness asks whether the write stayed on the re-ordered pages. Better top slots help the second bar, not by magic the first.',
        visual: 'name-rerank-scores',
        caption: 'Recall@k = it arrived. Faithfulness = the write stayed.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 4,
    panels: [
      {
        title: 'Skip the easy path',
        body: 'Ticket 1842 already has one exact page. Typeahead cannot pay a tenth of a second. Skip the second pass there. Keep it on the policy assistant, where the writer only sees a few pages and near-matches still fool the first grab.',
        visual: 'when-skip',
        caption: 'Skip exact and tiny-budget paths. Keep it when order decides.',
      },
      {
        title: 'Wait and bill are the skip meters',
        body: 'Speed is wait before the first word. Cost is what you paid to score those pairs. Lower is better on both. A 1-point lift for 200ms on an already-precise flow is a skip, then a re-measure — not a hidden dashboard.',
        visual: 'skip-budget',
        caption: 'Speed = wait. Cost = pair-scoring bill. Lower is better.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 5,
    panels: [
      {
        title: 'Cheap shrink, then expensive order',
        body: 'Four hundred candidates will not fit the accurate joint reader. A cheap scorer cuts the set; the expensive scorer picks the final five. Do not starve the first grab to make the last model cheap — that miss cannot be recovered.',
        visual: 'cascade-funnel',
        caption: 'Wide grab → cheap cut → expensive top five.',
      },
      {
        title: 'Spend the costly pass on fewer survivors',
        body: 'A cascade’s rule is simple: expensive scoring on the fewest candidates that still hit the precision target. If the cheap cut drops gold pages, widen it. If quality flattened, stop feeding the large model extra pairs.',
        visual: 'spend-few',
        caption: 'Fewest expensive pairs that still hold quality.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 1,
    panels: [
      {
        title: 'Say the ask plainly',
        body: 'Lookup matches the string you send, not the thought behind it. “that fee thing” retrieves shipping FAQs. Restate the ask so the policy name is in the query. Keep ticket codes. Do not invent filters the user never said.',
        visual: 'restated-ask',
        caption: 'Messy ask in. Standalone search string out.',
      },
      {
        title: 'Name the rewrite',
        body: 'That restatement is query rewrite. It is a search string, not an answer. A rewrite that drops ERR-2041 hides the ticket page. A rewrite that adds “Prime only” hunts the wrong policy.',
        visual: 'name-rewrite',
        caption: 'Rewrite = restate the ask for lookup. Keep codes.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 2,
    panels: [
      {
        title: 'Write a fake passage',
        body: 'Short questions and long pages often share no words. “Heat pump” misses pages titled vapor-compression. Write a short fake passage, embed that, and retrieve real neighbors. The probe can invent a clause. Do not cite it.',
        visual: 'fake-passage',
        caption: 'Passage-shaped probe. Retrieve real pages.',
      },
      {
        title: 'Name HyDE',
        body: 'That path is HyDE: hypothetical document embeddings. Skip it on part number P-9901 — the code already matches. Use it when a clear rewrite still sits far from page wording.',
        visual: 'name-hyde',
        caption: 'HyDE = embed a fake passage, find real neighbors.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 3,
    panels: [
      {
        title: 'Several asks, one hunt',
        body: 'One rewrite commits to one reading. “Best laptop for school” might mean cheap or light. Issue a few rewritten asks, look each up, and merge. Stop once extra paraphrases repeat the same pages.',
        visual: 'several-asks',
        caption: 'Fan out a few asks. Merge the piles.',
      },
      {
        title: 'Name the two jobs again',
        body: 'Recall@k asks whether the needed page made any of the merged cuts. Faithfulness asks whether the write stayed on those pages. More asks after a plateau raise wait, not the first bar.',
        visual: 'name-multi-scores',
        caption: 'Recall@k = it arrived. Faithfulness = the write stayed.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 4,
    panels: [
      {
        title: 'That points at last turn',
        body: '“Does that apply to annual plans?” is not a search string. The index never saw last turn. Copy the missing noun in: refund SLA on annual plans. Attach the correct earlier name. “the second option” is not a guess.',
        visual: 'dangling-that',
        caption: 'Resolve the pointer. Then look up.',
      },
      {
        title: 'Wait and bill for the rewrite',
        body: 'Speed is wait before the first word, including the rewrite call. Cost is what you paid to rewrite and search. Lower is better on both. Skip thanks. Spend the rewrite on real follow-up asks.',
        visual: 'followup-budget',
        caption: 'Speed = wait. Cost = rewrite plus lookup. Lower is better.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 5,
    panels: [
      {
        title: 'Judge the rewrite by pages found',
        body: 'Fluent prose is not a ship gate. Compare rewrite versus raw on labeled asks. If the gold page disappears, keep the raw path. Shadow the winner before everyone gets the change.',
        visual: 'rewrite-vs-raw',
        caption: 'Labeled retrieval first. Taste is not a metric.',
      },
      {
        title: 'Keep the identifiers',
        body: 'Id-shaped asks already match. Bypass the rewriter so ERR-2041 stays verbatim. If Recall@k is already high, the rewrite is wait without headroom. Measure, gate, then promote.',
        visual: 'keep-ids',
        caption: 'Bypass ids. Skip when coverage is already high.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 1,
    panels: [
      {
        title: 'Score the two jobs',
        body: 'Lookup can miss a page. The write can invent a claim. A single 72% quality tile hides which job broke. Count them separately against official answers. Taste is not a score.',
        visual: 'two-jobs-score',
        caption: 'Find job. Stick job. No blended tile.',
      },
      {
        title: 'Name score answers',
        body: 'That count is how you score answers. Check the official list: did the needed page arrive, and did the write stay on the pile? A clean write on the wrong pile is still a find failure.',
        visual: 'name-score-answers',
        caption: 'Official list in. Two counts out.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 2,
    panels: [
      {
        title: 'Write the labels down',
        body: 'A remembered chat is not a set. Store real asks, the pages that must arrive, and the claims that must hold. Include ticket ids and known misses. Happy-path-only rows lie.',
        visual: 'gold-card',
        caption: 'Ask, required page, required claim.',
      },
      {
        title: 'Name the gold set',
        body: 'That frozen sample is a gold set. Generated asks can fill gaps only after a person checks a sample against real pages. Do not score the bot against its own last draft.',
        visual: 'name-gold-set',
        caption: 'Gold set = frozen labeled asks. Anecdotes are not rows.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 3,
    panels: [
      {
        title: 'Replay before you promote',
        body: 'Run the current bot on the frozen set before a change reaches everyone. That replay is offline eval. It only sees what you labeled. A month of green on twelve asks is not “done.”',
        visual: 'offline-run',
        caption: 'Frozen set → bot → two scores.',
      },
      {
        title: 'Name the two scores again',
        body: 'Recall@k asks whether the needed gold page made the cut. Faithfulness asks whether the write stayed on the pages that arrived. An 8% blended slide can hide a falling job. Do not blend.',
        visual: 'name-offline-scores',
        caption: 'Recall@k = arrived. Faithfulness = stayed.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 4,
    panels: [
      {
        title: 'Live traffic leaves the set',
        body: 'A green suite can sit next to rising tickets. Live users hit asks you never labeled. Retries, tickets, and abandon are online signals. Thumbs alone are weak and easy to game.',
        visual: 'live-signals',
        caption: 'Live is a net. Gold is the replay.',
      },
      {
        title: 'Wait and bill are live too',
        body: 'Speed is wait before the first word. Cost is what you paid to answer live traffic. Lower is better on both. Sample failures, label them, and grow the gold set. Do not replace gold with thumbs.',
        visual: 'online-budget',
        caption: 'Speed = wait. Cost = live bill. Lower is better.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 5,
    panels: [
      {
        title: 'A drop blocks the ship',
        body: 'If gold Recall@k or Faithfulness got worse, the change does not reach everyone. A launch thread does not override that. Gate the two scores separately. A blend is how misses ship.',
        visual: 'gate-bar',
        caption: 'Gold drop → block. Flat → canary. Live sour → rollback.',
      },
      {
        title: 'Canary what is flat',
        body: 'Flat gold is necessary, not sufficient. Canary a slice, watch live signals, keep a rollback. Live traffic can still break after a green suite.',
        visual: 'ship-or-stop',
        caption: 'Per-job lines. Rollback stays on the gate.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 1,
    panels: [
      {
        title: 'Stay on the pages',
        body: 'Every claim must sit on a retrieved page, or you stop. A fluent courtesy extra still leaves the pile. Relevant is not the same as supported. Memory is not a page.',
        visual: 'stay-on-pages',
        caption: 'On the pages, or do not ship it.',
      },
      {
        title: 'Name grounded vs on-ask',
        body: 'Grounded means the pages support the sentence. On-ask means it answers the question. A recitation of warehouse hours can be fully supported and still miss “how long.” Do both jobs.',
        visual: 'name-grounded',
        caption: 'Supported, and it answers the ask.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 2,
    panels: [
      {
        title: 'Pointers that support',
        body: 'A citation is a stored id the user can open, and the span must state the claim. A footnote on the wrong line, or a pretty path that is not in your map, is still unsupported.',
        visual: 'cite-span',
        caption: 'Pointer resolves. Span states the claim.',
      },
      {
        title: 'Name cite or invent',
        body: 'Cite means pointer plus support. Invent means a decorative footnote or a URL you made up. One span supports one claim. Drop extras the span does not hold.',
        visual: 'name-cite-claim',
        caption: 'Real id. Real support. Or drop it.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 3,
    panels: [
      {
        title: 'Two kinds of made-up',
        body: 'A contradiction fights a page that is already in the pile. An unsupported claim is simply absent, even if it is true in the world. Both are hallucinations here. Faithfulness is pile-bounded.',
        visual: 'two-hallucinations',
        caption: 'Fights the page, or never on the page.',
      },
      {
        title: 'Name the two scores',
        body: 'Recall@k asks whether the needed page arrived. Faithfulness asks whether the write stayed on that pile. Off-ask is a different job — a supported miss is not a Faithfulness fail. Do not blend.',
        visual: 'name-faith-scores',
        caption: 'Recall@k = arrived. Faithfulness = stayed.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 4,
    panels: [
      {
        title: 'A second model scores support',
        body: 'A judge model is a second model that scores each claim against the pages you hand it, using a support rubric. Without pages and a yes/no per claim, it scores vibe, length, or “did this help.”',
        visual: 'judge-rubric',
        caption: 'Pages plus claims in. Support out.',
      },
      {
        title: 'Wait, bill, and judge traps',
        body: 'Speed is wait before the first word. Cost is what you paid to score. Lower is better. Sample the expensive judge. RAGAS is one published suite that splits claims and checks support — the idea is claim-level, not the brand.',
        visual: 'judge-budget',
        caption: 'Sample the judge. Always-on cheap check.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 5,
    panels: [
      {
        title: 'Refuse when pages do not hold it',
        body: 'Empty retrieval means refuse the claim. Require citations that resolve and support. A 0.94 judge score does not waive a missing pointer. Charm is not a gate.',
        visual: 'cite-or-stop-guard',
        caption: 'Empty pile → refuse. No pointer → block.',
      },
      {
        title: 'Layer cheap checks',
        body: 'Always check citations. Sample a judge on risky asks. Block if any layer fails. A nightly score still lets users see the invention first. Guards belong at write time.',
        visual: 'guard-stack',
        caption: 'Write or refuse. Cite. Sample. Block.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 1,
    panels: [
      {
        title: 'Pack the few pages',
        body: 'The writer only sees what you hand it. Pack the few retrieved pages that answer this ask. Dumping the whole neighbor pile buries the exception. Copies steal slots.',
        visual: 'pack-few',
        caption: 'Select the pages this ask needs.',
      },
      {
        title: 'Name pack context',
        body: 'That choice is packing context. A clean recitation of the wrong page still fails the user. Memory is not a page you packed. Hand a short tray, then write.',
        visual: 'name-pack',
        caption: 'The tray is a choice, not a dump.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 2,
    panels: [
      {
        title: 'A present page can be unused',
        body: 'The exception can sit in the pack and still be skipped if it sits in the middle of a long tray. The writer leans on the start and the end. Presence is not use.',
        visual: 'lost-middle',
        caption: 'Start and end are used. The middle is not.',
      },
      {
        title: 'Name lost in the middle',
        body: 'That skip is lost in the middle. Move the needed page to an edge. Do not pad a short pack that already works — padding creates the dead middle you then have to rescue.',
        visual: 'name-u-shape',
        caption: 'Present is not used. Seat it on an edge.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 3,
    panels: [
      {
        title: 'Fit inside the budget',
        body: 'Packed text has a hard token budget. Overflow is cut, not magically read. A large window is not a reason to fill it. Cut copies and off-ask pages first so the exception still fits.',
        visual: 'token-budget',
        caption: 'If it does not fit, it is not seen.',
      },
      {
        title: 'Name the budget scores',
        body: 'Recall@k asks whether the needed page arrived. Faithfulness asks whether the write stayed on the pile the writer actually saw. A budget cut or a stitched add-on is a stick miss. Do not blend.',
        visual: 'name-budget-scores',
        caption: 'Recall@k = arrived. Faithfulness = stayed.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 4,
    panels: [
      {
        title: 'Seat what must be used',
        body: 'The same pages in a different seat change whether the writer uses them. Put needed pages on the edges. Put the ask at the end. File order is not use order. Do not shuffle seats.',
        visual: 'order-edges',
        caption: 'Same pages. Different seat. Use changes.',
      },
      {
        title: 'Wait, bill, and order',
        body: 'Speed is wait before the first word. Cost is what you paid to pack. Lower is better. Re-seating a page is cheaper than adding twenty more. 0.9s and $1.00 are the bot right now.',
        visual: 'order-budget',
        caption: 'Re-seat. Do not grow the pile.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 5,
    panels: [
      {
        title: 'Write the pack rule',
        body: 'A context policy is a written keep / seat / cut rule. Habits are not a policy. Keep the pages that answer, seat them on the edges, and cut junk first when the budget is tight.',
        visual: 'policy-card',
        caption: 'Keep. Seat. Cut. Same every time.',
      },
      {
        title: 'Never-cut and no filler',
        body: 'Name what is never cut: the answering page and the citation rule. A demo does not waive that. Do not invent a summary page to fill the tray. Apply the rule at pack time.',
        visual: 'policy-drop',
        caption: 'No demo waiver. No invented filler.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 1,
    panels: [
      {
        title: 'Look, write, check',
        body: 'One-shot RAG looks once and writes. A tool loop can check the draft and look again if a needed page is missing. If the check already passed, stop looking. Do not write from memory first.',
        visual: 'look-then-check',
        caption: 'Look, write, check. Look again only on a gap.',
      },
      {
        title: 'Name the tool loop',
        body: 'That return trip is a tool loop. Extra looks without a check add junk. A decorated memory draft is still ungrounded. The loop starts with a look.',
        visual: 'name-tool-loop',
        caption: 'A second look after a check. Not a wander.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 2,
    panels: [
      {
        title: 'Name the next look',
        body: 'Before you call a tool, write the next lookup string. Hop 2 should use what hop 1 must find. Repeating a vague string is not a plan. A plan that never calls a tool is theater.',
        visual: 'next-look-first',
        caption: 'Write the next string, then run it.',
      },
      {
        title: 'Name plan then act',
        body: 'Plan then act means name the next look and run that look. Do not wander to an unrelated search mid-loop. The plan steers the same loop. It does not replace it.',
        visual: 'name-plan-act',
        caption: 'Name it. Then call it. Do not wander.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 3,
    panels: [
      {
        title: 'Hop 2 needs hop 1',
        body: 'A multi-hop ask hides a second entity. Hop 2 cannot be written until hop 1 returns a name. Reusing the original ask is still one hop. One grab cannot replace the chain.',
        visual: 'chain-of-looks',
        caption: 'Find the name, then look it up.',
      },
      {
        title: 'Name multi hop',
        body: 'Recall@k asks whether each needed page arrived. Faithfulness asks whether the write stayed on those hops. Stitching two true hops into one false bundle is a stick miss. Do not blend.',
        visual: 'name-multi-hop',
        caption: 'Recall@k = arrived. Faithfulness = stayed.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 4,
    panels: [
      {
        title: 'End the loop on purpose',
        body: 'A stop rule ends the loop: the check passed, the hop cap hit, or the pages still cannot help. Do not invent a missing hop to exit. Do not run a coverage hop after a pass.',
        visual: 'pass-cap-refuse',
        caption: 'Pass, cap, or refuse. No invented exit.',
      },
      {
        title: 'Wait, bill, and stops',
        body: 'Speed is wait before the first word. Cost is what you paid for those looks. Lower is better. 0.9s and $1.00 are the bot right now. An unbounded loop is a stop-rule miss.',
        visual: 'stop-budget',
        caption: 'Each extra look is wait and bill.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 5,
    panels: [
      {
        title: 'Score the path',
        body: 'A grounded last sentence can still hide dummy hops. Agent eval scores useful looks and a lawful stop, not hop count and not the last line alone.',
        visual: 'path-not-last-line',
        caption: 'Path first. Last line second.',
      },
      {
        title: 'Name agent eval',
        body: 'Prefer the planned trace when two writes match. Reward reasons, not length. Dummy hops already cost wait and bill. Score the path when the loop runs.',
        visual: 'name-agent-eval',
        caption: 'Needed hops. On-time stop. Grounded write.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 1,
    panels: [
      {
        title: 'Hold the ship',
        body: 'A launch thread or a fluent demo is not a gate. Replay the two jobs on labeled asks first. Then send a small live slice and keep a rollback. Live users hit asks you never labeled.',
        visual: 'ship-gate',
        caption: 'Replay. Then a slice. Then grow.',
      },
      {
        title: 'Name ship safely',
        body: 'Ship safely means the two jobs held, then a canary with a rollback ready. Do not flip everyone at noon because the suite was green. Thumbs on a demo miss the ugly asks.',
        visual: 'name-ship-safely',
        caption: 'Evidence first. Then a small slice.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 2,
    panels: [
      {
        title: 'Grounded can still be old',
        body: 'A write can stay on last month’s price list. Buyers still get the wrong number. Freshness is a clock for how old a page or grant may be. Nightly cannot meet an hour line.',
        visual: 'fresh-clock',
        caption: 'Stuck to a stale pile is still wrong.',
      },
      {
        title: 'Name the freshness line',
        body: 'A freshness SLA is that clock plus a refresh that can hit it. Refresh on change for hour lines. Refresh grants even when the words did not move. A hedge is not a refresh.',
        visual: 'name-fresh-sla',
        caption: 'Time line. Then a refresh that meets it.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 3,
    panels: [
      {
        title: 'Filter before the writer',
        body: 'An ACL filter runs at retrieve. Only pages this user may see enter the grab. A prompt that says do not leak is too late: the writer already read the page. Tenant scope is the same rule.',
        visual: 'acl-at-retrieve',
        caption: 'Allow list first. Then write.',
      },
      {
        title: 'Name ACL filters',
        body: 'Recall@k is find on the authorized set. Post-filter starves that set. Faithfulness to a forbidden page is a leak, not a quality win. Stale grants are a freshness miss; a missing filter never ran.',
        visual: 'name-acl-scores',
        caption: 'Recall@k = legal find. Faithfulness ≠ leak.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 4,
    panels: [
      {
        title: 'Cap wait and bill',
        body: 'A cost budget caps wait and bill. It does not waive the ACL filter, freshness, or replay. Cut extra hops and 100% judging. A cache near-miss that saves bill is still a wrong answer.',
        visual: 'cost-cap',
        caption: 'Cap spend. Keep the gates.',
      },
      {
        title: 'Wait, bill, and gates',
        body: 'Speed is wait before the first word. Cost is what you paid. Lower is better. 0.9s and $1.00 are the bot right now. A cheaper model still has to pass the two jobs, then a canary.',
        visual: 'cost-budget-meters',
        caption: 'Lower wait and bill. Gates stay.',
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 5,
    panels: [
      {
        title: 'Write who does what',
        body: 'An ops playbook names who pages, who rolls back, and what users hear. Slack guesses are not a playbook. A launch thread does not keep a leaking ranker. Roll back, then patch.',
        visual: 'ops-card',
        caption: 'Owner, rollback, user line.',
      },
      {
        title: 'Name the playbook',
        body: 'Write the never-cut list: ACL and freshness stay. Cut extras first when the bill cap trips. Run the page during the break. Users should not wait for a nightly write-up.',
        visual: 'ops-never-cut',
        caption: 'Who, rollback, users, untouchables.',
      },
    ],
    sandbox: 'none',
  },
]

export function getLesson(worldId: string, depth: number): Lesson | undefined {
  return lessons.find((l) => l.worldId === worldId && l.depth === depth)
}

export function hasLesson(worldId: string, depth: number): boolean {
  return lessons.some((l) => l.worldId === worldId && l.depth === depth)
}
