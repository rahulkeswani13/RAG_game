# Context engineering — blind review

World: `context-eng` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Fit evidence in the token budget** — A token budget is the input allowance within a model’s context window, which limits how many tokens it can receive. Reserve space for instructions, the query, and selected chunks; check the actual input before the call. If an app truncates excess text, it can remove needed evidence.

**Caption:** Inspect the final tokenized input so needed evidence fits.

**Measure the two failure points** — Recall@k checks whether relevant chunks arrived in retrieval. Then inspect whether context assembly kept them in the final prompt. Faithfulness checks whether generated claims are supported by the text the model received. Losing a chunk during assembly is a separate failure to diagnose.

**Caption:** Retrieved, included, and cited are separate checks.

### Scenarios and questions

### context-eng.d3.s1 — scenario

**Prompt:** The exception was retrieved but dropped before generation because the final prompt exceeded its token budget. What should change?

**Answer format:** One displayed option number.

**Situation:** Search returned the refund exception, but context assembly truncated the prompt before that chunk. The model then guesses a refund deadline not stated in the text it received.

**Input artifact:** Input stages: Retrieved results include the exception; the final prompt does not.

1. Increase top-k because the exception was not retrieved
2. Trim duplicates and unrelated chunks so the exception fits
3. Treat the omission itself as a Faithfulness failure

### context-eng.d3.s2 — scenario

**Prompt:** A long prompt buries needed evidence despite spare token capacity. What should the policy do?

**Answer format:** One displayed option number.

**Situation:** This request supplies sixty chunks, including forty-five duplicate or unrelated chunks around a needed warranty exception. The exception sits in the middle, and the model gives an unsupported term. Recall@k is unchanged.

**Input artifact:** Token budget: Sixty supplied chunks: fifteen useful, forty-five duplicate or unrelated; the exception is buried mid-input. The prompt fits the token limit.

1. Keep useful chunks, trim noise, then test the exception near an edge
2. Increase the token limit and keep the same unrelated context
3. Fill the available window with every retrieved chunk

### context-eng.d3.s3 — scenario

**Prompt:** Both plan chunks reach the final prompt, but the answer assigns Enterprise’s custom domain to Pro. What should be corrected?

**Answer format:** One displayed option number.

**Situation:** The query asks which features each plan includes. Retrieved chunks and the final prompt state Pro has priority support and Enterprise has a custom domain. The generated answer merges the two plans.

**Input artifact:** Supplied plan facts: Pro: priority support. Enterprise: custom domain. The answer attributes both to Pro.

1. Drop the Enterprise chunk to avoid conflicting plan details
2. Correct the plan attribution and check Faithfulness against each source
3. Raise top-k because the answer combined two plan details

### context-eng.d3.q1 — mcq

**Prompt:** A token budget is…

**Answer format:** One displayed option number.

1. A limit on the tokens sent in the model input
2. A target that every prompt should fill completely
3. The number of retrieved chunks, regardless of their token lengths

### context-eng.d3.q2 — mcq

**Prompt:** Search found the exception, but assembly removed it before generation. This is…

**Answer format:** One displayed option number.

1. A retrieval miss that automatically lowers Faithfulness
2. A Faithfulness failure even before any answer is checked
3. An assembly miss; retrieval Recall@k stays unchanged

### context-eng.d3.q3 — mcq

**Prompt:** Faithfulness measures whether…

**Answer format:** One displayed option number.

1. The retriever found every relevant chunk in its top results
2. The answer repeats the same words as its source text
3. Generated claims are supported by the text supplied to the model

### context-eng.d3.q4 — mcq

**Prompt:** When a token budget is tight, trim first…

**Answer format:** One displayed option number.

1. The sole chunk that supports the answer
2. Duplicates and unrelated chunks first
3. The query itself, so more source chunks fit

### context-eng.d3.q5 — multi

**Prompt:** Pick TWO checks when Faithfulness is low after a long prompt.

**Answer format:** All correct displayed option numbers, comma separated.

1. Does healthy Recall@k prove every claim is supported?
2. Did the relevant retrieved chunk survive into the final prompt?
3. Does retrieval top-k equal the token budget?
4. Does each generated claim match the supplied source text?

### context-eng.d3.q6 — ordering

**Prompt:** Order the steps for fitting answer evidence into a token budget.

**Answer format:** Displayed option numbers in the correct sequence.

1. Remove duplicates and unrelated chunks
2. Count tokens in the final prompt
3. Identify the chunk that supports the answer
4. Send the final prompt to generation

### context-eng.d3.q7 — matching

**Prompt:** Match each observed failure to the check that measures it.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Retrieved chunk omitted before generation
2. Generated claim lacks supplied support
3. Relevant chunk absent from retrieval

**Right terms:**
1. Faithfulness may fall
2. Recall@k may fall
3. Assembly miss; Recall@k unchanged

### context-eng.d3.q8 — mcq

**Prompt:** Recall@k is healthy, but Faithfulness falls after a long request. First inspect…

**Answer format:** One displayed option number.

1. Whether the model copied source wording exactly
2. Only whether retrieval returned enough chunks
3. The final prompt and each generated claim

### context-eng.d3.q9 — mcq

**Prompt:** Two supplied plan details are true, but the answer assigns one to the wrong plan. This is…

**Answer format:** One displayed option number.

1. A Faithfulness failure in the generated answer
2. Proof that the model needs a larger context window
3. A Recall@k failure because the details were retrieved

### context-eng.d3.q10 — mcq

**Prompt:** Budgeting tokens means…

**Answer format:** One displayed option number.

1. Increase retrieval top-k until the prompt reaches its limit
2. Fill every available token position with retrieved chunks
3. Fit required instructions, query, and evidence within the input limit

### context-eng.d3.q11 — hunt

**Prompt:** The plan details support two claims. Select the claim that is not supported.

**Answer format:** One displayed option number.

**Context:** Pro includes priority support. / Enterprise includes a custom domain. / Plan features do not transfer between tiers.

1. Pro includes a custom domain.
2. Enterprise includes a custom domain.
3. Pro includes priority support.

### context-eng.d3.q12 — judge

**Prompt:** Both plan chunks are in context. Which answer stays faithful to them?

**Answer format:** A or B.

**Context:** Pro includes priority support. Enterprise includes a custom domain. Plan features do not transfer between tiers.

1. B: Pro includes priority support and a custom domain.
2. A: Pro includes priority support. A custom domain is listed for Enterprise, not Pro.
