# Agentic RAG — blind review

World: `agentic-rag` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Specify the next search action** — Before another tool call, state what evidence is missing and write a query aimed at finding it. If the first search missed a return exception, the next query can target that exception. Repeating the same vague query gives no reason to expect a different result.

**Caption:** Name the missing evidence and the next query before searching.

**Plan, then act on the plan** — Plan-then-act connects a stated evidence need to a concrete retrieval call. The plan can change after new results arrive, but the system should run the relevant call and inspect its output. A plan with no action or an unrelated search does not close the evidence gap. A targeted cycle retrieves, generates a draft, checks support, retrieves for any remaining gap, then generates the final answer.

**Caption:** The next query follows the identified evidence gap.

### Scenarios and questions

### agentic-rag.d2.s1 — scenario

**Prompt:** A broad refund search misses an exception, and the agent repeats it.

**Answer format:** One displayed option number.

**Situation:** The customer asks whether a purchase made 45 days ago qualifies for a refund. Retrieval returns the general policy, but not the exception. The agent should specify the missing evidence before another call.

**Input artifact:** Search result: General refund policy returned; exception missing.

1. Name the missing exception, then run that targeted search
2. Repeat the broad refund query and expect different results
3. Write a plan but answer before calling retrieval

### agentic-rag.d2.s2 — scenario

**Prompt:** The agent writes a search plan but drafts an answer without running it.

**Answer format:** One displayed option number.

**Situation:** The planned query targets a return exception, but retrieval never runs. The draft still relies on memory and has no source for the exception.

**Input artifact:** Planned query: Find the return exception; no retrieval call ran.

1. Run several unrelated searches before reviewing the plan
2. Run the planned search, inspect it, then draft
3. Treat the written plan as completed retrieval work

### agentic-rag.d2.s3 — scenario

**Prompt:** The agent abandons its planned exception search for a broad query.

**Answer format:** One displayed option number.

**Situation:** The first result is a general refund policy. The next planned call should find its exception, but the agent searches for general refund information instead.

**Input artifact:** Next planned search: Find the exception to the general refund policy.

1. Run the planned search for the missing exception
2. Draft an exception from the general policy alone
3. Add a broad refund search before the targeted query

### agentic-rag.d2.q1 — mcq

**Prompt:** Plan then act means the agent…

**Answer format:** One displayed option number.

1. State the missing evidence, then run a targeted search
2. Run several broad searches before choosing a target
3. Write a plan and use it as the answer

### agentic-rag.d2.q2 — mcq

**Prompt:** Why is repeating a broad query unlikely to find a missed exception?

**Answer format:** One displayed option number.

1. The query still does not target the missing evidence
2. A broad query cannot retrieve policy information
3. Repeated calls guarantee the same response time

### agentic-rag.d2.q3 — mcq

**Prompt:** A search plan exists, but the planned retrieval never runs. What is true?

**Answer format:** One displayed option number.

1. No exception source can arrive until the query runs
2. The written plan counts as completed retrieval
3. The agent should search the whole corpus before drafting

### agentic-rag.d2.q4 — mcq

**Prompt:** Why should the next search stay aimed at the identified evidence gap?

**Answer format:** One displayed option number.

1. A broad extra call supplies better evidence by volume
2. Any tool call is enough once an agent starts searching
3. A targeted query addresses the exception that remains missing

### agentic-rag.d2.q5 — multi

**Prompt:** Choose TWO actions that complete plan then act.

**Answer format:** All correct displayed option numbers, comma separated.

1. Run every available search before reviewing results
2. Name the evidence the next query should find
3. Run the query that targets that evidence
4. Treat the written plan as the returned source

### agentic-rag.d2.q6 — ordering

**Prompt:** Order a targeted plan then act search.

**Answer format:** Displayed option numbers in the correct sequence.

1. Inspect the request and current evidence
2. State which evidence is still missing
3. Write a query for the missing evidence
4. Run the targeted retrieval call

### agentic-rag.d2.q7 — matching

**Prompt:** Match each search behavior to its plan then act failure.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Repeated the broad query
2. Searched an unrelated topic
3. Wrote a query but ran none

**Right terms:**
1. Planned without acting
2. Left the plan’s target
3. Ignored the named evidence gap

### agentic-rag.d2.q8 — mcq

**Prompt:** The next retrieval query should use…

**Answer format:** One displayed option number.

1. The evidence gap identified in the first result
2. A random variation of the original wording
3. An unrelated query with a larger result count

### agentic-rag.d2.q9 — mcq

**Prompt:** Plan then act remains a tool loop because…

**Answer format:** One displayed option number.

1. A check cannot follow a planned retrieval call
2. The plan itself contains every required source
3. The agent still retrieves and inspects the returned evidence

### agentic-rag.d2.q10 — mcq

**Prompt:** The first search misses the exception. What should the next plan do?

**Answer format:** One displayed option number.

1. Write the exception from memory
2. Repeat the same broad query unchanged
3. Revise the query to target the missing exception

### agentic-rag.d2.q11 — stages

**Prompt:** Arrange a second targeted retrieval cycle after a support check.

**Answer format:** Displayed option numbers in the correct sequence.

1. check grounding
2. retrieve again
3. retrieve
4. generate final
5. generate
