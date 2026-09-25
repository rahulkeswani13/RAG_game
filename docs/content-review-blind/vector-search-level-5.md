# Vector Search — blind review

World: `vector-search` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Name two index families** — Hierarchical navigable small world (HNSW) is a graph index that spends extra memory on links. Inverted file (IVF) groups vectors by cluster and searches selected groups. Increase HNSW search breadth or the number of IVF groups examined to improve neighbor recall, usually with more work.

**Caption:** HNSW follows links; IVF visits clusters. Tune recall against wait.

**Choose from measured constraints** — For a few hundred eligible vectors, an exact scan may be simpler. At larger scale, test HNSW and IVF with your query set, collection size, memory budget, and filters. Compare neighbor recall against exact results and measure query time; do not assume one index wins everywhere.

**Caption:** Select an index with measured recall, time, and memory.

### Scenarios and questions

### vector-search.d5.s1 — scenario

**Prompt:** Twenty million vectors; RAM is available, and wait must stay low.

**Answer format:** One displayed option number.

**Situation:** Reads dominate, the corpus changes on a weekly schedule, and memory is available for graph links. Labeled Recall@k must hold while a full scan exceeds the latency budget.

**Input artifact:** Workload: Large corpus; spare RAM; low wait; labeled recall target.

1. Use HNSW and tune graph exploration against labeled queries
2. Copy benchmark settings and assume they fit this corpus
3. Hold the narrowest graph search because HNSW is exact

### vector-search.d5.s2 — scenario

**Prompt:** RAM is tight and exact scanning misses the 100 ms request target.

**Answer format:** One displayed option number.

**Situation:** The stable collection has 20 million vectors. Exact scanning takes 420 ms against a 100 ms target. Memory cannot grow, overnight index training is available, and labeled Recall@k must hold.

**Input artifact:** Constraints: 20 million vectors; exact scan 420 ms; target 100 ms; limited RAM; training window available.

1. Use HNSW because one public chart ranked it fastest
2. Use IVF, then visit more promising groups as needed
3. Keep exact scanning for coverage despite the measured 420 ms wait

### vector-search.d5.s3 — scenario

**Prompt:** A highly selective region filter starves a shared-index shortlist.

**Answer format:** One displayed option number.

**Situation:** A shared catalog has many regions, and one small region owns very few vectors. A global ANN query followed by a late region filter often returns an empty list because matching neighbors fell outside the shortlist.

**Input artifact:** Region query: Route to the requested region and return its nearest chunks.

1. Ask generation to discard chunks from other regions
2. Search only the requested region, scanning its eligible vectors when few match
3. Keep global ANN and assume the late filter preserves k

### vector-search.d5.q1 — mcq

**Prompt:** Which structure guides HNSW search?

**Answer format:** One displayed option number.

1. Graph links support hops toward nearby vectors
2. Cluster assignments choose groups to probe
3. A fixed search width guarantees exact neighbors

### vector-search.d5.q2 — mcq

**Prompt:** What does IVF use to narrow vector search?

**Answer format:** One displayed option number.

1. Graph links that guide hops between neighbors
2. Clusters with selected groups to search
3. A fixed score threshold copied from another corpus

### vector-search.d5.q3 — mcq

**Prompt:** Against exact top-k neighbors, widening HNSW exploration or visiting more IVF groups usually...

**Answer format:** One displayed option number.

1. Guarantees exact results without additional wait
2. Transfers the same recall gain across corpora without retesting
3. Raises neighbor recall at k while adding search work

### vector-search.d5.q4 — multi

**Prompt:** Pick TWO cases where exact scanning can still win.

**Answer format:** All correct displayed option numbers, comma separated.

1. Millions of vectors with a tight wait target
2. A few hundred vectors with low query volume
3. A public benchmark ranked one index first
4. A hard filter leaves a few hundred allowed vectors

### vector-search.d5.q5 — mcq

**Prompt:** Why does HNSW need more RAM than raw vectors?

**Answer format:** One displayed option number.

1. Centroids and assignments used to select IVF groups
2. It stores neighbor links for graph navigation
3. Extra graph links that make every top-k result exact

### vector-search.d5.q6 — ordering

**Prompt:** Order a measured index choice for a production workload.

**Answer format:** Displayed option numbers in the correct sequence.

1. Score the candidate on labeled queries
2. Keep the lowest-cost setting that clears targets
3. Choose HNSW, IVF, or an exact scan of eligible vectors
4. Record corpus size, RAM, and filter selectivity

### vector-search.d5.q7 — matching

**Prompt:** Match each vector-search structure to its operating tradeoff.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Exact scan
2. IVF
3. HNSW

**Right terms:**
1. Clusters; select groups to probe
2. Graph hops; extra link memory
3. Small corpus or allowed set

### vector-search.d5.q8 — mcq

**Prompt:** Why scan an extremely selective region’s eligible vectors directly?

**Answer format:** One displayed option number.

1. Generation can discard other regions after receiving their chunks
2. A late global filter can miss that region, while few eligible vectors are cheap to scan
3. Filtering after a global shortlist preserves all nearby regional chunks

### vector-search.d5.q9 — mcq

**Prompt:** How should a public ANN speed chart influence your index choice?

**Answer format:** One displayed option number.

1. Use it as a starting point, then test your queries
2. Ship its fastest setting because rankings transfer
3. Assume its Recall@k equals exact search on your data

### vector-search.d5.q10 — mcq

**Prompt:** After changing graph width or IVF groups visited, you should...

**Answer format:** One displayed option number.

1. Recheck Recall@k on labeled queries
2. Keep the prior setting because ANN is exact
3. Copy the setting with the best public benchmark score
