# Chunking — blind review

World: `chunking` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Overlap can retain a boundary fact** — Overlap is a short span repeated at the end of one chunk and the start of the next. If the rule and exception fit in that span, either chunk can carry the complete fact. Use overlap for observed boundary misses, not poor cuts.

**Caption:** A small shared span can keep related text together across a cut.

**Measure overlap in tokens** — Character-based splitting can work, but character counts are not token counts and vary by text and tokenizer. If model input is the constraint, count chunks with that model’s tokenizer and reserve tokens for instructions, the query, and output. About 10% is one overlap trial, not a standard; compare boundary questions, duplicate text, wait, and storage.

### Scenarios and questions

### chunking.d4.s1 — scenario

**Prompt:** A paragraph cut separates a warranty rule from its exception.

**Answer format:** One displayed option number.

**Situation:** The source says “Warranty lasts 90 days” and “Opened electronics are excluded” in adjacent paragraphs. Retrieval currently returns only the first paragraph.

**Input artifact:** Source boundary: The warranty rule and its exception fall on opposite sides of a clean cut.

1. Request more results and rely on the neighboring chunk
2. Merge the full manual into one chunk so no boundary remains
3. Share a small amount of boundary text between neighboring chunks

### chunking.d4.s2 — scenario

**Prompt:** Choose the next controlled overlap trial for this source.

**Answer format:** One displayed option number.

**Situation:** Each 500-token chunk overlaps its neighbor by 400 tokens, so the stride is 100 and stored text is about five times the source. Boundary misses remain. A labeled set of those misses is available to compare overlap settings before rollout.

**Input artifact:** Current configuration: Chunk size: 500 tokens. Overlap: 400 tokens. Stride: 100 tokens, about 5× stored text.

1. Remove overlap even where a cut separates a rule and exception
2. Keep 80% overlap without checking duplicate retrieval
3. Trial 50-token overlap and compare boundary misses before rollout

### chunking.d4.s3 — scenario

**Prompt:** A 2,000-character chunk exceeds this model route’s remaining input allowance. What should the team change?

**Answer format:** One displayed option number.

**Situation:** The deployed support model has a 4,096-token context. Instructions and the query use 2,304 tokens; 768 are reserved for the answer, leaving 1,024 for retrieved text. Its tokenizer counts a dense 2,000-character Markdown block as 1,280 tokens, truncating its final exception.

**Input artifact:** Model and input budget: 4,096 total; 2,304 instructions/query; 768 answer reserve; 1,024 retrieved-text allowance. The 2,000-character block measures 1,280 tokens.

1. Give retrieved chunks the full context and ignore the answer reserve
2. Cap chunks at 900 model tokens and split on section boundaries
3. Reuse the 2,000-character limit without tokenizer checks

### chunking.d4.q1 — mcq

**Prompt:** Why share a little text between neighboring chunks?

**Answer format:** One displayed option number.

1. A shared border can keep a fact at the cut with either chunk
2. Remove all cuts so each query receives the full source document
3. Repeat full chunks to retain more surrounding text

### chunking.d4.q2 — mcq

**Prompt:** What is a common starting point for overlap?

**Answer format:** One displayed option number.

1. About ten percent of the chunk size
2. One fixed 50-token overlap for every chunk size
3. The full chunk length, so no boundary text is lost

### chunking.d4.q3 — mcq

**Prompt:** How should a character-based chunk be checked against a model input budget?

**Answer format:** One displayed option number.

1. Treat one character count as a fixed token count
2. Count with the deployed model tokenizer and reserve other input
3. Skip token counting when the chunk ends at a sentence boundary

### chunking.d4.q4 — mcq

**Prompt:** For a 500-token chunk with 400 tokens of overlap, what follows?

**Answer format:** One displayed option number.

1. Each repeated 400-token span adds no storage or input work
2. Each new chunk adds about 400 fresh tokens to storage
3. Each chunk advances 100 tokens; stored text approaches five times source length

### chunking.d4.q5 — mcq

**Prompt:** When is zero overlap most likely to split a useful fact?

**Answer format:** One displayed option number.

1. A rule ends at the cut and its caveat starts in the next chunk
2. A prompt can infer any caveat missing from the retrieved chunk
3. Raise top-k and place every retrieved chunk in the prompt

### chunking.d4.q6 — mcq

**Prompt:** What tends to increase when overlap becomes excessive?

**Answer format:** One displayed option number.

1. Near-duplicate chunks raise recall enough to justify their cost
2. Repeated input raises wait time and processing cost
3. Increase overlap after a miss without checking whether coverage changes

### chunking.d4.q7 — mcq

**Prompt:** Clean paragraph cuts still lose facts that cross boundaries. What next?

**Answer format:** One displayed option number.

1. Raise top-k and include every retrieved neighbor in the prompt
2. Add modest overlap so the border sentence appears in both chunks
3. Replace every section with the full source document

### chunking.d4.q8 — multi

**Prompt:** Choose TWO accurate statements about overlap.

**Answer format:** All correct displayed option numbers, comma separated.

1. At 80% overlap, 500-token chunks advance 100 tokens and store about five times the source text
2. About ten percent is one starting point to measure
3. Use zero overlap where a cut splits a rule and exception
4. Assume shared text makes missing section names unnecessary

### chunking.d4.q9 — ordering

**Prompt:** Order one overlap experiment, from selecting a chunk size to measuring its results.

**Answer format:** Displayed option numbers in the correct sequence.

1. Cut first at paragraph and heading breaks
2. Set overlap near 10% as one measured trial
3. Run boundary questions; record misses, duplicates, wait, and storage
4. Select a chunk-size target for the test

### chunking.d4.q10 — matching

**Prompt:** Match each overlap setting to its approximate effect on a long document.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. 80% overlap on 500-token chunks
2. 10% overlap on 500-token chunks
3. Zero overlap when a rule straddles the cut

**Right terms:**
1. 50 overlap; 450-token stride; about 1.11× indexed text
2. 400 overlap; 100-token stride; about 5× indexed text
3. Either returned chunk can lack part of the rule
