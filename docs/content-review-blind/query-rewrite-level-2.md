# Query rewriting — blind review

World: `query-rewrite` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Search with a hypothetical document** — Hypothetical document embeddings (HyDE) generates a short imagined answer passage. An embedding model, a text-to-vector encoder, turns that passage into a search vector for retrieving real documents. The imagined passage is a search probe, not evidence; it may include incorrect details.

**Caption:** Embed a hypothetical passage to find real source chunks.

**Keep generated probes out of citations** — HyDE can bridge a wording gap between a short query and a source document. Its generated passage can also be wrong. Use only retrieved real chunks as answer evidence and citations; test whether this extra step helps your queries before using it widely.

**Caption:** The probe guides search; retrieved documents support the answer.

### Scenarios and questions

### query-rewrite.d2.s1 — scenario

**Prompt:** The query says “heat pump”; the documents say “vapor-compression.”

**Answer format:** One displayed option number.

**Situation:** Short queries and technical documents can use different wording. Embedding only the two-word query misses the relevant mechanism documents.

**Input artifact:** Question: Heat pump

1. Embed a hypothetical document and retrieve real neighbors
2. Require exact word overlap and skip the hypothetical-document probe
3. Answer from the hypothetical passage without retrieval

### query-rewrite.d2.s2 — scenario

**Prompt:** A HyDE probe invents clause 14-B before the generator cites it.

**Answer format:** One displayed option number.

**Situation:** HyDE creates fluent hypothetical text that names clause 14-B. No retrieved document contains that clause, so it cannot support the answer.

**Input artifact:** Probe: A fluent policy that invents clause 14-B.

1. Cite clause 14-B because the generated probe sounds confident
2. Use the probe to retrieve documents and cite those sources
3. Use the probe as the answer after turning retrieval off

### query-rewrite.d2.s3 — scenario

**Prompt:** The exact part number P-9901 already matches its document.

**Answer format:** One displayed option number.

**Situation:** The part document is titled P-9901. A generated product description can bury the exact identifier and move retrieval away from it.

**Input artifact:** Part: P-9901

1. Replace P-9901 with a guessed product name
2. Run HyDE and bury the identifier in a product description
3. Skip HyDE and search P-9901 as written

### query-rewrite.d2.q1 — mcq

**Prompt:** With HyDE, what does the encoder turn into a search vector?

**Answer format:** One displayed option number.

1. The hypothetical document, treated as verified corpus text
2. The generated hypothetical document used as a probe
3. The hypothetical document, cited as the source for the answer

### query-rewrite.d2.q2 — mcq

**Prompt:** Why can a hypothetical document help with a short query?

**Answer format:** One displayed option number.

1. It guarantees the generated passage contains only corpus facts
2. It can bridge a vocabulary gap between short queries and documents
3. It can replace retrieval when a fluent generated passage exists

### query-rewrite.d2.q3 — mcq

**Prompt:** A HyDE probe invents a date. What should the answer path do?

**Answer format:** One displayed option number.

1. Retrieve real documents and exclude the invented date from the answer
2. Keep the date as a likely policy detail because the probe is fluent
3. Cite the probe and include its date while real retrieval runs

### query-rewrite.d2.q4 — mcq

**Prompt:** When is HyDE a poor fit for retrieval?

**Answer format:** One displayed option number.

1. The question has no exact key and source wording differs
2. The query uses everyday words while the indexed document uses technical vocabulary
3. The query already contains an exact part number found in the index

### query-rewrite.d2.q5 — multi

**Prompt:** Pick TWO true statements about HyDE.

**Answer format:** All correct displayed option numbers, comma separated.

1. A plausible probe is verified evidence from the corpus
2. A generated probe may contain unsupported details
3. Retrieval still returns real documents to cite
4. The probe can be cited when its wording matches the query

### query-rewrite.d2.q6 — ordering

**Prompt:** Put the HyDE retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Write a hypothetical document
2. Hear the short question
3. Embed the hypothetical passage
4. Retrieve real documents near that vector

### query-rewrite.d2.q7 — matching

**Prompt:** Match each HyDE component to its role.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Retrieved neighbor
2. Hypothetical passage
3. User query

**Right terms:**
1. Input used to generate the hypothetical passage
2. Search probe, not a citation
3. The document you may cite

### query-rewrite.d2.q8 — mcq

**Prompt:** HyDE means…

**Answer format:** One displayed option number.

1. Generate a hypothetical document, embed it, and retrieve real neighbors
2. Rewrite the query conversationally, then skip corpus retrieval
3. Generate a plausible passage and use it as the grounded answer

### query-rewrite.d2.q9 — mcq

**Prompt:** After a hypothetical document is written, what does the encoder contribute?

**Answer format:** One displayed option number.

1. Add the generated passage to citations as though it were indexed
2. Certify its generated details as true before composing the answer
3. Map probe text to a vector that can locate nearby documents

### query-rewrite.d2.q10 — mcq

**Prompt:** A clear rewrite still uses different wording from relevant documents. When might HyDE help?

**Answer format:** One displayed option number.

1. The indexed documents are missing, so a probe can stand in for them
2. The query is an exact part number but needs more natural wording
3. The rewritten query still uses different terms from relevant documents

### query-rewrite.d2.q11 — querylab

**Prompt:** A user types “refund slow??”. Rewrite the query to ask for the refund processing time.

**Answer format:** The rewritten query text.

1. Free-text query rewrite
