export interface Misconception {
  readonly id: string
  readonly description: string
}

/** Controlled misconception families for wrong answers. */
export const MISCONCEPTIONS = [
  { id: 'wrong-answer-means-retrieval-miss', description: 'An unsupported answer proves retrieval failed even when the needed passage was found.' },
  { id: 'missing-evidence-proves-absence', description: 'A bounded search without support proves a claim false or a source nonexistent everywhere.' },
  { id: 'exact-dedup-means-diversity', description: 'Removing repeated chunk IDs also removes repeated facts across different passages.' },
  { id: 'more-context-better', description: 'More, duplicated, expanded, or summarized context always improves the answer without losing needed detail.' },
  { id: 'rerank-adds-recall', description: 'A reranker can recover relevant documents absent from the first-stage candidate set.' },
  { id: 'topk-fixes-faithfulness', description: 'Increasing retrieval volume or repeating search is enough to fix unsupported generated claims.' },
  { id: 'bigger-llm-fixes-retrieval', description: 'A larger generator repairs missing or incorrect retrieved evidence.' },
  { id: 'dense-matches-exact-codes', description: 'Dense retrieval makes lexical search unnecessary even for exact identifiers.' },
  { id: 'retrain-for-fresh-facts', description: 'Changing facts can be handled without refreshing the indexed source evidence.' },
  { id: 'cite-hyde-probe', description: 'A generated hypothetical document is real source evidence that can be cited.' },
  { id: 'overlap-always-helps', description: 'More chunk overlap improves retrieval regardless of duplication and cost.' },
  { id: 'cosine-equals-relevance', description: 'A vector similarity number directly proves relevance or transfers unchanged across settings.' },
  { id: 'judge-without-position-check', description: 'A judge verdict is reliable without checking source position, evidence, and reviewed examples.' },
  { id: 'retrieved-source-is-true', description: 'A retrieved source is necessarily true and current in the real world.' },
  { id: 'plausibility-is-support', description: 'Fluency, probability, or a conservative setting proves a claim is supported by source text.' },
  { id: 'feedback-is-ground-truth', description: 'Behavior, ratings, or generated labels are verified evaluation truth without source review.' },
  { id: 'starting-meters-are-player-grade', description: 'The scenario starting metrics grade the player instead of describing the current bot.' },
  { id: 'starting-meters-are-post-choice-gains', description: 'The bot’s starting metrics describe gains from a choice the player has not made.' },
  { id: 'acl-after-generation', description: 'Access safety can be enforced after generation or by trusting retrieved text.' },
  { id: 'cache-ignores-acl', description: 'A cached result may ignore the caller, query, or source version that changes the answer.' },
  { id: 'offline-replay-replaces-canary', description: 'Offline tests or a rollback plan make a measured live canary unnecessary.' },
  { id: 'cost-cap-waives-gates', description: 'A spend cap permits skipping required quality, access, or release checks.' },
  { id: 'incident-response-improvised', description: 'Ownership and rollback steps can be improvised during a production incident.' },
  { id: 'chunk-size-universal', description: 'One chunk size or character-count proxy works across documents and tokenizers.' },
  { id: 'chunk-boundary-loses-context', description: 'Splitting away headings, exceptions, or table headers does not change chunk meaning.' },
  { id: 'mixed-embedding-spaces', description: 'Vectors from incompatible models or altered dimensions preserve comparable geometry.' },
  { id: 'normalization-preserves-dot', description: 'Normalizing a vector leaves its raw dot-product scores unchanged.' },
  { id: 'embedding-needs-shared-words', description: 'Semantic retrieval needs exact word overlap between the query and document.' },
  { id: 'embedding-is-lossless-text', description: 'An embedding preserves exact source text or its dimension count equals token count.' },
  { id: 'dimension-is-input-length', description: 'The number of output vector dimensions determines how much source text the model accepts.' },
  { id: 'dimension-pruning-preserves-neighbors', description: 'Dropping coordinates preserves nearest neighbors when applied consistently or followed by normalization.' },
  { id: 'public-benchmark-transfers', description: 'A model size, dimension count, or public ranking guarantees quality on this corpus.' },
  { id: 'hybrid-means-score-average', description: 'Fusion scores and ranks can be combined or interpreted without their method-specific rules.' },
  { id: 'hybrid-parallel-is-free', description: 'Extra retrieval, rewriting, or reranking work adds no response time or serving cost, or those costs only arise during training.' },
  { id: 'hybrid-equal-weights-generalize', description: 'One fixed dense-keyword weight mix works for every query type without evaluation.' },
  { id: 'filter-after-ann-is-safe', description: 'Filtering after approximate search cannot starve the allowed result set.' },
  { id: 'ann-is-exact', description: 'Approximate indexes and compression preserve exact neighbors and interchangeable search behavior.' },
  { id: 'exact-scan-scales', description: 'Exact scan or indexed search is always the right choice regardless of measured corpus scale.' },
  { id: 'prompt-replaces-retrieval', description: 'A stricter prompt can replace retrieving current source documents.' },
  { id: 'eval-queries-match-docs', description: 'An easy, document-worded test set represents hard production queries.' },
  { id: 'context-order-does-not-matter', description: 'Passage position inside a long prompt cannot change answer quality.' },
  { id: 'citation-proves-support', description: 'A citation marker proves the attached claim is stated by that source passage.' },
  { id: 'topk-is-the-context-budget', description: 'Retrieval count, score cutoff, and final prompt assembly are the same control.' },
  { id: 'tool-use-replaces-eval', description: 'Tool use, hop count, or a good final answer proves the agent path was sound.' },
  { id: 'plan-is-action', description: 'Writing a retrieval plan counts as executing the planned tool calls.' },
  { id: 'single-hop-suffices-for-dependent-query', description: 'One retrieval or a graph alone resolves a question whose later evidence depends on earlier results.' },
  { id: 'faithfulness-is-word-overlap', description: 'Source support can be judged from lexical overlap alone.' },
  { id: 'cross-encoder-pair-scores-reusable', description: 'Query-document pair scores can be reused across queries or encoded separately as if jointly read.' },
  { id: 'rewrite-drops-identifiers', description: 'A fluent rewrite may drop identifiers, invent constraints, or guess intent without harming retrieval.' },
  { id: 'multi-query-volume-guarantees-recall', description: 'More query variants or automatic diversification guarantees relevant evidence without measurement.' },
  { id: 'retrieval-sees-unsent-context', description: 'Retrieval can resolve conversation references from context it was never given.' },
  { id: 'retrieval-ignores-rewrite', description: 'Retrieval silently uses the raw user turn even when the application submits a rewritten query.' },
  { id: 'recall-faithfulness-confused', description: 'Finding relevant evidence and supporting generated claims are the same evaluation result.' },
] as const satisfies readonly Misconception[]

export const MISCONCEPTION_IDS: readonly string[] = MISCONCEPTIONS.map((entry) => entry.id)

const MISCONCEPTION_ID_SET: ReadonlySet<string> = new Set(MISCONCEPTION_IDS)

export function isMisconception(id: string): boolean {
  return MISCONCEPTION_ID_SET.has(id)
}
