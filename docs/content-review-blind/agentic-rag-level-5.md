# Agentic RAG — blind review

World: `agentic-rag` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Evaluate the path as well as the answer** — Agent evaluation reviews the tool trace: which queries ran, what evidence each returned, and why the loop stopped. A supported final answer can still follow unnecessary calls. Score evidence coverage, claim support, and wasted work separately.

**Caption:** Inspect the retrieval trace and final answer together.

**Compare traces on the same task** — Two runs may produce the same correct answer with different search paths. Prefer the path that found required evidence with fewer irrelevant calls and an appropriate stop. Review failures where the final answer looked right but the trace contained unsupported leaps.

**Caption:** Compare needed evidence, unnecessary calls, and stopping behavior.

### Scenarios and questions

### agentic-rag.d5.s1 — scenario

**Prompt:** The answer is grounded, but its retrieval path contains four useless calls.

**Answer format:** One displayed option number.

**Situation:** The user receives a supported answer, but four extra searches raised the serving bill to four times its target. Reviewers need a score for the path as well as the final answer.

**Input artifact:** Completed run: Grounded final answer; four searches added no needed evidence.

1. Score only the final answer and ignore earlier searches
2. Score useful searches, the stop, and the grounded answer
3. Reward the run because its trace contains many searches

### agentic-rag.d5.s2 — scenario

**Prompt:** A nightly score rewards long retrieval paths, so teams add dummy calls.

**Answer format:** One displayed option number.

**Situation:** The current score treats the number of searches as effort. Teams add calls after evidence is sufficient, increasing response time and cost.

**Input artifact:** Scoring behavior: More calls score higher even after evidence is sufficient.

1. Keep rewarding every call as proof of stronger reasoning
2. Score useful evidence gains and a correct stop
3. Ban every second search, even when evidence is missing

### agentic-rag.d5.s3 — scenario

**Prompt:** Two traces end with the same supported answer, but one wanders.

**Answer format:** One displayed option number.

**Situation:** Trace A makes unrelated calls and continues after the evidence check passes. Trace B follows its plan, retrieves the required sources, and ends on time.

**Input artifact:** Two retrieval traces: A wanders after a pass; B follows its plan.

1. Treat the equal final answers as proof that both paths are equal
2. Prefer A because more calls show a stronger retrieval effort
3. Prefer B: needed sources retrieved and loop ended on time

### agentic-rag.d5.q1 — mcq

**Prompt:** Agent evaluation reviews…

**Answer format:** One displayed option number.

1. Only the final answer after all calls are hidden
2. Useful searches, the stop decision, and the final answer
3. The number of calls as a measure of effort

### agentic-rag.d5.q2 — mcq

**Prompt:** A grounded answer follows four useless extra searches. How should it score?

**Answer format:** One displayed option number.

1. Pass the answer and fail its inefficient retrieval path
2. Reward the path because it made many calls
3. Pass the entire run because the ending is grounded

### agentic-rag.d5.q3 — mcq

**Prompt:** A score rewards raw search count. What behavior will it encourage?

**Answer format:** One displayed option number.

1. Add searches that do not improve the evidence
2. Limit calls to those justified by a missing claim
3. Stop after the required sources support the answer

### agentic-rag.d5.q4 — mcq

**Prompt:** Two traces reach the same grounded answer. Which path should score better?

**Answer format:** One displayed option number.

1. The trace that changed tools after its check passed
2. The trace with more calls and broader searches
3. The trace that followed its plan and stopped on time

### agentic-rag.d5.q5 — multi

**Prompt:** Choose TWO parts of the retrieval path that agent evaluation should score.

**Answer format:** All correct displayed option numbers, comma separated.

1. Whether the stop condition was met appropriately
2. Whether each search addressed a real evidence need
3. Whether the agent used every available search tool
4. Whether the final sentence used many words

### agentic-rag.d5.q6 — ordering

**Prompt:** Order a review of an agent retrieval trace.

**Answer format:** Displayed option numbers in the correct sequence.

1. Score the final answer and its source support
2. Review the evidence reason for each search
3. Read the planned searches
4. Check whether retrieval stopped appropriately

### agentic-rag.d5.q7 — matching

**Prompt:** Match each retrieval trace failure to the evaluation result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Four calls add no required evidence
2. Search continued after a passed check
3. Only the final answer was scored

**Right terms:**
1. Repeated calls wasted time without evidence gain
2. The stop rule failed
3. Earlier path decisions went unreviewed

### agentic-rag.d5.q8 — mcq

**Prompt:** Why should agent evaluation review a trace while the loop runs?

**Answer format:** One displayed option number.

1. A grounded ending makes every earlier call irrelevant
2. Unnecessary calls already add wait and serving cost
3. A longer trace proves the system searched more carefully

### agentic-rag.d5.q9 — mcq

**Prompt:** The bot starts at 55% Recall@k and 60% Faithfulness. What do the values mean?

**Answer format:** One displayed option number.

1. The bot’s current evidence coverage and answer support
2. Proof that any retrieved source supports each final claim
3. A player threshold that must be reached to clear the level

### agentic-rag.d5.q10 — mcq

**Prompt:** When does an agent evaluation support shipping a retrieval loop?

**Answer format:** One displayed option number.

1. The final answer passes while calls and stopping stay unreviewed
2. Needed evidence arrives, the loop stops correctly, and claims stay supported
3. A long retrieval path ends with fluent language
