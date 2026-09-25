# Reranking — content review

World: `reranking` · 65 items

## Level 1

### Teaching panels

**Reorder the retrieved shortlist** — First-stage retrieval collects candidate chunks quickly. A relevant chunk can be in that shortlist but sit below less useful ones. Reranking scores the candidates again for the current query and changes their order before the final few are used.

**Caption:** Retrieve candidates, then rank those candidates more carefully.

**Visual key:** `second-pass`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

**Reranking cannot recover an absent chunk** — A reranker only sees the candidates supplied by first-stage retrieval. It can move a useful chunk from position twelve to the top, but it cannot add a chunk that retrieval missed. Check candidate coverage before blaming the second ranking.

**Caption:** A missed chunk outside the shortlist stays missed.

**Visual key:** `name-rerank`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

### Scenarios and questions

### reranking.d1.s1 — scenario

**Prompt:** The refund exception ranks twelfth in a shortlist of forty.

**Situation:** A support bot retrieves forty policy documents. The generator reads only the first few and misses an exception ranked twelfth, so its reply omits the cap.

**Input artifact:** Shortlist: Forty documents. The refund exception is twelfth.

1. Re-score the shortlist to put the exception in the top five
   - **Best answer.** The exception is already present; moving it into the top results gives generation useful evidence.
   - Evidence: Order: The exception moves into the top five.
   - Evidence: Coverage: No new documents are fetched.
   - Outcome: The generator now sees the exception among its first results.
2. Expand the candidate list to eighty without changing its order
   - Wrong answer. A wider candidate list keeps the same ordering, so the exception may stay outside the generator context.
   - Misconception: `more-context-better`
   - Evidence: Candidates: Eighty documents; same ranking.
   - Evidence: Top results: The exception remains buried.
   - Outcome: Retrieving more documents leaves the weak top order unchanged.
3. Ask the generator to prioritize the exception in the same ranked list
   - Wrong answer. An instruction cannot reorder the evidence or supply a missing source to the generator.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Order: The exception stays at twelve.
   - Evidence: Instruction: The generator receives no new evidence.
   - Outcome: A prompt cannot replace the re-ordering needed in this case.

**Explanation:** Re-score the existing shortlist so the policy exception reaches the generator context.

### reranking.d1.s2 — scenario

**Prompt:** The needed document is in the top forty but ranks below a near-match.

**Situation:** Logs show the needed policy document lands in the top forty every time. The generator cites a near-match ranked first, so the initial order does not match the query.

**Input artifact:** Shortlist: The needed document is in the forty. The order is wrong.

1. Re-score the shortlist against this query and move the policy document up
   - **Best answer.** The needed document is already present, so re-ordering can put it where generation will use it.
   - Evidence: Second pass: Scores each document against this query.
   - Evidence: Order: The needed policy moves up.
   - Outcome: Re-ordering puts the existing policy result ahead of the near-match.
2. Expand the candidate list while keeping the current ranking
   - Wrong answer. More candidates do not change which document currently ranks first.
   - Misconception: `more-context-better`
   - Evidence: Candidates: The list grows.
   - Evidence: Top result: The same near-match remains first.
   - Outcome: A larger list does not repair the rank of the current candidates.
3. Put the full shortlist into context and expect the same ranking to work
   - Wrong answer. Sending every candidate forward does not ensure the generator uses the right evidence.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Context: All forty documents are passed through.
   - Evidence: Answer: The near-match can still lead.
   - Outcome: More context does not guarantee the generator will select the supporting policy.

**Explanation:** The useful document already arrived; re-order it so the generator sees it first.

### reranking.d1.s3 — scenario

**Prompt:** A teammate wants the second pass to score the whole library.

**Situation:** Initial retrieval returns forty policy documents, with relevant answers sometimes at rank twelve. A teammate proposes scoring every stored document for each query, although the library has tens of thousands.

**Input artifact:** Library: The careful pass is aimed at every stored document.

1. Keep the second pass on the shortlist; it cannot recover a missing candidate
   - **Best answer.** A second pass can improve candidate order but cannot retrieve documents outside its input.
   - Evidence: Shortlist: The rank-twelve policy moves into the top five.
   - Evidence: Coverage: The same forty candidates are retained.
   - Outcome: The second pass improves the order of documents initial retrieval already returned.
2. Use the second pass as the full-library retrieval stage
   - Wrong answer. Applying the expensive scorer to the entire library would add substantial query-time work.
   - Misconception: `rerank-adds-recall`
   - Evidence: Scope: All stored documents are scored per query.
   - Evidence: Candidate list: The second pass replaces initial retrieval.
   - Outcome: The second pass now compares every stored document with each query.
3. Retrieve only five candidates, assuming the careful pass can restore any omission
   - Wrong answer. The second pass cannot recover policy documents omitted by initial retrieval.
   - Misconception: `rerank-adds-recall`
   - Evidence: Initial retrieval: Cut to five candidates.
   - Evidence: Coverage: An omitted policy stays missing.
   - Evidence: Second pass: It can only re-order those five.
   - Outcome: A narrow candidate set can omit the policy before re-ordering begins.

**Explanation:** Keep broad retrieval first; use the careful second pass only to re-order its candidates.

### reranking.d1.q1 — mcq

**Prompt:** What does the second pass change?

1. The order of documents already retrieved
   - The second pass changes rank among candidates it already received.
2. Whether retrieval can recover an omitted document
   - A missing document is outside the second pass input and stays missing.
   - Misconception: `rerank-adds-recall`
3. Whether candidate retrieval can be skipped entirely
   - A second pass needs a candidate list to score; it is not initial retrieval.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: The order of documents already retrieved

**Explanation:** Reranking changes candidate order; it cannot add missing documents or replace initial retrieval.

### reranking.d1.q2 — mcq

**Prompt:** The needed document is absent from first-stage retrieval. What must change?

1. Rerank the current shortlist more aggressively to recover it
   - A second pass cannot score a document outside its shortlist.
   - Misconception: `rerank-adds-recall`
2. Improve first-stage retrieval so the document becomes a candidate
   - First-stage retrieval must include a document before reranking can move it.
3. Use the highest-scoring near-match as a substitute for that document
   - A near-match may omit the exact fact that made the missing document necessary.
   - Misconception: `plausibility-is-support`

**Answer:** 2: Improve first-stage retrieval so the document becomes a candidate

**Explanation:** Improve first-stage retrieval when the needed document never reached the shortlist.

### reranking.d1.q3 — mcq

**Prompt:** Why can re-ordering a retrieved shortlist help the generator?

1. More candidates guarantee a better answer under the same ordering
   - A wider list can leave the same weak candidates at the top.
   - Misconception: `more-context-better`
2. Move a relevant shortlist document above the generator cutoff
   - Re-ordering can move the relevant document above the generator cutoff.
3. The second pass will restore a document missing from retrieval
   - Reranking cannot score a document that never entered its candidate set.
   - Misconception: `rerank-adds-recall`

**Answer:** 2: Move a relevant shortlist document above the generator cutoff

**Explanation:** Reranking can move a relevant retrieved document into the context the generator sees.

### reranking.d1.q4 — mcq

**Prompt:** The initial retrieval is fast and wide. The second pass should be…

1. Expand the list and keep its current order
   - More candidates do not repair a weak ranking at the top.
   - Misconception: `more-context-better`
2. Re-score the shortlist and move strong matches up
   - The second pass improves the order of the existing shortlist.
3. Use the second pass as the only retrieval stage
   - A second pass cannot provide the broad candidate coverage retrieval supplies.
   - Misconception: `rerank-adds-recall`

