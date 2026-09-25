# Eval metrics — blind review

World: `eval-metrics` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Watch unfamiliar live requests** — Online signals come from real use after release. Track retries, reports of wrong answers, and abandoned requests alongside sampled answer reviews. They can reveal query types missing from the gold set, but a signal alone does not identify the cause.

**Caption:** Live signals reveal possible failures to inspect and label.

**Track time and cost in production** — Measure response latency and per-request cost for the running system, including slow and failed requests. The 0.9-second and $1.00 starting meters are the current bot’s measured baseline, not your grade. Lower is better when answer quality holds. Review reported failures and add verified cases to the gold set.

**Caption:** Measure real response time and cost while expanding the labeled cases.

### Scenarios and questions

### eval-metrics.d4.s1 — scenario

**Prompt:** The gold set stays green while reports rise for a new product name.

**Answer format:** One displayed option number.

**Situation:** Customers retry questions about a product introduced after the set was labeled. Sampled answers often omit its policy chunk.

**Input artifact:** Production signals: Retries and support reports rise for a product absent from the gold set.

1. Sample those failures, verify their sources, then add labeled rows
2. Ignore reports because the existing gold set remains green
3. Treat every retry as a verified label without reading its answer

### eval-metrics.d4.s2 — scenario

**Prompt:** Positive ratings rise, but response time and request cost also rise.

**Answer format:** One displayed option number.

**Situation:** The candidate answers more politely, yet the measured response time reaches 2.8 seconds and per-request spend grows. Required evidence is still sometimes missing.

**Input artifact:** Serving sample: Ratings rose; response time is 2.8 s; cost increased; retrieval still misses.

1. Compare response time and cost alongside both quality checks
2. Trust positive ratings and omit review of slower, costlier cases
3. Ship on positive ratings because user preference captures answer quality

### eval-metrics.d4.s3 — scenario

**Prompt:** A sampled production trace shows a failure, but no one reviews it.

**Answer format:** One displayed option number.

**Situation:** The request was retried twice and then abandoned. The trace includes the question and retrieved chunks, but expected results have not been checked.

**Input artifact:** Sampled trace: Two retries, one abandonment, and retrieved chunks available for review.

1. Discard the trace because the gold set already passed its checks
2. Assign correct labels from the retry count without reading the trace
3. Have a reviewer inspect the trace and verify its expected results

### eval-metrics.d4.q1 — mcq

**Prompt:** Online signals come from…

**Answer format:** One displayed option number.

1. Observed behavior and reviewed samples from real use.
2. A guarantee that every production claim has source support.
3. The frozen labels from the gold set alone.

### eval-metrics.d4.q2 — mcq

**Prompt:** The gold set passes while reports rise for a new product. What follows?

**Answer format:** One displayed option number.

1. The narrow set covers new-product requests because its current score is green.
2. A few positive ratings prove that the new product is covered.
3. The set may not cover that product, so review and label its cases.

### eval-metrics.d4.q3 — mcq

**Prompt:** When measuring response latency, which scope should count?

**Answer format:** One displayed option number.

1. No retrieval time when parallel calls overlap in the request.
2. Only the time the language model spends generating tokens.
3. Elapsed time across retrieval, generation, and other serving steps.

### eval-metrics.d4.q4 — mcq

**Prompt:** Per-request cost should include…

**Answer format:** One displayed option number.

1. The serving work and model calls used to answer the request.
2. Only generation spend, excluding any added rewrite call.
3. No retrieval spend when two retrieval methods run in parallel.

### eval-metrics.d4.q5 — multi

**Prompt:** Pick TWO production signals that can point to failures.

**Answer format:** All correct displayed option numbers, comma separated.

1. Support reports about missing product information.
2. One unreviewed thumbs-up from an internal demo.
3. Repeated retries on similar questions.
4. A passing result on a narrow gold set.

### eval-metrics.d4.q6 — ordering

**Prompt:** Put a live miss back into scoring.

**Answer format:** Displayed option numbers in the correct sequence.

1. Add the reviewed question to the set
2. Sample the related production trace
3. Notice retries or reports rising
4. Verify expected chunks and claims

### eval-metrics.d4.q7 — matching

**Prompt:** Match the signal to what it can say.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Repeated retry
2. Cost per request
3. Response time in seconds

**Right terms:**
1. Latency; lower is better
2. Serving spend; lower is better
3. Behavioral signal to inspect

### eval-metrics.d4.q8 — mcq

**Prompt:** The meters show 0.9 seconds and $1.00 before selection. What do they label?

**Answer format:** One displayed option number.

1. An aggregate quality grade inferred from user thumbs.
2. LLM generation time only, with retrieval excluded.
3. The current bot’s response time and spend baseline.

### eval-metrics.d4.q9 — mcq

**Prompt:** Why inspect samples behind production ratings?

**Answer format:** One displayed option number.

1. A positive rating is a complete label for retrieval coverage.
2. A negative rating identifies the exact unsupported claim by itself.
3. Ratings can point to friction but do not verify sources or claims.

### eval-metrics.d4.q10 — mcq

**Prompt:** What can a retry rate say about a new release?

**Answer format:** One displayed option number.

1. Whether all unobserved users received a correct response.
2. How often requests were retried in the observed sample.
3. Whether every retried answer failed Faithfulness on the gold set.

### eval-metrics.d4.q11 — numeric

**Prompt:** The response-time target is 1.5 seconds; the measured time is 2.4 seconds. How many seconds above target is it?

**Answer format:** A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.

1. Enter a number (s).
