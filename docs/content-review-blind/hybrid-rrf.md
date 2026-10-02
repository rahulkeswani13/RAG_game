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

## Level 3

### Teaching panels

**Weight lists for your queries** — Weighted RRF multiplies each list’s rank contribution by a chosen weight. More keyword weight can help exact identifiers; more vector weight can help paraphrases. Tune the weights on labeled queries rather than assuming one mix works everywhere.

**Caption:** Use labeled queries to tune keyword and vector contributions.

**Name the keyword ranker** — BM25 is a keyword ranking method that weighs matching terms, including their frequency and how common they are across documents. Check Recall@k to see whether relevant evidence reaches the top k. Faithfulness separately checks whether answer claims are supported.

**Caption:** BM25 ranks keyword matches; retrieval and answer support remain separate checks.

### Scenarios and questions

### hybrid-rrf.d3.s1 — scenario

**Prompt:** Equal RRF weights let a noisy keyword list bury paraphrased support matches.

**Answer format:** One displayed option number.

**Situation:** On labeled support queries, meaning-based retrieval finds the correct article for reworded questions. BM25 returns generic documents; equal weights let that noise push correct chunks below the retrieval cutoff.

**Input artifact:** Labeled support query: Meaning rank: 2. BM25 rank: 19.

1. Increase meaning weight for paraphrases while keeping BM25 available.
2. Remove BM25 from every query because this request is paraphrased.
3. Keep equal weights because both retrieval methods deserve equal influence.

### hybrid-rrf.d3.s2 — scenario

**Prompt:** Exact catalog codes still rank below similar products after an equal-weight fuse.

**Answer format:** One displayed option number.

**Situation:** A catalog query asks for sensor AX-2407B. BM25 places its exact record first, but meaning-based retrieval returns nearby models, and equal weighting moves the requested record below the candidate cutoff.

**Input artifact:** Catalog query: AX-2407B replacement sensor

1. Remove punctuation from indexed SKUs to improve semantic matching.
2. Raise meaning weight because embeddings reliably find exact product codes.
3. Raise BM25 weight for SKU queries and retain meaning-based candidates.

### hybrid-rrf.d3.s3 — scenario

**Prompt:** A single blended score hides whether retrieval missed or the answer went unsupported.

**Answer format:** One displayed option number.

**Situation:** Across a support evaluation set, some queries miss the required document. Other queries retrieve it but produce unsupported answer claims. The dashboard combines both outcomes into one score.

**Input artifact:** Evaluation results: Some required documents missed; some answers unsupported.

1. Use high Recall@k as proof that generated answers stay supported.
2. Track Recall@k and Faithfulness as separate evaluation measures.
3. Treat Faithfulness as word overlap and combine it with recall.

### hybrid-rrf.d3.q1 — mcq

**Prompt:** What does BM25, a keyword-ranking function, contribute to hybrid retrieval?

**Answer format:** One displayed option number.

1. A term-match score that gives rare query terms more weight.
2. A semantic embedding score that makes keyword retrieval obsolete.
3. A reciprocal-rank score calibrated as the probability of a correct answer.

### hybrid-rrf.d3.q2 — mcq

**Prompt:** Weighted reciprocal rank fusion multiplies each rank contribution by…

**Answer format:** One displayed option number.

1. A fixed 50/50 split that applies to every query.
2. The raw BM25 and semantic scores before adding them into one list.
3. The weight assigned to the list that returned the document.

### hybrid-rrf.d3.q3 — mcq

**Prompt:** After a hybrid merge, what does Recall@k measure?

**Answer format:** One displayed option number.

1. Whether the required document appears among the top k results.
2. Whether the retrieved text repeats the query’s exact wording.
3. Whether generated claims are supported by retrieved documents.

### hybrid-rrf.d3.q4 — mcq

**Prompt:** After a hybrid merge, what does Faithfulness measure?

**Answer format:** One displayed option number.

1. Whether answer claims are supported by retrieved documents.
2. Whether the answer repeats source wording exactly.
3. Whether the required document appears within the top k results.

### hybrid-rrf.d3.q5 — multi

**Prompt:** Pick TWO weight changes supported by the query-type evidence.

**Answer format:** All correct displayed option numbers, comma separated.

1. Use equal weights for all query types without testing.
2. Disable BM25 after adding semantic retrieval.
3. Raise BM25 weight for exact SKU queries.
4. Raise meaning-based weight for paraphrased support queries.

### hybrid-rrf.d3.q6 — ordering

**Prompt:** Order weighted reciprocal rank fusion and its evaluation.

**Answer format:** Displayed option numbers in the correct sequence.

