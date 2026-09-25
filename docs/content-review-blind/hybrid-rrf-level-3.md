# Hybrid Search — blind review

World: `hybrid-rrf` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Weight lists for your queries** — Weighted RRF multiplies each list’s rank contribution by a chosen weight. More keyword weight can help exact identifiers; more vector weight can help paraphrases. Tune the weights on labeled queries rather than assuming one mix works everywhere.

**Caption:** Use labeled queries to tune keyword and vector contributions.

**Name the keyword ranker** — BM25 is a keyword ranking method that weighs matching terms, including their frequency and how common they are across documents. Check Recall@k to see whether relevant evidence reaches the top k. Faithfulness separately checks whether answer claims are supported.

**Caption:** BM25 ranks keyword matches; retrieval and answer support remain separate checks.

### Scenarios and questions

### hybrid-rrf.d3.s1 — scenario

**Prompt:** Equal RRF weights let a noisy keyword list bury paraphrased support matches.

**Answer format:** One displayed option number.

**Situation:** On labeled support queries, meaning-based retrieval finds the correct article for reworded questions. BM25 returns generic documents; equal weights let that noise push correct chunks below the retrieval cutoff.

**Input artifact:** Labeled support query: Meaning rank: 2. BM25 rank: 19.

1. Increase meaning weight for paraphrases while keeping BM25 available.
2. Remove BM25 from every query because this request is paraphrased.
3. Keep equal weights because both retrieval methods deserve equal influence.

### hybrid-rrf.d3.s2 — scenario

**Prompt:** Exact catalog codes still rank below similar products after an equal-weight fuse.

**Answer format:** One displayed option number.

**Situation:** A catalog query asks for sensor AX-2407B. BM25 places its exact record first, but meaning-based retrieval returns nearby models, and equal weighting moves the requested record below the candidate cutoff.

**Input artifact:** Catalog query: AX-2407B replacement sensor

1. Remove punctuation from indexed SKUs to improve semantic matching.
2. Raise meaning weight because embeddings reliably find exact product codes.
3. Raise BM25 weight for SKU queries and retain meaning-based candidates.

### hybrid-rrf.d3.s3 — scenario

**Prompt:** A single blended score hides whether retrieval missed or the answer went unsupported.

**Answer format:** One displayed option number.

**Situation:** Across a support evaluation set, some queries miss the required document. Other queries retrieve it but produce unsupported answer claims. The dashboard combines both outcomes into one score.

**Input artifact:** Evaluation results: Some required documents missed; some answers unsupported.

1. Use high Recall@k as proof that generated answers stay supported.
2. Track Recall@k and Faithfulness as separate evaluation measures.
3. Treat Faithfulness as word overlap and combine it with recall.

### hybrid-rrf.d3.q1 — mcq

**Prompt:** What does BM25, a keyword-ranking function, contribute to hybrid retrieval?

**Answer format:** One displayed option number.

1. A term-match score that gives rare query terms more weight.
2. A semantic embedding score that makes keyword retrieval obsolete.
3. A reciprocal-rank score calibrated as the probability of a correct answer.

### hybrid-rrf.d3.q2 — mcq

**Prompt:** Weighted reciprocal rank fusion multiplies each rank contribution by…

**Answer format:** One displayed option number.

1. A fixed 50/50 split that applies to every query.
2. The raw BM25 and semantic scores before adding them into one list.
3. The weight assigned to the list that returned the document.

### hybrid-rrf.d3.q3 — mcq

**Prompt:** After a hybrid merge, what does Recall@k measure?

**Answer format:** One displayed option number.

1. Whether the required document appears among the top k results.
2. Whether the retrieved text repeats the query’s exact wording.
3. Whether generated claims are supported by retrieved documents.

### hybrid-rrf.d3.q4 — mcq

**Prompt:** After a hybrid merge, what does Faithfulness measure?

**Answer format:** One displayed option number.

1. Whether answer claims are supported by retrieved documents.
2. Whether the answer repeats source wording exactly.
3. Whether the required document appears within the top k results.

### hybrid-rrf.d3.q5 — multi

**Prompt:** Pick TWO weight changes supported by the query-type evidence.

**Answer format:** All correct displayed option numbers, comma separated.

1. Use equal weights for all query types without testing.
2. Disable BM25 after adding semantic retrieval.
3. Raise BM25 weight for exact SKU queries.
4. Raise meaning-based weight for paraphrased support queries.

### hybrid-rrf.d3.q6 — ordering

**Prompt:** Order weighted reciprocal rank fusion and its evaluation.

**Answer format:** Displayed option numbers in the correct sequence.

1. Apply each list’s weight and sum contributions.
2. Convert returned positions into reciprocal-rank contributions.
3. Measure Recall@k and Faithfulness separately.
4. Run BM25 and meaning-based retrieval.

### hybrid-rrf.d3.q7 — matching

**Prompt:** Match each setting or measure to its function.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k
2. BM25 weight
3. Meaning weight

**Right terms:**
1. Adjusts exact-term influence
2. Adjusts paraphrase influence
3. Checks required-document coverage

### hybrid-rrf.d3.q8 — mcq

**Prompt:** When are equal retrieval weights likely to underperform?

**Answer format:** One displayed option number.

1. When both methods agree, so equal weights suit the whole corpus.
2. When both methods return the same relevant document.
3. When one method is much noisier for the evaluated query type.

### hybrid-rrf.d3.q9 — mcq

**Prompt:** What should an evaluation dashboard show after hybrid retrieval?

**Answer format:** One displayed option number.

1. Separate retrieval coverage from answer support.
2. Only Faithfulness, because support proves retrieval found every required document.
3. Only Recall@k, because finding a document guarantees grounded claims.

### hybrid-rrf.d3.q10 — mcq

**Prompt:** What does task-specific weighting change in reciprocal rank fusion?

**Answer format:** One displayed option number.

1. It adds raw BM25 and meaning scores as if their scales matched.
2. It scales each list’s rank contributions by a measured weight.
3. It applies the same equal split regardless of query-type results.
