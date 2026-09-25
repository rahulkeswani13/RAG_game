# Chunking — blind review

World: `chunking` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Chunk size trades focus for context** — A large chunk can mix policies, while a very small one can separate a rule from the conditions needed to use it. Chunk size balances focused retrieval with enough local context; no size works best for every document and query.

**Caption:** Keep enough context to interpret a rule without adding unrelated sections.

**Tune size on known questions** — Compare sizes against the same questions with known relevant passages. Recall@k measures the fraction of relevant chunks retrieved in the top k; Faithfulness measures the share of answer claims supported by text supplied to the model. Change size when tests show missed or noisy evidence.

**Caption:** Use retrieval and answer-support scores to guide changes.

### Scenarios and questions

### chunking.d3.s1 — scenario

**Prompt:** A large handbook remains stored as one chunk.

**Answer format:** One displayed option number.

**Situation:** Expense reports are due by the fifth business day after quarter-end; if that day is a holiday, the deadline moves one day. The handbook-wide chunk also contains travel and dress policies.

**Input artifact:** Retrieved source: The expense deadline shares a handbook chunk with unrelated travel and dress policies.

1. Add other manuals so the large chunk has more context
2. Split the handbook into chunks around coherent policy sections
3. Use one sentence per chunk for every document type

### chunking.d3.s2 — scenario

**Prompt:** Separate refund-line chunks leave the answer without its exception.

**Answer format:** One displayed option number.

**Situation:** The refund policy has three lines: “Refunds are allowed”; “for 14 days”; and “except opened items.” A one-line splitter stores them separately and retrieval returns only the first. The same handbook also has travel and dress sections.

**Input artifact:** Returned evidence: Returned: “Refunds are allowed.” Separate chunks hold “for 14 days” and “except opened items.”

1. Split each policy line into even smaller fragments
2. Keep the full policy in each chunk to preserve every detail
3. Group the refund window and exception into a short section chunk

### chunking.d3.s3 — scenario

**Prompt:** Large chunks fill the input budget, while one-line chunks lack context.

**Answer format:** One displayed option number.

**Situation:** The policy has two sentences: “Reports are due by the fifth business day after quarter-end.” “A holiday moves the deadline to the next business day.” One-sentence chunks split them; only the first returns. Large chunks include unrelated travel rules.

**Input artifact:** Chunking failure: One-sentence split returns the deadline sentence but omits the separate holiday condition.

1. Use one sentence per chunk across every source type
2. Use a coherent short section and exclude unrelated material
3. Keep huge chunks so retrieval makes fewer requests

### chunking.d3.q1 — mcq

**Prompt:** What tradeoff does chunk size create?

**Answer format:** One displayed option number.

1. Balance enough context to answer against unrelated text
2. Keep each whole document so retrieval cannot miss any detail
3. Use one target size for every corpus to avoid tuning

### chunking.d3.q2 — mcq

**Prompt:** A large chunk mixes several policies. Which change addresses that failure?

**Answer format:** One displayed option number.

1. Increase the prompt budget so the whole section stays visible
2. Split at coherent sections so the needed rule is easier to isolate
3. Raise top-k so more of the same broad context arrives

### chunking.d3.q3 — mcq

**Prompt:** Why can a one-sentence chunk fail?

**Answer format:** One displayed option number.

1. It can omit conditions needed to apply the sentence correctly
2. One sentence is the ideal chunk size for every document
3. The sentence can stand alone; nearby conditions do not change its meaning

### chunking.d3.q4 — mcq

**Prompt:** What is a defensible starting unit for ordinary prose?

**Answer format:** One displayed option number.

1. The full source document to preserve all possible background
2. One fixed token count for every document, chosen by convention
3. A paragraph or short section that carries a complete thought

### chunking.d3.q5 — mcq

**Prompt:** Why can a broad chunk make an answer ramble?

**Answer format:** One displayed option number.

1. Retrieve more passages and assume they ground every generated claim
2. Off-topic sections compete with the detail the query needs
3. One broad size suits every source, so no split is needed

### chunking.d3.q6 — mcq

**Prompt:** Which evidence should drive a chunk-size change?

**Answer format:** One displayed option number.

1. Representative queries show that retrieved chunks are missing or noisy
2. A vendor guide recommends one size for every document class
3. The prompt can accept more tokens, so the chunks need no review

### chunking.d3.q7 — mcq

**Prompt:** An answer misses a nearby exception. What size issue should you inspect?

**Answer format:** One displayed option number.

1. Check whether chunks are too small or split the related lines
2. Ask generation to reconstruct the exception from policy conventions
3. Keep each whole source in one chunk to preserve every condition

### chunking.d3.q8 — multi

**Prompt:** Choose TWO signs that chunks are too large.

**Answer format:** All correct displayed option numbers, comma separated.

1. Every document uses one sentence per chunk
2. The needed fact is buried among several unrelated sections
3. A rule arrives without its exception in a separate chunk
4. Answers ramble through unrelated policy text

### chunking.d3.q9 — ordering

**Prompt:** Order one controlled chunk-size evaluation, from test setup to the next decision.

**Answer format:** Displayed option numbers in the correct sequence.

1. Compare missed evidence, extra text, and answer support
2. Run the same representative questions and inspect retrieved chunks
3. Choose one candidate chunk size
4. Change size only if results show a problem; then repeat

### chunking.d3.q10 — matching

**Prompt:** Match each symptom to its likely size problem.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. A short section answers cleanly
2. Answer lacks background around the fact
3. Answer ignores a detail buried in noise

**Right terms:**
1. Chunks too big
2. Chunks too small
3. Size matches the thought
