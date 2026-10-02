# Query rewriting — blind review

World: `query-rewrite` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Evaluate retrieval, not prose style** — Compare original queries with rewrites on the same labeled questions. Track relevant chunks found at k, plus response time and cost. A public benchmark (a shared test set) cannot replace this target comparison. A fluent rewrite that loses an exact identifier fails the retrieval task even if it reads well.

**Caption:** Compare retrieval results for original and rewritten queries.

**Keep identifiers and check a held-out set** — For ERR-2041, keep the code intact or bypass rewriting. A shadow test runs the candidate on live requests without changing the answer users see. First configure the identifier bypass, compare that candidate path with raw queries on held-out cases, then shadow the winner before promotion. The 55% Recall@k and 60% Faithfulness meters show the current bot before your choice, not your grade.

**Caption:** Preserve exact codes and validate changes on unseen questions.

### Scenarios and questions

### query-rewrite.d5.s1 — scenario

**Prompt:** The new rewriter sounds clearer, but labeled retrieval loses the needed documents.

**Answer format:** One displayed option number.

**Situation:** Reviewers prefer the prose, yet raw retrieval still finds the labeled documents. The rewriter removes identifiers and Recall@k falls.

**Input artifact:** Labeled queries: The new rewriter sounds clearer. Labeled relevant documents disappeared.

1. Ship the fluent rewrite because reviewers prefer its wording
2. Add many variants to hide the rewrite’s missed identifiers
3. Keep raw retrieval because labeled coverage fell after rewriting

### query-rewrite.d5.s2 — scenario

**Prompt:** ERR-2041 rewrites drop the exact code and miss the ticket document.

**Answer format:** One displayed option number.

**Situation:** Raw lookup finds this identifier class. The rewriter paraphrases ERR-2041 away, and retrieval no longer returns the ticket document.

**Input artifact:** Ticket: ERR-2041 rewritten as the late payment case

1. Add a hypothetical probe and expect it to recover ERR-2041
2. Bypass rewriting for identifiers and preserve ERR-2041
3. Add descriptive ticket terms while still dropping ERR-2041

### query-rewrite.d5.s3 — scenario

**Prompt:** A rewriter change needs evidence before a broad rollout.

**Answer format:** One displayed option number.

**Situation:** A prior change shipped on style preference and caused regressions. The exact-identifier bypass is configured. Labeled queries and a shadow path are available for the candidate.

**Input artifact:** Change: Identifier bypass configured; labeled queries and a shadow slot available.

1. Ship globally because reviewers prefer the new wording
2. Trust a public benchmark ranking instead of target-query results
3. Compare labeled retrieval, then shadow the measured winner

### query-rewrite.d5.q1 — mcq

**Prompt:** A rewriter change should ship only after it improves…

**Answer format:** One displayed option number.

1. Retrieval coverage on labeled queries versus the current path
2. How many alternate terms the model generates for each query
3. How polished the rewritten sentences sound to reviewers

### query-rewrite.d5.q2 — mcq

**Prompt:** Raw retrieval meets its Recall@k target, and a trial rewrite finds no new relevant chunks. What does keeping the rewrite add?

**Answer format:** One displayed option number.

1. More rewrites guarantee higher coverage even when current results are strong
2. It adds latency without a measured coverage gain
3. A larger generator makes retrieval coverage unnecessary

### query-rewrite.d5.q3 — mcq

**Prompt:** What is a sound guard against a rewrite regression?

**Answer format:** One displayed option number.

1. Trust a public benchmark ranking to predict the private query set
2. Compare documents retrieved by raw and rewritten queries
3. Choose the fluent wording with the highest reviewer preference

### query-rewrite.d5.q4 — mcq

**Prompt:** An exact identifier query should usually…

**Answer format:** One displayed option number.

1. Bypass rewriting and preserve the identifier verbatim
2. Use HyDE to paraphrase the code before keyword retrieval
3. Replace the code with a natural paragraph and search using that rewrite

### query-rewrite.d5.q5 — multi

**Prompt:** Pick TWO signals that a rewriter is earning its keep.

**Answer format:** All correct displayed option numbers, comma separated.

1. Recall@k rises on labeled queries
2. A known class of missed documents now appears
3. More variants help even when coverage stays flat
4. Reviewers prefer the more polished sentences

### query-rewrite.d5.q6 — ordering

**Prompt:** Put a rewriter change through a safe promotion path.

**Answer format:** Displayed option numbers in the correct sequence.

1. Bypass the rewriter on id-shaped queries
2. Promote the winner
3. Compare rewrite vs raw on labeled queries
4. Shadow the winner on live traffic

### query-rewrite.d5.q7 — matching

**Prompt:** Match each rewrite failure to a useful mitigation.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Code paraphrased away
2. Fluent but misses labeled relevant documents
3. Recall@k already high

**Right terms:**
1. Skip the rewrite
2. Bypass rewriting on exact identifiers
3. Reject the variant after comparing it with raw retrieval

### query-rewrite.d5.q8 — mcq

**Prompt:** When choosing between rewriter variants, prioritize…

**Answer format:** One displayed option number.

1. Whether the rewrite generates more synonyms than the current path
2. Whether the rewritten sentence matches the team’s preferred voice
3. Whether required documents arrive after rewriting, not prose style

### query-rewrite.d5.q9 — mcq

**Prompt:** The 55% and 60% late meters describe…

**Answer format:** One displayed option number.

1. The last rewrite’s retrieval and answer-support gains over baseline
2. The bot’s starting Recall@k and Faithfulness, not a player grade
3. The percentage of documents whose wording exactly matches the query

### query-rewrite.d5.q10 — mcq

**Prompt:** Rewrite evaluation means…

**Answer format:** One displayed option number.

1. Pick the paragraph teammates prefer and ship it to everyone
2. Use a public benchmark ranking instead of testing target queries
3. Compare raw and rewritten retrieval on labeled queries, then gate identifiers
