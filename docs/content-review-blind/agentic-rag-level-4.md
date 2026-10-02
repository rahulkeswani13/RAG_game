# Agentic RAG — blind review

World: `agentic-rag` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Define when the loop stops** — A stop rule ends retrieval when the needed evidence is sufficient, the call limit is reached, or further search has no useful lead. At the limit, report uncertainty instead of inventing a missing result. A satisfied evidence check should not trigger another search.

**Caption:** Stop on enough evidence, a call cap, or an unresolved gap.

**Count the cost of each call** — Every extra retrieval or model call can add response time and serving cost. Track end-to-end latency, cost, and whether the extra call found useful evidence. Keep the call limit explicit and test how often the loop stops with a supported answer.

**Caption:** Extra calls need measured evidence gain, time, and cost.

### Scenarios and questions

### agentic-rag.d4.s1 — scenario

**Prompt:** The configured cap is six searches; none found the owner source.

**Answer format:** One displayed option number.

**Situation:** The bot starts at 0.9 seconds and $1.00 per 1,000 answers; lower is better. Its configured limit is six searches. Six targeted calls found no owner source or new lead for another query.

**Input artifact:** Search result: Configured cap: six calls. Six targeted searches found no owner source or new lead.

1. Stop at the cap and report the owner is unverified
2. Infer the owner from the studio description
3. Keep searching without a limit until an owner appears

### agentic-rag.d4.s2 — scenario

**Prompt:** Both required sources support the answer, but another search is queued.

**Answer format:** One displayed option number.

**Situation:** The evidence check passed after the second call. A third broad search may return unrelated product documents and increase the bot’s wait and bill without adding support.

**Input artifact:** Evidence check: Both required sources support the requested claims.

1. Add every nearby product document to the answer context
2. Use the checked evidence and end retrieval now
3. Run a third search to increase coverage after the check passed

### agentic-rag.d4.s3 — scenario

**Prompt:** A vague query repeats without a cap and never finds the owner source.

**Answer format:** One displayed option number.

**Situation:** The first search misses. Later calls repeat the same vague query, cost rises, and no returned source names the owner.

**Input artifact:** Repeated search: Same vague query; no owner source; no call cap.

1. Skip evidence checks and infer an owner from context
2. Set a call cap and report any unresolved owner gap
3. Remove limits so repeated searches eventually find an owner

### agentic-rag.d4.q1 — mcq

**Prompt:** A stop rule is…

**Answer format:** One displayed option number.

1. A policy that prohibits every second search
2. A fluent answer that sounds complete
3. A defined condition for ending retrieval

### agentic-rag.d4.q2 — mcq

**Prompt:** The call cap is reached, and no source names the owner. What should the agent do?

**Answer format:** One displayed option number.

1. Keep searching after the configured limit
2. Infer the owner from a related product source
3. Stop and say the sources do not identify the owner

### agentic-rag.d4.q3 — mcq

**Prompt:** The evidence check passes on the second search. What is the next action?

**Answer format:** One displayed option number.

1. Search again to collect unrelated context
2. Draft from the checked evidence and end retrieval
3. Restart the first search to confirm its result

### agentic-rag.d4.q4 — mcq

**Prompt:** Why does an uncapped loop of repeated misses create a production problem?

**Answer format:** One displayed option number.

1. Retrieval calls do not affect end-to-end response time
2. Repeated misses add time and cost without narrowing the gap
3. An unchanged retry may eventually find the missing source

### agentic-rag.d4.q5 — multi

**Prompt:** Choose TWO conditions that can end retrieval.

**Answer format:** All correct displayed option numbers, comma separated.

1. A nearby document could make the context longer
2. The check confirms that needed claims have support
3. The call cap is reached while a needed source is absent
4. The response reads fluently despite a missing source

### agentic-rag.d4.q6 — ordering

**Prompt:** The owner source remains missing after each call. Order the capped search loop.

**Answer format:** Displayed option numbers in the correct sequence.

1. Run one planned retrieval call
2. After that call, check whether a source names the owner
3. At the cap, report that the owner remains unsupported
4. If the source stays missing, continue until the configured call cap

### agentic-rag.d4.q7 — matching

**Prompt:** Match each stopping condition to its next action.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Call cap reached, source missing
2. Sources do not support the claim
3. Evidence check passed

**Right terms:**
1. Report the unresolved gap
2. Refuse that unsupported claim
3. Draft the supported answer

### agentic-rag.d4.q8 — mcq

**Prompt:** The bot starts at 0.9 seconds and $1.00 per 1,000 answers. These show…

**Answer format:** One displayed option number.

1. A required time and cost score for the player
2. The bot’s starting response time and serving cost
3. Evidence that extra searches have no serving cost

### agentic-rag.d4.q9 — mcq

**Prompt:** Why does disabling the evidence check merely to stop sooner fail?

**Answer format:** One displayed option number.

1. A stop condition makes evidence review unnecessary
2. Checks only apply to single-pass retrieval
3. The answer may ship without support from its retrieved sources

### agentic-rag.d4.q10 — mcq

**Prompt:** Which description fits a retrieval stop rule?

**Answer format:** One displayed option number.

1. Invent a plausible claim whenever evidence is missing
2. Continue until every related source has been searched
3. End on sufficient support or report a gap at the cap
