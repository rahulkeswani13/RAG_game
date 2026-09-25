# Faithfulness — blind review

World: `faithfulness` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Check every factual claim** — A faithful answer makes factual claims supported by source text supplied to generation. If that text says refunds are available within 30 days, the answer can state that limit. It cannot add an unsupported courtesy credit just because the claim sounds plausible.

**Caption:** The text supplied to generation must support each factual claim.

**Support and relevance are different** — A claim can be supported by a source yet fail to answer the user’s question. For a refund-window question, warehouse hours may be true in the same document but irrelevant. Check both source support and whether the answer addresses the request.

**Caption:** A supported answer must also address the question.

### Scenarios and questions

### faithfulness.d1.s1 — scenario

**Prompt:** The answer adds a 14-day courtesy credit absent from the retrieved policy.

**Answer format:** One displayed option number.

**Situation:** The user asks about the return window and a possible credit. Retrieval supplied the policy: returns are allowed within 30 days. The answer adds a 14-day courtesy credit that the policy does not mention.

**Input artifact:** Answer and context: Supplied policy: 30-day return window, no stated credit. Answer: 30 days plus a 14-day credit.

1. Keep the credit because a plausible offer may help the customer even when the policy is silent.
2. State the policy’s 30-day window and omit the credit.
3. Include the credit while another search looks for support.

### faithfulness.d1.s2 — scenario

**Prompt:** The supplied context has a US return rule but no Canadian rule.

**Answer format:** One displayed option number.

**Situation:** The user asks about a return from Canada. Search returned a US policy only, yet the answer states a confident Canadian window.

**Input artifact:** Context: The retrieved policy covers US returns; it contains no Canadian rule.

1. Apply the US window because both policies cover one product.
2. Report that context has no Canadian rule, then stop.
3. Use the most likely Canadian rule from model training.

### faithfulness.d1.s3 — scenario

**Prompt:** A supported answer repeats warehouse hours but misses the return-window question.

**Answer format:** One displayed option number.

**Situation:** The user asks how long they have to return an item. Context states a 30-day window and lists warehouse hours. The answer repeats the hours instead.

**Input artifact:** Query and context: The query asks for the return window; context states 30 days and warehouse hours.

1. Repeat the warehouse hours because the policy supports them.
2. Use the supported 30-day limit because it answers the query.
3. State a five-day window because the user needs a direct answer.

### faithfulness.d1.q1 — mcq

**Prompt:** Which details may a grounded answer include?

**Answer format:** One displayed option number.

1. A policy detail inferred because it sounds consistent with the source
2. A likely fact from model training when context is silent
3. A factual claim stated or supported by supplied context

### faithfulness.d1.q2 — mcq

**Prompt:** The supplied context has no rule for the user’s question. What should the answer do?

**Answer format:** One displayed option number.

1. Use the model’s training data to supply the likely rule
2. Report the evidence gap and withhold the policy rule
3. Apply the US policy because both regions share one product

### faithfulness.d1.q3 — mcq

**Prompt:** Which supported answer still fails to address the user’s question?

**Answer format:** One displayed option number.

1. It restates the supported return window and answers the question directly
2. It uses the source’s defined term and keeps the return-window answer clear
3. It gives a supported detail unrelated to the requested return window

### faithfulness.d1.q4 — mcq

**Prompt:** Why withhold a plausible policy detail missing from context?

**Answer format:** One displayed option number.

1. Relevance does not make an unstated detail source-supported
2. A detail is safe when it completes the user’s request
3. Common policy practice is enough to support a likely rule

### faithfulness.d1.q5 — multi

**Prompt:** Select TWO checks for a factual answer.

**Answer format:** All correct displayed option numbers, comma separated.

1. Supplied context supports every factual claim
2. Confident wording makes a missing detail reliable
3. The claim matches what a common policy would say
4. The response addresses the user’s question

### faithfulness.d1.q6 — ordering

**Prompt:** A draft answer has one supported fact and one evidence gap. Put its claim checks in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Mark each listed claim as supported or unsupported
2. Read the draft answer and list its factual claims
3. Read the supplied evidence for those listed claims
4. Answer with supported facts and state any remaining gap

### faithfulness.d1.q7 — matching

**Prompt:** Match each answer symptom with its problem.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Policy credit absent from context
2. Canada question, US policy only
3. Supported warehouse hours, return-window question

**Right terms:**
1. Unsupported extra
2. Supported detail misses the question
3. State the evidence gap

### faithfulness.d1.q8 — mcq

**Prompt:** What does retrieving more context establish about a claim already written?

**Answer format:** One displayed option number.

1. A larger result set makes an unsourced claim safe to keep
2. Any matching result supports every existing claim in the answer
3. Nothing by itself; supplied text must support the written claim

### faithfulness.d1.q9 — mcq

**Prompt:** What is the rule for factual claims in a grounded answer?

**Answer format:** One displayed option number.

1. Use training knowledge when no source addresses the question
2. Infer details when policy sounds consistent with the request
3. Use supported claims or report that evidence is missing

### faithfulness.d1.q10 — mcq

**Prompt:** What must be true before sending a factual answer?

**Answer format:** One displayed option number.

1. Extra policy detail makes the answer more complete and useful
2. The model can rely on likely facts absent from supplied context
3. Supplied context supports every factual claim in the answer
