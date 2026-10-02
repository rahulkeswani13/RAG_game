# Vector Search — blind review

World: `vector-search` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Find nearby chunks** — An embedding model (software that turns text into vectors) creates vectors for a query and each document chunk. Their vector space is the shared coordinate system used to compare them. Vector search ranks chunks by how close their vectors are. Nearby vectors can represent related meaning even when their words differ.

**Caption:** The query vector is closest to chunks about the same question.

**Name the nearest neighbors** — The closest chunk vectors are the query’s nearest neighbors. The result count, k, says how many to return. If k is three, search returns the three closest chunks by the chosen distance measure; closeness alone does not prove an answer is supported.

**Caption:** k = 3 returns three nearby chunk vectors.

### Scenarios and questions

### vector-search.d1.s1 — scenario

**Prompt:** The refund query and policy chunk use different wording.

**Answer format:** One displayed option number.

**Situation:** A customer asks, “How long can I get my money back?” The source says, “Returns are accepted within 30 days.” Their exact terms differ, but the vectors are close.

**Input artifact:** Query: How long can I get my money back?

1. Rank chunks by distance from the query vector
2. Treat the nearest vector as proof that the chunk answers
3. Require the query and chunk to share exact terms

### vector-search.d1.s2 — scenario

**Prompt:** Two leave-policy chunks rank near a query, but only one states eligibility.

**Answer format:** One displayed option number.

**Situation:** A query asks who qualifies for parental leave. One nearby chunk describes how to file a request; another states the eligibility rule. Vector search ranks the filing chunk slightly closer to the query.

**Input artifact:** Query: Who qualifies for parental leave?

1. Read the nearest chunks and select the eligibility rule
2. Treat the top-ranked chunk as proof of eligibility
3. Require the query and chunk to share exact terms

### vector-search.d1.s3 — scenario

**Prompt:** A new policy chunk uses terminology different from the query.

**Answer format:** One displayed option number.

**Situation:** The chunk says “caregiver absence” while users ask about “parental leave.” It has been embedded with the same model as the query, but exact-word search still misses it.

**Input artifact:** Query: Where is the parental-leave rule?

1. Require the query and chunk to share exact terms
2. Compare its vector with the query vector
3. Use the highest similarity score as proof of support

### vector-search.d1.q1 — mcq

**Prompt:** Nearest-neighbor search ranks chunks by their...

**Answer format:** One displayed option number.

1. Distance from the query vector
2. The highest score treated as proof of support
3. Exact words shared with the query

### vector-search.d1.q2 — mcq

**Prompt:** Why use vector distance when query wording differs from a policy chunk?

**Answer format:** One displayed option number.

1. It can rank related chunks despite different wording
2. It proves the closest chunk supports every answer claim
3. It requires exact query terms before ranking chunks

### vector-search.d1.q3 — mcq

**Prompt:** In nearest-neighbor search, k tells retrieval...

**Answer format:** One displayed option number.

1. How many candidates to inspect before returning results
2. How many closest chunks to return
3. Which similarity score ends the search

### vector-search.d1.q4 — mcq

**Prompt:** Two unrelated chunks should have vectors that...

**Answer format:** One displayed option number.

1. Sit far apart in the vector space
2. Cluster because they share familiar support vocabulary
3. Stay close because a high score proves relevance

### vector-search.d1.q5 — mcq

**Prompt:** A customer asks about the refund window. Which chunk is the nearest neighbor?

**Answer format:** One displayed option number.

1. Returns accepted within 30 days
2. Return-shipment tracking instructions
3. Refund processing staff contact details

### vector-search.d1.q6 — multi

**Prompt:** Pick TWO chunks likely to be nearest a query about refund eligibility.

**Answer format:** All correct displayed option numbers, comma separated.

1. Exact “refund” overlap in fraud guidance
2. Refund eligibility period
3. Return requests accepted within thirty days
4. Refund receipt formatting requirements

### vector-search.d1.q7 — ordering

**Prompt:** Order nearest-neighbor retrieval from stored chunks to candidates.

**Answer format:** Displayed option numbers in the correct sequence.

1. Encode the query with the same model
2. Encode each stored chunk as a vector
3. Read the nearest chunks as answer candidates
4. Keep the k closest chunk vectors

### vector-search.d1.q8 — matching

**Prompt:** Match each nearest-neighbor idea to its meaning.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. k
2. Vector distance
3. Nearest

**Right terms:**
1. Closest in vector space to the query
2. Number of candidate chunks returned
3. Ranks chunks by semantic proximity

### vector-search.d1.q9 — mcq

**Prompt:** A relevant chunk ranks just below the returned top k. What might help?

**Answer format:** One displayed option number.

1. Increase k to include more nearest candidates
2. Trust the top-ranked chunk as sufficient evidence
3. Require exact query terms in every chunk

### vector-search.d1.q10 — mcq

**Prompt:** A new chunk should rank near related queries when its vector...

**Answer format:** One displayed option number.

1. Shares exact words with every related query
2. Uses a different embedding model than the query
3. Uses vectors made by the same embedding model as the query
