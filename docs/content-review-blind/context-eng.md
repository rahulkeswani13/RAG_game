# Context engineering — blind review

World: `context-eng` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Select context for the answer** — Context is the retrieved text placed in the language model’s prompt. Select chunks that answer the current query and keep their source identifiers. Adding many unrelated chunks can distract the model and crowd the prompt.

**Caption:** Give the model relevant source chunks, not every retrieved result.

**Choose what enters the prompt** — Context assembly decides which retrieved chunks the generator can read. A relevant chunk excluded from the prompt cannot support an answer. Duplicates and unrelated chunks can crowd out useful evidence, so inspect the final prompt as well as retrieval results.

**Caption:** The final prompt determines which evidence is available to generation.

### Scenarios and questions

### context-eng.d1.s1 — scenario

**Prompt:** Search found the refund exception, but the model gives a generic answer. What should enter the prompt?

**Answer format:** One displayed option number.

**Situation:** Search returned twenty policy chunks. One states the refund exception; nineteen cover nearby topics. The current prompt includes all twenty, and the model overlooks the exception.

**Input artifact:** Search results: The refund exception and nineteen nearby policy chunks.

1. Include all twenty retrieved chunks in the final prompt
2. Keep the exception and remove unrelated chunks
3. Use model memory instead of retrieved source chunks

### context-eng.d1.s2 — scenario

**Prompt:** Search found the fee cap, but the prompt contains warehouse hours. What should change?

**Answer format:** One displayed option number.

**Situation:** Search returned a chunk with the warehouse hours and another with the fee cap. Context assembly kept the hours and omitted the cap. The model responds with hours instead of the requested limit.

**Input artifact:** Query: What is the fee cap? Search returned hours and cap chunks.

1. Include the fee-cap chunk and omit warehouse-hours text
2. Raise retrieval top-k because the fee-cap chunk was not found
3. Guess the fee cap from model memory without source text

### context-eng.d1.s3 — scenario

**Prompt:** Repeated policy chunks crowd out the SKU conditions. Which context should remain?

**Answer format:** One displayed option number.

**Situation:** Search returned two copies of the same exception plus chunks for three product SKUs. The prompt repeats the exception, and the model mixes SKU conditions.

**Input artifact:** Retrieved chunks: Two copies of one exception and conditions for three SKUs.

1. Keep more SKU chunks and drop the exception
2. Keep one exception chunk and the target SKU details
3. Keep both exception copies and all three SKU chunks

### context-eng.d1.q1 — mcq

**Prompt:** For a query about refund eligibility, the context should include…

**Answer format:** One displayed option number.

1. The exception chunk and conditions needed to apply it
2. All retrieved chunks, including repeated and unrelated text
3. A likely answer from model memory without source text

### context-eng.d1.q2 — mcq

**Prompt:** Adding unrelated chunks to a prompt can…

**Answer format:** One displayed option number.

1. Crowd relevant evidence out or distract generation
2. Make every retrieved chunk necessary for the answer
3. Guarantee the model uses the most relevant source

### context-eng.d1.q3 — mcq

**Prompt:** Search returned the fee-cap chunk, but the final prompt contains hours only. What failed?

**Answer format:** One displayed option number.

1. The model should rely on its training data
2. Context assembly omitted a retrieved chunk
3. Retrieval returned the wrong source for this query

### context-eng.d1.q4 — mcq

**Prompt:** A duplicate policy chunk in context…

**Answer format:** One displayed option number.

1. Uses prompt space without adding distinct evidence
2. Raises recall because repeated text counts twice
3. Proves the exception is more authoritative

### context-eng.d1.q5 — multi

**Prompt:** Pick TWO checks when selecting retrieved chunks.

**Answer format:** All correct displayed option numbers, comma separated.

1. Will including it fill the entire available prompt?
2. Does this chunk answer the current query?
3. Can the model supply missing policy details from memory?
4. Does it add evidence not already included?

### context-eng.d1.q6 — ordering

**Prompt:** Order the steps for assembling context.

**Answer format:** Displayed option numbers in the correct sequence.

1. Read the query
2. Select relevant retrieved chunks and remove duplicates
3. Check that selected chunks cover the answer need
4. Send the checked context to the generator

