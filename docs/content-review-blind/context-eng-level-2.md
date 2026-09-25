# Context engineering — blind review

World: `context-eng` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
