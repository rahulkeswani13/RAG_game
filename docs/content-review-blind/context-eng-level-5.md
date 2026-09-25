# Context engineering — blind review

World: `context-eng` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Write a context assembly policy** — A context policy specifies how to select, order, and trim retrieved chunks before generation. Keep chunks needed for the question and their source identifiers. When the budget is tight, remove duplicates and unrelated text before arranging the retained chunks. Test the policy on labeled questions.

**Caption:** Select needed chunks, trim low-value text, then order the survivors.

**Protect evidence during trimming** — A policy should say what happens when important chunks do not fit. Shorten or remove lower-value context first; if needed evidence still cannot fit, avoid making an unsupported claim. Preserve the link between each retained claim and its source passage.

**Caption:** Trim low-value text before needed evidence; decline claims without support.

### Scenarios and questions

### context-eng.d5.s1 — scenario

**Prompt:** Teams use different selection and ordering rules, and some remove needed evidence when over budget. What policy should be written?

**Answer format:** One displayed option number.

**Situation:** Three services assemble context differently: one adds unrelated chunks, one shuffles every request, and one can omit the exception when trimming. Users see inconsistent answers.

**Input artifact:** Observed behavior: Unrelated additions, random ordering, and needed evidence removed during trimming.

1. Fill every available context window before applying selection
2. Let each service owner keep a local context rule
3. Define selection, tested ordering, and a trim priority

### context-eng.d5.s2 — scenario

**Prompt:** A demo request asks the team to ignore its tested context policy. How should the team respond?

**Answer format:** One displayed option number.

**Situation:** The written policy keeps the refund exception near a tested edge and trims unrelated chunks. The launch demo asks to include every retrieved chunk, which previously produced an unsupported answer and higher input cost.

**Input artifact:** Policy and request: Policy: preserve the exception and trim unrelated chunks. Demo: include all results.

1. Override the policy and include all retrieved chunks
2. Add an unverified summary to make the demo look complete
3. Apply the policy and show the exception in context

### context-eng.d5.s3 — scenario

**Prompt:** The policy does not say which source identifiers must survive trimming. The text remains, but identifiers are removed. What should be amended?

**Answer format:** One displayed option number.

**Situation:** Relevant chunks remain in the prompt and generated claims are supported, but the response loses its source identifiers when the prompt is trimmed. Readers cannot trace which source supports each claim.

**Input artifact:** Trim result: Source chunks remain; their identifiers are missing from the answer.

1. Keep unrelated context by dropping the query and source identifiers
2. Preserve source identifiers for retained chunks during trimming
3. Remove source identifiers whenever the prompt space is tight

### context-eng.d5.q1 — mcq

**Prompt:** A context policy is…

**Answer format:** One displayed option number.

1. A written rule for selection, ordering, and trimming
2. A separate context rule invented by each service
3. A nightly score that does not affect the prompt

### context-eng.d5.q2 — mcq

**Prompt:** When the input exceeds its token budget, a good policy trims first…

**Answer format:** One displayed option number.

1. The source chunk itself; its identifier proves the claim
2. Duplicate and unrelated chunks before needed evidence
3. The only chunk that supports the query at all

### context-eng.d5.q3 — mcq

**Prompt:** A launch demo should follow the context policy because…

**Answer format:** One displayed option number.

1. The demo should show production behavior
2. Long prompts make a system look more complete
3. A demo can shuffle chunks because position does not matter

### context-eng.d5.q4 — mcq

**Prompt:** Adding an unverified summary to use remaining tokens can fail because…

**Answer format:** One displayed option number.

1. A generated summary can replace the source chunks it paraphrases
2. Extra context raises Recall@k by definition
3. It can introduce claims without supporting source chunks

### context-eng.d5.q5 — multi

**Prompt:** Pick TWO rules a context policy should define.

**Answer format:** All correct displayed option numbers, comma separated.

1. Which tested prompt positions support reliable evidence use
2. Which chunks answer each query type and must remain
3. A minimum number of tokens each prompt must fill
4. A random order applied to every request

### context-eng.d5.q6 — ordering

**Prompt:** Order the policy steps when the token budget is exceeded.

**Answer format:** Displayed option numbers in the correct sequence.

1. Decline unsupported claims if required evidence cannot fit
2. Keep chunks that answer the query
3. Trim duplicates and unrelated text before arranging survivors
4. Apply the tested ordering rule

### context-eng.d5.q7 — matching

**Prompt:** Match each context failure to the policy clause that prevents it.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Shuffle evidence every request
2. Add unrelated context for a demo
3. Remove source identifiers when trimming

**Right terms:**
1. Select only query-relevant chunks
2. Preserve source traceability
3. Apply the tested order consistently

### context-eng.d5.q8 — mcq

**Prompt:** Apply a context policy before generation because…

**Answer format:** One displayed option number.

1. Evidence order is irrelevant once every chunk is present
2. It controls context before each model call
3. A larger context window makes a per-request policy unnecessary

### context-eng.d5.q9 — mcq

**Prompt:** The 55% and 60% bars are the bot’s current…

**Answer format:** One displayed option number.

1. One combined score for finding and supporting evidence
2. Recall@k and Faithfulness scores, not the player’s grade
3. Percentage of answer words copied from the prompt

### context-eng.d5.q10 — mcq

**Prompt:** A useful context policy specifies…

**Answer format:** One displayed option number.

1. How to fill every context window for each request
2. How to replace retrieved sources with model memory
3. What to select, how to order it, and what to trim
