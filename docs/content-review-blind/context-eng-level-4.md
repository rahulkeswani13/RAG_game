# Context engineering — blind review

World: `context-eng` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
