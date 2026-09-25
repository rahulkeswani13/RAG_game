# Vector Search — blind review

World: `vector-search` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Shortcuts can miss neighbors** — An index that skips candidates may miss one of the true nearest chunk vectors. Compare its results with an exact scan on the same queries to measure that loss. Wider search usually checks more candidates and takes longer.

**Caption:** Compare indexed results with exact results on the same queries.

**Measure approximate search** — Approximate nearest neighbor search (ANN) uses shortcuts for speed, with possible misses. For ANN, neighbor recall at k is the share of exact top-k neighbors it finds; RAG Recall@k asks whether relevant evidence was retrieved. Measure both on representative queries. Faithfulness still checks support for generated claims.

**Caption:** Measure neighbor recall and wait; check answer support separately.

### Scenarios and questions

### vector-search.d3.s1 — scenario

**Prompt:** Exact search takes 800 ms; the request budget is 50 ms.

**Answer format:** One displayed option number.

**Situation:** The full scan finds exact nearest chunks, but its 800 ms latency exceeds a 50 ms target. Product can tolerate a measured tradeoff in both exact-neighbor coverage and relevant evidence coverage.

**Input artifact:** Latency target: Exact scan: 800 ms. Request budget: 50 ms.

1. Treat approximate results as identical to exact top-k
2. Widen search to the maximum and return every candidate
3. Use approximate search; measure ANN neighbor recall and RAG Recall@k

### vector-search.d3.s2 — scenario

**Prompt:** The new index is fast, but labeled Recall@k fell below target.

**Answer format:** One displayed option number.

**Situation:** After approximate search shipped to staging, response time improved while labeled queries missed needed chunks. The team must recover measured recall without losing the response-time budget.

**Input artifact:** Evaluation: Wait improved; measured Recall@k dropped below its target.

1. Assume approximate top-k matches exact results
2. Widen index exploration, then recheck recall and wait
3. Raise output k and assume the missing chunks return

### vector-search.d3.s3 — scenario

**Prompt:** An 800-chunk collection scans instantly at current traffic.

**Answer format:** One displayed option number.

**Situation:** The exact scan meets the latency target with low query volume. A proposal adds approximate search “for future scale,” but no forecast or measured need supports the extra index.

**Input artifact:** Current workload: 800 vectors; exact scan meets latency and recall targets.

1. Use ANN and treat its candidates as exact results
2. Add an index even when exact search meets target
3. Keep exact search while it meets current targets

### vector-search.d3.q1 — mcq

**Prompt:** Which tradeoff defines approximate nearest-neighbor search?

**Answer format:** One displayed option number.

1. Less search work, with guaranteed exact nearest neighbors
2. The same full-scan work, with fewer displayed results
3. Less search work, with possible missed nearest neighbors

### vector-search.d3.q2 — mcq

**Prompt:** Why can an exact nearest-neighbor scan be slow at scale?

**Answer format:** One displayed option number.

1. Each query scores all stored vectors
2. Using k as a score cutoff skips distance comparisons
3. Full-scan latency stays flat as the corpus grows

### vector-search.d3.q3 — mcq

**Prompt:** Approximate search trades...

**Answer format:** One displayed option number.

1. Trade some ANN neighbor recall to reduce retrieval wait
2. More returned candidates without additional search work
3. Exact results for fewer distance calculations

### vector-search.d3.q4 — mcq

**Prompt:** On labeled RAG questions, Recall@k asks whether...

**Answer format:** One displayed option number.

1. Whether raising k guarantees grounded answer claims
2. Its score passes a cutoff reused across all corpora
3. A relevant chunk appears within the first k results

### vector-search.d3.q5 — multi

**Prompt:** Pick TWO true statements about approximate nearest-neighbor search.

**Answer format:** All correct displayed option numbers, comma separated.

1. It proves generated claims are grounded without separate checks
2. It guarantees the same top-k as an exact scan
3. Exact search provides a ground truth comparison
4. It can miss a true nearest neighbor

### vector-search.d3.q6 — ordering

**Prompt:** Order a measured move from exact search to ANN.

**Answer format:** Displayed option numbers in the correct sequence.

1. Measure recall and wait after the change
2. Record exact-search results on labeled queries
3. Keep the smallest width that clears both targets
4. Widen how far the index explores

### vector-search.d3.q7 — matching

**Prompt:** Match each retrieval term to the job it measures.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k
2. ANN
3. Faithfulness

**Right terms:**
1. Did answer claims follow retrieved evidence?
2. Faster search that may miss neighbors
3. Did a needed chunk enter top k?

### vector-search.d3.q8 — mcq

**Prompt:** After a faster index, Faithfulness still checks...

**Answer format:** One displayed option number.

1. Whether a higher Recall@k guarantees every claim is grounded
2. Whether answer claims are supported by retrieved chunks
3. Whether a high vector score is proof that claims are supported

### vector-search.d3.q9 — mcq

**Prompt:** An 800-chunk corpus scans instantly at low traffic. What fits?

**Answer format:** One displayed option number.

1. Use an exact scan while it meets the target
2. Add an index even while the scan meets its target
3. Use approximate results and assume they match exact top-k

### vector-search.d3.q10 — mcq

**Prompt:** A green latency dashboard after ANN proves...

**Answer format:** One displayed option number.

1. Public benchmark recall transfers to this workload
2. No nearest neighbor was missed because ANN is exact
3. Speed improved; neighbor recall and RAG Recall@k still need tests
