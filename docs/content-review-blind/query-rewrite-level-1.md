# Query rewriting — blind review

World: `query-rewrite` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Restate the query for retrieval** — A query rewrite restates the user’s request as a search query while preserving its intent. “Plan A return fee?” can become “Plan A return fee policy.” Keep exact identifiers and constraints the user supplied; do not invent a different plan.

**Caption:** Preserve Plan A and the return-fee question in the search query.

**A rewrite retrieves; it does not answer** — Send the rewritten query to the retrieval index (the searchable collection of stored documents). The generator (the model that writes the answer) reads returned chunks in its prompt (instructions and evidence). A prompt cannot make the index search for terms the application did not send. Check retrieved results for dropped codes or invented restrictions.

**Caption:** The rewrite is a search input; evidence still comes from retrieved chunks.

### Scenarios and questions

### query-rewrite.d1.s1 — scenario

**Prompt:** Punctuation and shorthand bury a specific return-policy query.

**Answer format:** One displayed option number.

**Situation:** A buyer enters “return policy?? fee cap (order placed last week).” Retrieval ranks a shipping-fee FAQ above the return-fee policy.

**Input artifact:** Query: return policy?? fee cap (order placed last week)

1. Add a premium-member filter to narrow the result set
2. Keep the noisy query and retrieve many extra results
3. Rewrite as “return fee cap for an order placed last week”

### query-rewrite.d1.s2 — scenario

**Prompt:** Ticket ERR-2041 is exact, but the rewrite drops its code.

**Answer format:** One displayed option number.

**Situation:** A user submits ERR-2041 with a refund-status question. A rewrite paraphrases it as “why is my money late,” and keyword retrieval misses the ticket document.

**Input artifact:** Ticket: ERR-2041 refund status

1. Drop the identifier and describe the purchase in general terms
2. Replace the code with a broad payment-delay phrase
3. Keep ERR-2041 and add refund status

### query-rewrite.d1.s3 — scenario

**Prompt:** The rewrite adds a membership filter the user never supplied.

**Answer format:** One displayed option number.

**Situation:** A user queries for the return window. The rewrite adds “30 days” and “Prime members,” so retrieval misses the standard policy.

**Input artifact:** query: What is the return window?

1. Keep the broad query and retrieve many more documents
2. Add a membership tier to make the query more specific
3. Search for the return window without an extra condition

### query-rewrite.d1.q1 — mcq

**Prompt:** The application submits a standalone rewrite to the index. What does retrieval search with?

**Answer format:** One displayed option number.

1. The latest user turn instead of the submitted rewrite
2. The query text the application sends to the index
3. The generator prompt, even when retrieval gets a separate query

### query-rewrite.d1.q2 — mcq

**Prompt:** What should a useful query rewrite do?

**Answer format:** One displayed option number.

1. Add a product constraint the user did not specify
2. Create a standalone query while preserving the user’s stated intent
3. Drop a ticket code when a natural paraphrase reads better

### query-rewrite.d1.q3 — mcq

**Prompt:** Why rewrite a vague query before retrieval?

**Answer format:** One displayed option number.

1. A larger generator can supply a missing document from its memory
2. A stricter prompt can make retrieval find terms missing from the query
3. An incomplete query can retrieve documents about the wrong subject

### query-rewrite.d1.q4 — mcq

**Prompt:** The query contains checkout error E-4471. Which rewrite is riskiest?

**Answer format:** One displayed option number.

1. Checkout issue without E-4471
2. Checkout error E-4471
3. E-4471 checkout error status

### query-rewrite.d1.q5 — multi

**Prompt:** Pick TWO marks of a useful query rewrite.

**Answer format:** All correct displayed option numbers, comma separated.

1. It uses polished phrasing even when the meaning shifts
2. It contains enough detail to stand alone
3. It preserves constraints the user actually stated
4. It adds an assumed deadline to narrow the search

### query-rewrite.d1.q6 — ordering

**Prompt:** Put the rewrite-then-retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Hear the messy query
2. Look up documents with that string
3. Restate it as a standalone search string
4. Write from the documents you found

### query-rewrite.d1.q7 — matching

**Prompt:** Match each query problem to a useful rewrite.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Which fee applies?
2. Refund window? This delay is frustrating
3. ERR-2041 delay

**Right terms:**
1. Keep refund window, drop the venting
2. Keep the ticket id
3. Specify the fee type and policy

### query-rewrite.d1.q8 — mcq

**Prompt:** A rewrite changes the requested product to a different one. What does that indicate?

**Answer format:** One displayed option number.

1. Retrieve more context and hope it restores the original intent
2. Accept it when the new sentence sounds more natural
3. Reject a rewrite that changes which product the user requested

### query-rewrite.d1.q9 — mcq

**Prompt:** When can the application send a query without rewriting it?

**Answer format:** One displayed option number.

1. The query names an exact ticket code and keeps its issue terms
2. The query replaces that code with a broad natural-language category
3. The query omits its target, expecting the index to infer it

### query-rewrite.d1.q10 — mcq

**Prompt:** Query rewrite means…

**Answer format:** One displayed option number.

1. Treat the generator prompt as the retrieval request when query terms are missing
2. Restate a query so retrieval can find the right documents
3. Use the generator’s likely answer instead of searching the index
