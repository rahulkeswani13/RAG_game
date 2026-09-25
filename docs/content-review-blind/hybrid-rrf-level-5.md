# Hybrid Search — blind review

World: `hybrid-rrf` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Compare retrieval methods on your data** — Build a labeled query set with exact identifiers and paraphrases from your domain. Compare keyword-only, vector-only, and fused rankings at the same k. Check where each method finds relevant chunks, and measure latency before choosing weights.

**Caption:** Compare the three rankings on the same labeled questions.

**Tune for observed failures** — If exact part numbers are missed, test stronger keyword contribution. If paraphrases are missed, test stronger vector contribution. Keep a held-out set of labeled queries so a weight change that fixes one example does not quietly degrade the rest.

**Caption:** Choose weights from measured failures, then confirm them on held-out queries.

### Scenarios and questions

### hybrid-rrf.d5.s1 — scenario

**Prompt:** A vendor’s default weights underperform on labeled catalog and support queries.

**Answer format:** One displayed option number.

**Situation:** On 200 labeled queries, a 50/50 default loses to keyword-only for product codes and to meaning-only for paraphrased support requests. The team needs evidence for a production mix.

**Input artifact:** Evaluation set: 200 labeled queries: product codes and support paraphrases.

1. Evaluate only generated queries copied from document titles.
2. Ship the vendor default because its 50/50 weights are widely used across production systems.
3. Score keyword-only, meaning-only, and hybrid on the same labeled set.

### hybrid-rrf.d5.s2 — scenario

**Prompt:** One static mix struggles with exact product codes and support paraphrases.

**Answer format:** One displayed option number.

**Situation:** Catalog queries depend on exact SKU matches, while support users describe policies in varied language. Product asks for a single production setting and a reason for the chosen weights.

**Input artifact:** Query workload: Labeled SKUs and paraphrased support requests.

1. Use only semantic retrieval because it handles both query types.
2. Use equal weights because two retrieval methods should vote equally across this mixed workload.
3. Evaluate weight candidates across both query types, then freeze the winner.

### hybrid-rrf.d5.s3 — scenario

**Prompt:** A new product line changes query traffic and last quarter’s weights lose recall.

**Answer format:** One displayed option number.

**Situation:** New SKUs and help documents have entered the corpus. Recall@k declines while wait and cost stay stable. Operations proposes freezing the old mix to keep the dashboard unchanged.

**Input artifact:** Current evaluation: New catalog line; lower Recall@k; unchanged wait and cost.

1. Retain the previous equal-weight mix because it worked last quarter.
2. Evaluate only queries copied from the new document titles.
3. Label fresh queries and re-evaluate the mix before changing weights.

### hybrid-rrf.d5.q1 — mcq

**Prompt:** How should you treat a vendor’s default hybrid weights?

**Answer format:** One displayed option number.

1. Keep them because two retrieval methods require equal weights.
2. Ship them as proof that the corpus is already optimized for every query type.
3. Use them as a starting point, then evaluate labeled target queries.

### hybrid-rrf.d5.q2 — mcq

**Prompt:** What should you compare before changing hybrid weights?

**Answer format:** One displayed option number.

1. A fused mix against synthetic queries copied from documents.
2. Keyword-only, meaning-only, and fused retrieval on one labeled set.
3. Use the vendor 50/50 default without comparing labeled target queries.

### hybrid-rrf.d5.q3 — mcq

**Prompt:** Labeled product-code queries show BM25 outperforming semantic retrieval. What weight change fits?

**Answer format:** One displayed option number.

1. Set equal weights because both methods need identical influence.
2. Increase semantic weight because embeddings guarantee exact code matches.
3. Increase BM25 weight while retaining meaning-based candidates.

### hybrid-rrf.d5.q4 — mcq

**Prompt:** Labeled support queries show meaning retrieval outperforming BM25 on paraphrases. What fits?

**Answer format:** One displayed option number.

1. Set equal weights because query-specific differences average out.
2. Increase BM25 weight because paraphrases must repeat source terms.
3. Increase meaning weight while preserving keyword coverage.

### hybrid-rrf.d5.q5 — multi

**Prompt:** Pick TWO sound operating habits for a production retrieval mix.

**Answer format:** All correct displayed option numbers, comma separated.

1. Tune weights on queries copied verbatim from indexed documents.
2. Refresh labels when the corpus or query distribution changes.
3. Freeze weights until a measured change justifies retuning.
4. Keep the vendor 50/50 mix after labeled results decline.

### hybrid-rrf.d5.q6 — ordering

**Prompt:** Order a measured production weight change.

**Answer format:** Displayed option numbers in the correct sequence.

1. Label representative queries from the target workload.
2. Score keyword-only, meaning-only, and candidate fused settings.
3. Deploy the selected mix and freeze its version.
4. Compare retrieval quality, first-word wait, and serving cost.

### hybrid-rrf.d5.q7 — matching

**Prompt:** Match each production decision to its role.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Labeled target queries
2. Weight freeze
3. Vendor default

**Right terms:**
1. Stable behavior until measured retuning
2. Evidence about this workload’s retrieval quality
3. Starting hypothesis for local evaluation

### hybrid-rrf.d5.q8 — mcq

**Prompt:** The corpus and query mix change. What should happen before retuning weights?

**Answer format:** One displayed option number.

1. Label fresh representative queries and evaluate the candidate mixes.
2. Keep the prior equal-weight mix because last quarter was stable.
3. Test only queries copied from the new document titles, then keep the current mix.

### hybrid-rrf.d5.q9 — mcq

**Prompt:** Why include wait and cost when evaluating a hybrid mix?

**Answer format:** One displayed option number.

1. Only the slower retrieval call contributes to serving cost.
2. Two retrieval calls can improve coverage while increasing resource use.
3. A high fused score proves the answer is supported without checking its cited text.

### hybrid-rrf.d5.q10 — mcq

**Prompt:** Why measure a hybrid mix even when both retrieval methods are complementary?

**Answer format:** One displayed option number.

1. Poor weights or fusion settings can still hide relevant documents.
2. The highest RRF score certifies relevance and answer support.
3. Combining two methods guarantees higher recall on every workload without evaluation.