1. Apply each list’s weight and sum contributions.
2. Convert returned positions into reciprocal-rank contributions.
3. Measure Recall@k and Faithfulness separately.
4. Run BM25 and meaning-based retrieval.

### hybrid-rrf.d3.q7 — matching

**Prompt:** Match each setting or measure to its function.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k
2. BM25 weight
3. Meaning weight

**Right terms:**
1. Adjusts exact-term influence
2. Adjusts paraphrase influence
3. Checks required-document coverage

### hybrid-rrf.d3.q8 — mcq

**Prompt:** When are equal retrieval weights likely to underperform?

**Answer format:** One displayed option number.

1. When both methods agree, so equal weights suit the whole corpus.
2. When both methods return the same relevant document.
3. When one method is much noisier for the evaluated query type.

### hybrid-rrf.d3.q9 — mcq

**Prompt:** What should an evaluation dashboard show after hybrid retrieval?

**Answer format:** One displayed option number.

1. Separate retrieval coverage from answer support.
2. Only Faithfulness, because support proves retrieval found every required document.
3. Only Recall@k, because finding a document guarantees grounded claims.

### hybrid-rrf.d3.q10 — mcq

**Prompt:** What does task-specific weighting change in reciprocal rank fusion?

**Answer format:** One displayed option number.

1. It adds raw BM25 and meaning scores as if their scales matched.
2. It scales each list’s rank contributions by a measured weight.
3. It applies the same equal split regardless of query-type results.

## Level 4

### Teaching panels

**Diagnose a faulty fusion** — If one list is missing a chunk, it contributes zero to that chunk’s RRF score. A made-up rank for an absent chunk changes the ordering. Setting the RRF constant k to zero gives the first position excessive influence compared with k = 60; test changes on labeled queries.

**Caption:** Absent chunks add zero; the rank constant changes how strongly top positions count.

**Measure the extra search work** — Hybrid search runs two retrieval methods. If they run in parallel, the slower search constrains retrieval time before fusion and generation. First-word wait runs from the request until the first generated word, so both searches count. Measure that latency and the per-request cost on your system.

**Caption:** Check response time and cost after adding the second retrieval path.

### Scenarios and questions

### hybrid-rrf.d4.s1 — scenario

**Prompt:** A timed-out retrieval list is assigned artificial first-place ranks.

**Answer format:** One displayed option number.

**Situation:** Keyword retrieval timed out and returned no documents. The fusion service assigns rank 1 to each document found by semantic retrieval, changing the ranking and hiding the policy that would otherwise remain in the list.

**Input artifact:** Keyword retrieval: Timed out; no keyword results were returned.

1. Assign every remaining document an artificial rank 1 in the empty list before fusion.
2. Assign each absent document its last observed rank from an earlier query.
3. Use observed semantic ranks only; record the keyword timeout.

### hybrid-rrf.d4.s2 — scenario

**Prompt:** Setting the RRF constant to zero makes adjacent rank changes unusually influential.

**Answer format:** One displayed option number.

**Situation:** With k = 0, rank 1 contributes 1.0 and rank 2 contributes 0.5. In a close fused ranking, a one-position change can swing the top results.

**Input artifact:** RRF configuration: k = 0; rank 1 contributes 1.0 and rank 2 contributes 0.5.

1. Set k to 1, assuming a small positive constant smooths rank gaps.
2. Use a positive RRF constant near 60, then retest the rankings.
3. Keep k at zero because first place should dominate every list.

### hybrid-rrf.d4.s3 — scenario

**Prompt:** Two retrieval calls improve coverage but affect response wait and serving cost.

**Answer format:** One displayed option number.

**Situation:** On 500 labeled queries, the bot right now finds the required document in 64%, waits 0.90s, and costs $1.00 per 1,000 requests. The hybrid trial reaches Recall@k 70%, wait 0.98s, and cost $1.20. Targets: at least 70% Recall@k, at most 1.0s wait, and $1.25.

**Input artifact:** Bot performance now: Recall@k: 64%. Wait: 0.9s. Cost: $1.00 per 1,000 requests.

1. Exclude retrieval from first-word wait and count generation time only.
2. Assume parallel execution makes the second retrieval call free.
3. Keep both calls because the measured trial meets quality, wait, and cost targets.

### hybrid-rrf.d4.q1 — mcq

**Prompt:** How should an empty RRF input list affect a document absent from it?

**Answer format:** One displayed option number.

1. It should assign a low rank so absence contributes weak negative evidence.
2. It should assign rank 1 to every remaining document.
3. It should add zero because the list returned no rank.

