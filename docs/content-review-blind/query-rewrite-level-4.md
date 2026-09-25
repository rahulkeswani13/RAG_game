# Query rewriting — blind review

World: `query-rewrite` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Resolve a follow-up from supplied history** — A follow-up such as “Does that apply to annual plans?” needs its earlier subject. If the earlier turn named a refund policy, rewrite the search query as “refund policy for annual plans.” Use the actual conversation history; if the reference is unclear, ask instead of guessing.

**Caption:** Use the earlier turn to make the follow-up query self-contained.

**Budget the extra work** — A rewrite adds model time and cost before retrieval. Speed is the wait to the first generated token, including rewrite and retrieval. Cost counts rewrite, retrieval, and generation work for the whole request. The bot starts at 0.9 seconds and $1.00; those are its current values, not your grade. Lower is better when quality holds. Skip rewriting acknowledgments and already specific queries.

**Caption:** Use a rewrite when it improves retrieval enough to justify time and cost.

### Scenarios and questions

### query-rewrite.d4.s1 — scenario

**Prompt:** The follow-up says “that,” but the standalone query needs the prior topic.

**Answer format:** One displayed option number.

**Situation:** The prior turn names the refund SLA. The current query queries whether “that” applies to annual plans, so retrieval cannot identify the subject until the application resolves it.

**Input artifact:** Follow-up: Does that apply to annual plans?

1. Skip retrieval and let a larger generator infer the SLA
2. Search the word “that” and rely on retrieval to see chat history
3. Resolve the prior topic and query for refund SLA on annual plans

### query-rewrite.d4.s2 — scenario

**Prompt:** The rewrite maps “the second option” to the wrong plan.

**Answer format:** One displayed option number.

**Situation:** Conversation history lists two plans. The rewrite attaches the first plan’s name, so retrieval returns the wrong document despite fluent wording.

**Input artifact:** Follow-up: the second option

1. Guess the popular plan so the rewritten sentence sounds fluent
2. Send “second option” unchanged and expect retrieval to inspect history
3. Copy the second plan’s recorded name into the query

### query-rewrite.d4.s3 — scenario

**Prompt:** A rewrite call adds wait and cost to acknowledgments that need no search.

**Answer format:** One displayed option number.

**Situation:** The path starts at 0.9 seconds and $1.00 per 1,000 requests. Running a rewrite on “thanks” adds a model call without producing a search query.

**Input artifact:** Lines: Thanks and ok sit next to real follow-ups.

1. Rewrite every utterance with history so all queries sound complete
2. Disable history resolution and let generation infer every reference
3. Rewrite only follow-ups that need earlier context

### query-rewrite.d4.q1 — mcq

**Prompt:** A follow-up such as “what about annual plans?” fails retrieval because…

**Answer format:** One displayed option number.

1. The query omits the earlier topic needed to interpret the follow-up
2. The retrieval service can read prior turns from the chat interface
3. A larger generator can restore the missing document after retrieval

### query-rewrite.d4.q2 — mcq

**Prompt:** The job of a conversational rewrite is to…

**Answer format:** One displayed option number.

1. Assume the index can infer missing nouns from unsent chat history
2. Send the whole conversation to the generator and skip retrieval
3. Combine the current turn with only relevant history for a standalone query

### query-rewrite.d4.q3 — mcq

**Prompt:** Speed on a conversational rewrite path measures…

**Answer format:** One displayed option number.

1. Wait from request start to the first generated token, including rewriting
2. Answer-generation time alone, excluding retrieval and rewriting
3. Time spent rewriting every utterance, even without a search

### query-rewrite.d4.q4 — mcq

**Prompt:** Cost on a conversational rewrite path measures…

**Answer format:** One displayed option number.

1. The retrieval bill alone, excluding the rewrite model’s tokens
2. The generation bill alone, with search and rewrite charged elsewhere
3. The per-request bill for rewriting, retrieval, and generation

### query-rewrite.d4.q5 — multi

**Prompt:** Pick TWO query forms that need conversation-history resolution.

**Answer format:** All correct displayed option numbers, comma separated.

1. ERR-2041 refund status
2. Does that still apply to annual plans?
3. What is the refund SLA for annual plans?
4. What about the second option?

### query-rewrite.d4.q6 — ordering

**Prompt:** Put a follow-up retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Write from those documents
2. Copy needed nouns from earlier turns
3. Hear the short follow-up
4. Look up documents with that string

### query-rewrite.d4.q7 — matching

**Prompt:** Match each conversational line to the right query treatment.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. thanks
2. Does that apply yearly?
3. the second option

**Right terms:**
1. Skip rewrite and lookup
2. Name the policy + yearly
3. Use the second plan's name

### query-rewrite.d4.q8 — mcq

**Prompt:** The initial 0.9 s and $1.00 meters describe…

**Answer format:** One displayed option number.

1. The bot’s current wait and bill, used as starting values
2. A measured cost that excludes the query-rewrite call
3. A measured wait that excludes rewriting and retrieval

### query-rewrite.d4.q9 — mcq

**Prompt:** History compared two plans. The follow-up says “the second option,” but the rewrite omits history and misses that plan’s document. Which check suffers first?

**Answer format:** One displayed option number.

1. Recall@k, because the intended document never entered results
2. Faithfulness, because rewriting directly changes support for answer claims
3. A larger generator, which can restore the document after a miss

### query-rewrite.d4.q10 — mcq

**Prompt:** A rewrite attaches the wrong earlier topic to a follow-up. What failed?

**Answer format:** One displayed option number.

1. The sentence is acceptable when its grammar is fluent
2. The query now names a different subject than the user intended
3. The index can recover the intended topic from unsent history

### query-rewrite.d4.q11 — querylab

**Prompt:** The conversation named the refund SLA. The user now types “what about annual?”. Write a standalone query that names the refund SLA and annual plans.

**Answer format:** The rewritten query text.

1. Free-text query rewrite
