# Query rewriting — content review

World: `query-rewrite` · 68 items

## Level 1

### Teaching panels

**Restate the query for retrieval** — A query rewrite restates the user’s request as a search query while preserving its intent. “Plan A return fee?” can become “Plan A return fee policy.” Keep exact identifiers and constraints the user supplied; do not invent a different plan.

**Caption:** Preserve Plan A and the return-fee question in the search query.

**Visual key:** `restated-ask`

- Source: [Query Rewriting for Retrieval-Augmented Large Language Models](https://arxiv.org/abs/2305.14283)

**A rewrite retrieves; it does not answer** — Send the rewritten query to the retrieval index (the searchable collection of stored documents). The generator (the model that writes the answer) reads returned chunks in its prompt (instructions and evidence). A prompt cannot make the index search for terms the application did not send. Check retrieved results for dropped codes or invented restrictions.

**Caption:** The rewrite is a search input; evidence still comes from retrieved chunks.

**Visual key:** `name-rewrite`

- Source: [Query Rewriting for Retrieval-Augmented Large Language Models](https://arxiv.org/abs/2305.14283)

### Scenarios and questions

### query-rewrite.d1.s1 — scenario

**Prompt:** Punctuation and shorthand bury a specific return-policy query.

**Situation:** A buyer enters “return policy?? fee cap (order placed last week).” Retrieval ranks a shipping-fee FAQ above the return-fee policy.

**Input artifact:** Query: return policy?? fee cap (order placed last week)

1. Rewrite as “return fee cap for an order placed last week”
   - **Best answer.** The standalone query keeps the user’s return-fee and order-time details without inventing a condition.
   - Evidence: Rewrite: Return policy fee cap for order placed last week.
   - Evidence: Retrieval: The return-fee policy document arrives.
   - Outcome: The normalized query keeps the policy and fee details the buyer supplied.
2. Add a premium-member filter to narrow the result set
   - Wrong answer. The user did not supply a membership tier, so that filter changes the search.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: Premium member return-fee cap.
   - Evidence: Retrieval: The standard return policy stays out.
   - Outcome: The added membership tier changes the query and hides the standard policy.
3. Keep the noisy query and retrieve many extra results
   - Wrong answer. More results do not remove the punctuation or clarify the policy terms.
   - Misconception: `more-context-better`
   - Evidence: Rewrite: None. The noisy query is sent unchanged.
   - Evidence: Retrieval: Many results arrive; the shipping-fee FAQ ranks first.
   - Outcome: More results do not remove the noise or move the return policy to the top.

**Explanation:** Normalize the query while preserving its stated return-policy and fee details.

### query-rewrite.d1.s2 — scenario

**Prompt:** Ticket ERR-2041 is exact, but the rewrite drops its code.

**Situation:** A user submits ERR-2041 with a refund-status question. A rewrite paraphrases it as “why is my money late,” and keyword retrieval misses the ticket document.

**Input artifact:** Ticket: ERR-2041 refund status

1. Keep ERR-2041 and add refund status
   - **Best answer.** The exact identifier remains available to match the ticket document.
   - Evidence: Rewrite: ERR-2041 stays, with refund status beside it.
   - Evidence: Lookup: The ticket document arrives.
   - Outcome: The code stays in the search string, so the ticket document arrives.
2. Replace the code with a broad payment-delay phrase
   - Wrong answer. A broad paraphrase removes the key that distinguishes this ticket.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: Why is my money late. The code is gone.
   - Evidence: Lookup: The ticket document stays out.
   - Outcome: A natural sentence hides the ticket document.
3. Drop the identifier and describe the purchase in general terms
   - Wrong answer. General purchase wording cannot replace the exact identifier.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: A longer purchase story. The code is gone.
   - Evidence: Lookup: The ticket document stays out.
   - Outcome: A longer story still drops the only exact code.

**Explanation:** Exact identifiers already match a document; paraphrasing them away can hide the needed result.

### query-rewrite.d1.s3 — scenario

**Prompt:** The rewrite adds a membership filter the user never supplied.

**Situation:** A user queries for the return window. The rewrite adds “30 days” and “Prime members,” so retrieval misses the standard policy.

**Input artifact:** query: What is the return window?

1. Search for the return window without an extra condition
   - **Best answer.** This keeps the requested policy topic and adds no unsupported filter.
   - Evidence: Rewrite: Return window.
   - Evidence: Retrieval: The standard policy document arrives.
   - Outcome: The rewrite keeps the requested policy topic without adding a membership condition.
2. Add a membership tier to make the query more specific
   - Wrong answer. The user never named a membership tier, so this can hide the standard policy.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: 30-day window for Prime members.
   - Evidence: Lookup: The standard policy stays out.
   - Outcome: A membership the user never said hides the real policy.
3. Keep the broad query and retrieve many more documents
   - Wrong answer. More documents do not make an underspecified query more precise.
   - Misconception: `more-context-better`
   - Evidence: Rewrite: None. The vague query stays.
   - Evidence: Lookup: Twenty extra documents. The standard policy is still easy to miss.
   - Outcome: Extra documents do not name the policy the user meant.

**Explanation:** A rewrite can clarify stated intent, but unsupported filters can hide the relevant document.

### query-rewrite.d1.q1 — mcq

**Prompt:** The application submits a standalone rewrite to the index. What does retrieval search with?

1. The query text the application sends to the index
   - The index receives only the query string its caller submits.
2. The latest user turn instead of the submitted rewrite
   - The index uses the query the application submits, not an earlier raw turn.
   - Misconception: `retrieval-ignores-rewrite`
3. The generator prompt, even when retrieval gets a separate query
   - The generator prompt is separate from the query sent to retrieval.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: The query text the application sends to the index

**Explanation:** The index can retrieve only from the query text its caller provides.

### query-rewrite.d1.q2 — mcq

**Prompt:** What should a useful query rewrite do?

1. Create a standalone query while preserving the user’s stated intent
   - A standalone rewrite keeps the user’s stated intent searchable.
2. Add a product constraint the user did not specify
   - An invented product filter changes which documents retrieval can return.
   - Misconception: `rewrite-drops-identifiers`
3. Drop a ticket code when a natural paraphrase reads better
   - Removing an exact code can hide the document the user needs.
   - Misconception: `rewrite-drops-identifiers`

**Answer:** 1: Create a standalone query while preserving the user’s stated intent

**Explanation:** A useful rewrite stands alone while preserving the user’s stated intent and identifiers.

### query-rewrite.d1.q3 — mcq

**Prompt:** Why rewrite a vague query before retrieval?

1. An incomplete query can retrieve documents about the wrong subject
   - A missing or vague term can send retrieval to the wrong subject.
2. A larger generator can supply a missing document from its memory
   - A larger generator cannot retrieve a document that search never returned.
   - Misconception: `bigger-llm-fixes-retrieval`
3. A stricter prompt can make retrieval find terms missing from the query
   - Prompt wording cannot add search terms the retrieval request lacks.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: An incomplete query can retrieve documents about the wrong subject

**Explanation:** An incomplete query can retrieve documents about the wrong subject.

### query-rewrite.d1.q4 — mcq

**Prompt:** The query contains checkout error E-4471. Which rewrite is riskiest?

1. Checkout issue without E-4471
   - Removing E-4471 can hide the exact ticket document.
2. Checkout error E-4471
   - The code remains available for retrieval to match directly.
   - Misconception: `rewrite-drops-identifiers`
3. E-4471 checkout error status
   - The code remains available alongside the issue terms.
   - Misconception: `rewrite-drops-identifiers`

**Answer:** 1: Checkout issue without E-4471

**Explanation:** Removing an exact identifier can hide the document that contains it.

### query-rewrite.d1.q5 — multi

**Prompt:** Pick TWO marks of a useful query rewrite.

1. It contains enough detail to stand alone
   - A standalone query can be searched without earlier chat turns.
2. It preserves constraints the user actually stated
   - Keeping stated constraints preserves the user’s intent.
3. It adds an assumed deadline to narrow the search
   - An invented deadline changes the requested search.
   - Misconception: `rewrite-drops-identifiers`
4. It uses polished phrasing even when the meaning shifts
   - Polished wording is harmful when it changes the user’s meaning.
   - Misconception: `rewrite-drops-identifiers`

**Answer:** 1: It contains enough detail to stand alone; 2: It preserves constraints the user actually stated

**Explanation:** A standalone query keeps the user’s stated constraints without inventing details.

### query-rewrite.d1.q6 — ordering

**Prompt:** Put the rewrite-then-retrieval path in order.

1. Look up documents with that string
2. Hear the messy query
3. Write from the documents you found
4. Restate it as a standalone search string

**Answer:** Hear the messy query → Restate it as a standalone search string → Look up documents with that string → Write from the documents you found

**Explanation:** Read the query, restate it, retrieve documents, and generate from those documents.

### query-rewrite.d1.q7 — matching

**Prompt:** Match each query problem to a useful rewrite.

1. Which fee applies? ↔ Specify the fee type and policy
2. ERR-2041 delay ↔ Keep the ticket id
3. Refund window? This delay is frustrating ↔ Keep refund window, drop the venting

**Answer:** Which fee applies? ↔ Specify the fee type and policy; ERR-2041 delay ↔ Keep the ticket id; Refund window? This delay is frustrating ↔ Keep refund window, drop the venting

**Explanation:** Keep exact identifiers, name the requested topic, and remove irrelevant wording.

### query-rewrite.d1.q8 — mcq

**Prompt:** A rewrite changes the requested product to a different one. What does that indicate?

1. Reject a rewrite that changes which product the user requested
   - Changing the product changes the user’s intended subject.
2. Accept it when the new sentence sounds more natural
   - Fluency does not excuse changing the requested product.
   - Misconception: `rewrite-drops-identifiers`
3. Retrieve more context and hope it restores the original intent
   - More context cannot reliably restore an intent the query changed.
   - Misconception: `more-context-better`

**Answer:** 1: Reject a rewrite that changes which product the user requested

**Explanation:** A fluent rewrite still fails when it changes the user’s intended subject.

### query-rewrite.d1.q9 — mcq

**Prompt:** When can the application send a query without rewriting it?

1. The query names an exact ticket code and keeps its issue terms
   - An exact code plus issue terms makes this query self-contained.
2. The query replaces that code with a broad natural-language category
   - Replacing the code discards the most specific retrieval signal.
   - Misconception: `rewrite-drops-identifiers`
3. The query omits its target, expecting the index to infer it
   - Retrieval cannot infer an omitted target from unsent context.
   - Misconception: `retrieval-sees-unsent-context`

**Answer:** 1: The query names an exact ticket code and keeps its issue terms

**Explanation:** An already specific query can go directly to retrieval when it keeps the exact identifier and issue terms.

### query-rewrite.d1.q10 — mcq

**Prompt:** Query rewrite means…

1. Restate a query so retrieval can find the right documents
   - A rewrite clarifies the query before the index retrieves documents.
2. Use the generator’s likely answer instead of searching the index
   - A likely answer is not a substitute for retrieving evidence.
   - Misconception: `prompt-replaces-retrieval`
3. Treat the generator prompt as the retrieval request when query terms are missing
   - A generator prompt does not become a retrieval query by itself.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Restate a query so retrieval can find the right documents

**Explanation:** Query rewrite restates a user’s query so retrieval can find relevant documents.

## Level 2

### Teaching panels

**Search with a hypothetical document** — Hypothetical document embeddings (HyDE) generates a short imagined answer passage. An embedding model, a text-to-vector encoder, turns that passage into a search vector for retrieving real documents. The imagined passage is a search probe, not evidence; it may include incorrect details.

**Caption:** Embed a hypothetical passage to find real source chunks.

**Visual key:** `fake-passage`

- Source: [Precise Zero-Shot Dense Retrieval without Relevance Labels](https://arxiv.org/abs/2212.10496)

**Keep generated probes out of citations** — HyDE can bridge a wording gap between a short query and a source document. Its generated passage can also be wrong. Use only retrieved real chunks as answer evidence and citations; test whether this extra step helps your queries before using it widely.

**Caption:** The probe guides search; retrieved documents support the answer.

**Visual key:** `name-hyde`

- Source: [Precise Zero-Shot Dense Retrieval without Relevance Labels](https://arxiv.org/abs/2212.10496)

### Scenarios and questions

### query-rewrite.d2.s1 — scenario

**Prompt:** The query says “heat pump”; the documents say “vapor-compression.”

**Situation:** Short queries and technical documents can use different wording. Embedding only the two-word query misses the relevant mechanism documents.

**Input artifact:** Question: Heat pump

1. Embed a hypothetical document and retrieve real neighbors
   - **Best answer.** The probe can bridge the vocabulary gap, while real documents remain the sources.
   - Evidence: Probe: A short fake passage about how the system works.
   - Evidence: Lookup: Real vapor-compression documents.
   - Evidence: Cite: Those real documents, not the probe.
   - Outcome: The fake passage finds the real documents. It is not the answer.
2. Answer from the hypothetical passage without retrieval
   - Wrong answer. A hypothetical passage is not evidence from the indexed corpus.
   - Misconception: `cite-hyde-probe`
   - Evidence: Probe: Used as the answer.
   - Evidence: Lookup: Skipped.
   - Evidence: Cite: The invented passage.
   - Outcome: The reply cites a passage that was never a source.
3. Require exact word overlap and skip the hypothetical-document probe
   - Wrong answer. Semantic retrieval can connect related wording without exact term overlap.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Probe: None. Dense retrieval is skipped because the wording differs.
   - Evidence: Retrieval: The exact query terms still miss the technical documents.
   - Outcome: Assuming exact word overlap is required leaves the differently worded documents unretrieved.

**Explanation:** A hypothetical document can bridge wording differences, but the answer must use retrieved sources.

### query-rewrite.d2.s2 — scenario

**Prompt:** A HyDE probe invents clause 14-B before the generator cites it.

**Situation:** HyDE creates fluent hypothetical text that names clause 14-B. No retrieved document contains that clause, so it cannot support the answer.

**Input artifact:** Probe: A fluent policy that invents clause 14-B.

1. Use the probe to retrieve documents and cite those sources
   - **Best answer.** The probe can find relevant sources, but the answer cites retrieved documents.
   - Evidence: Probe: Used only to find neighbors.
   - Evidence: Cite: Real documents. Clause 14-B is not among them.
   - Outcome: The invented clause stays out of the reply.
2. Cite clause 14-B because the generated probe sounds confident
   - Wrong answer. A confident probe is generated text, not a source for clause 14-B.
   - Misconception: `cite-hyde-probe`
   - Evidence: Cite: Clause 14-B, because the probe sounded sure.
   - Evidence: Source: The probe, not a stored document.
   - Outcome: A sure-sounding clause is still not a source.
3. Use the probe as the answer after turning retrieval off
   - Wrong answer. With retrieval disabled, no corpus document can support the answer.
   - Misconception: `cite-hyde-probe`
   - Evidence: Lookup: Off.
   - Evidence: Answer: The probe, including clause 14-B.
   - Outcome: With lookup off, the invented clause becomes the reply.

**Explanation:** A generated probe is only a retrieval aid; its unsupported details are not evidence.

### query-rewrite.d2.s3 — scenario

**Prompt:** The exact part number P-9901 already matches its document.

**Situation:** The part document is titled P-9901. A generated product description can bury the exact identifier and move retrieval away from it.

**Input artifact:** Part: P-9901

1. Skip HyDE and search P-9901 as written
   - **Best answer.** An exact part number already matches its indexed document directly.
   - Evidence: HyDE: Skipped.
   - Evidence: Lookup: P-9901 as written. The part document arrives.
   - Outcome: P-9901 is searched as written. The part document leads.
2. Run HyDE and bury the identifier in a product description
   - Wrong answer. The generated description can bury the exact identifier and add needless latency.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: HyDE: A product essay. The code is buried.
   - Evidence: Lookup: Drifts off the part document.
   - Outcome: The essay sends search away from the exact code.
3. Replace P-9901 with a guessed product name
   - Wrong answer. A guessed name may not match the part document’s exact identifier.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: A guessed product name. P-9901 is gone.
   - Evidence: Lookup: The part document stays out.
   - Outcome: A guessed name is not the part number.

**Explanation:** HyDE is unnecessary when an exact identifier already points to an indexed document.

### query-rewrite.d2.q1 — mcq

**Prompt:** With HyDE, what does the encoder turn into a search vector?

1. The generated hypothetical document used as a probe
   - The hypothetical document is embedded as a search probe.
2. The hypothetical document, treated as verified corpus text
   - A generated probe is not verified corpus text.
   - Misconception: `cite-hyde-probe`
3. The hypothetical document, cited as the source for the answer
   - The probe helps retrieve sources but is not itself a citation.
   - Misconception: `cite-hyde-probe`

**Answer:** 1: The generated hypothetical document used as a probe

**Explanation:** HyDE embeds a hypothetical document as a probe for finding real corpus documents.

### query-rewrite.d2.q2 — mcq

**Prompt:** Why can a hypothetical document help with a short query?

1. It can bridge a vocabulary gap between short queries and documents
   - A probe can use terms closer to relevant document wording.
2. It guarantees the generated passage contains only corpus facts
   - Generated details may be wrong even when the passage sounds plausible.
   - Misconception: `cite-hyde-probe`
3. It can replace retrieval when a fluent generated passage exists
   - HyDE still needs real retrieved documents to support an answer.
   - Misconception: `cite-hyde-probe`

**Answer:** 1: It can bridge a vocabulary gap between short queries and documents

**Explanation:** A passage-shaped probe can bridge a vocabulary gap between the query and real documents.

### query-rewrite.d2.q3 — mcq

**Prompt:** A HyDE probe invents a date. What should the answer path do?

1. Retrieve real documents and exclude the invented date from the answer
   - Only retrieved documents can support the answer’s policy date.
2. Keep the date as a likely policy detail because the probe is fluent
   - Fluent generated text does not verify the date it invents.
   - Misconception: `cite-hyde-probe`
3. Cite the probe and include its date while real retrieval runs
   - A probe is a retrieval aid and cannot support a citation.
   - Misconception: `cite-hyde-probe`

**Answer:** 1: Retrieve real documents and exclude the invented date from the answer

**Explanation:** Treat the probe as a search aid and ground the answer in retrieved documents.

### query-rewrite.d2.q4 — mcq

**Prompt:** When is HyDE a poor fit for retrieval?

1. The query already contains an exact part number found in the index
   - The exact identifier already points retrieval toward the indexed document.
2. The query uses everyday words while the indexed document uses technical vocabulary
   - A hypothetical document can bridge a vocabulary gap to retrieve real documents.
   - Misconception: `embedding-needs-shared-words`
3. The question has no exact key and source wording differs
   - A generated probe can bridge the wording gap when no exact identifier is present.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: The query already contains an exact part number found in the index

**Explanation:** An exact identifier already matching an indexed document gains little from a generated probe.

### query-rewrite.d2.q5 — multi

**Prompt:** Pick TWO true statements about HyDE.

1. A generated probe may contain unsupported details
   - Generated probe text may include details absent from the corpus.
2. Retrieval still returns real documents to cite
   - Real retrieved documents remain the evidence for the answer.
3. The probe can be cited when its wording matches the query
   - The probe is not a source, even if its wording sounds right.
   - Misconception: `cite-hyde-probe`
4. A plausible probe is verified evidence from the corpus
   - Plausibility does not make generated text verified evidence.
   - Misconception: `cite-hyde-probe`

**Answer:** 1: A generated probe may contain unsupported details; 2: Retrieval still returns real documents to cite

**Explanation:** A hypothetical document may contain errors, but retrieval still returns real documents to cite.

### query-rewrite.d2.q6 — ordering

**Prompt:** Put the HyDE retrieval path in order.

1. Retrieve real documents near that vector
2. Hear the short question
3. Embed the hypothetical passage
4. Write a hypothetical document

**Answer:** Hear the short question → Write a hypothetical document → Embed the hypothetical passage → Retrieve real documents near that vector

**Explanation:** Write a hypothetical document, embed it, retrieve real neighbors, then answer from those documents.

### query-rewrite.d2.q7 — matching

**Prompt:** Match each HyDE component to its role.

1. User query ↔ Input used to generate the hypothetical passage
2. Hypothetical passage ↔ Search probe, not a citation
3. Retrieved neighbor ↔ The document you may cite

**Answer:** User query ↔ Input used to generate the hypothetical passage; Hypothetical passage ↔ Search probe, not a citation; Retrieved neighbor ↔ The document you may cite

**Explanation:** The query prompts the probe, the probe guides retrieval, and real documents support claims.

### query-rewrite.d2.q8 — mcq

**Prompt:** HyDE means…

1. Generate a hypothetical document, embed it, and retrieve real neighbors
   - HyDE embeds hypothetical text to retrieve real documents.
2. Generate a plausible passage and use it as the grounded answer
   - Generated text is not evidence just because it reads plausibly.
   - Misconception: `cite-hyde-probe`
3. Rewrite the query conversationally, then skip corpus retrieval
   - The method still retrieves corpus documents before answering.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Generate a hypothetical document, embed it, and retrieve real neighbors

**Explanation:** HyDE expands to hypothetical document embeddings and uses a generated probe to retrieve real documents.

### query-rewrite.d2.q9 — mcq

**Prompt:** After a hypothetical document is written, what does the encoder contribute?

1. Map probe text to a vector that can locate nearby documents
   - Encoding turns the probe into a vector for finding neighbors.
2. Certify its generated details as true before composing the answer
   - An encoder does not verify factual details in generated text.
   - Misconception: `cite-hyde-probe`
3. Add the generated passage to citations as though it were indexed
   - The generated passage is not an indexed source to cite.
   - Misconception: `cite-hyde-probe`

**Answer:** 1: Map probe text to a vector that can locate nearby documents

**Explanation:** It maps the probe into a vector that can locate nearby real documents.

### query-rewrite.d2.q10 — mcq

**Prompt:** A clear rewrite still uses different wording from relevant documents. When might HyDE help?

1. The rewritten query still uses different terms from relevant documents
   - A probe may help when relevant documents use other terminology.
2. The query is an exact part number but needs more natural wording
   - An exact identifier should remain intact rather than be polished away.
   - Misconception: `rewrite-drops-identifiers`
3. The indexed documents are missing, so a probe can stand in for them
   - Generated text cannot replace a missing corpus document.
   - Misconception: `cite-hyde-probe`

**Answer:** 1: The rewritten query still uses different terms from relevant documents

**Explanation:** HyDE can help when query wording remains far from the vocabulary used in relevant documents.

### query-rewrite.d2.q11 — querylab

**Prompt:** A user types “refund slow??”. Rewrite the query to ask for the refund processing time.

1. Free-text query rewrite

**Answer:** Gold terms: refund, processing time; minimum coverage: 2

**Explanation:** Name the refund processing time and remove punctuation that adds no search meaning.
**Tags:** `query-rewrite`

## Level 3

### Teaching panels

**Try multiple query views** — Multi-query rewriting sends several distinct search queries for one information need, then merges their results. For “school laptop,” price and weight may be separate useful views. Extra queries can add evidence but can also return duplicates or irrelevant chunks.

**Caption:** Search distinct useful views and merge their retrieved chunks.

**Visual key:** `several-asks`

- Source: [A Surprisingly Simple yet Effective Multi-Query Rewriting Method for Conversational Passage Retrieval](https://arxiv.org/abs/2406.18960)

**Measure coverage and support** — Use Recall@k (the share of known relevant chunks found in the merged top k results) to measure coverage; higher is better. Check Faithfulness separately: generated claims still need support in the chunks supplied to generation. If more query variants only repeat the same results, their extra latency may not help.

**Caption:** More query variants help only if measured retrieval improves.

**Visual key:** `name-multi-scores`

- Source: [A Surprisingly Simple yet Effective Multi-Query Rewriting Method for Conversational Passage Retrieval](https://arxiv.org/abs/2406.18960)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### query-rewrite.d3.s1 — scenario

**Prompt:** One rewrite chooses “cheap laptop” and misses “light laptop” results.

**Situation:** The query “best laptop for school” has two plausible readings. A single rewrite commits to one, leaving relevant documents for the other reading out.

**Input artifact:** query: Best laptop for school

1. Search distinct rewrites and merge the retrieved documents
   - **Best answer.** Distinct searches can cover both readings before generation uses the merged evidence.
   - Evidence: queries: One for cheap, one for light.
   - Evidence: Merge: Both result sets. The light-laptop documents arrive.
   - Outcome: Both readings arrive. The extra lookups add wait.
2. Commit to the cheaper reading and ignore the other one
   - Wrong answer. One interpretation leaves the other relevant documents out.
   - Misconception: `multi-query-volume-guarantees-recall`
   - Evidence: query: Only the cheap reading.
   - Evidence: Merge: None. Light-laptop documents stay out.
   - Outcome: One reading leaves the other documents out.
3. Search near-duplicate cheap-laptop rewrites and merge those results
   - Wrong answer. Near-duplicate rewrites do not cover the distinct lightweight interpretation.
   - Misconception: `multi-query-volume-guarantees-recall`
   - Evidence: Retrieval: Several rewrites of the cheap-laptop reading.
   - Evidence: Context: Merged results still omit light-laptop documents.
   - Outcome: Repeated views of one reading add work without covering the other reading.

**Explanation:** Distinct rewrites cover competing interpretations; merging retrieval results gives generation evidence for both.

### query-rewrite.d3.s2 — scenario

**Prompt:** Twenty rewrites keep running after Recall@k has plateaued.

**Situation:** Recall@k stopped improving after three diverse rewrites. More variants repeat the same documents while increasing latency.

**Input artifact:** Paraphrases: Twenty queries. Recall@k already flattened after three.

1. Keep diverse rewrites and stop at the Recall@k plateau
   - **Best answer.** Stopping at a plateau preserves coverage while reducing redundant calls.
   - Evidence: queries: A small diverse set.
   - Evidence: Recall@k: Stops moving, so the extra queries stop.
   - Evidence: Wait: Lower.
   - Outcome: The extra paraphrases stop once the same documents repeat.
2. Scale to forty rewrites even though coverage has flattened
   - Wrong answer. Repeated variants add latency after relevant results stop increasing.
   - Misconception: `multi-query-volume-guarantees-recall`
   - Evidence: queries: Forty paraphrases.
   - Evidence: Recall@k: Almost flat.
   - Evidence: Wait: Much higher.
   - Outcome: Extra paraphrases repeat the same documents and add wait.
3. Drop retrieval and generate from paraphrases alone
   - Wrong answer. Generated paraphrases are not retrieved evidence for the answer.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Lookup: Off.
   - Evidence: Answer: The paraphrases themselves.
   - Evidence: Faithfulness: The write leaves the documents.
   - Outcome: Answering from the paraphrases drops the write off any real document.

**Explanation:** Stop when additional searches repeat results; otherwise the system waits longer without gaining coverage.

### query-rewrite.d3.s3 — scenario

**Prompt:** Two technical terms refer to the mechanism, but one query misses one wording.

**Situation:** The documents use both “heat pump” and “vapor-compression.” Retrieval returns only one vocabulary match, so the generator lacks evidence for the other part of the mechanism.

**Input artifact:** Wordings: Heat pump and vapor-compression.

1. Search both terms and merge real documents for generation
   - **Best answer.** Searching both terms can return the evidence needed for the full explanation.
   - Evidence: query: Heat pump.
   - Evidence: query: Vapor-compression.
   - Evidence: generator: Sees the merged result set.
   - Outcome: Both wordings arrive, and the second lookup adds wait.
2. Use one wording and let the generator infer the other mechanism
   - Wrong answer. Generation cannot reliably supply a mechanism whose document never arrived.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: query: The user’s wording only.
   - Evidence: generator: Told to improvise the other half.
   - Outcome: The missing wording never arrives, and the write leaves the document.
3. Rewrite both terms into slang that matches neither document
   - Wrong answer. Slang that matches neither heading makes retrieval less likely to find either document.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: Slang that matches neither heading.
   - Evidence: Lookup: Both mechanism documents stay out.
   - Outcome: A slang rewrite misses both headings.

**Explanation:** Multi-query retrieval can find both terms, then merge real documents before generation.

### query-rewrite.d3.q1 — mcq

**Prompt:** Multi-query retrieval means…

1. Run several distinct query rewrites, retrieve each, then merge results
   - Distinct rewrites create separate searches whose results can be merged.
2. Use one long query and assume it covers competing interpretations
   - One query can still miss a materially different reading.
   - Misconception: `multi-query-volume-guarantees-recall`
3. Generate paraphrases for the generator to answer without another lookup
   - Generated paraphrases do not provide retrieved evidence on their own.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Run several distinct query rewrites, retrieve each, then merge results

**Explanation:** Multi-query retrieval searches several distinct rewrites and merges the resulting documents.

### query-rewrite.d3.q2 — mcq

**Prompt:** What does Recall@k measure after multi-query retrieval?

1. What share of known relevant chunks appear in merged top-k results
   - Recall@k divides relevant chunks found in top k by all known relevant chunks.
2. Whether the generated answer stays supported by retrieved documents
   - That describes Faithfulness, which checks support for generated claims.
   - Misconception: `recall-faithfulness-confused`
3. Whether the query-to-document similarity crosses a fixed cutoff
   - A similarity cutoff is not the definition of retrieval coverage.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: What share of known relevant chunks appear in merged top-k results

**Explanation:** Recall@k measures the share of known relevant chunks found in merged top-k results.

### query-rewrite.d3.q3 — mcq

**Prompt:** What does Faithfulness measure after multi-query retrieval?

1. Whether the generated answer stays supported by retrieved documents
   - Faithfulness checks whether retrieved evidence supports generated claims.
2. What share of known relevant chunks appeared in merged top-k results
   - That describes Recall@k, not answer support.
   - Misconception: `recall-faithfulness-confused`
3. Whether answer terms overlap the context word for word
   - Faithfulness is not a word-overlap score.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: Whether the generated answer stays supported by retrieved documents

**Explanation:** Faithfulness measures whether the generated answer stays supported by retrieved documents.

### query-rewrite.d3.q4 — mcq

**Prompt:** A fourth near-duplicate rewrite after a plateau usually…

1. It often repeats existing results while increasing latency
   - Near-duplicate searches can repeat documents and add response time.
2. It guarantees higher coverage because every paraphrase is different
   - Different wording does not guarantee new relevant documents.
   - Misconception: `multi-query-volume-guarantees-recall`
3. It adds diversity by repeating the same query terms in new order
   - Reordering the same terms does not ensure diverse results.
   - Misconception: `more-context-better`

**Answer:** 1: It often repeats existing results while increasing latency

**Explanation:** Near-duplicate rewrites often repeat existing results while increasing latency.

### query-rewrite.d3.q5 — multi

**Prompt:** Pick TWO reasons to issue more than one query.

1. The query has two plausible interpretations
   - Separate searches can cover materially different interpretations.
2. Relevant documents use different terminology
   - Different terms can reach relevant documents a raw query misses.
3. Adding more variants guarantees better coverage
   - Extra variants do not guarantee new relevant documents.
   - Misconception: `multi-query-volume-guarantees-recall`
4. One long query can cover every distinct interpretation
   - One query can miss a competing interpretation.
   - Misconception: `multi-query-volume-guarantees-recall`

**Answer:** 1: The query has two plausible interpretations; 2: Relevant documents use different terminology

**Explanation:** Several queries can cover competing interpretations or different terms used in the corpus.

### query-rewrite.d3.q6 — ordering

**Prompt:** Put a multi-query retrieval path in order.

1. Merge the retrieved result sets
2. Write from the merged documents
3. Issue each rewritten query to lookup
4. Split the messy query into a few search strings

**Answer:** Split the messy query into a few search strings → Issue each rewritten query to lookup → Merge the retrieved result sets → Write from the merged documents

**Explanation:** Create a few distinct rewrites, retrieve each result set, merge them, then generate.

### query-rewrite.d3.q7 — matching

**Prompt:** Match each signal to what it tells you.

1. Recall@k ↔ Share of known relevant chunks found in the merged top k
2. Faithfulness ↔ Answer claims are supported by the supplied documents
3. A fluent paraphrase ↔ Not a quality dial

**Answer:** Recall@k ↔ Share of known relevant chunks found in the merged top k; Faithfulness ↔ Answer claims are supported by the supplied documents; A fluent paraphrase ↔ Not a quality dial

**Explanation:** Recall@k measures retrieval coverage, while Faithfulness checks support for the generated answer.

### query-rewrite.d3.q8 — mcq

**Prompt:** Why is merging twenty near-duplicate rewrites a poor plan after coverage plateaus?

1. It raises latency after coverage has stopped improving
   - Once coverage plateaus, more searches add wait without useful results.
2. A larger generator can recover documents that retrieval missed
   - A larger generator cannot recover missing retrieval evidence by itself.
   - Misconception: `bigger-llm-fixes-retrieval`
3. More repeated rewrites can guarantee another coverage increase
   - Repeated rewrites do not guarantee additional relevant documents.
   - Misconception: `multi-query-volume-guarantees-recall`

**Answer:** 1: It raises latency after coverage has stopped improving

**Explanation:** Additional near-duplicates raise latency without finding more relevant documents.

### query-rewrite.d3.q9 — mcq

**Prompt:** How does multi-query retrieval differ from HyDE?

1. Run distinct searches and merge the retrieved documents
   - Multi-query retrieval runs separate searches and merges actual results.
2. Use the hypothetical document itself as the answer source
   - A hypothetical probe guides search but cannot support the answer.
   - Misconception: `cite-hyde-probe`
3. Generate several paraphrases but send none of them to retrieval
   - Queries that never reach retrieval return no documents to merge.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Run distinct searches and merge the retrieved documents

**Explanation:** Multi-query retrieval runs several distinct searches and merges their results.

### query-rewrite.d3.q10 — mcq

**Prompt:** The answer states a step from a required document that retrieval never returned. Which retrieval measure exposes that miss?

1. Recall@k failed because the required document never arrived
   - Recall@k records that the required document never arrived.
2. Faithfulness failed because retrieved evidence was ignored
   - Faithfulness checks claim support, but the question asks for the retrieval-coverage measure.
   - Misconception: `recall-faithfulness-confused`
3. The query count failed because the system used too few variants
   - Variant count alone does not identify the missing-document failure.
   - Misconception: `multi-query-volume-guarantees-recall`

**Answer:** 1: Recall@k failed because the required document never arrived

**Explanation:** Recall@k failed because the required document never entered the retrieved results.

### query-rewrite.d3.q11 — querylab

**Prompt:** User query: “best laptop for school”. Write a search query about laptop weight for school use, not just price.

1. Free-text query rewrite

**Answer:** Gold terms: laptop, weight, portable; minimum coverage: 2

**Explanation:** Add the missing product attribute so retrieval can find documents about weight or portability.
**Tags:** `query-rewrite`

## Level 4

### Teaching panels

**Resolve a follow-up from supplied history** — A follow-up such as “Does that apply to annual plans?” needs its earlier subject. If the earlier turn named a refund policy, rewrite the search query as “refund policy for annual plans.” Use the actual conversation history; if the reference is unclear, ask instead of guessing.

**Caption:** Use the earlier turn to make the follow-up query self-contained.

**Visual key:** `dangling-that`

- Source: [CONQRR: Conversational Query Rewriting for Retrieval with Reinforcement Learning](https://aclanthology.org/2022.emnlp-main.679/)

**Budget the extra work** — A rewrite adds model time and cost before retrieval. Speed is the wait to the first generated token, including rewrite and retrieval. Cost counts rewrite, retrieval, and generation work for the whole request. The bot starts at 0.9 seconds and $1.00; those are its current values, not your grade. Lower is better when quality holds. Skip rewriting acknowledgments and already specific queries.

**Caption:** Use a rewrite when it improves retrieval enough to justify time and cost.

**Visual key:** `followup-budget`

- Source: [Query Rewriting for Retrieval-Augmented Large Language Models](https://arxiv.org/abs/2305.14283)

### Scenarios and questions

### query-rewrite.d4.s1 — scenario

**Prompt:** The follow-up says “that,” but the standalone query needs the prior topic.

**Situation:** The prior turn names the refund SLA. The current query queries whether “that” applies to annual plans, so retrieval cannot identify the subject until the application resolves it.

**Input artifact:** Follow-up: Does that apply to annual plans?

1. Resolve the prior topic and query for refund SLA on annual plans
   - **Best answer.** The standalone query names the earlier topic and the new annual-plan condition.
   - Evidence: Rewrite: Refund SLA on annual plans.
   - Evidence: Lookup: The SLA document arrives.
   - Outcome: The follow-up names last turn’s topic, and wait and the bill rise.
2. Search the word “that” and rely on retrieval to see chat history
   - Wrong answer. Retrieval cannot inspect history the application did not send in its query.
   - Misconception: `retrieval-sees-unsent-context`
   - Evidence: Rewrite: None. The word that is searched.
   - Evidence: Lookup: No SLA document.
   - Outcome: The search string never says what that points at.
3. Skip retrieval and let a larger generator infer the SLA
   - Wrong answer. A larger generator does not supply the missing source document.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Lookup: Skipped.
   - Evidence: Answer: Annual plans from model memory.
   - Outcome: Skipping lookup is faster and leaves the SLA document out.

**Explanation:** Resolve a follow-up from relevant history and include the topic in the query sent to retrieval.

### query-rewrite.d4.s2 — scenario

**Prompt:** The rewrite maps “the second option” to the wrong plan.

**Situation:** Conversation history lists two plans. The rewrite attaches the first plan’s name, so retrieval returns the wrong document despite fluent wording.

**Input artifact:** Follow-up: the second option

1. Copy the second plan’s recorded name into the query
   - **Best answer.** The resolved name preserves the exact object the user referenced.
   - Evidence: Rewrite: The second plan’s actual name.
   - Evidence: Lookup: That plan’s document.
   - Outcome: The earlier noun is the one the user pointed at.
2. Guess the popular plan so the rewritten sentence sounds fluent
   - Wrong answer. Fluent wording still retrieves the wrong plan when the antecedent is guessed.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: The popular plan, fluent and wrong.
   - Evidence: Lookup: The wrong document.
   - Outcome: A fluent sentence attached the wrong plan.
3. Send “second option” unchanged and expect retrieval to inspect history
   - Wrong answer. The phrase “second option” does not name the plan to retrieve.
   - Misconception: `retrieval-sees-unsent-context`
   - Evidence: Rewrite: Second option, with no plan name.
   - Evidence: Retrieval: Generic ranking documents.
   - Outcome: The phrase “second option” does not name the plan to retrieve.

**Explanation:** Resolve a reference to the exact earlier item; a guessed antecedent changes the query.

### query-rewrite.d4.s3 — scenario

**Prompt:** A rewrite call adds wait and cost to acknowledgments that need no search.

**Situation:** The path starts at 0.9 seconds and $1.00 per 1,000 requests. Running a rewrite on “thanks” adds a model call without producing a search query.

**Input artifact:** Lines: Thanks and ok sit next to real follow-ups.

1. Rewrite only follow-ups that need earlier context
   - **Best answer.** This avoids paying for a rewrite when the turn needs no search.
   - Evidence: Rewrite: Only a real query that depends on earlier turns.
   - Evidence: Wait: Lower.
   - Evidence: Bill: Lower.
   - Outcome: Chit-chat skips the rewrite, so wait and the bill fall.
2. Rewrite every utterance with history so all queries sound complete
   - Wrong answer. Acknowledgments do not need search queries, so these calls add avoidable cost.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: Every utterance, including acknowledgments, gets a history-aware rewrite.
   - Evidence: Wait: Higher.
   - Evidence: Bill: Higher.
   - Outcome: Acknowledgments need no retrieval, so their rewrite calls add wait and cost.
3. Disable history resolution and let generation infer every reference
   - Wrong answer. Generation cannot resolve history reliably when the needed topic was never included.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Rewrite: Disabled for every follow-up; generation guesses the reference.
   - Evidence: Retrieval: The intended policy document is not identified.
   - Evidence: Wait and bill: Lower.
   - Outcome: Without a resolved query, generation cannot reliably retrieve the intended policy.

**Explanation:** Rewrite real follow-ups that need history; skip acknowledgments and other turns with no retrieval task.

### query-rewrite.d4.q1 — mcq

**Prompt:** A follow-up such as “what about annual plans?” fails retrieval because…

1. The query omits the earlier topic needed to interpret the follow-up
   - The query lacks the earlier subject needed for retrieval.
2. The retrieval service can read prior turns from the chat interface
   - Retrieval cannot inspect prior turns the application did not send.
   - Misconception: `retrieval-sees-unsent-context`
3. A larger generator can restore the missing document after retrieval
   - Generation cannot restore a document missing from retrieval.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 1: The query omits the earlier topic needed to interpret the follow-up

**Explanation:** The current query omits the earlier topic unless the application resolves and includes it.

### query-rewrite.d4.q2 — mcq

**Prompt:** The job of a conversational rewrite is to…

1. Combine the current turn with only relevant history for a standalone query
   - Only relevant history is needed to make the query standalone.
2. Send the whole conversation to the generator and skip retrieval
   - Skipping retrieval leaves no corpus evidence for the answer.
   - Misconception: `prompt-replaces-retrieval`
3. Assume the index can infer missing nouns from unsent chat history
   - An index cannot infer conversation history it never receives.
   - Misconception: `retrieval-sees-unsent-context`

**Answer:** 1: Combine the current turn with only relevant history for a standalone query

**Explanation:** Combine the current turn with only the relevant history needed for a standalone search query.

### query-rewrite.d4.q3 — mcq

**Prompt:** Speed on a conversational rewrite path measures…

1. Wait from request start to the first generated token, including rewriting
   - This includes the rewrite and retrieval wait before the first token.
2. Answer-generation time alone, excluding retrieval and rewriting
   - That ignores rewrite and retrieval time in end-to-end latency.
   - Misconception: `hybrid-parallel-is-free`
3. Time spent rewriting every utterance, even without a search
   - Rewriting acknowledgments adds calls but is not the speed measure.
   - Misconception: `rewrite-drops-identifiers`

**Answer:** 1: Wait from request start to the first generated token, including rewriting

**Explanation:** It measures the wait from request start to the first generated token, including rewriting.

### query-rewrite.d4.q4 — mcq

**Prompt:** Cost on a conversational rewrite path measures…

1. The per-request bill for rewriting, retrieval, and generation
   - All three stages contribute to the cost of the request.
2. The retrieval bill alone, excluding the rewrite model’s tokens
   - Excluding the rewrite call understates the request bill.
   - Misconception: `hybrid-parallel-is-free`
3. The generation bill alone, with search and rewrite charged elsewhere
   - Leaving out rewrite and retrieval understates the whole-request cost.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: The per-request bill for rewriting, retrieval, and generation

**Explanation:** Whole-request cost includes rewriting, retrieval, and generation work.

### query-rewrite.d4.q5 — multi

**Prompt:** Pick TWO query forms that need conversation-history resolution.

1. Does that still apply to annual plans?
   - “That” needs its earlier topic before retrieval can search it.
2. What about the second option?
   - “Second option” needs the referenced item from conversation history.
3. What is the refund SLA for annual plans?
   - This query already names refund SLA and annual plans.
   - Misconception: `rewrite-drops-identifiers`
4. ERR-2041 refund status
   - This identifier query already states its exact target.
   - Misconception: `rewrite-drops-identifiers`

**Answer:** 1: Does that still apply to annual plans?; 2: What about the second option?

**Explanation:** Dangling references such as “that” and “the second option” need their prior topic resolved.

### query-rewrite.d4.q6 — ordering

**Prompt:** Put a follow-up retrieval path in order.

1. Look up documents with that string
2. Write from those documents
3. Copy needed nouns from earlier turns
4. Hear the short follow-up

**Answer:** Hear the short follow-up → Copy needed nouns from earlier turns → Look up documents with that string → Write from those documents

**Explanation:** Read relevant history, resolve the current reference, retrieve documents, then generate.

### query-rewrite.d4.q7 — matching

**Prompt:** Match each conversational line to the right query treatment.

1. Does that apply yearly? ↔ Name the policy + yearly
2. the second option ↔ Use the second plan's name
3. thanks ↔ Skip rewrite and lookup

**Answer:** Does that apply yearly? ↔ Name the policy + yearly; the second option ↔ Use the second plan's name; thanks ↔ Skip rewrite and lookup

**Explanation:** Resolve pointers with history, preserve exact codes, and skip acknowledgments that need no search.

### query-rewrite.d4.q8 — mcq

**Prompt:** The initial 0.9 s and $1.00 meters describe…

1. The bot’s current wait and bill, used as starting values
   - The starting values show current bot performance before a choice.
2. A measured cost that excludes the query-rewrite call
   - The rewrite call contributes to the measured request cost.
   - Misconception: `hybrid-parallel-is-free`
3. A measured wait that excludes rewriting and retrieval
   - The measured path includes rewrite and retrieval wait.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: The bot’s current wait and bill, used as starting values

**Explanation:** These are the bot’s current wait and bill before the player changes its path.

### query-rewrite.d4.q9 — mcq

**Prompt:** History compared two plans. The follow-up says “the second option,” but the rewrite omits history and misses that plan’s document. Which check suffers first?

1. Recall@k, because the intended document never entered results
   - Recall@k falls when the intended document never arrives.
2. Faithfulness, because rewriting directly changes support for answer claims
   - Faithfulness checks claims against text supplied to generation, after retrieval.
   - Misconception: `recall-faithfulness-confused`
3. A larger generator, which can restore the document after a miss
   - A larger generator cannot restore a document retrieval missed.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 1: Recall@k, because the intended document never entered results

**Explanation:** Without the correct earlier topic, retrieval may not return the intended document.

### query-rewrite.d4.q10 — mcq

**Prompt:** A rewrite attaches the wrong earlier topic to a follow-up. What failed?

1. The query now names a different subject than the user intended
   - The wrong antecedent changes what the query queries retrieval to find.
2. The sentence is acceptable when its grammar is fluent
   - Fluent grammar does not make the subject correct.
   - Misconception: `rewrite-drops-identifiers`
3. The index can recover the intended topic from unsent history
   - Retrieval cannot resolve history that the application did not send.
   - Misconception: `retrieval-sees-unsent-context`

**Answer:** 1: The query now names a different subject than the user intended

**Explanation:** The rewritten query changes the requested subject, so retrieval can find the wrong document.

### query-rewrite.d4.q11 — querylab

**Prompt:** The conversation named the refund SLA. The user now types “what about annual?”. Write a standalone query that names the refund SLA and annual plans.

1. Free-text query rewrite

**Answer:** Gold terms: refund, sla, annual; minimum coverage: 3

**Explanation:** Carry the refund service-level topic into the query and add annual plans as the new constraint.
**Tags:** `query-rewrite`

## Level 5

### Teaching panels

**Evaluate retrieval, not prose style** — Compare original queries with rewrites on the same labeled questions. Track relevant chunks found at k, plus response time and cost. A public benchmark (a shared test set) cannot replace this target comparison. A fluent rewrite that loses an exact identifier fails the retrieval task even if it reads well.

**Caption:** Compare retrieval results for original and rewritten queries.

**Visual key:** `rewrite-vs-raw`

- Source: [Query Rewriting for Retrieval-Augmented Large Language Models](https://arxiv.org/abs/2305.14283)

**Keep identifiers and check a held-out set** — For ERR-2041, keep the code intact or bypass rewriting. A shadow test runs the candidate on live requests without changing the answer users see. First configure the identifier bypass, compare that candidate path with raw queries on held-out cases, then shadow the winner before promotion. The 55% Recall@k and 60% Faithfulness meters show the current bot before your choice, not your grade.

**Caption:** Preserve exact codes and validate changes on unseen questions.

**Visual key:** `keep-ids`

- Source: [Query Rewriting for Retrieval-Augmented Large Language Models](https://arxiv.org/abs/2305.14283)

### Scenarios and questions

### query-rewrite.d5.s1 — scenario

**Prompt:** The new rewriter sounds clearer, but labeled retrieval loses the needed documents.

**Situation:** Reviewers prefer the prose, yet raw retrieval still finds the labeled documents. The rewriter removes identifiers and Recall@k falls.

**Input artifact:** Labeled queries: The new rewriter sounds clearer. Labeled relevant documents disappeared.

1. Keep raw retrieval because labeled coverage fell after rewriting
   - **Best answer.** The raw path retains the documents that the labeled queries require.
   - Evidence: Path: Raw lookup kept.
   - Evidence: Recall@k: The labeled relevant documents stay.
   - Evidence: Wait and bill: Lower.
   - Outcome: The fluent rewriter lost the labeled documents, so the raw path stays.
2. Ship the fluent rewrite because reviewers prefer its wording
   - Wrong answer. Reviewer preference measures style, not whether retrieval finds needed documents.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Path: Fluent rewriter shipped.
   - Evidence: Recall@k: Labeled relevant documents disappear.
   - Evidence: Wait and bill: Higher.
   - Outcome: Finished sentences are not a found document.
3. Add many variants to hide the rewrite’s missed identifiers
   - Wrong answer. More variants add cost without restoring identifiers the rewrite removed.
   - Misconception: `multi-query-volume-guarantees-recall`
   - Evidence: queries: Twenty, to hide the bad rewrite.
   - Evidence: Recall@k: Still flat.
   - Evidence: Wait and bill: Much higher.
   - Outcome: More queries do not restore the labeled relevant document.

**Explanation:** Use retrieval results on labeled queries as the gate; fluency cannot compensate for lost evidence.

### query-rewrite.d5.s2 — scenario

**Prompt:** ERR-2041 rewrites drop the exact code and miss the ticket document.

**Situation:** Raw lookup finds this identifier class. The rewriter paraphrases ERR-2041 away, and retrieval no longer returns the ticket document.

**Input artifact:** Ticket: ERR-2041 rewritten as the late payment case

1. Bypass rewriting for identifiers and preserve ERR-2041
   - **Best answer.** The exact code stays in the query and avoids an unnecessary rewrite call.
   - Evidence: Gate: Id-shaped queries bypass the rewriter.
   - Evidence: Search: ERR-2041 verbatim.
   - Evidence: Wait and bill: Lower.
   - Outcome: The code stays intact, and the rewrite call is skipped.
2. Add descriptive ticket terms while still dropping ERR-2041
   - Wrong answer. A broader paraphrase cannot replace the exact code needed to find this ticket.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Rewrite: A broader paraphrase adds ticket terms, but the exact code is gone.
   - Evidence: Lookup: The ticket document stays out.
   - Outcome: Extra descriptive terms do not restore the missing identifier.
3. Add a hypothetical probe and expect it to recover ERR-2041
   - Wrong answer. A hypothetical probe cannot reliably recreate an exact source identifier.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: HyDE: A fake passage that might mention the code.
   - Evidence: Lookup: The ticket document still misses.
   - Evidence: Wait and bill: Higher.
   - Outcome: A fake passage is not a verbatim ticket code, and the wait rises.

**Explanation:** Gate exact identifiers around rewriting so an improvement elsewhere does not break these queries.

### query-rewrite.d5.s3 — scenario

**Prompt:** A rewriter change needs evidence before a broad rollout.

**Situation:** A prior change shipped on style preference and caused regressions. The exact-identifier bypass is configured. Labeled queries and a shadow path are available for the candidate.

**Input artifact:** Change: Identifier bypass configured; labeled queries and a shadow slot available.

1. Compare labeled retrieval, then shadow the measured winner
   - **Best answer.** Labeled retrieval and shadow traffic give evidence before a broad rollout.
   - Evidence: Compare: Rewrite versus raw on labeled queries.
   - Evidence: Shadow: The winner, before everyone.
   - Outcome: Labeled results pick a candidate; shadow testing adds review work but does not change live answers.
2. Ship globally because reviewers prefer the new wording
   - Wrong answer. Style preference cannot establish retrieval quality on the target queries.
   - Misconception: `rewrite-drops-identifiers`
   - Evidence: Gate: Two teammates like the sentences.
   - Evidence: Ship: Everyone.
   - Outcome: Taste ships a rewrite the labeled queries did not check.
3. Trust a public benchmark ranking instead of target-query results
   - Wrong answer. A public benchmark ranking may not transfer to this corpus and query set.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Benchmark: An external ranking favors the new rewriter.
   - Evidence: Target queries: No labeled retrieval comparison was run.
   - Evidence: Promotion: The rewriter ships globally.
   - Outcome: A public ranking may not transfer to the target corpus, so the rollout can regress.

**Explanation:** Compare raw and rewritten retrieval on labeled queries, then shadow the measured winner before promotion.

### query-rewrite.d5.q1 — mcq

**Prompt:** A rewriter change should ship only after it improves…

1. Retrieval coverage on labeled queries versus the current path
   - Labeled retrieval results show whether the change finds needed documents.
2. How polished the rewritten sentences sound to reviewers
   - Style preference does not measure retrieval quality.
   - Misconception: `rewrite-drops-identifiers`
3. How many alternate terms the model generates for each query
   - Generating synonyms does not prove that retrieval improves.
   - Misconception: `multi-query-volume-guarantees-recall`

**Answer:** 1: Retrieval coverage on labeled queries versus the current path

**Explanation:** Compare retrieval coverage on labeled queries against the existing path before promotion.

### query-rewrite.d5.q2 — mcq

**Prompt:** Raw retrieval meets its Recall@k target, and a trial rewrite finds no new relevant chunks. What does keeping the rewrite add?

1. It adds latency without a measured coverage gain
   - Another model call costs time without finding new relevant chunks.
2. More rewrites guarantee higher coverage even when current results are strong
   - Additional rewrites do not guarantee coverage gains after a plateau.
   - Misconception: `multi-query-volume-guarantees-recall`
3. A larger generator makes retrieval coverage unnecessary
   - A larger generator does not replace retrieval evaluation.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 1: It adds latency without a measured coverage gain

**Explanation:** The rewrite adds model time without a measured retrieval gain.

### query-rewrite.d5.q3 — mcq

**Prompt:** What is a sound guard against a rewrite regression?

1. Compare documents retrieved by raw and rewritten queries
   - A raw-versus-rewritten comparison tests actual retrieval changes.
2. Choose the fluent wording with the highest reviewer preference
   - Reviewer taste cannot show whether required documents arrive.
   - Misconception: `rewrite-drops-identifiers`
3. Trust a public benchmark ranking to predict the private query set
   - A public ranking may not transfer to the target query set.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Compare documents retrieved by raw and rewritten queries

**Explanation:** Compare the documents retrieved by raw and rewritten queries before promotion.

### query-rewrite.d5.q4 — mcq

**Prompt:** An exact identifier query should usually…

1. Bypass rewriting and preserve the identifier verbatim
   - Bypassing rewrite keeps an exact identifier available to retrieval.
2. Use HyDE to paraphrase the code before keyword retrieval
   - A hypothetical passage can lose the exact identifier the query needs.
   - Misconception: `rewrite-drops-identifiers`
3. Replace the code with a natural paragraph and search using that rewrite
   - Natural wording does not replace an exact code in retrieval.
   - Misconception: `rewrite-drops-identifiers`

**Answer:** 1: Bypass rewriting and preserve the identifier verbatim

**Explanation:** Preserve the identifier verbatim and bypass a rewrite that could delete it.

### query-rewrite.d5.q5 — multi

**Prompt:** Pick TWO signals that a rewriter is earning its keep.

1. Recall@k rises on labeled queries
   - A labeled coverage lift is evidence that retrieval improved.
2. A known class of missed documents now appears
   - Fixing a known miss class is a concrete quality gain.
3. Reviewers prefer the more polished sentences
   - Preference for polished prose does not measure retrieval outcomes.
   - Misconception: `rewrite-drops-identifiers`
4. More variants help even when coverage stays flat
   - More variants cost more when coverage remains flat.
   - Misconception: `multi-query-volume-guarantees-recall`

**Answer:** 1: Recall@k rises on labeled queries; 2: A known class of missed documents now appears

**Explanation:** A rewriter earns its cost when it improves labeled coverage or fixes a known miss without harming grounded answers.

### query-rewrite.d5.q6 — ordering

**Prompt:** Put a rewriter change through a safe promotion path.

1. Promote the winner
2. Compare rewrite vs raw on labeled queries
3. Shadow the winner on live traffic
4. Bypass the rewriter on id-shaped queries

**Answer:** Bypass the rewriter on id-shaped queries → Compare rewrite vs raw on labeled queries → Shadow the winner on live traffic → Promote the winner

**Explanation:** Configure the identifier bypass, compare that candidate path on labeled queries, shadow it, then promote.

### query-rewrite.d5.q7 — matching

**Prompt:** Match each rewrite failure to a useful mitigation.

1. Fluent but misses labeled relevant documents ↔ Reject the variant after comparing it with raw retrieval
2. Code paraphrased away ↔ Bypass rewriting on exact identifiers
3. Recall@k already high ↔ Skip the rewrite

**Answer:** Fluent but misses labeled relevant documents ↔ Reject the variant after comparing it with raw retrieval; Code paraphrased away ↔ Bypass rewriting on exact identifiers; Recall@k already high ↔ Skip the rewrite

**Explanation:** Use retrieval evidence, preserve identifiers, and skip rewrites when coverage has no headroom.

### query-rewrite.d5.q8 — mcq

**Prompt:** When choosing between rewriter variants, prioritize…

1. Whether required documents arrive after rewriting, not prose style
   - The useful signal is whether retrieval returns required documents.
2. Whether the rewritten sentence matches the team’s preferred voice
   - Preferred style can reward fluent text even when retrieval worsens.
   - Misconception: `rewrite-drops-identifiers`
3. Whether the rewrite generates more synonyms than the current path
   - More synonyms do not prove that useful documents arrive.
   - Misconception: `multi-query-volume-guarantees-recall`

**Answer:** 1: Whether required documents arrive after rewriting, not prose style

**Explanation:** Choose the variant that retrieves required documents rather than the most polished prose.

### query-rewrite.d5.q9 — mcq

**Prompt:** The 55% and 60% late meters describe…

1. The bot’s starting Recall@k and Faithfulness, not a player grade
   - The meters describe the bot before a choice, not the player’s grade.
2. The last rewrite’s retrieval and answer-support gains over baseline
   - These are starting measures for the bot, before the player changes a query.
   - Misconception: `starting-meters-are-post-choice-gains`
3. The percentage of documents whose wording exactly matches the query
   - Semantic retrieval does not require exact query-document word overlap.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: The bot’s starting Recall@k and Faithfulness, not a player grade

**Explanation:** They show the bot’s starting Recall@k and Faithfulness, not the player’s grade.

### query-rewrite.d5.q10 — mcq

**Prompt:** Rewrite evaluation means…

1. Compare raw and rewritten retrieval on labeled queries, then gate identifiers
   - Labeled comparisons measure target retrieval and protect exact identifiers.
2. Pick the paragraph teammates prefer and ship it to everyone
   - Preference votes do not test retrieval outcomes.
   - Misconception: `rewrite-drops-identifiers`
3. Use a public benchmark ranking instead of testing target queries
   - A public benchmark cannot replace evaluation on target queries.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Compare raw and rewritten retrieval on labeled queries, then gate identifiers

**Explanation:** Compare retrieval from raw and rewritten labeled queries, then protect exact identifiers.

## Blind-solver result

Fresh blind review: **68/68 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 1 (1.5%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: query-rewrite.d1.s1.
factual flags: none.
not-taught flags: none.

Reviewer notes:

- query-rewrite.d1.s1: Option 1 invents premium membership without any evidence in the situation.
