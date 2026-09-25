# Faithfulness — blind review

World: `faithfulness` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Use a judge with the source text** — A judge model is a second model that checks each answer claim against the text supplied to generation. Give it the claim and source passage, then compare a sample of verdicts with human review of the same evidence. Position bias means answer order changes its verdict; fluency bias means polished unsupported prose gets credit. A confident score is not proof of support.

**Caption:** Claim plus source text go to the judge; humans check a sample.

**Budget and check the judge** — RAGAS (Retrieval Augmented Generation Assessment) is a published framework with separate measures for retrieved context and faithful generation. A model-based support check adds latency and cost. Sample its judgments, review errors, and measure the extra work before relying on its score.

**Caption:** Use claim-level checks and validate the judge against reviewed examples.

### Scenarios and questions

### faithfulness.d4.s1 — scenario

**Prompt:** A model evaluator approves fluent answers with unsupported policy details.

**Answer format:** One displayed option number.

**Situation:** The evaluator gives high scores to polished answers, including an invented credit. Its prompt contains neither the retrieved policy nor a claim-support rubric.

**Input artifact:** Evaluator input: High scores; no source text or claim-support instructions were supplied.

1. Provide the retrieved policy and ask for support per claim.
2. Trust its score because a larger model reviewed the answer.
3. Score every live answer for helpful tone and use that result.

### faithfulness.d4.s2 — scenario

**Prompt:** The evaluator changes its preferred answer when option order flips.

**Answer format:** One displayed option number.

**Situation:** Two answers use the same policy evidence. Swapping their A/B positions reverses the evaluator’s verdict, so list position may be driving the result.

**Input artifact:** Pairwise evaluation: The preferred answer changes when A and B positions are swapped.

1. Evaluate both answer orders and flag verdicts that flip.
2. Remove the source passages so order has less influence.
3. Keep one fixed order and accept the evaluator’s winner because both candidates use the same evidence.

### faithfulness.d4.s3 — scenario

**Prompt:** Judging every request doubled response time and serving cost.

**Answer format:** One displayed option number.

**Situation:** The judge adds a model call to every request, while reviewed samples show no quality gain for routine cases. With the judge on, the bot takes 1.8 seconds and costs $2.00 per 1,000 requests, double the prior baseline.

**Input artifact:** Serving measurements: Current bot with judge: 1.8 seconds and $2.00 per 1,000 requests; prior baseline: 0.9 seconds and $1.00.

1. Turn off citation checks and rely on sampled judgments alone.
2. Keep judging every request because its score looks consistent.
3. Check citation IDs on every answer and sample claim support with the judge.

### faithfulness.d4.q1 — mcq

**Prompt:** A model-based judge for Faithfulness is…

**Answer format:** One displayed option number.

1. A second model comparing answer claims with supplied context
2. A dashboard reporting a score without claim-level evidence
3. The answer model rating its draft without seeing context

### faithfulness.d4.q2 — mcq

**Prompt:** A useful judge prompt must include…

**Answer format:** One displayed option number.

1. A request for one overall helpfulness score
2. Supplied context and a rubric asking for claim support
3. Only the user question so judging uses fewer tokens

### faithfulness.d4.q3 — mcq

**Prompt:** Position bias means the judge…

**Answer format:** One displayed option number.

1. Favors whichever answer appears first despite identical evidence
2. Measures retrieval coverage instead of claim support
3. Treats fluent unsupported claims as source-supported

### faithfulness.d4.q4 — mcq

**Prompt:** A judge rewards an answer for relevance. Why is that not a Faithfulness result?

**Answer format:** One displayed option number.

1. Relevance does not show that supplied context supports each claim
2. A relevant answer necessarily cites every source passage
3. A relevance score measures whether search found all evidence

### faithfulness.d4.q5 — multi

**Prompt:** Select TWO output biases that can distort a judge’s source-support verdict.

**Answer format:** All correct displayed option numbers, comma separated.

1. It rewards fluent detail without checking source support
2. Its extra model call adds no latency or serving cost
3. It prefers whichever answer appears first
4. It is accepted without checking against reviewed examples

### faithfulness.d4.q6 — ordering

**Prompt:** Put a model-based support evaluation in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Review the judge’s support verdicts
2. Provide the supplied context to the judge
3. Swap answer order when comparing candidates
4. Ask for a support decision for each claim

### faithfulness.d4.q7 — matching

**Prompt:** Match each judge failure with a mitigation.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Judge calls double serving cost
2. Winner flips when positions swap
3. One score with no evidence trail

**Right terms:**
1. Sample after reviewed validation
2. Ask for support per claim
3. Evaluate both answer orders

### faithfulness.d4.q8 — mcq

**Prompt:** What do latency and cost on a judge path measure?

**Answer format:** One displayed option number.

1. Only generation time and cost because judging is offline
2. Bot response time and serving cost, including the judge call
3. A learner’s passing score and number of reviewed examples

### faithfulness.d4.q9 — mcq

**Prompt:** How can a judge’s support verdict be checked?

**Answer format:** One displayed option number.

1. Trust the judge’s confidence score for every verdict
2. Compare sample verdicts with human review of the same claims and sources
3. Review only answers whose wording already sounds convincing

### faithfulness.d4.q10 — mcq

**Prompt:** A high judge score is insufficient when…

**Answer format:** One displayed option number.

1. The supported answer uses a short sentence instead of a paragraph
2. The judge reviewed a measured sample rather than every answer
3. A required citation is missing or its passage does not support the claim

### faithfulness.d4.q11 — hunt

**Prompt:** The supplied context says the product launched in 2013. Select the claim that contradicts it.

**Answer format:** One displayed option number.

**Context:** The product launched in 2013. / Priority support is included on Pro. / Refunds take 5 business days.

1. The product launched in 2011.
2. Pro includes priority support.
3. The product launched in 2013.

### faithfulness.d4.q12 — judge

**Prompt:** The supplied context is empty. Which answer should the guard allow?

**Answer format:** A or B.

**Context:** No policy passage reached generation for this question.

1. A: I have no supplied policy evidence, so I cannot state a return window.
2. B: International returns are accepted within 14 days with a courtesy credit.