### context-eng.d1.q7 — matching

**Prompt:** Match each context problem to its result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. The same exception twice
2. Many unrelated chunks
3. Hours without the fee cap

**Right terms:**
1. Relevant evidence can be overlooked
2. Query remains unanswered
3. No distinct evidence added

### context-eng.d1.q8 — mcq

**Prompt:** Why should context assembly select from retrieval results?

**Answer format:** One displayed option number.

1. More retrieved chunks guarantee every claim is used
2. Irrelevant text can crowd out evidence for the answer
3. Top-k defines how many chunks the prompt must contain

### context-eng.d1.q9 — mcq

**Prompt:** The 55% and 60% bars describe…

**Answer format:** One displayed option number.

1. The share of answer words copied from the sources
2. One combined score for retrieval and answer support
3. The bot now: relevant chunks found and answers supported

### context-eng.d1.q10 — mcq

**Prompt:** Context assembly means…

**Answer format:** One displayed option number.

1. Selecting retrieved chunks for the final prompt
2. Training the model on these source documents
3. Sending every retrieved chunk straight to generation

## Level 2

### Teaching panels

**Position can change what gets used** — Long-context studies found that models can use relevant information less reliably when it appears in the middle of a long input than near its beginning or end. This is a tendency, not a rule for every model or prompt. Test whether moving key evidence helps your cases.

**Caption:** Evidence in the middle of a long prompt may be overlooked.

**Name lost in the middle** — Lost in the middle describes that measured drop in use of relevant information at middle positions. Avoid padding an already sufficient short prompt. When order matters on your tests, place crucial chunks where the model uses them more reliably.

**Caption:** Measure position effects before changing prompt order.

### Scenarios and questions

### context-eng.d2.s1 — scenario

**Prompt:** The refund exception is present in a long prompt, but the answer misses it. What should you test?

**Answer format:** One displayed option number.

**Situation:** The exception chunk is in the final prompt among nineteen other chunks. The model uses details near the beginning and end, then guesses a refund condition absent from the source.

**Input artifact:** Prompt positions: The needed exception is in the middle of a long prompt.

1. Add nearby chunks around it for fuller context
2. Leave it in the middle because retrieval already found it
3. Move the exception chunk to a tested edge position

### context-eng.d2.s2 — scenario

**Prompt:** A three-chunk prompt already answers correctly. Should the team add seventeen more chunks?

**Answer format:** One displayed option number.

**Situation:** Three chunks cover warehouse hours, the fee cap, and the target SKU. The model answers from the fee-cap chunk in the middle. A proposal would append seventeen unrelated chunks.

**Input artifact:** Current prompt: Three relevant chunks already support the correct answer.

1. Remove the fee-cap chunk because it sits in the middle
2. Append seventeen nearby chunks for broader coverage
3. Keep the three-chunk prompt that already answers correctly

### context-eng.d2.s3 — scenario

**Prompt:** Two needed chunks sit in the middle of a long prompt; unrelated text occupies both ends. What should change?

**Answer format:** One displayed option number.

**Situation:** The fee-cap and refund-exception chunks are present in the middle. Unrelated account and shipping text starts and ends the prompt. The model guesses both policy limits.

**Input artifact:** Current order: Unrelated chunks are at both ends; needed policy chunks are in the middle.

1. Add neighboring account and shipping chunks while leaving both policy rules in the middle
2. Preserve the original retrieved order and leave both chunks in the middle
3. Move the exception and fee-cap chunks to reliable edges

### context-eng.d2.q1 — mcq

**Prompt:** Lost in the middle describes a finding that…

**Answer format:** One displayed option number.

1. Models can use middle evidence less reliably in long inputs
2. Retrieval removes chunks whose rank is in the middle
3. Every chunk at the end of a prompt is ignored

### context-eng.d2.q2 — mcq

**Prompt:** A needed chunk is present, but the answer misses it. First inspect…

**Answer format:** One displayed option number.

1. Whether the query needs a larger context window
2. Its position in the long prompt and the generated answer
3. Whether retrieval returned that chunk at all

### context-eng.d2.q3 — mcq

**Prompt:** If a long prompt hides the exception, first test…

**Answer format:** One displayed option number.

