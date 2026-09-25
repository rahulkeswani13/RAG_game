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

## Level 3

### Teaching panels

**Shortcuts can miss neighbors** — An index that skips candidates may miss one of the true nearest chunk vectors. Compare its results with an exact scan on the same queries to measure that loss. Wider search usually checks more candidates and takes longer.

**Caption:** Compare indexed results with exact results on the same queries.

**Measure approximate search** — Approximate nearest neighbor search (ANN) uses shortcuts for speed, with possible misses. For ANN, neighbor recall at k is the share of exact top-k neighbors it finds; RAG Recall@k asks whether relevant evidence was retrieved. Measure both on representative queries. Faithfulness still checks support for generated claims.

**Caption:** Measure neighbor recall and wait; check answer support separately.

### Scenarios and questions

### vector-search.d3.s1 — scenario

**Prompt:** Exact search takes 800 ms; the request budget is 50 ms.

**Answer format:** One displayed option number.

**Situation:** The full scan finds exact nearest chunks, but its 800 ms latency exceeds a 50 ms target. Product can tolerate a measured tradeoff in both exact-neighbor coverage and relevant evidence coverage.

**Input artifact:** Latency target: Exact scan: 800 ms. Request budget: 50 ms.

1. Treat approximate results as identical to exact top-k
2. Widen search to the maximum and return every candidate
3. Use approximate search; measure ANN neighbor recall and RAG Recall@k

### vector-search.d3.s2 — scenario

**Prompt:** The new index is fast, but labeled Recall@k fell below target.

**Answer format:** One displayed option number.

**Situation:** After approximate search shipped to staging, response time improved while labeled queries missed needed chunks. The team must recover measured recall without losing the response-time budget.

**Input artifact:** Evaluation: Wait improved; measured Recall@k dropped below its target.

1. Assume approximate top-k matches exact results
2. Widen index exploration, then recheck recall and wait
3. Raise output k and assume the missing chunks return

### vector-search.d3.s3 — scenario

**Prompt:** An 800-chunk collection scans instantly at current traffic.

**Answer format:** One displayed option number.

**Situation:** The exact scan meets the latency target with low query volume. A proposal adds approximate search “for future scale,” but no forecast or measured need supports the extra index.

**Input artifact:** Current workload: 800 vectors; exact scan meets latency and recall targets.

1. Use ANN and treat its candidates as exact results
2. Add an index even when exact search meets target
3. Keep exact search while it meets current targets

### vector-search.d3.q1 — mcq

**Prompt:** Which tradeoff defines approximate nearest-neighbor search?

**Answer format:** One displayed option number.

1. Less search work, with guaranteed exact nearest neighbors
2. The same full-scan work, with fewer displayed results
3. Less search work, with possible missed nearest neighbors

### vector-search.d3.q2 — mcq

**Prompt:** Why can an exact nearest-neighbor scan be slow at scale?

**Answer format:** One displayed option number.

1. Each query scores all stored vectors
2. Using k as a score cutoff skips distance comparisons
3. Full-scan latency stays flat as the corpus grows

### vector-search.d3.q3 — mcq

**Prompt:** Approximate search trades...

**Answer format:** One displayed option number.

1. Trade some ANN neighbor recall to reduce retrieval wait
2. More returned candidates without additional search work
3. Exact results for fewer distance calculations

### vector-search.d3.q4 — mcq

**Prompt:** On labeled RAG questions, Recall@k asks whether...

**Answer format:** One displayed option number.

1. Whether raising k guarantees grounded answer claims
2. Its score passes a cutoff reused across all corpora
3. A relevant chunk appears within the first k results

### vector-search.d3.q5 — multi

**Prompt:** Pick TWO true statements about approximate nearest-neighbor search.

**Answer format:** All correct displayed option numbers, comma separated.

1. It proves generated claims are grounded without separate checks
2. It guarantees the same top-k as an exact scan
3. Exact search provides a ground truth comparison
4. It can miss a true nearest neighbor

### vector-search.d3.q6 — ordering

**Prompt:** Order a measured move from exact search to ANN.

**Answer format:** Displayed option numbers in the correct sequence.

1. Measure recall and wait after the change
2. Record exact-search results on labeled queries
3. Keep the smallest width that clears both targets
4. Widen how far the index explores

### vector-search.d3.q7 — matching

**Prompt:** Match each retrieval term to the job it measures.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k
2. ANN
3. Faithfulness

**Right terms:**
1. Did answer claims follow retrieved evidence?
2. Faster search that may miss neighbors
3. Did a needed chunk enter top k?

### vector-search.d3.q8 — mcq

**Prompt:** After a faster index, Faithfulness still checks...

**Answer format:** One displayed option number.

1. Whether a higher Recall@k guarantees every claim is grounded
2. Whether answer claims are supported by retrieved chunks
3. Whether a high vector score is proof that claims are supported

### vector-search.d3.q9 — mcq

**Prompt:** An 800-chunk corpus scans instantly at low traffic. What fits?

**Answer format:** One displayed option number.

1. Use an exact scan while it meets the target
2. Add an index even while the scan meets its target
3. Use approximate results and assume they match exact top-k

### vector-search.d3.q10 — mcq

**Prompt:** A green latency dashboard after ANN proves...

**Answer format:** One displayed option number.

1. Public benchmark recall transfers to this workload
2. No nearest neighbor was missed because ANN is exact
3. Speed improved; neighbor recall and RAG Recall@k still need tests