**Answer:** 2: Re-score the shortlist and move strong matches up

**Explanation:** Retrieve broadly for coverage, then re-score the shortlist for better order.

### reranking.d1.q5 — multi

**Prompt:** Pick TWO jobs of the second pass.

1. Score each shortlisted document against this query
   - Pairing each existing candidate with the query supports a better ranking.
2. Move the best matches to the top for generation
   - Putting useful documents first improves what the generator can read.
3. Recover relevant documents omitted by retrieval
   - The second pass has no access to documents missing from its input.
   - Misconception: `rerank-adds-recall`
4. Score the whole library before building a shortlist
   - The second pass is too expensive to replace broad candidate retrieval.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Score each shortlisted document against this query; 2: Move the best matches to the top for generation

**Explanation:** Reranking scores and orders the shortlist; it does not fetch or rebuild storage.

### reranking.d1.q6 — ordering

**Prompt:** Put the two-pass lookup in order.

1. Re-score the shortlist against the question
2. Retrieve a broad set of likely candidates
3. Keep the best few for the generator
4. Hear the question

**Answer:** Hear the question → Retrieve a broad set of likely candidates → Re-score the shortlist against the question → Keep the best few for the generator

**Explanation:** Ask the query, retrieve broadly, re-score carefully, then send a shortlist to generation.

### reranking.d1.q7 — matching

**Prompt:** Match each stage to its job.

1. Initial retrieval ↔ Fast, wide shortlist
2. Second pass ↔ Careful order on that list
3. Generator ↔ Answers from the re-ordered few

**Answer:** Initial retrieval ↔ Fast, wide shortlist; Second pass ↔ Careful order on that list; Generator ↔ Answers from the re-ordered few

**Explanation:** Initial retrieval finds candidates; reranking orders them; generation writes from the result.

### reranking.d1.q8 — mcq

**Prompt:** A near-match leads the shortlist. What risk follows?

1. The generator may ground its answer in the wrong document
   - The generator sees the near-match first and may rely on its claim.
2. Use a stronger generator to compensate for the low-ranked source
   - A stronger generator does not repair the ordering of retrieved evidence.
   - Misconception: `bigger-llm-fixes-retrieval`
3. Adding candidates will automatically move the right one first
   - A longer list does not change the ranking at its top positions.
   - Misconception: `more-context-better`

**Answer:** 1: The generator may ground its answer in the wrong document

**Explanation:** A weak top result can shape the answer even when better evidence arrived.

### reranking.d1.q9 — mcq

**Prompt:** When is a second pass the right fix?

1. Retrieval left the relevant document out of the shortlist
   - A second pass cannot fix a document that retrieval left out of the shortlist.
   - Misconception: `rerank-adds-recall`
2. The document arrived but ranks below what the generator reads
   - Re-ordering can move an existing useful document into the top results.
3. The generator makes a claim unsupported by every candidate
   - Ranking alone cannot guarantee that generation avoids unsupported claims.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: The document arrived but ranks below what the generator reads

**Explanation:** Reranking fixes a poor order, while missing evidence needs better retrieval.

### reranking.d1.q10 — mcq

**Prompt:** Rerank means…

1. Re-score and reorder the candidate shortlist
   - Reranking puts stronger existing candidates ahead of weaker matches.
2. Retrieve more candidates without changing their order
   - A wider list alone can leave the same near-match at the top.
   - Misconception: `more-context-better`
3. Use the second pass to search the whole library
   - The second pass re-orders retrieved candidates instead of replacing broad retrieval.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Re-score and reorder the candidate shortlist

**Explanation:** Rerank means scoring the shortlist again and changing its order.

## Level 2

### Teaching panels

**Separate vectors can miss a distinction** — A fast retriever can encode the query and chunk separately, then compare their vectors. That comparison may rank a near match highly despite a crucial word such as “not.” A second scorer can examine the query and candidate together.

**Caption:** A pairwise reading can inspect wording that separate vectors missed.

**Visual key:** `pair-score`