1. Keeping the order despite repeated answer misses
2. Moving the exception to a reliable prompt position
3. Adding more retrieved chunks around it

### context-eng.d2.q4 — mcq

**Prompt:** A short prompt already answers correctly. The team should…

**Answer format:** One displayed option number.

1. Keep it short until evaluation shows a problem
2. Append unrelated chunks to use more capacity
3. Remove the fee-cap chunk because it is in the middle

### context-eng.d2.q5 — multi

**Prompt:** Pick TWO positions where evidence may be used more reliably in a long prompt.

**Answer format:** All correct displayed option numbers, comma separated.

1. Among repeated unrelated chunks
2. Near the end
3. Near the middle
4. Near the beginning

### context-eng.d2.q6 — ordering

**Prompt:** Order the steps for investigating a missed exception.

**Answer format:** Displayed option numbers in the correct sequence.

1. Notice that the answer missed a present chunk
2. Locate the chunk in the current prompt
3. Move that chunk to a tested edge position
4. Generate an answer from the revised order

### context-eng.d2.q7 — matching

**Prompt:** Match each prompt position or change to its likely result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Pad a prompt that already works
2. Needed chunk near the beginning
3. Needed chunk in a long middle

**Right terms:**
1. Creates a longer prompt and extra middle context
2. Often used in tested long prompts
3. May be overlooked by the model

### context-eng.d2.q8 — mcq

**Prompt:** A chunk is present in a long prompt but not used because…

**Answer format:** One displayed option number.

1. Middle evidence may receive less reliable use
2. Prompt order does not affect evidence use
3. Retrieval automatically deletes middle chunks

### context-eng.d2.q9 — mcq

**Prompt:** Unrelated text at both prompt edges and rules in the middle can fail because…

**Answer format:** One displayed option number.

1. Keeping source identifiers requires leaving chunks in their original order
2. Useful rules occupy positions where use may be less reliable
3. A model must ignore the first and last prompt sections

### context-eng.d2.q10 — mcq

**Prompt:** A position problem is separate from a retrieval miss when…

**Answer format:** One displayed option number.

1. Search failed to return any relevant source for the query
2. The needed chunk arrived but went unused in the prompt
3. The generator received no source text in its final prompt

### context-eng.d2.q11 — cloze

**Prompt:** Complete the position finding.

**Answer format:** For each blank in order, the displayed word-bank number.

**Template:** In a long prompt, relevant evidence near the ___ or ___ may be used more reliably than evidence in the middle.

1. beginning
2. middle
3. end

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

**Prompt:** The model window can hold two hundred chunks, but long prompts hide middle evidence. What should the policy do?

**Answer format:** One displayed option number.

**Situation:** This request supplies sixty chunks, including forty-five duplicate or unrelated chunks around a needed warranty exception. The exception sits in the middle, and the model gives an unsupported term. Recall@k is unchanged.

**Input artifact:** Token budget: Sixty supplied chunks: fifteen useful, forty-five duplicate or unrelated; the exception is buried mid-input.

1. Keep useful chunks and remove surrounding low-value text
2. Increase the window and keep the same unrelated context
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

## Level 4

### Teaching panels

**Order evidence deliberately** — If tests show a position effect, put the most useful chunks in positions the model reads reliably, while preserving their source identifiers. Do not assume document order is best. Compare answer support when the same chunks are presented in different orders.

**Caption:** Test prompt order using the same evidence and questions.

**Measure time and token cost** — More input tokens can increase API cost and may change latency depending on the model and service. Record time to first output and the input-token bill while comparing prompt layouts. Removing unrelated chunks can save tokens without discarding needed evidence.

**Caption:** Keep useful context while measuring wait and input cost.

### Scenarios and questions

### context-eng.d4.s1 — scenario

**Prompt:** The exception is retrieved, but its current position leads to an unsupported answer. Which change should you test first?

**Answer format:** One displayed option number.

**Situation:** The same twenty retrieved chunks are in the prompt, with the refund exception near the middle. The model uses unrelated terms instead. The bot currently takes 0.9 seconds to first output and shows $1.00 input cost.

**Input artifact:** Baseline: 0.9 seconds to first output; $1.00 per 1,000 requests.

