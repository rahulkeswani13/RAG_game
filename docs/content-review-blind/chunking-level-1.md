# Chunking — blind review

World: `chunking` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Split sources for retrieval** — Document chunking (splitting a source into smaller text units) lets retrieval return the passage that matches a question instead of one long file. This keeps unrelated sections out of the generation input without discarding the source.

**A chunk must stand alone** — A chunk is one stored text unit, such as a paragraph or short section, that retrieval can return. Keep enough surrounding text for a rule to identify its subject; the chunk should make sense without relying on a neighboring fragment.

### Scenarios and questions

### chunking.d1.s1 — scenario

**Prompt:** Retrieval returns a whole policy, and the answer mixes in an unrelated travel rule.

**Answer format:** One displayed option number.

**Situation:** The source says refunds are available for 30 days on unopened items. A whole policy chunk also contains travel rules, and the answer includes a travel condition in its refund reply.

**Input artifact:** Source before the change: The refund rule and travel rules share one chunk.

1. Split by policy section so retrieval returns the refund rule
2. Send the full policy again so the generator has more context
3. Use one sentence per chunk across every policy document

### chunking.d1.s2 — scenario

**Prompt:** A leave answer includes travel rules from the full handbook.

**Answer format:** One displayed option number.

**Situation:** The handbook says employees may take fourteen days of parental leave. A handbook-wide chunk also contains unrelated travel policies, and the answer mixes the two.

**Input artifact:** Source before the change: The leave rule and unrelated travel policy arrive in one handbook-wide chunk.

1. Add handbook material so the answer has full coverage
2. Create section chunks so retrieval can return the leave rule
3. Prompt the generator to infer which policy section applies

### chunking.d1.s3 — scenario

**Prompt:** One-word chunks contain “days” and “except,” but no complete refund rule.

**Answer format:** One displayed option number.

**Situation:** The source rule reads “Refunds are allowed for 14 days, except opened items.” One-word chunks return “days” and “except,” but neither states the rule.

**Input artifact:** Stored chunks: “14” and “except” arrive separately; neither chunk states the refund window or what the exception covers.

1. Keep the whole manual in one chunk for every query
2. Keep the refund rule and exception together in one chunk
3. Keep reducing every policy into smaller chunks

### chunking.d1.q1 — mcq

**Prompt:** Why split a long policy into chunks before retrieval?

**Answer format:** One displayed option number.

1. Let retrieval return the section that answers the query
2. Use one sentence per chunk across every document type
3. Keep the entire policy in one chunk so retrieval includes every section

### chunking.d1.q2 — mcq

**Prompt:** What risk comes from storing a whole handbook as one chunk?

**Answer format:** One displayed option number.

1. Unrelated policies compete with the requested rule
2. Ask generation to infer the right policy from the query alone
3. Keep the whole handbook together so each query receives full context

### chunking.d1.q3 — mcq

**Prompt:** What does chunking let retrieval do at answer time?

**Answer format:** One displayed option number.

1. Send every chunk so no source detail can be missed
2. Select a focused section instead of the entire source
3. Ask the generator to state likely policy terms from general knowledge

### chunking.d1.q4 — mcq

**Prompt:** A reply mixes refund and travel policies. Which change addresses the chunking cause?

**Answer format:** One displayed option number.

1. Include more of the handbook because context improves every answer
2. Apply one fixed chunk length to every document type
3. Split by coherent sections so retrieval can isolate each rule

### chunking.d1.q5 — mcq

**Prompt:** Which description defines a chunk in this course?

**Answer format:** One displayed option number.

1. A fragment that needs neighboring text to finish its rule
2. A stored text segment that makes sense on its own
3. A full source document included with every query

### chunking.d1.q6 — mcq

**Prompt:** Why are one-word chunks difficult to use for policy questions?

**Answer format:** One displayed option number.

1. Assume the model can restore omitted policy relationships from training
2. Fragments lose the context that identifies rules and exceptions
3. Assume retrieval reunites adjacent one-word fragments automatically

### chunking.d1.q7 — mcq

**Prompt:** Answers mix sections from one giant chunk. What is a sound first fix?

**Answer format:** One displayed option number.

1. Split at coherent sections so retrieval can select one policy
2. Use one-sentence chunks for every document and query
3. Add a longer prompt telling generation to ignore unrelated handbook sections

### chunking.d1.q8 — multi

**Prompt:** Choose TWO properties that make chunks useful for retrieval.

**Answer format:** All correct displayed option numbers, comma separated.

1. Ask generation to fill relationships missing from retrieved text
2. Retrieval can return a section without the entire source
3. Each chunk preserves enough text for a complete policy point
4. One global chunk size fits every document type

### chunking.d1.q9 — ordering

**Prompt:** Order source preparation and answer generation, from the original file to the reply.

**Answer format:** Displayed option numbers in the correct sequence.

1. Hear the question
2. Write from the returned chunk
3. Split the source into stand-alone chunks
4. Look up a matching chunk

### chunking.d1.q10 — matching

**Prompt:** Match each stored chunk to what happens next.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. chunks are single words
2. One chunk holds the whole file
3. A stand-alone section

**Right terms:**
1. No chunk can answer the question
2. Lookup can fetch a usable answer
3. The helpful line hides inside
