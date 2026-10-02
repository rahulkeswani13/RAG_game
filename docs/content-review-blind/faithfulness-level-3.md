# Faithfulness — blind review

World: `faithfulness` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Two forms of unsupported output** — A hallucination here is a factual claim without support in the text actually supplied to the model. It may contradict that text or add a detail the text never states. A true fact from elsewhere is still unsupported in this response. A claim can also be supported by a source that is stale or wrong; support does not prove real-world correctness.

**Caption:** Contradicted and absent claims both fail source support.

**Separate retrieval from claim support** — Recall@k measures whether relevant evidence was retrieved. Faithfulness asks whether each generated claim is supported by the text supplied to generation. If the needed source was not retrieved, diagnose retrieval; if retrieved but left out of the prompt, diagnose source selection. A faithful answer can still be wrong when its source is stale or fail to answer the question.

**Caption:** Evidence coverage, claim support, and answering the question are distinct checks.

### Scenarios and questions

### faithfulness.d3.s1 — scenario

**Prompt:** The supplied policy says 30 days; the answer says 14.

**Answer format:** One displayed option number.

**Situation:** Search returned the relevant policy passage. It states a 30-day window, but the answer says 14 days and cites that same passage.

**Input artifact:** Answer and context: Supplied policy: 30-day return window. Answer: 14 days.

1. Classify it as a support failure; the relevant passage arrived.
2. Classify it as missing evidence and retrieve the policy again.
3. Treat high Recall@k as enough to pass the answer despite the conflicting claim.

### faithfulness.d3.s2 — scenario

**Prompt:** The answer adds a quotation absent from all supplied context.

**Answer format:** One displayed option number.

**Situation:** The answer includes a regulator quotation that may be accurate elsewhere, but no retrieved passage or supplied context contains it.

**Input artifact:** Answer and context: The quotation appears in the answer and in none of the supplied passages.

1. Remove it until a supporting source reaches the supplied context.
2. Keep it if a public search confirms the wording later.
3. Raise retrieval depth and assume the existing answer is supported.

### faithfulness.d3.s3 — scenario

**Prompt:** The answer matches an archived policy that the review marks outdated.

**Answer format:** One displayed option number.

**Situation:** The model received an archived policy stating a 30-day return window. The review packet shows the current policy is 14 days, but that update was not supplied. The answer repeats 30 days.

**Input artifact:** Source status: Supplied archived policy: 30 days. Current approved policy: 14 days.

1. Ship 30 days because a real passage supports that number.
2. Treat the claim as context-supported but stale; retrieve current policy.
3. Mark Faithfulness low only because the supplied source is outdated.

### faithfulness.d3.q1 — mcq

**Prompt:** A contradiction hallucination is…

**Answer format:** One displayed option number.

1. A supported claim that does not address the user’s question
2. A relevant source that search did not return
3. A generated claim that conflicts with supplied source text

### faithfulness.d3.q2 — mcq

**Prompt:** An unsupported hallucination is…

**Answer format:** One displayed option number.

1. A relevant source omitted before it reached the model
2. A generated factual claim absent from supplied context
3. A claim that restates evidence the model received

### faithfulness.d3.q3 — mcq

**Prompt:** Relevant evidence is missing from the context sent to generation. What should you inspect?

**Answer format:** One displayed option number.

1. Check whether search missed it or assembly left it out
2. Check whether the generator paraphrased the source too closely
3. Use the retrieval score as Faithfulness’s threshold

### faithfulness.d3.q4 — mcq

**Prompt:** A factually correct sentence still fails Faithfulness when…

**Answer format:** One displayed option number.

1. A reviewer recognizes the fact from another source
2. The answer includes a citation marker after the sentence
3. The supplied context does not support the sentence

### faithfulness.d3.q5 — multi

**Prompt:** Select TWO unsupported-output patterns named at this level.

**Answer format:** All correct displayed option numbers, comma separated.

1. The answer contradicts a passage it received
2. The answer paraphrases a supplied claim without changing its meaning
3. The answer adds a claim no supplied passage states
4. The answer is supported but misses the user’s question

### faithfulness.d3.q6 — ordering

**Prompt:** Trace an incorrect claim through the evidence path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Compare the claim with the source supplied to generation
2. Check whether search returned the required source
3. Assign the failure stage from the observations
4. Check whether assembly put that source in the final context

### faithfulness.d3.q7 — matching

**Prompt:** Match Recall@k, Faithfulness, and source currency to the question each answers.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k
2. Faithfulness
3. Outdated source

**Right terms:**
1. Do claims follow supplied context?
2. Did search return relevant evidence?
3. Can support a claim that is factually wrong

### faithfulness.d3.q8 — mcq

**Prompt:** Calling every poor answer a hallucination hides…

**Answer format:** One displayed option number.

1. Whether the answer reused the source’s exact wording
2. Whether any footnote appeared beside the sentence
3. Whether retrieval, assembly, support, or relevance failed

### faithfulness.d3.q9 — mcq

**Prompt:** Faithfulness does not measure…

**Answer format:** One displayed option number.

1. Whether claims follow from supplied context
2. Whether a generated claim contradicts its evidence
3. Whether the answer addresses the user’s question

### faithfulness.d3.q10 — mcq

**Prompt:** Hallucination in this world means…

**Answer format:** One displayed option number.

1. A supported answer that the user finds incomplete or irrelevant
2. A needed source that search did not return
3. A generated claim that contradicts or exceeds supplied evidence

### faithfulness.d3.q12 — hunt

**Prompt:** Three claims are compared with supplied context. Select the unsupported one.

**Answer format:** One displayed option number.

**Context:** The product launched in 2013. / The Pro plan includes priority support. / Refunds process in 5 business days after warehouse arrival.

1. Pro includes a dedicated success manager.
2. Pro includes priority support.
3. The product launched in 2013.

### faithfulness.d3.q13 — judge

**Prompt:** Compare two answers with the same supplied policy context. Which is supported?

**Answer format:** A or B.

**Context:** The return policy states refunds process within 5 business days after the return arrives at the warehouse.

1. B: Refunds process within 5 business days and include a courtesy store credit.
2. A: Refunds process within 5 business days after the return reaches the warehouse.