- Source: [Cross-Encoders | Sentence Transformers](https://www.sbert.net/examples/cross_encoder/applications/README.html)

**Bi-encoder and cross-encoder** — A bi-encoder makes reusable vectors for the query and chunks separately. A cross-encoder reads a query–chunk pair together and produces a relevance score for that pair. It can inspect interactions between their words, but it must score each new pair at query time.

**Caption:** Bi-encoder: separate vectors. Cross-encoder: one query–chunk score.

**Visual key:** `name-cross`

- Source: [Cross-Encoders | Sentence Transformers](https://www.sbert.net/examples/cross_encoder/applications/README.html)
- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://arxiv.org/abs/1908.10084)

### Scenarios and questions

### reranking.d2.s1 — scenario

**Prompt:** “Causes nausea” ranks beside “treatment for nausea.”

**Situation:** The bi-encoder ranks “causes nausea” beside “treatment for nausea.” The generator cites the treatment document for a causes query because separate embeddings missed the distinction.

**Input artifact:** Pair: “Causes nausea” sits next to “treatment for nausea.”

1. Score each candidate with the query and document read together
   - **Best answer.** Jointly reading the pair lets the cross-encoder account for the query-document interaction.
   - Evidence: Cross-encoder: Reads this query and candidate together.
   - Evidence: Order: The treatment document no longer leads.
   - Outcome: Joint scoring distinguishes the cause query from the treatment near-match.
2. Double the shortlist but keep separate-vector scoring
   - Wrong answer. A larger list still uses separate vectors and may leave the same near-match first.
   - Misconception: `more-context-better`
   - Evidence: Scoring: Separate vectors still rank candidates.
   - Evidence: Shortlist: Twice as many; near-match still leads.
   - Outcome: A wider list does not restore the interaction lost by separate scoring.
3. Trust the top separate-vector score as proof the document answers
   - Wrong answer. A high similarity score ranks candidates but does not establish that one answers the query.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Score: Highest separate-vector score stays on top.
   - Evidence: Support: The document does not answer this cause query.
   - Outcome: Similarity alone does not prove that a result answers the question.

**Explanation:** A cross-encoder reads the query and document together to distinguish their relationship.

### reranking.d2.s2 — scenario

**Prompt:** A teammate wants pair scoring across the whole corpus.

**Situation:** The separate-vector retriever returns several near-matches. A cross-encoder separates the query from those candidates when it reads each pair together. A teammate proposes applying that pair scorer to every stored document.

**Input artifact:** Cross-encoder: Aimed at every stored document.

1. Keep the cross-encoder on the shortlist after initial retrieval
   - **Best answer.** Initial retrieval supplies candidates; the cross-encoder then examines their query-document pairs.
   - Evidence: Scope: The cross-encoder sees only retrieved candidates.
   - Evidence: Initial retrieval: Still supplies a broad, cheap shortlist.
   - Outcome: The cross-encoder re-orders candidates that initial retrieval supplied.
2. Replace initial retrieval with corpus-wide cross-encoder scoring
   - Wrong answer. That reverses the intended stages by using joint scoring for broad candidate retrieval.
   - Misconception: `rerank-adds-recall`
   - Evidence: Scope: Every stored document is scored for each query.
   - Evidence: First stage: Broad candidate retrieval is replaced.
   - Outcome: The cross-encoder is used for broad candidate discovery instead of re-ordering retrieved candidates.
3. Cache pair scores by document ID and reuse them for similar queries
   - Wrong answer. A cross-encoder score depends on the exact query-document pair, not just the document.
   - Misconception: `cross-encoder-pair-scores-reusable`
   - Evidence: Cache key: Document ID only; the query is missing.
   - Evidence: This query: Its interaction with the document was never scored.
   - Outcome: Reusing a score for a different query can misrank the document.

**Explanation:** Retrieve candidates broadly, then let the cross-encoder re-order their query-document pairs.

### reranking.d2.s3 — scenario

**Prompt:** Which sequence gives retrieval and pair scoring their intended jobs?

**Situation:** The bi-encoder returns a cause policy and a treatment near-match. Reading each query-document pair together puts the cause policy first. A teammate proposes dropping one of the two stages.

**Input artifact:** Two passes: The bi-encoder retrieves candidates. A cross-encoder re-orders them.

1. Keep both: retrieve candidates separately, then re-order their query-document pairs
   - **Best answer.** The bi-encoder finds a broad set cheaply; joint scoring improves its order.
   - Evidence: Bi-encoder: Retrieves a broad shortlist cheaply.
   - Evidence: Cross-encoder: Re-orders candidates using each query-document pair.
   - Outcome: The two stages combine broad coverage with more precise ordering.
2. Use the cross-encoder alone against the full collection
   - Wrong answer. That makes pair scoring perform broad candidate discovery across the collection.
   - Misconception: `rerank-adds-recall`
   - Evidence: Initial retrieval: Removed.
   - Evidence: Cross-encoder: Scores all stored documents for every query.
   - Evidence: Candidate set: No separate retrieval stage remains.
   - Outcome: Pair scoring is assigned broad retrieval across the full collection.
3. Keep only separate vectors and trust their top score to resolve the near-match
   - Wrong answer. The vector score leaves the cause and treatment documents in the same mistaken order.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Separate vectors: Separate vectors keep the near-match first.
   - Evidence: Cross-encoder: Removed from the flow.
   - Evidence: Generator: Receives the same weak top result.
   - Outcome: Separate-vector similarity still leaves the cause and treatment near-match confused.

**Explanation:** Use separate-vector retrieval for candidates, then pair scoring to distinguish near-matches.

### reranking.d2.q1 — mcq

**Prompt:** A bi-encoder scores a document by…

1. Encoding question and document separately, then comparing their vectors
   - A bi-encoder produces separate representations that retrieval can compare.
2. Reading the question and document together for one score
   - Jointly reading both texts describes a cross-encoder, not a bi-encoder.
   - Misconception: `cross-encoder-pair-scores-reusable`
3. Counting only the exact words shared by both texts
   - Vector comparison can find related wording without exact word overlap.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: Encoding question and document separately, then comparing their vectors

**Explanation:** A bi-encoder stores separate vectors; a cross-encoder reads the pair together.

### reranking.d2.q2 — mcq

**Prompt:** A cross-encoder scores a document by…

1. Reading this question and candidate document together for one score
   - A cross-encoder uses both texts together to judge this candidate for this query.
2. Reusing one stored pair score for unrelated questions
   - Changing the question changes the pair, so its old score may not apply.
   - Misconception: `cross-encoder-pair-scores-reusable`
3. Scoring the full collection as the initial retrieval stage
   - Joint pair scoring follows retrieval because it judges candidates rather than finding broad coverage.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Reading this question and candidate document together for one score

**Explanation:** A cross-encoder reads each query-document pair together and scores it.

### reranking.d2.q3 — mcq

**Prompt:** Why can’t you fully precompute cross-encoder scores?

1. Each score depends on this question paired with this document
   - A different question creates a different pair that needs its own score.
2. One document score can be reused for every possible question
   - The question changes the pair meaning, so a document-only score is insufficient.
   - Misconception: `cross-encoder-pair-scores-reusable`
3. The second pass can fetch candidates absent from retrieval
   - Scoring cannot include a document that initial retrieval did not return.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Each score depends on this question paired with this document

**Explanation:** A cross-encoder score is query-specific because both texts shape it.

### reranking.d2.q4 — mcq

**Prompt:** Why is a cross-encoder the second pass, not the initial retrieval?

1. It needs a query-specific score for each candidate, so use a shortlist
   - A shortlist bounds which query-document pairs the cross-encoder must read.
2. It should replace retrieval and score the whole library first
   - That makes pair scoring perform broad retrieval instead of re-ordering candidates.
   - Misconception: `rerank-adds-recall`
3. One query-document score remains valid after the query changes
   - A new query changes the pair, so its earlier score may not apply.
   - Misconception: `cross-encoder-pair-scores-reusable`

**Answer:** 1: It needs a query-specific score for each candidate, so use a shortlist

**Explanation:** Score a retrieved shortlist because each query-document pair needs its own cross-encoder pass.

### reranking.d2.q5 — multi

**Prompt:** Pick TWO interactions separate encodings can flatten.

1. Negation, such as “not covered” versus “covered”
   - Reading the pair together lets the model attend to the negation.
2. A condition that changes which advice applies
   - Pair scoring can connect a condition with the advice it qualifies.
3. Whether stored vectors came from different embedding models
   - Mixed embedding spaces are a model consistency problem, not an interaction that joint pair reading recovers.
   - Misconception: `mixed-embedding-spaces`
4. Shared words alone determine the relationship between two vectors
   - Vector similarity is not a count of the words both texts share.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Negation, such as “not covered” versus “covered”; 2: A condition that changes which advice applies

**Explanation:** Joint reading can preserve negation and conditions that separate vectors miss.

### reranking.d2.q6 — ordering

**Prompt:** Order a retrieve-then-rerank stack.

1. Cross-encoder scores each shortlisted pair
2. Bi-encoder retrieves a broad shortlist
3. Keep the top few for the generator
4. Encode the question for the initial retrieval

**Answer:** Encode the question for the initial retrieval → Bi-encoder retrieves a broad shortlist → Cross-encoder scores each shortlisted pair → Keep the top few for the generator

**Explanation:** Retrieve broadly, re-score pairs, then trim. Use the cheaper pass first.

### reranking.d2.q7 — matching

**Prompt:** Match each encoder to its property.

1. Bi-encoder ↔ Separate embeddings; document vectors can be stored
2. Cross-encoder ↔ Question and document read together
3. Shortlist ↔ The only set the cross-encoder sees

**Answer:** Bi-encoder ↔ Separate embeddings; document vectors can be stored; Cross-encoder ↔ Question and document read together; Shortlist ↔ The only set the cross-encoder sees

**Explanation:** Store what you can. Interact where accuracy needs the pair.

### reranking.d2.q8 — mcq

**Prompt:** Which operation makes an encoder the second-pass reranker?

1. It creates separate query and document vectors for retrieval
   - Separate vectors describe the bi-encoder used in initial retrieval.
   - Misconception: `cross-encoder-pair-scores-reusable`
2. It reads each query-document pair together and scores it
   - Joint pair scoring is the defining operation of the cross-encoder pass.
3. It uses pair scores cached from a different query
   - Scores from another query do not describe this query-document pair.
   - Misconception: `cross-encoder-pair-scores-reusable`

**Answer:** 2: It reads each query-document pair together and scores it

**Explanation:** A cross-encoder is the joint second pass; a bi-encoder retrieves candidates.

### reranking.d2.q9 — mcq

**Prompt:** What does separate-vector retrieval let the system do?

1. Document vectors can be stored and reused across questions
   - Precomputed document vectors avoid re-encoding every source per query.
2. One cross-encoder pair score can serve every later question
   - A new question changes the pair, so the cross-encoder must score it again.
   - Misconception: `cross-encoder-pair-scores-reusable`
3. A top vector match establishes that the document answers correctly
   - Vector similarity ranks candidates but does not prove their claims are supported.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Document vectors can be stored and reused across questions

**Explanation:** Stored document vectors can be compared with each new query; cross-encoder scores are pair-specific.

### reranking.d2.q10 — mcq

**Prompt:** If the gold document never entered the shortlist, a cross-encoder…

1. It cannot score a document that retrieval omitted
   - The cross-encoder can only judge query-document pairs in its input set.
2. It retrieves that document from the full source library
   - A cross-encoder second pass does not search the source collection.
   - Misconception: `rerank-adds-recall`
3. Score a near-match and use it as a substitute for the missing document
   - A near-match score cannot supply the omitted document’s exact evidence.
   - Misconception: `plausibility-is-support`

**Answer:** 1: It cannot score a document that retrieval omitted

**Explanation:** A cross-encoder can re-order its candidates, but it cannot recover a miss.

## Level 3

### Teaching panels

**Every candidate needs a score** — A cross-encoder scores each query–chunk pair separately. Increasing the candidate count from 40 to 200 means scoring five times as many pairs for one query. Measure the quality gain against added response time; more candidates do not guarantee a better final answer.

**Caption:** More candidates mean more pair scores and potentially more wait.

**Visual key:** `pair-wait`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

**Keep retrieval and generation checks separate** — Recall@k asks whether relevant chunks reached the candidate set; reranking cannot recover an absent one. Reranking may improve which retrieved chunks reach the generator, but Faithfulness still needs a separate check of claims against source text.

**Caption:** Check candidate coverage and claim support independently.

**Visual key:** `name-rerank-scores`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### reranking.d3.s1 — scenario

**Prompt:** Recall is strong, but the top five contains near-matches.

**Situation:** Initial retrieval places the gold policy document in the top fifty on nearly every query. The top five still contain near-matches, and the generator cites them instead.

**Input artifact:** Top five: The needed document arrived. The order is a mess.

1. Cross-encode the top fifty, then keep the most relevant five
   - **Best answer.** The gold document is already present; pairwise relevance scoring can move it into the generator context.
   - Evidence: Recall@k: Gold policy is already among fifty candidates.
   - Evidence: Faithfulness: The gold policy moves into the top five for generation.
   - Evidence: Response time: Response time rises for fifty pairs.
   - Outcome: The second pass improves the final order and adds response time and scoring work.
2. Retrieve four hundred documents and skip the second pass
   - Wrong answer. More candidates do not fix the poor order; retrieve a useful shortlist and re-order it.
   - Misconception: `more-context-better`
   - Evidence: Candidates: Four hundred; no re-ordering.
   - Evidence: Top five: Near-matches remain.
   - Evidence: Response time: Response time rises.
   - Outcome: The larger retrieval list leaves the same weak order while passing more candidates forward.
3. Ask the generator to infer which near-match is supported
   - Wrong answer. Generation cannot reliably repair a shortlist that puts near-matches first.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Order: Near-matches stay in the top five.
   - Evidence: Generator: Must infer support from the same list.
   - Outcome: Instructions do not move the supporting document above the near-matches.

**Explanation:** Re-order the candidates already retrieved when the top results, not coverage, cause errors.

### reranking.d3.s2 — scenario

**Prompt:** Scoring two hundred candidates makes response time too long.

**Situation:** Cross-encoding improved answers, but each request now scores two hundred pairs. Users notice the added response time, while measured answer quality changes little beyond the top forty.

**Input artifact:** Pairs: Two hundred pairs scored before generation.

1. Score the top forty and keep five, then compare quality and response time
   - **Best answer.** The measured top forty preserve most quality while reducing pair-scoring work.
   - Evidence: Pairs: Forty scored; five returned.
   - Evidence: Quality: Measured quality holds.
   - Evidence: Response time: Response time falls.
   - Outcome: The smaller pass keeps most measured quality with less added response time.
2. Score all two hundred pairs on every request
   - Wrong answer. Scoring pairs beyond the useful shortlist keeps adding response time without a useful gain.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Pairs: All two hundred are scored.
   - Evidence: Quality: Little extra improvement.
   - Evidence: Response time: Response time rises.
   - Outcome: Scoring the full set adds response time without a useful answer gain.
3. Cut initial retrieval to five, assuming the cross-encoder can restore omitted candidates
   - Wrong answer. Gold documents excluded before pair scoring cannot be restored by the second pass.
   - Misconception: `rerank-adds-recall`
   - Evidence: Initial retrieval: Cut to five candidates.
   - Evidence: Coverage: Gold documents may be excluded.
   - Evidence: Cross-encoder: Cannot score omitted documents.
   - Outcome: A narrow initial set loses useful documents before the second pass begins.

**Explanation:** Reduce pair count to the measured quality plateau before removing a useful pass.

### reranking.d3.s3 — scenario

**Prompt:** Quality has flattened, but someone wants to score one thousand pairs.

**Situation:** A cross-encoder adds response time on the top thousand candidates, even though measured answer quality flattened after about fifty pairs.

**Input artifact:** Pairs: A thousand hits, past where quality flattened.

1. Keep the candidate count near the measured plateau and recheck it
   - **Best answer.** The measured plateau preserves quality while reducing unnecessary pair work.
   - Evidence: Pairs: Held near the fifty-pair plateau.
   - Evidence: Quality: Measured results stay flat.
   - Evidence: Response time: Response time falls.
   - Outcome: Stopping at the plateau preserves measured quality while reducing response time.
2. Score one thousand pairs on every request for extra safety
   - Wrong answer. Pairs beyond the plateau add response time without evidence of better answers.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Pairs: One thousand scored each request.
   - Evidence: Quality: No measured gain past fifty.
   - Evidence: Response time: Response time rises sharply.
   - Outcome: The extra pairs add response time without improving the measured answers.
3. Cut initial retrieval to five because reranking can restore omissions
   - Wrong answer. A second pass cannot recover relevant documents excluded by initial retrieval.
   - Misconception: `rerank-adds-recall`
   - Evidence: Initial retrieval: Cut to five candidates.
   - Evidence: Coverage: Gold document may be excluded.
   - Evidence: Second pass: Cannot restore an omitted result.
   - Outcome: A narrower initial set risks missing evidence before reranking begins.

**Explanation:** Use the smallest pair count that preserves measured quality and candidate coverage.

### reranking.d3.q1 — mcq

**Prompt:** Why retrieve fifty candidates if you will only keep five?

1. Keep enough candidates for relevant documents to survive to the final five
   - A broader shortlist protects coverage before the final order is chosen.
2. Retrieve only five because reranking can add any missing document
   - Reranking cannot restore relevant documents excluded before it runs.
   - Misconception: `rerank-adds-recall`
3. Send all fifty candidates to the generator without re-ordering
   - Passing every candidate forward can crowd the limited generation context.
   - Misconception: `more-context-better`

**Answer:** 1: Keep enough candidates for relevant documents to survive to the final five

**Explanation:** Retrieve broadly enough for coverage, then re-order the candidates for the final five.

### reranking.d3.q2 — mcq

**Prompt:** Recall@k after you add a reranker mainly asks…

1. Did initial retrieval find the needed document?
   - Recall@k tracks whether relevant evidence entered the retrieved candidate set.
2. Did the answer stay within what its sources support?
   - Source support is a faithfulness question, not a retrieval coverage question.
   - Misconception: `topk-fixes-faithfulness`
3. How much response time passed before the first answer token?
   - Response time measures serving speed, not retrieval coverage.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Did initial retrieval find the needed document?

**Explanation:** Recall@k measures retrieval coverage; faithfulness measures source support.

### reranking.d3.q3 — mcq

**Prompt:** Why can a better-ranked top five help faithfulness?

1. It can put documents that support the answer where the generator reads them
   - Putting relevant evidence first can help the generator use supported claims.
2. More candidates guarantee every generated claim has source support
   - A larger context does not guarantee that the answer stays grounded.
   - Misconception: `topk-fixes-faithfulness`
3. A high cross-encoder score proves every claim in the answer
   - A ranking score judges a pair; it does not verify every generated claim.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: It can put documents that support the answer where the generator reads them

**Explanation:** Better order can help the answer use evidence, but does not guarantee faithfulness.

### reranking.d3.q4 — multi

**Prompt:** Pick TWO constraints of a cross-encoder pass.

1. Every query-document pair adds scoring work before generation
   - Each candidate requires a separate query-document scoring pass.
2. It can score only candidates that initial retrieval returned
   - The second pass only re-orders candidates already returned by retrieval.
3. A pair score can be reused for unrelated queries
   - A different query creates a new pair that needs its own score.
   - Misconception: `cross-encoder-pair-scores-reusable`
4. It can retrieve documents absent from initial retrieval
   - The second pass cannot add candidates that retrieval did not return.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Every query-document pair adds scoring work before generation; 2: It can score only candidates that initial retrieval returned

**Explanation:** Pair scoring evaluates each returned candidate separately and cannot add documents outside its input.

### reranking.d3.q5 — ordering

**Prompt:** Order the steps of a shortlist resize trial.

1. Measure baseline Recall@k and Faithfulness on labeled questions
2. Apply the tested smaller shortlist only after the checks pass
3. Compare trial sizes to find where answer quality flattens
4. Check that the gold document still enters each trial shortlist

**Answer:** Measure baseline Recall@k and Faithfulness on labeled questions → Check that the gold document still enters each trial shortlist → Compare trial sizes to find where answer quality flattens → Apply the tested smaller shortlist only after the checks pass

**Explanation:** Record the baseline, check gold-document coverage for each trial size, compare quality, then apply the smaller shortlist.

### reranking.d3.q6 — matching

**Prompt:** Match each dial to what it asks.

1. Recall@k ↔ Did the needed document make the cut?
2. Faithfulness ↔ Did the answer stay on those documents?
3. Pair count ↔ How much response time pair scoring adds

**Answer:** Recall@k ↔ Did the needed document make the cut?; Faithfulness ↔ Did the answer stay on those documents?; Pair count ↔ How much response time pair scoring adds

**Explanation:** Candidate coverage, source support, and response time are three different questions.

### reranking.d3.q7 — mcq

**Prompt:** After quality plateaus, you score one thousand pairs. What likely changes?

1. Response time rises without a comparable quality gain
   - Pairs beyond the quality plateau add response time without improving answer quality.
2. Recall rises because the cross-encoder retrieved more documents
   - Scoring candidates cannot add documents that initial retrieval omitted.
   - Misconception: `rerank-adds-recall`
3. Ranking quality keeps improving as every added pair is scored
   - A measured quality plateau means more scored pairs may add no useful gain.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Response time rises without a comparable quality gain

**Explanation:** After quality flattens, extra pair scoring adds response time without a matching answer gain.

### reranking.d3.q8 — mcq

**Prompt:** Shrinking initial retrieval to five to save the second pass usually…

1. Lowers coverage because a useful document may be cut before scoring
   - A narrow initial set can exclude relevant documents before reranking.
2. Lets the cross-encoder restore relevant documents it did not receive
   - The cross-encoder cannot score documents omitted from its input.
   - Misconception: `rerank-adds-recall`
3. Guarantees faithful answers by giving the generator fewer sources
   - Fewer sources do not ensure that every answer claim has support.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: Lowers coverage because a useful document may be cut before scoring

**Explanation:** Reduce pair count after retrieval; do not starve the candidate set of coverage.

### reranking.d3.q9 — mcq

**Prompt:** Which measurement proves the second pass earns its keep?

1. Compare answer quality with the added response time on representative queries
   - The second pass earns its place only when answer quality justifies added response time.
2. Count pair scores without checking whether answers improved
   - A high pair count shows work performed, not useful answer improvement.
   - Misconception: `hybrid-parallel-is-free`
3. Measure generator time only and omit cross-encoder response time
   - Pair scoring adds user-visible response time and belongs in the comparison.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Compare answer quality with the added response time on representative queries

**Explanation:** Measure answer quality and added response time to learn whether reranking is useful.

### reranking.d3.q10 — mcq

**Prompt:** Which lever most directly changes cross-encoder work per request?

1. The number of query-document pairs scored
   - Pair count directly controls how much cross-encoder work each query needs.
2. The size of the full library after retrieval fixed its shortlist
   - Once the shortlist is fixed, unscored documents do not add pair work.
   - Misconception: `rerank-adds-recall`
3. The number of output tokens generated after ranking
   - Output length affects generation time, not the cross-encoder pass.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: The number of query-document pairs scored

**Explanation:** Pair count directly controls response time in the cross-encoder stage.

## Level 4

### Teaching panels

**Use the second pass where it helps** — An exact identifier lookup may already put the correct chunk first. Another scorer adds work without an assured gain. On queries with many near matches, reranking may improve the final order. Compare both paths on labeled queries under your response-time target.

**Caption:** Test reranking where order is the observed problem.

**Visual key:** `when-skip`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

**Set a measured time and cost budget** — Latency is the time users wait for a response; cross-encoder scoring adds work before generation. If your service charges for scoring, more pairs can also raise cost. Compare answer quality, latency, and cost on the same query set, then choose a candidate limit.

**Caption:** Choose the candidate count with measured quality, wait, and cost.

**Visual key:** `skip-budget`

- Source: [Cross-Encoders | Sentence Transformers](https://www.sbert.net/examples/cross_encoder/applications/README.html)

### Scenarios and questions

### reranking.d4.s1 — scenario

**Prompt:** An exact ticket lookup pays for a second pass that adds no value.

**Situation:** “Where is ticket 1842?” already returns one exact document. The cross-encoder still scores forty pairs, adding a pause that does not improve the answer.

**Input artifact:** Lookup: Ticket 1842. One exact document.

1. Skip reranking for exact IDs and keep it for ambiguous queries
   - **Best answer.** The exact result needs no re-ordering, while ambiguous queries may still benefit.
   - Evidence: Exact ID: Second pass skipped.
   - Evidence: Ambiguous query: Second pass kept.
   - Evidence: Wait and bill: Both fall on exact lookups.
   - Outcome: Route only the exact class around pair scoring.
2. Run the cross-encoder on every query, including exact lookups
   - Wrong answer. Pair scoring adds wait and cost to a path whose order is already exact.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Exact ID: All forty pairs still scored.
   - Evidence: Wait and bill: Both rise without changing the exact result.
   - Outcome: Re-scoring an already exact result adds cost without useful ordering.
3. Remove initial retrieval and score the whole library for every query
   - Wrong answer. Corpus-wide cross-encoder scoring is expensive and removes broad retrieval.
   - Misconception: `rerank-adds-recall`
   - Evidence: Initial retrieval: Removed for every query.
   - Evidence: Cross-encoder: Scores the entire library.
   - Evidence: Wait and bill: Both rise on ambiguous requests.
   - Outcome: Dropping broad retrieval makes the expensive pass scan the whole collection.

**Explanation:** Skip the pass on exact lookups, but keep it where near-matches make order matter.

### reranking.d4.s2 — scenario

**Prompt:** Typeahead has a twenty-millisecond budget.

**Situation:** Search-as-you-type must stay under twenty milliseconds. A cross-encoder pass takes close to a tenth of a second, while the product asks for assistant-level quality.

**Input artifact:** Typeahead: Twenty milliseconds before the next keystroke.

1. Skip reranking on typeahead and keep it for the assistant flow
   - **Best answer.** The measured pair-scoring delay exceeds typeahead budget, but the assistant can still use it.
   - Evidence: Typeahead: Cross-encoder pass skipped.
   - Evidence: Assistant: Pair scoring kept for a few-document context.
   - Evidence: Wait and bill: Both fall on typeahead.
   - Outcome: A flow-specific route meets the typeahead budget and keeps useful reranking.
2. Run the cross-encoder on every keystroke to maximize pair scores
   - Wrong answer. Scoring on every keystroke exceeds the budget and adds repeated serving cost.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Typeahead: Pair scoring runs on every keystroke.
   - Evidence: Wait: Exceeds the request budget.
   - Evidence: Bill: Repeated scoring raises serving cost.
   - Outcome: The second pass does not fit the typeahead latency target.
3. Expand the candidate count and assume more documents fix typeahead quality
   - Wrong answer. More candidates do not make pair scoring fit the strict latency limit.
   - Misconception: `more-context-better`
   - Evidence: Candidates: More documents enter pair scoring.
   - Evidence: Quality: No measured gain.
   - Evidence: Wait: Moves farther above budget.
   - Outcome: A wider candidate list adds work without meeting the strict budget.

**Explanation:** Route typeahead around a pass that exceeds its budget and keep it for the assistant.

### reranking.d4.s3 — scenario

**Prompt:** A cross-encoder adds two hundred milliseconds for one quality point.

**Situation:** Turning on a cross-encoder adds about two hundred milliseconds and one quality point. Initial retrieval already puts the right document near the top on this flow, so the extra gain misses its wait budget.

**Input artifact:** This flow: The second pass added wait and almost no quality.

1. Score fewer pairs or skip this flow, then measure quality again
   - **Best answer.** The small quality trade-off may be acceptable when it brings wait within budget.
   - Evidence: Pairs: Fewer scored or pass skipped.
   - Evidence: Quality: At most one point lower.
   - Evidence: Wait and bill: Both fall.
   - Outcome: Right-size the pass when a small quality lift misses the flow budget.
2. Widen the shortlist to two hundred to force a quality gain
   - Wrong answer. The existing quality plateau gives no evidence that a wider list will improve answers.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Candidates: Expanded to two hundred.
   - Evidence: Quality: Still flat.
   - Evidence: Wait and bill: Both rise.
   - Outcome: A wider pass adds pair cost without evidence of better answers.
3. Report generator time only and omit pair-scoring wait
   - Wrong answer. Users still experience pair-scoring delay before generation begins.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Dashboard: Only generator time is reported.
   - Evidence: Pair-scoring wait: Still occurs before generation begins.
   - Evidence: Quality: Still flat.
   - Outcome: Changing the reported latency does not remove the experienced response time.

**Explanation:** A small quality lift may not justify the added wait on a flow where the right document already ranks first.

### reranking.d4.q1 — mcq

**Prompt:** When should you skip the second pass?

1. When initial results are exact or the flow cannot afford pair scoring
   - Exact results need no re-ordering, and a hard budget may rule the pass out.
2. When near-matches exist, whether or not measured quality improves
   - Near-matches justify measuring a pass, not assuming its extra work pays off.
   - Misconception: `hybrid-parallel-is-free`
3. When a cross-encoder can search the entire large collection directly
   - A cross-encoder is not a practical first retrieval stage for a large corpus.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: When initial results are exact or the flow cannot afford pair scoring

**Explanation:** Skip exact or over-budget flows; keep the pass where ordering causes errors.

### reranking.d4.q2 — mcq

**Prompt:** Which flow is most likely to benefit from a cross-encoder?

1. A few documents reach generation, but initial order has near-matches
   - A small, messy top list gives joint scoring a useful chance to improve order.
2. Every request runs it on all documents to maximize pair scores
   - Scoring all documents adds cost beyond the shortlist without a proven gain.
   - Misconception: `hybrid-parallel-is-free`
3. A large corpus uses it as the only candidate retrieval stage
   - A cross-encoder is too costly at corpus scale to replace broad retrieval.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: A few documents reach generation, but initial order has near-matches

**Explanation:** Use joint scoring when a few misordered candidates control the answer.

### reranking.d4.q3 — mcq

**Prompt:** One exact-ID lookup gets little quality gain for two hundred milliseconds. What should you do?

1. Route that query class around reranking, then measure it again
   - Routing a low-value exact lookup can save wait while preserving useful flows.
2. Keep reranking that class because any quality lift repays the wait
   - A small lift may not justify the added response time on a flow where initial results are already strong.
   - Misconception: `hybrid-parallel-is-free`
3. Expand every exact-ID shortlist to the full collection before reranking
   - Expanding an already exact lookup adds candidates without fixing an observed ordering error.
   - Misconception: `more-context-better`

**Answer:** 1: Route that query class around reranking, then measure it again

**Explanation:** Route the exact lookup selectively and measure again before changing other flows.

### reranking.d4.q4 — ordering

**Prompt:** Order a skip decision.

1. Skip or shrink the pass if the exchange is bad
2. Measure answer quality and wait on that flow
3. Name the flow’s wait budget
4. See whether initial retrieval already puts the right document first

**Answer:** Name the flow’s wait budget → See whether initial retrieval already puts the right document first → Measure answer quality and wait on that flow → Skip or shrink the pass if the exchange is bad

**Explanation:** Name the budget, check the initial order, measure, then skip or keep.

### reranking.d4.q5 — matching

**Prompt:** Match each flow to the usual call.

1. Exact ticket-ID match ↔ Skip the second pass
2. Typeahead: second pass adds 80 ms against a 50 ms target ↔ Skip — measured wait exceeds target
3. Policy assistant where the top document changes the answer ↔ Keep the pass; order decides the answer

**Answer:** Exact ticket-ID match ↔ Skip the second pass; Typeahead: second pass adds 80 ms against a 50 ms target ↔ Skip — measured wait exceeds target; Policy assistant where the top document changes the answer ↔ Keep the pass; order decides the answer

**Explanation:** Skip the pass for exact matches or measured budget misses; keep it where order changes the answer.

### reranking.d4.q6 — multi

**Prompt:** Pick TWO honest skip signals.

1. Initial retrieval already puts useful evidence near the top on this flow
   - If retrieval already puts useful evidence near the top, re-scoring may add little value.
2. The pair-scoring wait exceeds this flow’s request budget
   - A pass that exceeds the hard budget is not viable for this flow.
3. The cross-encoder scores well on an unrelated public benchmark
   - Results on another benchmark do not show that this flow needs the pass.
   - Misconception: `public-benchmark-transfers`
4. The second pass can recover relevant documents missing from retrieval
   - The second pass cannot recover documents that retrieval omitted.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Initial retrieval already puts useful evidence near the top on this flow; 2: The pair-scoring wait exceeds this flow’s request budget

**Explanation:** Skip when retrieval already puts useful evidence near the top or the wait cap is too strict.

### reranking.d4.q7 — mcq

**Prompt:** Speed in this altitude is…

1. Wait added by pair scoring before generation
   - Pair scoring adds user-visible response time before generation begins.
2. Total time spent generating every output token
   - Generation duration is a different part of end-to-end response time.
   - Misconception: `hybrid-parallel-is-free`
3. Number of documents in the stored collection
   - Unscored documents outside the shortlist do not define this response-time meter.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Wait added by pair scoring before generation

**Explanation:** This level measures response time, including pair-scoring work before generation; lower is better.

### reranking.d4.q8 — mcq

**Prompt:** What does the cost meter track in this level?

1. Compute spent scoring query-document pairs
   - This level defines cost as compute charged for scoring query-document pairs.
2. One stored pair score shared across future requests
   - Pair scores depend on the query, so each request incurs its own scoring work.
   - Misconception: `cross-encoder-pair-scores-reusable`
3. Storage cost for documents scanned on every request
   - The second pass should score a shortlist, not scan and store the full collection.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Compute spent scoring query-document pairs

**Explanation:** The pair-scoring bill falls when an unnecessary pass is skipped.

### reranking.d4.q9 — mcq

**Prompt:** A 1-point quality lift for 200ms extra wait on a flow where the right document already ranks first is…

1. Skip it or score fewer pairs, then measure the trade-off
   - A flow with the right document already first may not justify a small gain at high response time.
2. Score more pairs because any quality lift repays the wait
   - More pairs can add cost without a useful improvement for this flow.
   - Misconception: `hybrid-parallel-is-free`
3. Report generator time only and omit the scoring wait
   - The user still experiences cross-encoder work before generation begins.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Skip it or score fewer pairs, then measure the trade-off

**Explanation:** A marginal gain that misses the budget calls for less scoring or a skip.

### reranking.d4.q10 — mcq

**Prompt:** Returning hundreds of results to a human browser usually means…

1. Rerank fewer results or skip it on a long browse list
   - A long human browse list rarely needs an expensive perfect top five.
2. Score every result so the complete list is perfectly ordered
   - Scoring every result spends heavily even when the user reads a few.
   - Misconception: `hybrid-parallel-is-free`
3. Remove retrieval and score every stored document directly
   - Direct corpus-wide pair scoring is too expensive to replace retrieval.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Rerank fewer results or skip it on a long browse list

**Explanation:** Use a narrow or skipped second pass when a human browses a long result list.

## Level 5

### Teaching panels

**Build a scoring cascade** — A scoring cascade uses a fast retriever for broad coverage, then a cheaper ranking step to reduce candidates before an expensive cross-encoder chooses the final few. Each cut can discard relevant chunks, so measure coverage after every stage.

**Caption:** Broad retrieval → cheaper cut → expensive final ranking.

**Visual key:** `cascade-funnel`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

**Tune the cascade from failures** — If the cheap cut drops relevant chunks, widen that stage before tuning the final ranker. If additional expensive pairs stop improving the final top results, shrink its input. Use labeled queries to measure coverage, final ranking quality, response time, and cost.

**Caption:** Keep enough candidates for quality, then stop paying for unhelpful pairs.

**Visual key:** `spend-few`

- Source: [Retrieve & Re-Rank | Sentence Transformers](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

### Scenarios and questions

### reranking.d5.s1 — scenario

**Prompt:** Four hundred candidates exceed the expensive scorer budget.

**Situation:** Initial retrieval returns four hundred candidates. The cross-encoder takes about two hundred milliseconds on forty pairs, well over budget on four hundred; the right order in the final five still matters.

**Input artifact:** Candidates: Four hundred. The expensive scorer cannot take them all.

1. Use a cheap cut to forty, cross-encode those forty, then keep five
   - **Best answer.** A cheap middle stage reduces expensive pair work while preserving the final order.
   - Evidence: Cheap cut: 400 candidates become 40.
   - Evidence: Cross-encoder: Scores 40, then selects the final five.
   - Evidence: Wait and bill: Higher than baseline, below scoring 400.
   - Outcome: The cascade spends expensive pair work on forty candidates rather than four hundred.
2. Run the expensive cross-encoder on all four hundred candidates
   - Wrong answer. Scoring all candidates exceeds the measured wait and serving budget.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Cross-encoder: All 400 candidates scored.
   - Evidence: Wait: Rises far above budget.
   - Evidence: Bill: Rises with every pair.
   - Outcome: Scoring all candidates exceeds the wait and serving-cost budget.
3. Cut initial retrieval to twenty because the cross-encoder can restore misses
   - Wrong answer. A second stage cannot restore gold documents excluded by initial retrieval.
   - Misconception: `rerank-adds-recall`
   - Evidence: Initial retrieval: Cut to 20 candidates.
   - Evidence: Coverage: Gold documents may be excluded.
   - Evidence: Cross-encoder: Cannot score omitted documents.
   - Outcome: Starving initial retrieval loses candidates before the expensive stage runs.

**Explanation:** Cascade from a cheap cut to precise ordering while protecting initial retrieval coverage.

### reranking.d5.s2 — scenario

**Prompt:** The cheap stage drops gold documents before the expensive stage sees them.

**Situation:** A light scorer cuts four hundred candidates to fifteen and stays within a 200 ms target, but gold documents disappear in that cut. Wider cuts need more time; the expensive stage ranks only survivors.

**Input artifact:** Cheap cut: Gold documents never reach the expensive stage.

1. Widen the cheap cut to retain gold documents, then order survivors
   - **Best answer.** Widen the cheap cut enough to preserve coverage, then limit expensive pair scoring to the survivors.
   - Evidence: Cheap cut: Widened until gold documents survive.
   - Evidence: Expensive stage: Orders the survivors.
   - Evidence: Wait and bill: Both rise modestly; the pair count stays within target.
   - Outcome: A wider cheap cut restores coverage before expensive ordering.
2. Keep the tight cut and expect the cross-encoder to recover dropped documents
   - Wrong answer. The expensive scorer cannot rank documents that the cheap stage removed.
   - Misconception: `rerank-adds-recall`
   - Evidence: Cheap cut: Still removes gold documents.
   - Evidence: Cross-encoder: Never receives them.
   - Evidence: Wait and bill: Remain lower, but coverage stays poor.
   - Outcome: The tight cut stays cheap while keeping the gold documents out.
3. Remove the cheap cut and cross-encode all four hundred candidates
   - Wrong answer. Scoring all four hundred with the expensive model restores coverage at excessive cost.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Cheap stage: Removed.
   - Evidence: Cross-encoder: Scores all 400 candidates.
   - Evidence: Wait and bill: Rise well above the target.
   - Outcome: Removing the cheap cut restores candidates by paying for every expensive pair.

**Explanation:** Protect gold-document coverage at the cheap cut, then order the survivors expensively.

### reranking.d5.s3 — scenario

**Prompt:** Quality flattened after twenty-five of the eighty survivors.

**Situation:** The cascade uses a cheap cut and a mid-sized scorer. Leadership wants the largest cross-encoder on all eighty survivors, although measured quality flattened after the top twenty-five and the budget is 250 milliseconds.

**Input artifact:** Survivors: Eighty documents. The large model is aimed at all of them.

1. Use the large model on the smallest set that still meets the target
   - **Best answer.** The measured plateau supports limiting expensive work while the quality target holds.
   - Evidence: Large model: Scores the smallest set that meets target.
   - Evidence: Quality: Holds at the measured plateau.
   - Evidence: Wait and bill: Both fall.
   - Outcome: The costly stage stops once additional pairs no longer improve measured quality.
2. Run the large model on all eighty survivors for every query
   - Wrong answer. Scoring beyond the plateau adds wait and cost without a measured answer gain.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Large model: Scores all 80 survivors.
   - Evidence: Quality: No gain after 25 pairs.
   - Evidence: Wait and bill: Both rise.
   - Outcome: Pairs after the plateau increase wait and cost without measured improvement.
3. Remove the cheap stage and cross-encode the raw four hundred
   - Wrong answer. Removing the cheap cut sends the largest candidate set to the most expensive model.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Cheap cut: Removed.
   - Evidence: Large model: Scores the raw 400 candidates.
   - Evidence: Wait and bill: Rise well above budget.
   - Outcome: Removing the cheap stage makes the largest model score the full initial set.

**Explanation:** Use expensive scoring on the smallest candidate set that still meets its measured target.

### reranking.d5.q1 — mcq

**Prompt:** A cascade ranks by…

1. Run cheaper stages first, then narrow the set for expensive scoring
   - A cascade narrows candidates before paying for the costly final order.
2. Run the most expensive model across the library before retrieving candidates
   - Scoring the full collection removes the cheap coverage stage and blows the budget.
   - Misconception: `rerank-adds-recall`
3. Repeat expensive scoring after the cheap stage to verify every survivor
   - A second expensive pass repeats pair work without a demonstrated quality gain.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Run cheaper stages first, then narrow the set for expensive scoring

**Explanation:** A cascade reduces the candidate set cheaply before expensive final ordering.

### reranking.d5.q2 — mcq

**Prompt:** Why not run the expensive scorer on the raw initial retrieval of 400?

1. Wait and scoring work grow with the 400 pairs
   - Scoring all four hundred pairs adds work and wait even before later cuts.
2. Pair scores from a previous query can be reused for these documents
   - A different query creates new pairs that need their own scores.
   - Misconception: `cross-encoder-pair-scores-reusable`
3. The expensive pass can restore relevant candidates cut from retrieval
   - An expensive scorer cannot recover a candidate omitted before it runs.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Wait and scoring work grow with the 400 pairs

**Explanation:** A cheap cut reduces scoring work and wait; a billed scorer can add cost too.

### reranking.d5.q3 — mcq

**Prompt:** A cheap stage that drops the gold document means…

1. Later stages cannot recover a document removed by the cheap cut
   - Every later scorer sees only the candidates its prior stage retained.
2. The cross-encoder will fetch it from the source collection
   - Cross-encoder scoring ranks provided pairs; it does not fetch missing sources.
   - Misconception: `rerank-adds-recall`
3. A stronger cross-encoder can recover it by rescoring the survivors
   - Rescoring the survivors cannot restore a document already removed.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Later stages cannot recover a document removed by the cheap cut

**Explanation:** A cut that drops the gold document creates a miss for every later stage.

### reranking.d5.q4 — multi

**Prompt:** Pick TWO sound cascade practices.

1. Starving initial retrieval so the final model sees fewer candidates
   - A narrow initial set can discard gold documents before the cascade starts.
   - Misconception: `rerank-adds-recall`
2. Running the largest model on every survivor after quality has flattened
   - Pairs beyond the quality plateau add wait and bill without useful gain.
   - Misconception: `hybrid-parallel-is-free`
3. Measuring coverage after the cheap cut
   - Measuring post-cut coverage detects whether the cheap stage dropped gold.
4. Using the expensive model on a smaller set that still meets the target
   - This keeps the target while limiting the costly stage to necessary pairs.

**Answer:** 3: Measuring coverage after the cheap cut; 4: Using the expensive model on a smaller set that still meets the target

**Explanation:** Protect coverage early, measure each cut, and stop expensive scoring after quality flattens.

### reranking.d5.q5 — ordering

**Prompt:** Order a three-stage cascade.

1. Expensive cross-encoder picks the final five
2. Cheap scorer cuts the shortlist
3. Generator receives the top five
4. Initial retrieval pulls a wide candidate set

**Answer:** Initial retrieval pulls a wide candidate set → Cheap scorer cuts the shortlist → Expensive cross-encoder picks the final five → Generator receives the top five

**Explanation:** Retrieve broadly, cut cheaply, order expensively, then generate the answer.

### reranking.d5.q6 — matching

**Prompt:** Match each stage to its job.

1. Initial retrieval ↔ Coverage — get the gold document in
2. Cheap scorer ↔ Remove weak candidates with little added response time
3. Expensive scorer ↔ Final order on a small set

**Answer:** Initial retrieval ↔ Coverage — get the gold document in; Cheap scorer ↔ Remove weak candidates with little added response time; Expensive scorer ↔ Final order on a small set

**Explanation:** Coverage, then cheap shrink, then precise order.

### reranking.d5.q7 — mcq

**Prompt:** Guiding rule for a rerank cascade?

1. Spend expensive scoring on the smallest set that still meets the quality target
   - The expensive stage should see enough candidates to hit quality, but no more.
2. Run the largest model on every document to maximize quality
   - Scoring every document overspends after quality has flattened.
   - Misconception: `hybrid-parallel-is-free`
3. Let the expensive cross-encoder retrieve the whole collection without cheaper stages
   - This assigns broad retrieval to the expensive scorer and removes the narrowing stages.
   - Misconception: `rerank-adds-recall`

**Answer:** 1: Spend expensive scoring on the smallest set that still meets the quality target

**Explanation:** Keep the expensive stage as small as possible while its quality target holds.

### reranking.d5.q8 — mcq

**Prompt:** Quality flattened after twenty-five pairs, but the scorer still handles eighty. What should you change?

1. Stop near the smallest pair count that still meets the quality target
   - The plateau shows extra pairs cost more without improving measured quality.
2. Score all eighty because a wider set should improve quality
   - Additional pairs past a measured plateau add work without a useful gain.
   - Misconception: `hybrid-parallel-is-free`
3. Expand initial retrieval so the expensive stage has more documents
   - More initial candidates do not help once the expensive stage is past its plateau.
   - Misconception: `more-context-better`

**Answer:** 1: Stop near the smallest pair count that still meets the quality target

**Explanation:** Stop adding expensive pairs once the target holds and measured quality plateaus.

### reranking.d5.q9 — mcq

**Prompt:** Recall@k fell after you added a cheap stage. What should you inspect first?

1. Whether the cheap cut dropped gold documents
   - The cheap stage may have filtered out relevant documents before scoring.
2. Whether the expensive stage recovered documents dropped earlier
   - The later stage cannot recover documents its input no longer contains.
   - Misconception: `rerank-adds-recall`
3. Whether the generator received a longer context to compensate
   - More context cannot restore candidate coverage lost by an earlier cut.
   - Misconception: `more-context-better`

**Answer:** 1: Whether the cheap cut dropped gold documents

**Explanation:** Inspect coverage at the cheap cut and widen it if gold documents disappear.

### reranking.d5.q10 — mcq

**Prompt:** Speed and cost in a cascade should fall when you…

1. Score fewer survivors while keeping the quality target
   - Fewer expensive pairs lower wait and bill if measured quality still holds.
2. Run the largest model on the raw initial candidate set
   - Scoring the raw set ignores the cheap stage and adds unnecessary pair work.
   - Misconception: `hybrid-parallel-is-free`
3. Report generator time only and exclude pair-scoring wait
   - The user still waits for pair scoring before generation can begin.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Score fewer survivors while keeping the quality target

**Explanation:** Score fewer expensive pairs while preserving measured quality and coverage.

## Blind-solver result

Fresh blind review: **65/65 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 1 (1.5%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: reranking.d1.q1.
factual flags: none.
not-taught flags: none.

Reviewer notes:

- reranking.d1.q1: Option 3 says retrieval can be skipped entirely, which is an implausible distractor.
