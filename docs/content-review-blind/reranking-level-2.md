# Reranking — blind review

World: `reranking` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Separate vectors can miss a distinction** — A fast retriever can encode the query and chunk separately, then compare their vectors. That comparison may rank a near match highly despite a crucial word such as “not.” A second scorer can examine the query and candidate together.

**Caption:** A pairwise reading can inspect wording that separate vectors missed.

**Bi-encoder and cross-encoder** — A bi-encoder makes reusable vectors for the query and chunks separately. A cross-encoder reads a query–chunk pair together and produces a relevance score for that pair. It can inspect interactions between their words, but it must score each new pair at query time.

**Caption:** Bi-encoder: separate vectors. Cross-encoder: one query–chunk score.

### Scenarios and questions

### reranking.d2.s1 — scenario

**Prompt:** “Causes nausea” ranks beside “treatment for nausea.”

**Answer format:** One displayed option number.

**Situation:** The bi-encoder ranks “causes nausea” beside “treatment for nausea.” The generator cites the treatment document for a causes query because separate embeddings missed the distinction.

**Input artifact:** Pair: “Causes nausea” sits next to “treatment for nausea.”

1. Trust the top separate-vector score as proof the document answers
2. Double the shortlist but keep separate-vector scoring
3. Score each candidate with the query and document read together

### reranking.d2.s2 — scenario

**Prompt:** A teammate wants pair scoring across the whole corpus.

**Answer format:** One displayed option number.

**Situation:** The separate-vector retriever returns several near-matches. A cross-encoder separates the query from those candidates when it reads each pair together. A teammate proposes applying that pair scorer to every stored document.

**Input artifact:** Cross-encoder: Aimed at every stored document.

1. Cache pair scores by document ID and reuse them for similar queries
2. Keep the cross-encoder on the shortlist after initial retrieval
3. Replace initial retrieval with corpus-wide cross-encoder scoring

### reranking.d2.s3 — scenario

**Prompt:** Which sequence gives retrieval and pair scoring their intended jobs?

**Answer format:** One displayed option number.

**Situation:** The bi-encoder returns a cause policy and a treatment near-match. Reading each query-document pair together puts the cause policy first. A teammate proposes dropping one of the two stages.

**Input artifact:** Two passes: The bi-encoder retrieves candidates. A cross-encoder re-orders them.

1. Keep both: retrieve candidates separately, then re-order their query-document pairs
2. Use the cross-encoder alone against the full collection
3. Keep only separate vectors and trust their top score to resolve the near-match

### reranking.d2.q1 — mcq

**Prompt:** A bi-encoder scores a document by…

**Answer format:** One displayed option number.

1. Encoding question and document separately, then comparing their vectors
2. Counting only the exact words shared by both texts
3. Reading the question and document together for one score

### reranking.d2.q2 — mcq

**Prompt:** A cross-encoder scores a document by…

**Answer format:** One displayed option number.

1. Reusing one stored pair score for unrelated questions
2. Reading this question and candidate document together for one score
3. Scoring the full collection as the initial retrieval stage

### reranking.d2.q3 — mcq

**Prompt:** Why can’t you fully precompute cross-encoder scores?

**Answer format:** One displayed option number.

1. The second pass can fetch candidates absent from retrieval
2. Each score depends on this question paired with this document
3. One document score can be reused for every possible question

### reranking.d2.q4 — mcq

**Prompt:** Why is a cross-encoder the second pass, not the initial retrieval?

**Answer format:** One displayed option number.

1. One query-document score remains valid after the query changes
2. It should replace retrieval and score the whole library first
3. It needs a query-specific score for each candidate, so use a shortlist

### reranking.d2.q5 — multi

**Prompt:** Pick TWO interactions separate encodings can flatten.

**Answer format:** All correct displayed option numbers, comma separated.

1. Negation, such as “not covered” versus “covered”
2. A condition that changes which advice applies
3. Whether stored vectors came from different embedding models
4. Shared words alone determine the relationship between two vectors

### reranking.d2.q6 — ordering

**Prompt:** Order a retrieve-then-rerank stack.

**Answer format:** Displayed option numbers in the correct sequence.

1. Keep the top few for the generator
2. Bi-encoder retrieves a broad shortlist
3. Cross-encoder scores each shortlisted pair
4. Encode the question for the initial retrieval

### reranking.d2.q7 — matching

**Prompt:** Match each encoder to its property.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Bi-encoder
2. Cross-encoder
3. Shortlist

**Right terms:**
1. The only set the cross-encoder sees
2. Question and document read together
3. Separate embeddings; document vectors can be stored

### reranking.d2.q8 — mcq

**Prompt:** Which operation makes an encoder the second-pass reranker?

**Answer format:** One displayed option number.

1. It uses pair scores cached from a different query
2. It reads each query-document pair together and scores it
3. It creates separate query and document vectors for retrieval

### reranking.d2.q9 — mcq

**Prompt:** What does separate-vector retrieval let the system do?

**Answer format:** One displayed option number.

1. Document vectors can be stored and reused across questions
2. One cross-encoder pair score can serve every later question
3. A top vector match establishes that the document answers correctly

### reranking.d2.q10 — mcq

**Prompt:** If the gold document never entered the shortlist, a cross-encoder…

**Answer format:** One displayed option number.

1. It cannot score a document that retrieval omitted
2. It retrieves that document from the full source library
3. Score a near-match and use it as a substitute for the missing document
