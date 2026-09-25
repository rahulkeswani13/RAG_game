# Agentic RAG — blind review

World: `agentic-rag` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Retrieve, check, and retrieve again** — An agentic RAG loop lets a system inspect retrieved evidence, identify a missing fact, and call retrieval again before answering. A second search should address a real gap. If the evidence already supports the answer, another call adds work without a clear benefit.

**Caption:** Search, check the evidence, and search again only for a missing fact.

**Each retrieval call has a purpose** — The tool loop is a sequence of search calls informed by their results. After the first call, check which claim lacks evidence, then decide whether another search can find it. Drafting a claim from memory and adding a citation later does not ground it. The 55% and 60% starting bars describe the bot’s current evidence results, not your grade; higher is better.

**Caption:** An observed evidence gap justifies the next retrieval call.

### Scenarios and questions

### agentic-rag.d1.s1 — scenario

**Prompt:** A fee answer ships although retrieval missed the required exception.

**Answer format:** One displayed option number.

**Situation:** A customer asks for the refund fee cap. Retrieval returns a general policy, but the draft states a cap that this source does not support.

**Input artifact:** Answer draft: Fee cap stated; general refund policy retrieved.

1. Infer the fee cap from a similar refund policy
2. Send the unsupported fee answer to keep response time low
3. Check the draft; retrieve the missing exception

### agentic-rag.d1.s2 — scenario

**Prompt:** The retrieved policy supports the fee cap, but the agent keeps searching.

**Answer format:** One displayed option number.

**Situation:** The required policy is present in the retrieved evidence. Further searches return nearby product rules, and the answer combines them with the supported fee cap.

**Input artifact:** Retrieved evidence: Matching policy contains the requested fee cap.

1. Include every nearby product policy in the answer context
2. Check support and answer from the matching policy
3. Search again for broader coverage after the cap is supported

### agentic-rag.d1.s3 — scenario

**Prompt:** The agent drafts a 14-day return window before retrieval finds a 30-day policy.

**Answer format:** One displayed option number.

**Situation:** The answer draft states a 14-day return window from memory. A later retrieval finds the policy’s 30-day window, but the answer keeps its original number.

**Input artifact:** Draft and source: Draft says 14 days; retrieved policy says 30 days.

1. Rely on a stricter prompt instead of retrieving policy
2. Keep the 14-day window and add a later citation
3. Retrieve the policy, draft from it, then check support

### agentic-rag.d1.q1 — mcq

**Prompt:** A tool loop checks evidence before deciding whether to search again. Which sequence fits?

**Answer format:** One displayed option number.

1. Repeat searches until the answer contains many documents
2. Retrieve evidence, draft, check support, then search for a gap
3. Retrieve once and answer without checking the returned evidence

### agentic-rag.d1.q2 — mcq

**Prompt:** The first retrieval misses a required policy exception. What should the agent do?

**Answer format:** One displayed option number.

1. Send the draft with an inferred exception
2. Cite the general policy as proof of the exception
3. Search for the missing exception with a targeted query

### agentic-rag.d1.q3 — mcq

**Prompt:** The retrieved policy supports the answer. What should the agent do next?

**Answer format:** One displayed option number.

1. Answer from the source after checking its support
2. Add nearby policies to the answer context
3. Search again for broader coverage

### agentic-rag.d1.q4 — mcq

**Prompt:** Why can drafting from memory before retrieval leave an answer ungrounded?

**Answer format:** One displayed option number.

1. Its claim exists before retrieved evidence can support it
2. The answer is fluent enough to establish its policy claim
3. Retrieval works only when the user names a source

### agentic-rag.d1.q5 — multi

**Prompt:** Choose TWO reasons for another retrieval call.

**Answer format:** All correct displayed option numbers, comma separated.

1. The draft states a claim absent from retrieved evidence
2. A required policy source is missing
3. Every answer should use a fixed number of searches
4. More documents would make the answer look thorough

### agentic-rag.d1.q6 — ordering

**Prompt:** Order a basic retrieval and evidence check.

**Answer format:** Displayed option numbers in the correct sequence.

1. Check whether evidence supports the draft
2. Search again only if a check finds a gap
3. Draft from the retrieved source
4. Retrieve the source evidence

### agentic-rag.d1.q7 — matching

**Prompt:** Match each retrieval miss to the step it skipped.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Drafted from memory first
2. Sent an unsupported claim
3. Searched after full support

**Right terms:**
1. Added an unnecessary call
2. Skipped initial retrieval
3. Skipped evidence check

### agentic-rag.d1.q8 — mcq

**Prompt:** How does an agentic retrieval loop differ from a single-pass call?

**Answer format:** One displayed option number.

1. It runs a second search for every question
2. A citation by itself proves the answer has support
3. It can target another search after finding a gap

### agentic-rag.d1.q9 — mcq

**Prompt:** The two starting percentage bars describe…

**Answer format:** One displayed option number.

1. Proof that the retrieval loop has finished
2. The bot’s current evidence results before your change
3. A required score for clearing this level

### agentic-rag.d1.q10 — mcq

**Prompt:** What makes a second retrieval call part of a useful tool loop?

**Answer format:** One displayed option number.

1. The agent repeats each query on a fixed schedule
2. A check finds a gap that the next query can target
3. A longer prompt can replace retrieving source evidence
