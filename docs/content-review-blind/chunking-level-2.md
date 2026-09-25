# Chunking — blind review

World: `chunking` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Cut on complete thoughts** — When splitting prose, prefer sentence or paragraph boundaries over a cut mid-sentence. A partial rule may lose its subject or result; a clean unit should preserve one complete thought before retrieval stores it.

**Check each chunk in isolation** — Read the chunk without surrounding sections. Resolve words such as “this” or “as noted above” from the chunk itself; keep a rule with the exception it depends on. If the passage needs its neighbors to make sense, move the cut.

**Caption:** Keep related conditions in a passage that can be read alone.

### Scenarios and questions

### chunking.d2.s1 — scenario

**Prompt:** The chunk ends mid-sentence before the refund window is stated.

**Answer format:** One displayed option number.

**Situation:** The source says “The refund window is 30 days for unopened items.” A cut leaves “The refund window is” in the returned chunk and the number in its neighbor.

**Input artifact:** Stored fragments: Chunk A: “The refund window is” \| Chunk B: “30 days for unopened items.”

1. Keep the fragment and prompt generation to infer the number
2. Rely on the neighboring fragment to accompany the returned chunk
3. Move the cut so the number stays with the refund rule

### chunking.d2.s2 — scenario

**Prompt:** Retrieval returns the warranty rule but not its exception.

**Answer format:** One displayed option number.

**Situation:** The source says “Coverage lasts 90 days” and “Opened software is excluded.” The cut separates these statements, and retrieval returns only the duration.

**Input artifact:** Returned evidence: Returned: “Coverage lasts 90 days.” Separate chunk: “Opened software is excluded.”

1. Keep the warranty rule and its exception in one complete chunk
2. Ask generation to infer the exception from the policy style
3. Leave the rule and exception split, relying on both arriving together

### chunking.d2.s3 — scenario

**Prompt:** The chunk says “as noted above” without including the referenced rule.

**Answer format:** One displayed option number.

**Situation:** The source says refunds last 14 days, then excludes opened items. A cut leaves “as noted above, opened items are excluded” without naming the policy or restating its rule.

**Input artifact:** Returned evidence: “As noted above, opened items are excluded.” The 14-day refund rule is in another chunk.

1. Rewrite or recut the chunk so the rule is complete alone
2. Append the next paragraph but leave the dangling reference unchanged
3. Keep the reference and rely on a neighboring chunk

### chunking.d2.q1 — mcq

**Prompt:** A chunk ends before the refund number. What is the main risk?

**Answer format:** One displayed option number.

1. The answer may supply a number absent from its context
2. Store the fragment as it is and rely on the next chunk being retrieved
3. Increase the model input allowance but leave the number unretrieved

### chunking.d2.q2 — mcq

**Prompt:** Which cut is a stronger default for ordinary prose?

**Answer format:** One displayed option number.

1. Put exactly one paragraph in every chunk regardless of length
2. Use one fixed character count even through complete clauses
3. Cut at paragraph or heading boundaries, then inspect the chunks

### chunking.d2.q3 — mcq

**Prompt:** How does a cold-read check test chunk quality?

**Answer format:** One displayed option number.

1. Read one chunk alone and check whether its rule stays clear
2. Read the full source so neighboring context fills any gaps
3. Ask generation to infer unclear references from prior knowledge

### chunking.d2.q4 — mcq

**Prompt:** A chunk contains a rule but not its exception. What can happen?

**Answer format:** One displayed option number.

1. Request more chunks and assume the exception will arrive with the rule
2. The answer may omit a qualification that changes the rule
3. Treat the rule as complete even when its exception is separate

### chunking.d2.q5 — mcq

**Prompt:** Which check catches a dangling reference inside a chunk?

**Answer format:** One displayed option number.

1. Read the chunk alone and verify its references resolve locally
2. Assume the referenced section will arrive with this chunk
3. Prompt generation to infer what the missing reference means

### chunking.d2.q6 — mcq

**Prompt:** A rule and its exception only make sense together. How should they be cut?

**Answer format:** One displayed option number.

1. Leave the statements in separate chunks and rely on generation to connect them
2. Keep the rule and exception in the same readable chunk
3. Ask generation to infer the exception from policy wording

### chunking.d2.q7 — mcq

**Prompt:** Where should a prose split usually fall?

**Answer format:** One displayed option number.

1. At a sentence or paragraph boundary that keeps one complete thought
2. Inside each sentence to make chunks similar in character length
3. Between a rule and the exception needed to apply it

### chunking.d2.q8 — multi

**Prompt:** Choose TWO signs that a cut separated related meaning.

**Answer format:** All correct displayed option numbers, comma separated.

1. One sentence per chunk is treated as a universal policy
2. A full handbook is kept together to preserve every detail
3. A clause ends before the number that completes its rule
4. An exception arrives in a different chunk from its rule

### chunking.d2.q9 — ordering

**Prompt:** Order the loop for clean cuts.

**Answer format:** Displayed option numbers in the correct sequence.

1. Read the source
2. Find paragraph and heading breaks
3. Read each chunk with no neighbors
4. Recut any chunk that fails

### chunking.d2.q10 — matching

**Prompt:** Match each cut to the result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Cut at paragraph end
2. Mid-sentence tear
3. Rule split from exception

**Right terms:**
1. Answers omit the caveat
2. The generator invents the missing number
3. The claim stays whole

### chunking.d2.q11 — cloze

**Prompt:** Complete the cold-read rule.

**Answer format:** For each blank in order, the displayed word-bank number.

**Template:** If you cannot read a chunk ___, do not ___ it that way.

1. faster
2. cold
3. store