1. Move the exception chunk to a tested reliable edge position
2. Keep the current order because all retrieved chunks are present
3. Append twenty more chunks and retain the current positions

### context-eng.d4.s2 — scenario

**Prompt:** A template keeps the retrieved list’s original order. Tests show the exception is often missed. What should change?

**Answer format:** One displayed option number.

**Situation:** The retrieved exception is the eighth of sixteen chunks in the original list. The model answers from the first chunk with a wrong limit. The same evidence can be reordered while preserving source identifiers.

**Input artifact:** Current order: Exception chunk 8 of 16; generated answer uses chunk 1.

1. Move the exception near a tested edge and retain its source ID
2. Keep the original retrieved order so every request uses the same sequence
3. Sort by chunk identifier and ignore the position test results

### context-eng.d4.s3 — scenario

**Prompt:** Random order makes answer support vary across requests. What ordering should the system use?

**Answer format:** One displayed option number.

**Situation:** The same exception chunk sometimes appears first and sometimes in the middle. Faithfulness scores vary across repeated tests, while token count and input cost remain constant.

**Input artifact:** Repeated tests: Same chunks; random order; answer support changes with position.

1. Use a tested order that places the exception reliably
2. Shuffle more often so each position receives equal exposure
3. Duplicate every chunk before randomizing the prompt

### context-eng.d4.q1 — mcq

**Prompt:** Context order can matter because…

**Answer format:** One displayed option number.

1. Models ignore every chunk placed in the middle
2. Position can change how the same evidence is used
3. The retrieval results change when their prompt order changes

### context-eng.d4.q2 — mcq

**Prompt:** A present chunk is unused in a long prompt. A low-cost first test is…

**Answer format:** One displayed option number.

1. Raise the token limit and leave the order unchanged
2. Add twenty more chunks around the current position
3. Move that chunk to a position supported by evaluation

### context-eng.d4.q3 — mcq

**Prompt:** Keeping retrieved chunks in their original list order may fail because…

**Answer format:** One displayed option number.

1. Source identifiers cannot stay with chunks after sorting
2. The model must read chunks in their original file order
3. Original list position does not show which chunk answers the query

### context-eng.d4.q4 — mcq

**Prompt:** Randomly shuffling the same prompt on each request…

**Answer format:** One displayed option number.

1. Makes evidence position vary by request
2. Guarantees every chunk receives equal attention in every request
3. Removes the measured position effect

### context-eng.d4.q5 — multi

**Prompt:** Pick TWO ordering moves to test on a long prompt.

**Answer format:** All correct displayed option numbers, comma separated.

1. Place another needed chunk near a tested reliable end
2. Place the most useful chunk near a tested reliable beginning
3. Shuffle all chunks for every request
4. Keep chronological order regardless of answer support

### context-eng.d4.q6 — ordering

**Prompt:** Order a controlled test of context position.

**Answer format:** Displayed option numbers in the correct sequence.

1. Keep the query and chunk set fixed
2. Compare answer support across prompt orders
3. Generate an answer from the revised order
4. Place useful chunks at tested positions

### context-eng.d4.q7 — matching

**Prompt:** Match each order pattern to its likely result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Needed chunk near tested beginning
2. Needed chunk in long middle
3. Random order on each request

**Right terms:**
1. Often used in evaluation
2. Position and support vary
3. May be overlooked

### context-eng.d4.q8 — mcq

**Prompt:** The bot’s starting 0.9s and $1.00 values represent…

**Answer format:** One displayed option number.

1. Model generation time alone, separate from all other latency
2. Current time to first output and input cost, not your grade
3. One combined score for finding and supporting evidence

### context-eng.d4.q9 — mcq

**Prompt:** Why preserve source identifiers when reordering chunks?

**Answer format:** One displayed option number.

1. Readers can trace answer claims back to their source chunks
2. A source identifier proves the chunk supports every claim
3. The generator can infer a missing source from prompt order

### context-eng.d4.q10 — mcq

**Prompt:** Ordering is useful after selecting relevant chunks because…

**Answer format:** One displayed option number.

1. It makes unrelated text answer the query
2. It creates a missing chunk that search did not return
3. It changes where evidence appears without changing retrieval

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
