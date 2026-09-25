# Eval metrics — blind review

World: `eval-metrics` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Check retrieval and answer support** — Evaluation compares what a RAG system did with an expected result. For one question, check whether retrieval returned the needed source chunk and whether the answer’s claims are supported by the chunks supplied. Record these as separate outcomes.

**Caption:** Check evidence found and claims supported as separate results.

**A single score hides the failure** — An overall quality number can conceal a retrieval miss or an unsupported answer. Keep the two checks visible for each question so you know whether to improve search or generation. Use source text and expected answers, not memory of how the bot felt.

**Caption:** A retrieval miss and an unsupported claim need different fixes.

### Scenarios and questions

### eval-metrics.d1.s1 — scenario

**Prompt:** One quality score hides a missed source and an unsupported claim.

**Answer format:** One displayed option number.

**Situation:** The candidate misses the refund-cap chunk, then states a cap that no retrieved text supports. Its single 72% score still appears acceptable.

**Input artifact:** Candidate run: The required refund chunk is absent; one answer claim has no support.

1. Add the required chunk, then measure retrieval and claim support separately
2. Polish the answer wording and assume the missing chunk matters less
3. Average both checks into one dashboard score and release based on that single result

### eval-metrics.d1.s2 — scenario

**Prompt:** Reviewers prefer the candidate, but its answers still miss an exception.

**Answer format:** One displayed option number.

**Situation:** Three teammates like the new tone. The known exception chunk is absent from several answers, and no one compared the versions against expected results.

**Input artifact:** Review sample: Three positive tone ratings; no retrieval or support checks.

1. Compare both versions with expected evidence and claims for each question
2. Ship because reviewer preferences are the clearest quality evidence
3. Keep one overall score and raise its threshold to reduce disagreement

### eval-metrics.d1.s3 — scenario

**Prompt:** The answer follows its sources, but retrieval missed the required rule.

**Answer format:** One displayed option number.

**Situation:** Every generated claim matches the supplied chunks. The refund exception is absent from those chunks, yet the team marks the whole run as successful.

**Input artifact:** Answer sample: Claims match supplied text; required refund exception is missing.

1. Count only answer support because retrieval is a separate component
2. Record the retrieval miss separately from the supported claims
3. Mark the whole run successful because every claim matches a chunk

### eval-metrics.d1.q1 — mcq

**Prompt:** Why score retrieval and claim support separately?

**Answer format:** One displayed option number.

1. Average them because both checks describe overall answer quality.
2. Keep two results visible so each failed step can be located.
3. Score answer fluency only because retrieval already returned chunks.

### eval-metrics.d1.q2 — mcq

**Prompt:** What does a fixed expected-results list make possible?

**Answer format:** One displayed option number.

1. Treat the latest generated answer as the expected correct result.
2. Ask reviewers which version felt clearer after seeing the outputs.
3. Compare each version on the same questions and expected evidence.

### eval-metrics.d1.q3 — mcq

**Prompt:** Retrieval misses a needed chunk, but the answer matches supplied text. What failed?

**Answer format:** One displayed option number.

1. Retrieval failed; record answer support as a separate result.
2. The full run passed because the supplied text was followed.
3. Answer support failed because retrieval omitted a different chunk.

### eval-metrics.d1.q4 — mcq

**Prompt:** Why should a team score before accepting a change?

**Answer format:** One displayed option number.

1. A repeatable check can reveal a regression before wider use.
2. A polished answer proves every generated claim has source support.
3. A positive teammate rating guarantees the expected evidence arrived.

### eval-metrics.d1.q5 — multi

**Prompt:** Pick TWO checks to record for each answer.

**Answer format:** All correct displayed option numbers, comma separated.

1. Whether each generated claim is supported by supplied text.
2. Whether the required source chunk was retrieved.
3. Whether teammates preferred the answer tone.
4. Whether one blended score could hide a failed check.

### eval-metrics.d1.q6 — ordering

**Prompt:** Put scoring in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Choose which step needs repair
2. Check whether claims have support
3. Check whether required chunks arrived
4. Open the fixed expected results

### eval-metrics.d1.q7 — matching

**Prompt:** Match the failure to the job.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Required chunk was missing
2. One overall score only
3. Claim lacked source support

**Right terms:**
1. Retrieval check failed
2. Separate failures are hidden
3. Answer-support check failed

### eval-metrics.d1.q8 — mcq

**Prompt:** What makes a quality result useful to an engineer?

**Answer format:** One displayed option number.

1. It ranks answer style without showing expected evidence or claims.
2. It ties each measured outcome to a step the team can investigate.
3. It compresses every outcome into one score for a status display.

### eval-metrics.d1.q9 — mcq

**Prompt:** A candidate changes retrieval. How should the team compare it?

**Answer format:** One displayed option number.

1. Run the old and new versions on the same expected examples.
2. Change each version to easier examples so its score stays stable.
3. Choose the version with the friendlier answer on one sample.

### eval-metrics.d1.q10 — mcq

**Prompt:** Scoring the two RAG jobs means checking…

**Answer format:** One displayed option number.

1. Whether retrieval ran and the response stayed below its time limit.
2. Whether the answer sounds confident and uses familiar terminology.
3. Whether needed evidence arrived and whether claims use that evidence.
