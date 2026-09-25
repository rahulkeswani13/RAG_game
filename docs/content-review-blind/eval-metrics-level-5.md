# Eval metrics — blind review

World: `eval-metrics` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Set separate release gates** — A release gate is a measured condition a proposed change must meet. Require retrieval coverage and answer support to stay above chosen thresholds on the gold set. The 55% Recall@k and 60% Faithfulness meters are the current bot’s starting scores, not your grade. If either score falls, investigate before release even if their average stays flat.

**Caption:** Check each quality threshold before releasing the change.

**Canary and keep a rollback** — A canary release sends a small share of traffic to the new version first. Compare live errors, response time, and reviewed answer failures with the current version. Roll back if the new path degrades; a passing offline set does not cover every live query.

**Caption:** Start with a small traffic slice, monitor it, and be ready to roll back.

### Scenarios and questions

### eval-metrics.d5.s1 — scenario

**Prompt:** Recall@k falls below its gate just before the planned release.

**Answer format:** One displayed option number.

**Situation:** Faithfulness holds, but the proposed version misses required chunks on the reviewed set. The launch message is ready to post.

**Input artifact:** Release check: Recall@k failed its threshold; Faithfulness passed; launch is planned.

1. Ignore a small set of misses because most reviewed cases remain easy
2. Block release because the retrieval threshold failed on reviewed cases
3. Average the two scores and ship because Faithfulness stayed above threshold

### eval-metrics.d5.s2 — scenario

**Prompt:** Both gold scores hold, but the proposed version has not seen full traffic.

**Answer format:** One displayed option number.

**Situation:** The candidate passes its reviewed set. New requests may still expose gaps, and the team can watch sampled errors, response time, and cost during a small rollout.

**Input artifact:** Release plan: Gold checks pass; live behavior is not yet observed for this version.

1. Send the candidate to everyone because a passing set covers future requests
2. Release to a small share, monitor the signals, and keep rollback ready
3. Skip monitoring because positive user ratings replace a rollback plan

### eval-metrics.d5.s3 — scenario

**Prompt:** The release uses separate thresholds, and only one score fails.

**Answer format:** One displayed option number.

**Situation:** Faithfulness meets its target, but Recall@k is below its minimum. A single blended target would allow the candidate through.

**Input artifact:** Gate report: Recall@k below minimum; Faithfulness meets target; blended average passes.

1. Excuse the misses because the common questions passed the review set
2. Use the blended average because it passes the combined target
3. Fail the candidate on Recall@k even though Faithfulness passes

### eval-metrics.d5.q1 — mcq

**Prompt:** A release gate is…

**Answer format:** One displayed option number.

1. An approval from positive ratings after the change ships.
2. A blended score that can pass when one required job fails.
3. A measured condition a candidate must meet before promotion.

### eval-metrics.d5.q2 — mcq

**Prompt:** Why set separate thresholds for Recall@k and Faithfulness?

**Answer format:** One displayed option number.

1. Each quality job can fail independently and needs its own minimum.
2. One passing average makes both thresholds unnecessary.
3. A high Faithfulness score proves retrieval found every needed chunk.

### eval-metrics.d5.q3 — mcq

**Prompt:** Gold checks pass. What is a safer next rollout step?

**Answer format:** One displayed option number.

1. Skip monitoring because a high rating replaces a rollback plan.
2. Send the candidate to a small share and watch production signals.
3. Send it to everyone because labeled cases cover unseen requests.

### eval-metrics.d5.q4 — mcq

**Prompt:** Why keep rollback available during a canary?

**Answer format:** One displayed option number.

1. Live behavior may regress even after a passing offline run.
2. Positive ratings guarantee every claim has source support.
3. A gold set proves no future request can fail.

### eval-metrics.d5.q5 — multi

**Prompt:** Pick TWO requirements for a safe release gate.

**Answer format:** All correct displayed option numbers, comma separated.

1. Positive ratings replace review of production failures.
2. Recall@k and Faithfulness each meet their own threshold.
3. A blended average passes even if one threshold fails.
4. A canary rollout has monitoring and rollback ready.

### eval-metrics.d5.q6 — ordering

**Prompt:** Put a gated change in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Block it if either threshold fails
2. Monitor signals and roll back if quality drops
3. Canary a passing candidate to a small share
4. Run the candidate on the reviewed gold set

### eval-metrics.d5.q7 — matching

**Prompt:** Match the result to the action.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k misses its threshold
2. Both gold scores pass
3. Live quality declines

**Right terms:**
1. Roll back the candidate
2. Canary a small share
3. Block promotion

### eval-metrics.d5.q8 — mcq

**Prompt:** Recall@k misses its gate while Faithfulness passes. What should happen?

**Answer format:** One displayed option number.

1. Block promotion because one required quality condition failed.
2. Average the scores and release if the combined value passes.
3. Trust positive ratings because they outweigh the retrieval miss.

### eval-metrics.d5.q9 — mcq

**Prompt:** The bot starts at Recall@k 55% and Faithfulness 60%. These values are…

**Answer format:** One displayed option number.

1. A combined passing score that proves release readiness.
2. Proof the gold set covers every difficult query type.
3. The current bot’s starting scores, not the player’s grade.

### eval-metrics.d5.q10 — mcq

**Prompt:** A release gate should…

**Answer format:** One displayed option number.

1. Average both scores and rely on ratings after full release.
2. Block a failed threshold, then canary a pass and monitor it.
3. Replace the failed threshold with positive user ratings.
