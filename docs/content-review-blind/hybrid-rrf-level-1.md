# Hybrid Search — blind review

World: `hybrid-rrf` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Two searches find different evidence** — Keyword retrieval matches terms in the query, which helps with exact codes. Vector retrieval compares embeddings, which can find paraphrases. Either method can miss useful chunks. Run both to collect candidates for the same query.

**Caption:** Keyword retrieval catches exact codes; vector retrieval can catch reworded questions.

**Combine the two result lists** — Hybrid search combines keyword and vector retrieval into one ranked list. A chunk can appear in either list or both. Combining them can recover a useful chunk missed by one method, but the final ranking still needs to be checked.

**Caption:** Two retrieval methods contribute candidates to one list.

### Scenarios and questions

### hybrid-rrf.d1.s1 — scenario

**Prompt:** A part-number query retrieves similar products but misses the exact catalog record.

**Answer format:** One displayed option number.

**Situation:** A support engineer searches for warranty terms for sensor AX-2407B. Meaning-based retrieval returns manuals for nearby models, but the catalog record with the exact identifier is absent from its candidates.

**Input artifact:** Part number: AX-2407B warranty terms

1. Expand semantic retrieval and expect a larger candidate set to surface the exact identifier.
2. Run exact-term and meaning-based retrieval, then combine their candidates.
3. Remove the model suffix before searching for similar devices.

### hybrid-rrf.d1.s2 — scenario

**Prompt:** The support article uses different wording from a paraphrased query.

**Answer format:** One displayed option number.

**Situation:** A customer asks how to stop automatic renewal. The relevant article is titled “Suspend recurring charges.” This workload also contains invoice and product identifiers that require exact-term retrieval.

**Input artifact:** Customer query: Stop automatic renewal

1. Require meaning-based candidates to share a query term.
2. Replace exact-term retrieval because meaning search handles every query.
3. Add meaning-based retrieval and keep exact-term results available.

### hybrid-rrf.d1.s3 — scenario

**Prompt:** Two retrieval methods return duplicate documents and separate ranked lists.

**Answer format:** One displayed option number.

**Situation:** For the same query, both methods return the current refund policy. Their separate result panels repeat it, pushing a distinct eligibility document below the visible results.

**Input artifact:** Candidate lists: Keyword: refund policy, eligibility. Meaning: refund policy, cancellation terms.

1. Keep the lists side by side without deduplicating the results.
2. Show only the semantic list because its top result looks closest.
3. Merge candidates by document ID into one ranked result list.

### hybrid-rrf.d1.q1 — mcq

**Prompt:** A search must find a document containing an exact equipment code. Which signal is most useful?

**Answer format:** One displayed option number.

1. A semantically similar manual for another device model.
2. A keyword match for the exact code in the document.
3. A broad topic match from the product description.

### hybrid-rrf.d1.q2 — mcq

**Prompt:** Which method can find a policy whose title paraphrases the query?

**Answer format:** One displayed option number.

1. Meaning-based retrieval requires identical query and title terms.
2. Meaning-based retrieval can match related intent.
3. Any article with matching intent must answer the query.

### hybrid-rrf.d1.q3 — mcq

**Prompt:** Why combine exact-term and meaning-based retrieval?

**Answer format:** One displayed option number.

1. Their misses differ, so candidates can cover more query types.
2. Meaning-based retrieval handles paraphrases and exact codes equally well.
3. Exclude meaning-based candidates whenever the wording differs.

### hybrid-rrf.d1.q4 — mcq

**Prompt:** A support query contains error code ERR-7812. Which retrieval signal should lead?

**Answer format:** One displayed option number.

1. Semantic similarity to a general troubleshooting article.
2. Meaning-based retrieval for documents about similar errors.
3. Exact-term retrieval for ERR-7812 in the source text.

### hybrid-rrf.d1.q5 — mcq

**Prompt:** What does hybrid search do at this level?

**Answer format:** One displayed option number.

1. Replaces exact-term retrieval because meaning search covers every query.
2. Combines exact-term and meaning-based candidates in one ranking.
3. Keeps only exact-term results because paraphrases cannot be matched.

### hybrid-rrf.d1.q6 — multi

**Prompt:** Select TWO queries where meaning-based retrieval can match relevant documents with different wording.

**Answer format:** All correct displayed option numbers, comma separated.

1. How do I regain access after changing phones?
2. Release notes for build ERR-7812
3. Warranty status for part code AX-2407B
4. How can I stop the next subscription charge?

### hybrid-rrf.d1.q7 — ordering

**Prompt:** Order one query through hybrid retrieval.

**Answer format:** Displayed option numbers in the correct sequence.

1. Merge candidate documents into one ranking.
2. Run keyword retrieval for the query.
3. Present the combined ranking to the user.
4. Run meaning-based retrieval for the query.

### hybrid-rrf.d1.q8 — matching

**Prompt:** Match each retrieval method to its strength.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Meaning-based retrieval
2. Hybrid retrieval
3. Keyword retrieval

**Right terms:**
1. Finds matching codes and terms
2. Combines candidates into one ranking
3. Finds related intent across wording

### hybrid-rrf.d1.q9 — mcq

**Prompt:** Both retrieval methods rank the same document first. How should you interpret that agreement?

**Answer format:** One displayed option number.

1. Stop running keyword lookup on future queries because meaning search also found this one.
2. Prioritize it for source review because both methods ranked it first.
3. It is verified as the final answer without source review.

### hybrid-rrf.d1.q10 — mcq

**Prompt:** A meaning-based candidate uses different wording from the query. What is the sound next step?

**Answer format:** One displayed option number.

1. Discard it unless the document repeats at least one query term before ranking.
2. Keep it as a candidate and review it in the combined ranking.
3. Treat it as the answer before checking the source text.
