export interface Misconception {
  readonly id: string
  readonly description: string
}

/** Controlled tags for wrong options. Each description states the false belief. */
export const MISCONCEPTIONS = [
  {
    id: 'more-context-better',
    description: 'Stuffing more retrieved chunks into the prompt always makes the answer better.',
  },
  {
    id: 'rerank-adds-recall',
    description: 'A reranker can recover a relevant passage that the first-stage search never returned.',
  },
  {
    id: 'topk-fixes-faithfulness',
    description: 'Raising top-k stops the generator from stating claims that are not in the context.',
  },
  {
    id: 'bigger-llm-fixes-retrieval',
    description: 'A larger language model fixes answers when the retriever returned the wrong pages.',
  },
  {
    id: 'dense-matches-exact-codes',
    description: 'Embedding similarity reliably finds exact error codes, SKUs, and identifiers.',
  },
  {
    id: 'retrain-for-fresh-facts',
    description: 'New or corrected facts require retraining the generator instead of updating the index.',
  },
  {
    id: 'cite-hyde-probe',
    description: 'Citing a hypothetical probe passage shows that the answer is grounded in the corpus.',
  },
  {
    id: 'overlap-always-helps',
    description: 'Adding overlap between chunks always improves retrieval quality.',
  },
  {
    id: 'cosine-equals-relevance',
    description: 'A higher cosine score means the passage is a better answer to the question.',
  },
  {
    id: 'judge-without-position-check',
    description: 'An LLM-as-judge score is trustworthy without checking where the supporting passage sat in the prompt.',
  },
  {
    id: 'acl-after-generation',
    description: 'Dropping unauthorized spans after the model has already generated is enough to enforce access control.',
  },
  {
    id: 'cache-ignores-acl',
    description: 'A shared response cache can key only on the query and ignore the caller permissions.',
  },
  {
    id: 'chunk-size-universal',
    description: 'One chunk size is right for every document in the corpus.',
  },
  {
    id: 'mixed-embedding-spaces',
    description: 'Vectors from two different embedding models can be compared directly in one index.',
  },
  {
    id: 'keyword-search-obsolete',
    description: 'Keyword search is obsolete once dense vectors are in place.',
  },
  {
    id: 'hybrid-means-score-average',
    description: 'Hybrid retrieval is the arithmetic mean of the dense score and the keyword score.',
  },
  {
    id: 'rrf-score-is-probability',
    description: 'A reciprocal rank fusion score is a calibrated probability you can threshold.',
  },
  {
    id: 'filter-after-ann-is-safe',
    description: 'Applying a metadata or access filter after approximate nearest-neighbor search cannot starve the result list.',
  },
  {
    id: 'skip-vector-normalization',
    description: 'Leaving vectors unnormalized does not change nearest-neighbor order under cosine search.',
  },
  {
    id: 'temperature-grounds-answers',
    description: 'Lowering generation temperature forces the model to stick to the retrieved pages.',
  },
  {
    id: 'prompt-replaces-retrieval',
    description: 'A stricter system prompt can replace retrieving the source documents.',
  },
  {
    id: 'summaries-keep-every-fact',
    description: 'Indexing document summaries never drops the detail a later question needs.',
  },
  {
    id: 'duplicates-always-help-recall',
    description: 'Keeping near-duplicate chunks always raises recall.',
  },
  {
    id: 'eval-queries-match-docs',
    description: 'A golden set written in the same wording as the indexed documents proves production quality.',
  },
  {
    id: 'latency-is-only-the-llm',
    description: 'End-to-end latency is just the time the language model spends generating.',
  },
  {
    id: 'context-order-does-not-matter',
    description: 'The order of passages inside the prompt does not change what the model answers.',
  },
  {
    id: 'citation-proves-support',
    description: 'A bracketed citation means that claim actually appears in the cited passage.',
  },
  {
    id: 'query-rewrite-skips-recall',
    description: 'Rewriting the query into several variants removes the need to measure recall.',
  },
  {
    id: 'parent-expansion-is-free',
    description: 'Replacing a hit chunk with its parent document never adds irrelevant text.',
  },
  {
    id: 'quantization-keeps-neighbors',
    description: 'Quantizing an embedding index never changes which neighbors come back.',
  },
  {
    id: 'topk-is-the-context-budget',
    description: 'Every chunk you retrieve should be pasted into the prompt.',
  },
  {
    id: 'stopword-stripping-always-helps',
    description: 'Stripping stopwords always improves embedding retrieval.',
  },
  {
    id: 'stale-index-is-harmless',
    description: 'A stale index is harmless as long as the generator model is up to date.',
  },
  {
    id: 'tool-use-replaces-eval',
    description: 'Letting the model call a search tool means you no longer need a retrieval evaluation.',
  },
  {
    id: 'mmr-replaces-relevance',
    description: 'Maximal marginal relevance is a substitute for scoring whether a passage answers the question.',
  },
  {
    id: 'retrieved-text-is-trusted',
    description: 'Untrusted text inside retrieved chunks cannot change the answer when the user prompt itself is clean.',
  },
  {
    id: 'faithfulness-is-word-overlap',
    description: 'Faithfulness is the same measurement as lexical overlap between the answer and the context.',
  },
  {
    id: 'graph-replaces-chunk-retrieval',
    description: 'Building a knowledge graph makes chunk retrieval unnecessary.',
  },
  {
    id: 'cosine-cutoff-transfers',
    description: 'A fixed cosine cutoff stays valid across embedding models and corpora.',
  },
  {
    id: 'high-logprob-means-grounded',
    description: 'A high token probability means the answer came from the retrieved documents.',
  },
] as const satisfies readonly Misconception[]

export const MISCONCEPTION_IDS: readonly string[] = MISCONCEPTIONS.map((entry) => entry.id)

const MISCONCEPTION_ID_SET: ReadonlySet<string> = new Set(MISCONCEPTION_IDS)

export function isMisconception(id: string): boolean {
  return MISCONCEPTION_ID_SET.has(id)
}