## Level 4

### Teaching panels

**Filter by document metadata** — A metadata filter limits which chunks are eligible for a query. For example, a French support question can search chunks labeled French. Apply the filter during candidate search, then rank eligible chunks by vector distance.

**Caption:** Filter to the relevant language before ranking nearby vectors.

**Filtering after top k can starve results** — Suppose the global top ten has only two French chunks. Filtering that list afterward returns two, even if more French chunks were nearby outside the top ten. Filter during search or search more candidates, then measure both result coverage and response time.

**Caption:** A global top ten may leave too few eligible chunks after filtering.

### Scenarios and questions

### vector-search.d4.s1 — scenario

**Prompt:** Search returns a chunk from the wrong product line.

**Answer format:** One displayed option number.

**Situation:** A global nearest-neighbor search returns an enterprise-plan chunk for a consumer-plan query. Asking generation to omit other product lines does not change which chunk retrieval selected.

**Input artifact:** Product line: Return the nearest chunks for the consumer plan only.

1. Filter to the product line before ranking candidate chunks
2. Keep global results and ask generation to omit other product lines
3. Filter after ANN and assume the shortlist stays complete

### vector-search.d4.s2 — scenario

**Prompt:** Filtering the global nearest ten leaves only two regional results.

**Answer format:** One displayed option number.

**Situation:** Only 15% of chunks belong to the requested region. Search chooses ten global neighbors first, then drops eight; relevant regional chunks may rank outside that shortlist.

**Input artifact:** Region filter: Return the nearest chunks from the requested region only.

1. Keep postfiltering and assume ten results remain available
2. Filter to the region before selecting the nearest ten
3. Increase global k and assume regional recall is guaranteed

### vector-search.d4.s3 — scenario

**Prompt:** A region filter keeps 0.1% of a shared index’s chunks.

**Answer format:** One displayed option number.

**Situation:** The team proposes k=5000, then dropping chunks from other regions. This sharp filter increases wait and cost, and some matching neighbors still sit beyond the global shortlist.

**Input artifact:** Region rule: Return only chunks from the requested region.

1. Search the region set, or scan that small matching set
2. Over-fetch globally and assume the late region filter is safe
3. Leave search global and ask generation to ignore other regions

### vector-search.d4.q1 — mcq

**Prompt:** Hard metadata rules such as region or product line belong...

**Answer format:** One displayed option number.

1. After ANN, since filtering preserves a complete shortlist
2. Before ranking, within the requested metadata values
3. After retrieval, because generation can ignore mismatched chunks

### vector-search.d4.q2 — multi

**Prompt:** Select TWO effects of filtering the global top ten after search.

**Answer format:** All correct displayed option numbers, comma separated.

1. The eligible top-k is complete by construction
2. Fewer than k eligible chunks may remain
3. Search automatically refills the list after filtering
4. Eligible chunks outside the global ten may be missed

### vector-search.d4.q3 — mcq

**Prompt:** A selective region filter leaves a small matching set. Prefer...

**Answer format:** One displayed option number.

1. Searching globally and filtering after ranking
2. Scanning only the matching regional vectors
3. Asking generation to choose chunks for the requested region

### vector-search.d4.q4 — mcq

**Prompt:** Over-fetching globally and filtering afterward is...

**Answer format:** One displayed option number.

1. A workaround that may still miss allowed neighbors
2. A guarantee that every allowed nearest chunk is returned
3. A way to avoid measuring filter selectivity

### vector-search.d4.q5 — multi

**Prompt:** Pick TWO failures of search-then-filter on a selective region rule.

**Answer format:** All correct displayed option numbers, comma separated.

1. Fewer than k matching regional chunks are returned
2. A full-looking global list proves every chunk matches
3. Matching neighbors outside the global shortlist are missed
4. Generation can filter nonmatching chunks after seeing them

### vector-search.d4.q6 — ordering

**Prompt:** Order a metadata-filtered nearest-neighbor lookup.

**Answer format:** Displayed option numbers in the correct sequence.

1. Return the nearest k matching chunks
2. Constrain search or scan the matching set
3. Generate from the matching chunks
4. Name the metadata rule, such as region or product line

### vector-search.d4.q7 — matching

**Prompt:** Match each metadata-filtering move to its likely result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Generation-only filter
2. Search then filter
3. Filter before ranking

**Right terms:**
1. Nonmatching chunks stay out
2. Mismatched chunks already arrived
3. May return fewer than k

### vector-search.d4.q8 — mcq

**Prompt:** When a hard filter changes the candidate set, measure...

**Answer format:** One displayed option number.

1. Only result count; a larger context is usually better
2. Only generation time, since retrieval is separate
3. Allowed-result coverage and end-to-end response time

### vector-search.d4.q9 — mcq

**Prompt:** Why not leave the region rule to generation?

**Answer format:** One displayed option number.

1. A generation instruction can reliably suppress out-of-region chunks after retrieval
2. The mismatched chunk is already in the model input
3. A late filter after ranking still returns the complete regional top k

### vector-search.d4.q10 — mcq

**Prompt:** A filter that keeps 80% of chunks is milder than one keeping 0.1%. It is...

**Answer format:** One displayed option number.

1. Less likely to empty a postfiltered shortlist, but not guaranteed safe
2. Safe to apply after ANN because most vectors pass
3. A reason to stop measuring whether regional results meet recall targets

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