### hybrid-rrf.d4.q2 — mcq

**Prompt:** What goes wrong when the RRF constant k is zero?

**Answer format:** One displayed option number.

1. Each fused score becomes a calibrated probability.
2. Every document absent from a list receives rank zero instead of having no rank.
3. A one-position rank change has an unusually large effect.

### hybrid-rrf.d4.q3 — mcq

**Prompt:** At this level, what does response speed measure?

**Answer format:** One displayed option number.

1. Time of the fastest lookup because parallel calls finish together.
2. Wait from the request until the first generated word.
3. Time spent generating after retrieval, excluding all search work.

### hybrid-rrf.d4.q4 — mcq

**Prompt:** What should the hybrid-search cost measure include?

**Answer format:** One displayed option number.

1. Only the faster retrieval call, because overlapping calls share one serving bill.
2. Only the slower retrieval call because the requests run together.
3. Both retrieval calls and the documents passed to generation.

### hybrid-rrf.d4.q5 — multi

**Prompt:** Pick TWO configuration errors that can hide relevant documents.

**Answer format:** All correct displayed option numbers, comma separated.

1. Measuring first-word wait and retrieval cost.
2. Using a positive RRF constant and checking labeled queries.
3. Assigning an artificial rank to results missing from a list.
4. Adding raw keyword and meaning scores without calibration.

### hybrid-rrf.d4.q6 — ordering

**Prompt:** Order a repeatable investigation of a retrieval regression.

**Answer format:** Displayed option numbers in the correct sequence.

1. Measure Recall@k, first-word wait, and serving cost again.
2. Restore observed-rank fusion with a positive constant.
3. Inspect empty inputs, raw-score fusion, and constant k.
4. Reproduce the same query and inspect its candidates.

### hybrid-rrf.d4.q7 — matching

**Prompt:** Match each RRF failure to its corrective action.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Empty retrieval list
2. Constant k equals zero
3. Raw source scores added

**Right terms:**
1. Fuse by reciprocal-rank contributions
2. Add zero without inventing a rank
3. Use a positive value and retest

### hybrid-rrf.d4.q8 — mcq

**Prompt:** Why do parallel retrieval calls still affect both wait and cost?

**Answer format:** One displayed option number.

1. The faster call has no separate wait and no serving cost after requests run in parallel.
2. Retrieval time is excluded from the first generated word.
3. Wait follows the slower call, while both calls consume resources.

### hybrid-rrf.d4.q9 — mcq

**Prompt:** A second retrieval call leaves Recall@k unchanged but raises wait. What follows?

**Answer format:** One displayed option number.

1. Drop the call unless another measured quality gain justifies its extra wait.
2. Keep the call because higher RRF scores prove better answers across the target set.
3. Keep the call because more retrieved documents will prevent unsupported answer claims.

### hybrid-rrf.d4.q10 — mcq

**Prompt:** Which directions are desirable for the four production measures?

**Answer format:** One displayed option number.

1. Higher Recall@k and Faithfulness; lower wait and cost.
2. Higher wait because two searches guarantee grounded answers.
3. Higher RRF scores because they certify relevance and budget fit.

## Level 5

### Teaching panels

**Compare retrieval methods on your data** — Build a labeled query set with exact identifiers and paraphrases from your domain. Compare keyword-only, vector-only, and fused rankings at the same k. Check where each method finds relevant chunks, and measure latency before choosing weights.

**Caption:** Compare the three rankings on the same labeled questions.

**Tune for observed failures** — If exact part numbers are missed, test stronger keyword contribution. If paraphrases are missed, test stronger vector contribution. Keep a held-out set of labeled queries so a weight change that fixes one example does not quietly degrade the rest.

**Caption:** Choose weights from measured failures, then confirm them on held-out queries.

### Scenarios and questions

### hybrid-rrf.d5.s1 — scenario

**Prompt:** A vendor’s default weights underperform on labeled catalog and support queries.

**Answer format:** One displayed option number.

**Situation:** On 200 labeled queries, a 50/50 default loses to keyword-only for product codes and to meaning-only for paraphrased support requests. The team needs evidence for a production mix.

**Input artifact:** Evaluation set: 200 labeled queries: product codes and support paraphrases.

1. Evaluate only generated queries copied from document titles.
2. Ship the vendor default because its 50/50 weights are widely used across production systems.
3. Score keyword-only, meaning-only, and hybrid on the same labeled set.

### hybrid-rrf.d5.s2 — scenario

**Prompt:** One static mix struggles with exact product codes and support paraphrases.

**Answer format:** One displayed option number.

