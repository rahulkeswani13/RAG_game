# Faithfulness — blind review

World: `faithfulness` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Stop when evidence is missing** — A cite-or-stop guard refuses a factual answer when retrieval provides no supporting passage. When passages are present, require citations that resolve and support their claims. A high judge score cannot substitute for a missing or unrelated source.

**Caption:** Missing evidence means decline the unsupported claim.

**Layer checks at answer time** — Check citation identifiers and cited passages for every answer, then sample model-based support judgments on selected cases. Block or revise answers when a check finds an unsupported claim. Track false positives and false negatives so the guard remains useful.

**Caption:** Check citations on every answer and sample deeper support reviews.

### Scenarios and questions

### faithfulness.d5.s1 — scenario

**Prompt:** The judge score is 0.94, but the answer has no citations.

**Answer format:** One displayed option number.

**Situation:** The answer makes factual policy claims and has no source references. A high evaluator score cannot show which supplied passage supports each claim.

**Input artifact:** Answer check: Judge score 0.94; no claim-level citations are present.

1. Ship on the score and add citations after a user asks.
2. Block the answer until claims have supporting citations.
3. Raise the score threshold and keep citation checks disabled.

### faithfulness.d5.s2 — scenario

**Prompt:** Empty context still produces a confident policy answer.

**Answer format:** One displayed option number.

**Situation:** The generator has no policy passage but continues to state a return window. The answer-time path has no rule for withholding unsupported claims.

**Input artifact:** Supplied context: No policy passage reached the model; the answer states a return window.

1. Let a nightly evaluator flag the claim after it ships.
2. Add cautious wording to the return-window guess without checking a source.
3. Block the policy claim and return a clear evidence gap.

### faithfulness.d5.s3 — scenario

**Prompt:** Design low-cost checks for every answer and deeper review for risky cases.

**Answer format:** One displayed option number.

**Situation:** Full model judging exceeded the wait budget. Citation identifiers can be checked cheaply; semantic support review costs more and matters most on high-risk policy answers.

**Input artifact:** Guard requirements: Resolve citation IDs on every answer; sample deeper claim-support review on risky cases.

1. Check citation IDs on every answer; sample judges on risky cases.
2. Disable both checks and ask reviewers to catch policy errors.
3. Judge every answer and remove the inexpensive reference check because the judge score covers both.

### faithfulness.d5.q1 — mcq

**Prompt:** What does an answer-time guard do?

**Answer format:** One displayed option number.

1. Blocks unsupported claims or returns an evidence gap
2. Reports quality after unsupported claims have shipped
3. Asks the generator to sound cautious without checking sources

### faithfulness.d5.q2 — mcq

**Prompt:** No policy passage reaches generation. What should the guard do?

**Answer format:** One displayed option number.

1. Use training knowledge to fill in the likely policy
2. Raise the judge threshold and ship only a high score
3. Withhold the factual rule and report the missing evidence

### faithfulness.d5.q3 — mcq

**Prompt:** The judge score is 0.94, but no claim has a citation. What should happen?

**Answer format:** One displayed option number.

1. Pass because retrieval returned relevant passages, even though none is cited
2. Pass once the score clears the chosen threshold
3. Block until claims have traceable support

### faithfulness.d5.q4 — mcq

**Prompt:** Which inexpensive check can run on each answer?

**Answer format:** One displayed option number.

1. Ask a large model to judge every claim on all traffic
2. Verify citation IDs resolve to context supplied to generation
3. Check whether sentences resemble the source wording

### faithfulness.d5.q5 — multi

**Prompt:** Select TWO layers for a practical answer guard.

**Answer format:** All correct displayed option numbers, comma separated.

1. Withhold factual claims when no supporting source is supplied
2. Pass answers whenever a judge score clears its threshold
3. Require factual claims to carry valid source references
4. Add one bibliography entry for the answer without linking it to individual claims

### faithfulness.d5.q6 — ordering

**Prompt:** Put the answer-time guard layers in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Block or revise when a required check fails
2. Verify citation IDs resolve to supplied context
3. Sample judge review for selected risky cases
4. Write claims supported by context or report a gap

### faithfulness.d5.q7 — matching

**Prompt:** Match each answer risk with the guard that addresses it.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Citation ID is absent from supplied context
2. No relevant context reached generation
3. Judge score is high but unchecked

**Right terms:**
1. Return the evidence gap
2. Block or revise the answer
3. Review it against cited evidence

### faithfulness.d5.q8 — mcq

**Prompt:** Why must a guard act before the answer is sent?

**Answer format:** One displayed option number.

1. A later evaluator cannot prevent users from seeing the claim
2. Send the answer and let a later judge score flag unsupported claims
3. Send a fluent draft while citation review runs after delivery

### faithfulness.d5.q9 — mcq

**Prompt:** The map shows 55% Recall@k and 60% Faithfulness. These are…

**Answer format:** One displayed option number.

1. Proof that the answer-time guard already works
2. A learner target that must be reached to clear the level
3. The current bot’s baseline scores, not your grade

### faithfulness.d5.q10 — mcq

**Prompt:** Which design best combines the guard layers taught here?

**Answer format:** One displayed option number.

1. Ship high judge scores and attach citations when requested
2. Replace source checks with a larger generation model
3. Report evidence gaps, validate citations, and review risky claims
