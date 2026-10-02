# Context engineering — blind review

World: `context-eng` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Select context for the answer** — Context is the retrieved text placed in the language model’s prompt. Select chunks that answer the current query and keep their source identifiers. Adding many unrelated chunks can distract the model and crowd the prompt.

**Caption:** Give the model relevant source chunks, not every retrieved result.

**Choose what enters the prompt** — Context assembly selects which retrieved chunks the generator can read. Duplicates and unrelated chunks can crowd out evidence, so inspect the final prompt. In this lab, the starting 55% shows the bot’s needed chunks found; 60% shows answers supported by supplied text. Higher is better on both. These are current bot scores, not your grade.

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
