# Hybrid Search — blind review

World: `hybrid-rrf` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
