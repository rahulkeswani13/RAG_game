# Hybrid Search — blind review

World: `hybrid-rrf` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Raw scores have different scales** — A keyword score and a vector similarity score may use different ranges. Each index (a searchable structure of stored chunks) can use its own scale. Adding raw values can let one scale dominate. Rank fusion uses each chunk’s position in each list instead; positions can be combined without treating the raw scores as equivalent.

**Caption:** Compare each chunk’s rank, not uncalibrated raw scores.

**Use reciprocal rank fusion** — Reciprocal rank fusion (RRF) gives a listed chunk 1 / (k + rank) from each result list, then adds its contributions. Here k is the RRF rank constant, not the result count; the original paper commonly uses k = 60. A chunk absent from a list gets no contribution.

**Caption:** RRF adds 1 / (60 + rank) for each list containing the chunk.

### Scenarios and questions

### hybrid-rrf.d2.s1 — scenario

**Prompt:** Adding raw keyword and vector scores lets one scale dominate.

**Answer format:** One displayed option number.

**Situation:** The policy scores 12 in keyword search and 0.8 in vector search, ranking second and third. A less relevant document scores 14 by keyword but is absent from vector results. Only the top fused result is kept; raw addition favors the keyword scale.

**Input artifact:** Raw scores: Policy: keyword 12/rank 2, vector 0.8/rank 3. Other: keyword 14/rank 1, absent from vector results.

1. Average the raw scores and retain the previous numeric cutoff.
2. Trust the numerically larger retrieval score as the stronger signal on every query.
3. Fuse documents by rank instead of adding scores with different scales.

### hybrid-rrf.d2.s2 — scenario

**Prompt:** A document appears near the top of one list and is absent from the other.

**Answer format:** One displayed option number.

**Situation:** The exact policy appears at rank 1 in keyword results and is absent from meaning-based results. The current fusion code inserts an artificial first-place contribution for the missing list.

**Input artifact:** Candidate status: Keyword rank: 1. Meaning-based list: absent.

1. Assign absent results the final rank in the other list.
2. Assign absent results rank 1 so both retrieval methods contribute to every fused candidate.
3. Give the document a contribution only from the list that returned it.

### hybrid-rrf.d2.s3 — scenario

**Prompt:** Raw score fusion buries a document that both retrieval methods rank highly.

**Answer format:** One displayed option number.

**Situation:** The requested policy ranks second in keyword results and third in meaning-based results. A different document wins the raw-score sum because its keyword score is on a larger scale.

**Input artifact:** Policy position: Keyword rank: 2. Meaning rank: 3.

1. Sum reciprocal-rank contributions from both lists for each document.
2. Average the policy’s raw keyword and meaning scores.
3. Use only the numerically largest raw score and ignore the other list’s rank evidence.

### hybrid-rrf.d2.q1 — mcq

**Prompt:** Why should you avoid adding raw keyword and meaning scores directly?

**Answer format:** One displayed option number.

1. The larger value identifies the better document across the workload.
2. Averaging the raw values calibrates their different scales.
3. Their numeric scales may not be comparable.

### hybrid-rrf.d2.q2 — mcq

**Prompt:** Reciprocal rank fusion combines ranked lists by…

**Answer format:** One displayed option number.

1. Summing a reciprocal-rank contribution from each returned list.
2. Averaging the raw keyword and meaning scores for each document.
3. Multiplying the two retrieval scores to favor larger values.

### hybrid-rrf.d2.q3 — mcq

**Prompt:** A document is absent from one input list. What should that list contribute?

**Answer format:** One displayed option number.

1. No contribution because the document has no rank there.
2. A last-place contribution to represent a weak match.
3. A first-place contribution so the other list is balanced.

### hybrid-rrf.d2.q4 — mcq

**Prompt:** In the common formula 1 / (k + rank), what value is usually used for k?

**Answer format:** One displayed option number.

1. Zero, which should flatten first-place changes and stabilize the top ranks.
2. Sixty, which reduces the effect of a one-position difference.
3. One, because every RRF contribution is a probability.

### hybrid-rrf.d2.q5 — multi

**Prompt:** Pick TWO properties of reciprocal rank fusion.

**Answer format:** All correct displayed option numbers, comma separated.

1. It does not require source scores to share a numeric scale.
2. Its output is a calibrated probability of relevance.
3. It averages the original keyword and meaning scores.
4. A result returned by both lists can receive two contributions.

### hybrid-rrf.d2.q6 — ordering

**Prompt:** Order reciprocal rank fusion from retrieval through output.

**Answer format:** Displayed option numbers in the correct sequence.

1. Return the highest-ranked candidates for context.
2. Record each document’s position in each list.
3. Run keyword and meaning-based retrieval.
4. Sum reciprocal-rank contributions for each document.

### hybrid-rrf.d2.q7 — matching

**Prompt:** Match each fusion input to its meaning.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Rank
2. Absent from a list
3. Raw score

**Right terms:**
1. No contribution from that list
2. Scale-specific value from one retrieval method
3. Document position in one result list

### hybrid-rrf.d2.q8 — mcq

**Prompt:** A document is rank 2 in one list and rank 5 in the other. What does fusion do?

**Answer format:** One displayed option number.

1. Add one reciprocal-rank contribution from each list.
2. Average the document’s raw keyword and meaning scores.
3. Keep only the higher raw score and discard the other list.

### hybrid-rrf.d2.q9 — mcq

**Prompt:** What effect does a positive constant k have in 1 / (k + rank)?

**Answer format:** One displayed option number.

1. It converts every list contribution into a calibrated relevance probability.
2. It reduces how sharply nearby ranks differ in contribution.
3. It assigns a synthetic rank to absent documents.

### hybrid-rrf.d2.q10 — mcq

**Prompt:** What trade-off comes from using ranks rather than raw retrieval scores?

**Answer format:** One displayed option number.

1. It discards raw score magnitudes from each retrieval method.
2. It converts reciprocal-rank values into calibrated relevance probabilities.
3. It preserves raw magnitudes because both sources share score units.
