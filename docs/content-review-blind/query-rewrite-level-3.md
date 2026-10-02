# Query rewriting — blind review

World: `query-rewrite` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Try multiple query views** — Multi-query rewriting sends several distinct search queries for one information need, then merges their results. For “school laptop,” price and weight may be separate useful views. Extra queries can add evidence but can also return duplicates or irrelevant chunks.

**Caption:** Search distinct useful views and merge their retrieved chunks.

**Measure coverage and support** — Use Recall@k (the share of known relevant chunks found in the merged top k results) to measure coverage; higher is better. Check Faithfulness separately: generated claims still need support in the chunks supplied to generation. If more query variants only repeat the same results, their extra latency may not help.

**Caption:** More query variants help only if measured retrieval improves.

### Scenarios and questions

### query-rewrite.d3.s1 — scenario

**Prompt:** One rewrite chooses “cheap laptop” and misses “light laptop” results.

**Answer format:** One displayed option number.

**Situation:** The query “best laptop for school” has two plausible readings. A single rewrite commits to one, leaving relevant documents for the other reading out.

**Input artifact:** query: Best laptop for school

1. Commit to the cheaper reading and ignore the other one
2. Search near-duplicate cheap-laptop rewrites and merge those results
3. Search distinct rewrites and merge the retrieved documents

### query-rewrite.d3.s2 — scenario

**Prompt:** Twenty rewrites keep running after Recall@k has plateaued.

**Answer format:** One displayed option number.

**Situation:** Recall@k stopped improving after three diverse rewrites. More variants repeat the same documents while increasing latency.

**Input artifact:** Paraphrases: Twenty queries. Recall@k already flattened after three.

1. Keep diverse rewrites and stop at the Recall@k plateau
2. Scale to forty rewrites even though coverage has flattened
3. Drop retrieval and generate from paraphrases alone

### query-rewrite.d3.s3 — scenario

**Prompt:** Two technical terms refer to the mechanism, but one query misses one wording.

**Answer format:** One displayed option number.

**Situation:** The documents use both “heat pump” and “vapor-compression.” Retrieval returns only one vocabulary match, so the generator lacks evidence for the other part of the mechanism.

**Input artifact:** Wordings: Heat pump and vapor-compression.

1. Use one wording and let the generator infer the other mechanism
2. Rewrite both terms into slang that matches neither document
3. Search both terms and merge real documents for generation

### query-rewrite.d3.q1 — mcq

**Prompt:** Multi-query retrieval means…

**Answer format:** One displayed option number.

1. Generate paraphrases for the generator to answer without another lookup
2. Run several distinct query rewrites, retrieve each, then merge results
3. Use one long query and assume it covers competing interpretations

### query-rewrite.d3.q2 — mcq

**Prompt:** What does Recall@k measure after multi-query retrieval?

**Answer format:** One displayed option number.

1. What share of known relevant chunks appear in merged top-k results
2. Whether the generated answer stays supported by retrieved documents
3. Whether the query-to-document similarity crosses a fixed cutoff

### query-rewrite.d3.q3 — mcq

**Prompt:** What does Faithfulness measure after multi-query retrieval?

**Answer format:** One displayed option number.

1. What share of known relevant chunks appeared in merged top-k results
2. Whether answer terms overlap the context word for word
3. Whether the generated answer stays supported by retrieved documents

### query-rewrite.d3.q4 — mcq

**Prompt:** A fourth near-duplicate rewrite after a plateau usually…

**Answer format:** One displayed option number.

1. It adds diversity by repeating the same query terms in new order
2. It guarantees higher coverage because every paraphrase is different
3. It often repeats existing results while increasing latency

### query-rewrite.d3.q5 — multi

**Prompt:** Pick TWO reasons to issue more than one query.

**Answer format:** All correct displayed option numbers, comma separated.

1. Relevant documents use different terminology
2. The query has two plausible interpretations
3. Adding more variants guarantees better coverage
4. One long query can cover every distinct interpretation

### query-rewrite.d3.q6 — ordering

**Prompt:** Put a multi-query retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Merge the retrieved result sets
2. Write from the merged documents
3. Issue each rewritten query to lookup
4. Split the messy query into a few search strings

### query-rewrite.d3.q7 — matching

**Prompt:** Match each signal to what it tells you.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Faithfulness
2. A fluent paraphrase
3. Recall@k

**Right terms:**
1. Answer claims are supported by the supplied documents
2. Not a quality dial
3. Share of known relevant chunks found in the merged top k

### query-rewrite.d3.q8 — mcq

**Prompt:** Why is merging twenty near-duplicate rewrites a poor plan after coverage plateaus?

**Answer format:** One displayed option number.

1. A larger generator can recover documents that retrieval missed
2. More repeated rewrites can guarantee another coverage increase
3. It raises latency after coverage has stopped improving

### query-rewrite.d3.q9 — mcq

**Prompt:** How does multi-query retrieval differ from HyDE?

**Answer format:** One displayed option number.

1. Run distinct searches and merge the retrieved documents
2. Use the hypothetical document itself as the answer source
3. Generate several paraphrases but send none of them to retrieval

### query-rewrite.d3.q10 — mcq

**Prompt:** The answer states a step from a required document that retrieval never returned. Which retrieval measure exposes that miss?

**Answer format:** One displayed option number.

1. The query count failed because the system used too few variants
2. Faithfulness failed because retrieved evidence was ignored
3. Recall@k failed because the required document never arrived

### query-rewrite.d3.q11 — querylab

**Prompt:** User query: “best laptop for school”. Write a search query about laptop weight for school use, not just price.

**Answer format:** The rewritten query text.

1. Free-text query rewrite
