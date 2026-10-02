# Production RAG — blind review

World: `production` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Control cost without dropping safeguards** — A cost budget sets an acceptable serving expense for a request or period. Trim unnecessary retrieval calls, excess context, or broad model-based judging first. Keep freshness, access filters, and release checks; a cheaper unsupported or leaked answer is still a failure.

**Caption:** Reduce optional work while preserving quality and access checks.

**Cache only a valid match** — A cache stores a previous result for reuse. Reuse can save time and cost, but the key must distinguish the query, source version, and caller access where those change the answer. Measure latency and cost alongside answer quality; reject a cheap near match to the wrong policy.

**Caption:** A reused answer must match the request, source version, and caller scope.

### Scenarios and questions

### production.d4.s1 — scenario

**Prompt:** Serving cost doubled after duplicate retrieval calls and full-time model judging were enabled.

**Answer format:** One displayed option number.

**Situation:** Response time starts at 0.9 seconds and cost at $1.00 per thousand requests. Required access checks still work.

**Input artifact:** Serving budget: Duplicate calls and full-time judging raised cost without improving the labeled results.

1. Skip release replay so the cheaper setup ships today
2. Cut duplicate calls, sample judging, keep required checks
3. Disable caller filtering whenever the cost cap is reached

### production.d4.s2 — scenario

**Prompt:** A cached answer for one query returns an older policy to a different caller.

**Answer format:** One displayed option number.

**Situation:** The cache reuses the response without checking the exact query, current source version, or caller access scope.

**Input artifact:** Cache match: Cached response reuse ignores query identity, source version, and caller access.

1. Key reuse by exact query, source version, and caller access
2. Key by query and source while sharing across callers
3. Key by source and caller while ignoring the exact query

### production.d4.s3 — scenario

**Prompt:** A monthly cost cap is reached, and a cheaper model has not passed replay.

**Answer format:** One displayed option number.

**Situation:** The team wants to skip release checks and delay source updates to bring the bill down.

**Input artifact:** Budget response: The cap is reached; the cheaper model has not passed replay or a live trial.

1. Ship the cheaper model to everyone without replay
2. Pause source updates until the monthly bill resets
3. Cut optional work, replay the model, then trial a small slice

### production.d4.q1 — mcq

**Prompt:** A production cost budget should…

**Answer format:** One displayed option number.

1. Disable caller filters whenever spend reaches the target
2. Pause source updates when indexing costs rise
3. Limit serving spend while keeping required safeguards

### production.d4.q2 — mcq

**Prompt:** Dropping the caller’s ACL filter to save time fails because…

**Answer format:** One displayed option number.

1. A prompt can remove restricted evidence after generation
2. Access filters are optional when response time is high
3. Lower cost does not authorize restricted content

### production.d4.q3 — mcq

**Prompt:** Which cache key preserves valid reuse when requests can change?

**Answer format:** One displayed option number.

1. Include query, source version, and caller access scope
2. Ignore source changes whenever the query text is the same
3. Share a response across callers with different access

### production.d4.q4 — mcq

**Prompt:** When cost reaches its cap, the team may cut…

**Answer format:** One displayed option number.

1. Duplicate retrieval calls and full-time model judging
2. Replay and canary checks for a cheaper release
3. The caller’s retrieval filter and current source updates

### production.d4.q5 — multi

**Prompt:** Pick TWO values a serving budget should name.

**Answer format:** All correct displayed option numbers, comma separated.

1. Maximum response time for a request
2. Serving spend allowed for the billing period
3. Whether changed sources can wait until next month
4. Which caller access rule may be skipped under pressure

### production.d4.q6 — ordering

**Prompt:** Order the response to a serving-cost cap.

**Answer format:** Displayed option numbers in the correct sequence.

1. Cut optional duplicate calls
2. Recheck release and safety gates
3. Keep retrieval and freshness checks active
4. Compare current cost and response time

### production.d4.q7 — matching

**Prompt:** Match each serving change to whether it preserves required checks.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Caller access filter
2. Timely source update
3. Duplicate retrieval calls

**Right terms:**
1. Keep active to meet freshness target
2. May reduce to cut optional spend
3. Keep active as a required check

### production.d4.q8 — mcq

**Prompt:** The 0.9-second and $1.00 starting meters describe…

**Answer format:** One displayed option number.

1. Proof that this month’s serving budget is complete
2. A required player score for clearing the level
3. The bot’s current response time and spend, not your grade

### production.d4.q9 — mcq

**Prompt:** A cheaper model cannot go to full traffic before replay because…

**Answer format:** One displayed option number.

1. Its changed answers still need replay and a live trial
2. A cheaper model is exempt from response monitoring
3. The monthly cap replaces the release gate

### production.d4.q10 — mcq

**Prompt:** A cache hit is safe to reuse when…

**Answer format:** One displayed option number.

1. The query matches even though the source version changed
2. The query, source version, and caller access still match
3. The source matches while caller access is ignored
