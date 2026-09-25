# Reranking — blind review

World: `reranking` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Build a scoring cascade** — A scoring cascade uses a fast retriever for broad coverage, then a cheaper ranking step to reduce candidates before an expensive cross-encoder chooses the final few. Each cut can discard relevant chunks, so measure coverage after every stage.

**Caption:** Broad retrieval → cheaper cut → expensive final ranking.

**Tune the cascade from failures** — If the cheap cut drops relevant chunks, widen that stage before tuning the final ranker. If additional expensive pairs stop improving the final top results, shrink its input. Use labeled queries to measure coverage, final ranking quality, response time, and cost.

**Caption:** Keep enough candidates for quality, then stop paying for unhelpful pairs.

### Scenarios and questions

### reranking.d5.s1 — scenario

**Prompt:** Four hundred candidates exceed the expensive scorer budget.

**Answer format:** One displayed option number.

**Situation:** Initial retrieval returns four hundred candidates. The cross-encoder takes about two hundred milliseconds on forty pairs, well over budget on four hundred; the right order in the final five still matters.

**Input artifact:** Candidates: Four hundred. The expensive scorer cannot take them all.

1. Cut initial retrieval to twenty because the cross-encoder can restore misses
2. Run the expensive cross-encoder on all four hundred candidates
3. Use a cheap cut to forty, cross-encode those forty, then keep five

### reranking.d5.s2 — scenario

**Prompt:** The cheap stage drops gold documents before the expensive stage sees them.

**Answer format:** One displayed option number.

**Situation:** A light scorer cuts four hundred candidates to fifteen and stays within a 200 ms target, but gold documents disappear in that cut. Wider cuts need more time; the expensive stage ranks only survivors.

**Input artifact:** Cheap cut: Gold documents never reach the expensive stage.

1. Widen the cheap cut to retain gold documents, then order survivors
2. Keep the tight cut and expect the cross-encoder to recover dropped documents
3. Remove the cheap cut and cross-encode all four hundred candidates

### reranking.d5.s3 — scenario

**Prompt:** Quality flattened after twenty-five of the eighty survivors.

**Answer format:** One displayed option number.

**Situation:** The cascade uses a cheap cut and a mid-sized scorer. Leadership wants the largest cross-encoder on all eighty survivors, although measured quality flattened after the top twenty-five and the budget is 250 milliseconds.

**Input artifact:** Survivors: Eighty documents. The large model is aimed at all of them.

1. Run the large model on all eighty survivors for every query
2. Remove the cheap stage and cross-encode the raw four hundred
3. Use the large model on the smallest set that still meets the target

### reranking.d5.q1 — mcq

**Prompt:** A cascade ranks by…

**Answer format:** One displayed option number.

1. Run cheaper stages first, then narrow the set for expensive scoring
2. Run the most expensive model across the library before retrieving candidates
3. Repeat expensive scoring after the cheap stage to verify every survivor

### reranking.d5.q2 — mcq

**Prompt:** Why not run the expensive scorer on the raw initial retrieval of 400?

**Answer format:** One displayed option number.

1. The expensive pass can restore relevant candidates cut from retrieval
2. Wait and scoring work grow with the 400 pairs
3. Pair scores from a previous query can be reused for these documents

### reranking.d5.q3 — mcq

**Prompt:** A cheap stage that drops the gold document means…

**Answer format:** One displayed option number.

1. A stronger cross-encoder can recover it by rescoring the survivors
2. The cross-encoder will fetch it from the source collection
3. Later stages cannot recover a document removed by the cheap cut

### reranking.d5.q4 — multi

**Prompt:** Pick TWO sound cascade practices.

**Answer format:** All correct displayed option numbers, comma separated.

1. Running the largest model on every survivor after quality has flattened
2. Measuring coverage after the cheap cut
3. Using the expensive model on a smaller set that still meets the target
4. Starving initial retrieval so the final model sees fewer candidates

### reranking.d5.q5 — ordering

**Prompt:** Order a three-stage cascade.

**Answer format:** Displayed option numbers in the correct sequence.

1. Cheap scorer cuts the shortlist
2. Generator receives the top five
3. Initial retrieval pulls a wide candidate set
4. Expensive cross-encoder picks the final five

### reranking.d5.q6 — matching

**Prompt:** Match each stage to its job.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Expensive scorer
2. Cheap scorer
3. Initial retrieval

**Right terms:**
1. Remove weak candidates with little added response time
2. Final order on a small set
3. Coverage — get the gold document in

### reranking.d5.q7 — mcq

**Prompt:** Guiding rule for a rerank cascade?

**Answer format:** One displayed option number.

1. Let the expensive cross-encoder retrieve the whole collection without cheaper stages
2. Spend expensive scoring on the smallest set that still meets the quality target
3. Run the largest model on every document to maximize quality

### reranking.d5.q8 — mcq

**Prompt:** Quality flattened after twenty-five pairs, but the scorer still handles eighty. What should you change?

**Answer format:** One displayed option number.

1. Stop near the smallest pair count that still meets the quality target
2. Score all eighty because a wider set should improve quality
3. Expand initial retrieval so the expensive stage has more documents

### reranking.d5.q9 — mcq

**Prompt:** Recall@k fell after you added a cheap stage. What should you inspect first?

**Answer format:** One displayed option number.

1. Whether the cheap cut dropped gold documents
2. Whether the generator received a longer context to compensate
3. Whether the expensive stage recovered documents dropped earlier

### reranking.d5.q10 — mcq

**Prompt:** Speed and cost in a cascade should fall when you…

**Answer format:** One displayed option number.

1. Report generator time only and exclude pair-scoring wait
2. Score fewer survivors while keeping the quality target
3. Run the largest model on the raw initial candidate set
