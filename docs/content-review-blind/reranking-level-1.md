# Reranking — blind review

World: `reranking` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Reorder the retrieved shortlist** — First-stage retrieval collects candidate chunks quickly. A relevant chunk can be in that shortlist but sit below less useful ones. Reranking scores the candidates again for the current query and changes their order before the final few are used.

**Caption:** Retrieve candidates, then rank those candidates more carefully.

**Reranking cannot recover an absent chunk** — A reranker only sees the candidates supplied by first-stage retrieval. It can move a useful chunk from position twelve to the top, but it cannot add a chunk that retrieval missed. Check candidate coverage before blaming the second ranking.

**Caption:** A missed chunk outside the shortlist stays missed.

### Scenarios and questions

### reranking.d1.s1 — scenario

**Prompt:** The refund exception ranks twelfth in a shortlist of forty.

**Answer format:** One displayed option number.

**Situation:** A support bot retrieves forty policy documents. The generator reads only the first few and misses an exception ranked twelfth, so its reply omits the cap.

**Input artifact:** Shortlist: Forty documents. The refund exception is twelfth.

1. Ask the generator to prioritize the exception in the same ranked list
2. Expand the candidate list to eighty without changing its order
3. Re-score the shortlist to put the exception in the top five

### reranking.d1.s2 — scenario

**Prompt:** The needed document is in the top forty but ranks below a near-match.

**Answer format:** One displayed option number.

**Situation:** Logs show the needed policy document lands in the top forty every time. The generator cites a near-match ranked first, so the initial order does not match the query.

**Input artifact:** Shortlist: The needed document is in the forty. The order is wrong.

1. Re-score the shortlist against this query and move the policy document up
2. Expand the candidate list while keeping the current ranking
3. Put the full shortlist into context and expect the same ranking to work

### reranking.d1.s3 — scenario

**Prompt:** A teammate wants the second pass to score the whole library.

**Answer format:** One displayed option number.

**Situation:** Initial retrieval returns forty policy documents, with relevant answers sometimes at rank twelve. A teammate proposes scoring every stored document for each query, although the library has tens of thousands.

**Input artifact:** Library: The careful pass is aimed at every stored document.

1. Retrieve only five candidates, assuming the careful pass can restore any omission
2. Use the second pass as the full-library retrieval stage
3. Keep the second pass on the shortlist; it cannot recover a missing candidate

### reranking.d1.q1 — mcq

**Prompt:** What does the second pass change?

**Answer format:** One displayed option number.

1. The order of documents already retrieved
2. Whether retrieval can recover an omitted document
3. Whether candidate retrieval can be skipped entirely

### reranking.d1.q2 — mcq

**Prompt:** The needed document is absent from first-stage retrieval. What must change?

**Answer format:** One displayed option number.

1. Rerank the current shortlist more aggressively to recover it
2. Improve first-stage retrieval so the document becomes a candidate
3. Use the highest-scoring near-match as a substitute for that document

### reranking.d1.q3 — mcq

**Prompt:** Why can re-ordering a retrieved shortlist help the generator?

**Answer format:** One displayed option number.

1. More candidates guarantee a better answer under the same ordering
2. Move a relevant shortlist document above the generator cutoff
3. The second pass will restore a document missing from retrieval

### reranking.d1.q4 — mcq

**Prompt:** The initial retrieval is fast and wide. The second pass should be…

**Answer format:** One displayed option number.

1. Expand the list and keep its current order
2. Use the second pass as the only retrieval stage
3. Re-score the shortlist and move strong matches up

### reranking.d1.q5 — multi

**Prompt:** Pick TWO jobs of the second pass.

**Answer format:** All correct displayed option numbers, comma separated.

1. Move the best matches to the top for generation
2. Score the whole library before building a shortlist
3. Score each shortlisted document against this query
4. Recover relevant documents omitted by retrieval

### reranking.d1.q6 — ordering

**Prompt:** Put the two-pass lookup in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Hear the question
2. Keep the best few for the generator
3. Re-score the shortlist against the question
4. Retrieve a broad set of likely candidates

### reranking.d1.q7 — matching

**Prompt:** Match each stage to its job.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Initial retrieval
2. Generator
3. Second pass

**Right terms:**
1. Answers from the re-ordered few
2. Fast, wide shortlist
3. Careful order on that list

### reranking.d1.q8 — mcq

**Prompt:** A near-match leads the shortlist. What risk follows?

**Answer format:** One displayed option number.

1. The generator may ground its answer in the wrong document
2. Use a stronger generator to compensate for the low-ranked source
3. Adding candidates will automatically move the right one first

### reranking.d1.q9 — mcq

**Prompt:** When is a second pass the right fix?

**Answer format:** One displayed option number.

1. Retrieval left the relevant document out of the shortlist
2. The generator makes a claim unsupported by every candidate
3. The document arrived but ranks below what the generator reads

### reranking.d1.q10 — mcq

**Prompt:** Rerank means…

**Answer format:** One displayed option number.

1. Use the second pass to search the whole library
2. Retrieve more candidates without changing their order
3. Re-score and reorder the candidate shortlist
