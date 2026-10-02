# Reranking — blind review

World: `reranking` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Use the second pass where it helps** — An exact identifier lookup may already put the correct chunk first. Another scorer adds work without an assured gain. On queries with many near matches, reranking may improve the final order. Compare both paths on labeled queries under your response-time target.

**Caption:** Test reranking where order is the observed problem.

**Set a measured time and cost budget** — Latency is the time users wait for a response; cross-encoder scoring adds work before generation. If your service charges for scoring, more pairs can also raise cost. Compare answer quality, latency, and cost on the same query set, then choose a candidate limit.

**Caption:** Choose the candidate count with measured quality, wait, and cost.

### Scenarios and questions

### reranking.d4.s1 — scenario

**Prompt:** An exact ticket lookup pays for a second pass that adds no value.

**Answer format:** One displayed option number.

**Situation:** “Where is ticket 1842?” already returns one exact document. The cross-encoder still scores forty pairs, adding a pause that does not improve the answer.

**Input artifact:** Lookup: Ticket 1842. One exact document.

1. Skip reranking for exact IDs and keep it for ambiguous queries
2. Run the cross-encoder on every query, including exact lookups
3. Remove initial retrieval and score the whole library for every query

### reranking.d4.s2 — scenario

**Prompt:** Typeahead has a twenty-millisecond budget.

**Answer format:** One displayed option number.

**Situation:** Search-as-you-type must stay under twenty milliseconds. A cross-encoder pass takes close to a tenth of a second, while the product asks for assistant-level quality.

**Input artifact:** Typeahead: Twenty milliseconds before the next keystroke.

1. Expand the candidate count and assume more documents fix typeahead quality
2. Run the cross-encoder on every keystroke to maximize pair scores
3. Skip reranking on typeahead and keep it for the assistant flow

### reranking.d4.s3 — scenario

**Prompt:** A cross-encoder adds two hundred milliseconds for one quality point.

**Answer format:** One displayed option number.

**Situation:** Turning on a cross-encoder adds about two hundred milliseconds and one quality point. Initial retrieval already puts the right document near the top on this flow, so the extra gain misses its wait budget.

**Input artifact:** This flow: The second pass added wait and almost no quality.

1. Score fewer pairs or skip this flow, then measure quality again
2. Report generator time only and omit pair-scoring wait
3. Widen the shortlist to two hundred to force a quality gain

### reranking.d4.q1 — mcq

**Prompt:** When should you skip the second pass?

**Answer format:** One displayed option number.

1. When a cross-encoder can search the entire large collection directly
2. When initial results are exact or the flow cannot afford pair scoring
3. When near-matches exist, whether or not measured quality improves

### reranking.d4.q2 — mcq

**Prompt:** Which flow is most likely to benefit from a cross-encoder?

**Answer format:** One displayed option number.

1. A large corpus uses it as the only candidate retrieval stage
2. A few documents reach generation, but initial order has near-matches
3. Every request runs it on all documents to maximize pair scores

### reranking.d4.q3 — mcq

**Prompt:** One exact-ID lookup gets little quality gain for two hundred milliseconds. What should you do?

**Answer format:** One displayed option number.

1. Expand every exact-ID shortlist to the full collection before reranking
2. Route that query class around reranking, then measure it again
3. Keep reranking that class because any quality lift repays the wait

### reranking.d4.q4 — ordering

**Prompt:** Order a skip decision.

**Answer format:** Displayed option numbers in the correct sequence.

1. Skip or shrink the pass if the exchange is bad
2. Measure answer quality and wait on that flow
3. See whether initial retrieval already puts the right document first
4. Name the flow’s wait budget

### reranking.d4.q5 — matching

**Prompt:** Match each flow to the usual call.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Typeahead: second pass adds 80 ms against a 50 ms target
2. Exact ticket-ID match
3. Policy assistant where the top document changes the answer

**Right terms:**
1. Skip — measured wait exceeds target
2. Keep the pass; order decides the answer
3. Skip the second pass

### reranking.d4.q6 — multi

**Prompt:** Pick TWO honest skip signals.

**Answer format:** All correct displayed option numbers, comma separated.

1. The second pass can recover relevant documents missing from retrieval
2. Initial retrieval already puts useful evidence near the top on this flow
3. The cross-encoder scores well on an unrelated public benchmark
4. The pair-scoring wait exceeds this flow’s request budget

### reranking.d4.q7 — mcq

**Prompt:** Speed in this altitude is…

**Answer format:** One displayed option number.

1. Number of documents in the stored collection
2. Wait added by pair scoring before generation
3. Total time spent generating every output token

### reranking.d4.q8 — mcq

**Prompt:** What does the cost meter track in this level?

**Answer format:** One displayed option number.

1. Storage cost for documents scanned on every request
2. Compute spent scoring query-document pairs
3. One stored pair score shared across future requests

### reranking.d4.q9 — mcq

**Prompt:** A 1-point quality lift for 200ms extra wait on a flow where the right document already ranks first is…

**Answer format:** One displayed option number.

1. Skip it or score fewer pairs, then measure the trade-off
2. Score more pairs because any quality lift repays the wait
3. Report generator time only and omit the scoring wait

### reranking.d4.q10 — mcq

**Prompt:** Returning hundreds of results to a human browser usually means…

**Answer format:** One displayed option number.

1. Remove retrieval and score every stored document directly
2. Score every result so the complete list is perfectly ordered
3. Rerank fewer results or skip it on a long browse list
