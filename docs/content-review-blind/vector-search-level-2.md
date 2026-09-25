# Vector Search — blind review

World: `vector-search` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**A full scan checks every vector** — An exact flat scan compares the query vector with every stored chunk vector, then returns the closest k. As the collection grows, that work grows too. An index organizes vectors so a search can examine fewer candidates.

**Caption:** Flat scan compares every vector; an index narrows the search.

**Organize the candidate search** — One index connects nearby vectors in a graph and follows those links toward the query. Another groups vectors by cluster and searches promising groups. Both aim to avoid checking every vector; their shortcuts can miss a neighbor.

**Caption:** A graph follows links; clustered groups narrow the search.

### Scenarios and questions

### vector-search.d2.s1 — scenario

**Prompt:** The collection has millions of chunks, and every query scores them all.

**Answer format:** One displayed option number.

**Situation:** An exact scan returned the right neighbors at launch. The catalog now holds millions of chunks, and full scans miss the latency target on ordinary queries.

**Input artifact:** Collection: Millions of vectors; the exact scan exceeds the wait budget.

1. Build an index that narrows which vectors search compares
2. Keep the full scan because it stays fast as data grows
3. Add compute to every full scan as the catalog keeps growing

### vector-search.d2.s2 — scenario

**Prompt:** The collection doubled, but exact-search latency nearly doubled too.

**Answer format:** One displayed option number.

**Situation:** A service grew from four million to eight million chunk vectors. Exact search still checks every vector, and response time now exceeds its budget.

**Input artifact:** Query path: Eight million vectors are scored on each request.

1. Raise k and send every nearby chunk downstream
2. Organize vectors in an index before the next query
3. Keep exact search because each scan has fixed work

### vector-search.d2.s3 — scenario

**Prompt:** A 400-chunk corpus already scans within the latency budget.

**Answer format:** One displayed option number.

**Situation:** Traffic is low, the corpus changes daily, and an exact scan finishes in a few milliseconds. A proposed index would add build and tuning work without meeting a current need.

**Input artifact:** Corpus: 400 chunks; exact scan already meets the latency target.

1. Keep exact search while the full scan remains cheap
2. Raise k and send more chunks to generation despite adequate results
3. Build an index even when a small exact scan already meets target

### vector-search.d2.q1 — mcq

**Prompt:** At scale, what does a vector index provide?

**Answer format:** One displayed option number.

1. A score cutoff copied across unrelated datasets
2. A larger k value that improves answers by adding more context
3. A structure that skips many distance comparisons

### vector-search.d2.q2 — mcq

**Prompt:** Why does a full scan slow as the collection doubles?

**Answer format:** One displayed option number.

1. k becomes a score threshold and skips comparisons
2. Each added chunk adds another distance comparison
3. Per-query work stays flat after warm-up

### vector-search.d2.q3 — mcq

**Prompt:** How does a neighbor graph guide vector search?

**Answer format:** One displayed option number.

1. Links guide movement toward closer vectors
2. A high similarity score that proves a linked chunk answers
3. A fixed score cutoff that replaces graph navigation

### vector-search.d2.q4 — mcq

**Prompt:** How do cluster buckets reduce comparisons?

**Answer format:** One displayed option number.

1. Search opens groups likely to contain close vectors
2. An index is worthwhile even when a small scan is already cheap
3. A full scan stays low latency at any collection size

### vector-search.d2.q5 — multi

**Prompt:** Pick TWO index shapes taught at this altitude.

**Answer format:** All correct displayed option numbers, comma separated.

1. Exact scan across every vector in the corpus
2. Cluster buckets with likely groups to search
3. Neighbor graph with links between vectors
4. A fixed score cutoff copied from another corpus

### vector-search.d2.q6 — ordering

**Prompt:** Order a move from a full scan to an index.

**Answer format:** Displayed option numbers in the correct sequence.

1. Choose graph links or cluster buckets
2. Build the chosen index structure
3. Search within the organized vector candidates
4. Notice comparisons grow with corpus size

### vector-search.d2.q7 — matching

**Prompt:** Match each search structure to its work pattern.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Neighbor graph
2. Cluster buckets
3. Flat store

**Right terms:**
1. Score every vector
2. Hop toward close vectors
3. Open likely groups

### vector-search.d2.q8 — mcq

**Prompt:** If an exact-scan collection doubles in size, its comparisons cost...

**Answer format:** One displayed option number.

1. Roughly twice as many distance comparisons
2. Fewer comparisons because k adapts to the corpus
3. About the same after the first full scan

### vector-search.d2.q9 — mcq

**Prompt:** Under a strict response-time target, when can a flat exact scan still be right?

**Answer format:** One displayed option number.

1. When exact coverage matters despite a measured time over target
2. When a public benchmark ranks that index first
3. When the corpus is small and the scan meets its target

### vector-search.d2.q10 — mcq

**Prompt:** What does duplicating every vector do to an exact scan?

**Answer format:** One displayed option number.

1. It scores both copies and increases scan work
2. Repeated chunks improve answers by adding extra evidence
3. It raises recall without adding distance comparisons

### vector-search.d2.q11 — scatter

**Prompt:** Place the query near relevant chunks and the unrelated chunk apart on the empty concept map.

**Answer format:** For each displayed chip, give [x,y] on an empty 8×6 grid (x: 0–7, y: 0–5). Any location works if related chips cluster and unrelated chips are apart.

1. query: reset password
2. Cafeteria lunch menu
3. Change login credentials
4. Forgot password email
