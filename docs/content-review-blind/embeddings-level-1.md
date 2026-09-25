# Embeddings — blind review

World: `embeddings` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Meaning can match different wording** — An embedding is a numerical representation of text that lets retrieval compare meaning, not just identical words. It can help a query for “pause billing” find a passage about “suspend charges,” but a close match is only a candidate; check whether it contains the requested rule.

**Paraphrases can share meaning** — A paraphrase (the same request expressed in different words) can describe the same intent. An embedding model—the model that produces text representations—can place related requests near one another, helping retrieval bridge wording gaps. Similarity alone does not prove relevance.

### Scenarios and questions

### embeddings.d1.s1 — scenario

**Prompt:** Keyword retrieval misses a support document that describes the same issue with different terms.

**Answer format:** One displayed option number.

**Situation:** A customer asks how to pause recurring billing. The matching help article is titled “Suspend automatic charges.” Retrieval returns no result because the query and document use different wording.

**Input artifact:** Question: How do I stop the next subscription charge?

1. Use a hand-built synonym table so each query shares a term with the article.
2. Require each query to repeat terms from the document title.
3. Use embeddings to match meaning across different wording.

### embeddings.d1.s2 — scenario

**Prompt:** Keyword retrieval ranks repeated terms above the document with the requested billing rule.

**Answer format:** One displayed option number.

**Situation:** A billing FAQ repeats “refund” throughout. The current policy calls the relevant period a “reimbursement window,” so the answer document shares few terms with the customer query.

**Input artifact:** Question: How long is the money-back window?

1. Require the query and policy to share the same billing term before retrieving it.
2. Use a hand-built synonym list so each query shares an exact policy term.
3. Use embeddings to match the query with the related policy text.

### embeddings.d1.s3 — scenario

**Prompt:** Support searches split similar account-recovery issues because customers describe them differently.

**Answer format:** One displayed option number.

**Situation:** One ticket says “lost access after changing phones.” Another says “new device, cannot sign in.” Keyword search misses the first ticket even though both describe the same recovery problem.

**Input artifact:** Question: Find account-recovery tickets like “new phone, cannot sign in.”

1. Retrieve similar tickets by meaning, despite different wording.
2. Require every ticket to use the same account-recovery phrase.
3. Store near-duplicate copies of each ticket phrased for different search terms.

### embeddings.d1.q1 — mcq

**Prompt:** When two documents express related meaning, their embeddings should…

**Answer format:** One displayed option number.

1. Rank them together when their titles repeat the query terms.
2. Keep them close only when their text shares the same words.
3. Rank them near each other despite different terms.

### embeddings.d1.q2 — mcq

**Prompt:** What does an embedding add to text retrieval?

**Answer format:** One displayed option number.

1. An exact phrase check that requires matching source terms.
2. A semantic representation for finding related text.
3. A lossless encoding that can recreate the original document.

### embeddings.d1.q3 — mcq

**Prompt:** Why can “money-back” retrieve a document about a “refund”?

**Answer format:** One displayed option number.

1. A close embedding guarantees the document answers the query.
2. The model represents their meanings as related.
3. The phrases share terms that keyword retrieval can match.

### embeddings.d1.q4 — mcq

**Prompt:** How should embeddings represent documents about unrelated topics?

**Answer format:** One displayed option number.

1. Represent unrelated text with lower similarity.
2. Place them close when their titles share common words.
3. Treat any close result as proof it answers the query.

### embeddings.d1.q5 — mcq

**Prompt:** What should determine whether two document embeddings are nearby?

**Answer format:** One displayed option number.

1. How many query terms occur in both documents.
2. Whether the two documents express related meaning.
3. How often the document titles repeat those terms.

### embeddings.d1.q6 — multi

**Prompt:** Select TWO pairs that express the same request with different wording.

**Answer format:** All correct displayed option numbers, comma separated.

1. Query: restore account access; document: update notification preferences.
2. Query: pause recurring billing; document: suspend automatic charges.
3. Query: restore account access; document: recover access after losing a phone.
4. Query: pause recurring billing; document: review the monthly invoice.

### embeddings.d1.q7 — ordering

**Prompt:** Order the steps for searching source documents with embeddings.

**Answer format:** Displayed option numbers in the correct sequence.

1. Collect the source documents to search
2. Compare the query embedding with document embeddings
3. Inspect the closest documents as answer candidates
4. Represent documents and the query as embeddings

### embeddings.d1.q8 — matching

**Prompt:** Match each embedding term to its meaning.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Document embedding
2. High embedding similarity
3. Low embedding similarity

**Right terms:**
1. Numerical representation of document text
2. Texts express less-related meaning
3. Texts express related meaning

### embeddings.d1.q9 — mcq

**Prompt:** An invoice document ranks near a bill document despite different wording. What explains this?

**Answer format:** One displayed option number.

1. Their similarity proves the invoice document answers the query.
2. Their meanings are related despite different wording.
3. A synonym list must have rewritten invoice to bill for exact matching.

### embeddings.d1.q10 — mcq

**Prompt:** A customer uses a new phrase that is absent from document titles. How can retrieval find candidates?

**Answer format:** One displayed option number.

1. It can retrieve text with related meaning despite new wording.
2. Generate a likely answer without retrieving a source document.
3. Only documents containing the exact phrase can be retrieved.