**Situation:** Catalog queries depend on exact SKU matches, while support users describe policies in varied language. Product asks for a single production setting and a reason for the chosen weights.

**Input artifact:** Query workload: Labeled SKUs and paraphrased support requests.

1. Use only semantic retrieval because it handles both query types.
2. Use equal weights because two retrieval methods should vote equally across this mixed workload.
3. Evaluate weight candidates across both query types, then freeze the winner.

### hybrid-rrf.d5.s3 — scenario

**Prompt:** A new product line changes query traffic and last quarter’s weights lose recall.

**Answer format:** One displayed option number.

**Situation:** New SKUs and help documents have entered the corpus. Recall@k declines while wait and cost stay stable. Operations proposes freezing the old mix to keep the dashboard unchanged.

**Input artifact:** Current evaluation: New catalog line; lower Recall@k; unchanged wait and cost.

1. Retain the previous equal-weight mix because it worked last quarter.
2. Evaluate only queries copied from the new document titles.
3. Label fresh queries and re-evaluate the mix before changing weights.

### hybrid-rrf.d5.q1 — mcq

**Prompt:** How should you treat a vendor’s default hybrid weights?

**Answer format:** One displayed option number.

1. Keep them because two retrieval methods require equal weights.
2. Ship them as proof that the corpus is already optimized for every query type.
3. Use them as a starting point, then evaluate labeled target queries.

### hybrid-rrf.d5.q2 — mcq

**Prompt:** What should you compare before changing hybrid weights?

**Answer format:** One displayed option number.

1. A fused mix against synthetic queries copied from documents.
2. Keyword-only, meaning-only, and fused retrieval on one labeled set.
3. Use the vendor 50/50 default without comparing labeled target queries.

### hybrid-rrf.d5.q3 — mcq

**Prompt:** Labeled product-code queries show BM25 outperforming semantic retrieval. What weight change fits?

**Answer format:** One displayed option number.

1. Set equal weights because both methods need identical influence.
2. Increase semantic weight because embeddings guarantee exact code matches.
3. Increase BM25 weight while retaining meaning-based candidates.

### hybrid-rrf.d5.q4 — mcq

**Prompt:** Labeled support queries show meaning retrieval outperforming BM25 on paraphrases. What fits?

**Answer format:** One displayed option number.

1. Set equal weights because query-specific differences average out.
2. Increase BM25 weight because paraphrases must repeat source terms.
3. Increase meaning weight while preserving keyword coverage.

### hybrid-rrf.d5.q5 — multi

**Prompt:** Pick TWO sound operating habits for a production retrieval mix.

**Answer format:** All correct displayed option numbers, comma separated.

1. Tune weights on queries copied verbatim from indexed documents.
2. Refresh labels when the corpus or query distribution changes.
3. Freeze weights until a measured change justifies retuning.
4. Keep the vendor 50/50 mix after labeled results decline.

### hybrid-rrf.d5.q6 — ordering

**Prompt:** Order a measured production weight change.

**Answer format:** Displayed option numbers in the correct sequence.

1. Label representative queries from the target workload.
2. Score keyword-only, meaning-only, and candidate fused settings.
3. Deploy the selected mix and freeze its version.
4. Compare retrieval quality, first-word wait, and serving cost.

### hybrid-rrf.d5.q7 — matching

**Prompt:** Match each production decision to its role.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Labeled target queries
2. Weight freeze
3. Vendor default

**Right terms:**
1. Stable behavior until measured retuning
2. Evidence about this workload’s retrieval quality
3. Starting hypothesis for local evaluation

### hybrid-rrf.d5.q8 — mcq

**Prompt:** The corpus and query mix change. What should happen before retuning weights?

**Answer format:** One displayed option number.

1. Label fresh representative queries and evaluate the candidate mixes.
2. Keep the prior equal-weight mix because last quarter was stable.
3. Test only queries copied from the new document titles, then keep the current mix.

### hybrid-rrf.d5.q9 — mcq

**Prompt:** Why include wait and cost when evaluating a hybrid mix?

**Answer format:** One displayed option number.

1. Only the slower retrieval call contributes to serving cost.
2. Two retrieval calls can improve coverage while increasing resource use.
3. A high fused score proves the answer is supported without checking its cited text.

### hybrid-rrf.d5.q10 — mcq

**Prompt:** Why measure a hybrid mix even when both retrieval methods are complementary?

**Answer format:** One displayed option number.

1. Poor weights or fusion settings can still hide relevant documents.
2. The highest RRF score certifies relevance and answer support.
3. Combining two methods guarantees higher recall on every workload without evaluation.
