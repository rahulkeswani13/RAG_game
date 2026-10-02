# Vector Search — content review

World: `vector-search` · 66 items

## Level 1

### Teaching panels

**Find nearby chunks** — An embedding model (software that turns text into vectors) creates vectors for a query and each document chunk. Their vector space is the shared coordinate system used to compare them. Vector search ranks chunks by how close their vectors are. Nearby vectors can represent related meaning even when their words differ.

**Caption:** The query vector is closest to chunks about the same question.

**Visual key:** `look-nearby`

- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://aclanthology.org/D19-1410/)

**Name the nearest neighbors** — The closest chunk vectors are the query’s nearest neighbors. The result count, k, says how many to return. If k is three, search returns the three closest chunks by the chosen distance measure; closeness alone does not prove an answer is supported.

**Caption:** k = 3 returns three nearby chunk vectors.

**Visual key:** `name-neighbors`

- Source: [Faiss indexes](https://github.com/facebookresearch/faiss/wiki/Faiss-indexes)

### Scenarios and questions

### vector-search.d1.s1 — scenario

**Prompt:** The refund query and policy chunk use different wording.

**Situation:** A customer asks, “How long can I get my money back?” The source says, “Returns are accepted within 30 days.” Their exact terms differ, but the vectors are close.

**Input artifact:** Query: How long can I get my money back?

1. Rank chunks by distance from the query vector
   - **Best answer.** Vector distance retrieves semantically similar chunks even when the wording differs.
   - Evidence: Ranked: Returns accepted within 30 days.
   - Evidence: Method: Closest chunk vectors to the query.
   - Outcome: The relevant refund rule ranks near the query.
2. Require the query and chunk to share exact terms
   - Wrong answer. Exact-word overlap can miss a useful chunk phrased differently.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Match: No exact phrase shared.
   - Evidence: Returned: No refund policy chunk.
   - Outcome: The paraphrased rule is excluded before ranking.
3. Treat the nearest vector as proof that the chunk answers
   - Wrong answer. Similarity helps rank candidates, but it does not prove the chunk supports the answer.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Ranked: Nearest chunk mentions refund status, not the window.
   - Evidence: Check: The 30-day rule is absent.
   - Outcome: The nearest result does not establish the refund period.

**Explanation:** Nearest-neighbor search ranks chunks by distance from the query vector, which handles paraphrased wording.

### vector-search.d1.s2 — scenario

**Prompt:** Two leave-policy chunks rank near a query, but only one states eligibility.

**Situation:** A query asks who qualifies for parental leave. One nearby chunk describes how to file a request; another states the eligibility rule. Vector search ranks the filing chunk slightly closer to the query.

**Input artifact:** Query: Who qualifies for parental leave?

1. Read the nearest chunks and select the eligibility rule
   - **Best answer.** A close match supplies candidates; checking content confirms which one answers.
   - Evidence: Candidate: Leave request submission steps.
   - Evidence: Selected: Eligibility: employees after one year.
   - Outcome: The selected chunk states the requested condition.
2. Require the query and chunk to share exact terms
   - Wrong answer. The rule may use different phrasing, so exact overlap can exclude it.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Matched: “Parental leave request” only.
   - Evidence: Omitted: Eligibility chunk uses “caregiver leave.”
   - Outcome: The terminology mismatch hides the useful chunk.
3. Treat the top-ranked chunk as proof of eligibility
   - Wrong answer. A top similarity score cannot establish that a chunk contains the requested rule.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Ranked: Request steps receive the highest score.
   - Evidence: Missing: No eligibility claim returned.
   - Outcome: The top score is not evidence of policy support.

**Explanation:** Vector distance finds candidates; inspect the chunk to confirm it contains the requested rule.

### vector-search.d1.s3 — scenario

**Prompt:** A new policy chunk uses terminology different from the query.

**Situation:** The chunk says “caregiver absence” while users ask about “parental leave.” It has been embedded with the same model as the query, but exact-word search still misses it.

**Input artifact:** Query: Where is the parental-leave rule?

1. Compare its vector with the query vector
   - **Best answer.** Shared vector space lets related phrases rank near each other.
   - Evidence: Stored: Caregiver absence policy vector.
   - Evidence: Ranked: Near the parental-leave query.
   - Outcome: The paraphrased policy becomes a retrieval candidate.
2. Require the query and chunk to share exact terms
   - Wrong answer. Exact term overlap misses the related phrase in this case.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Matched: No exact “parental leave” phrase.
   - Evidence: Returned: No policy chunk.
   - Outcome: Exact-word matching excludes the paraphrased policy.
3. Use the highest similarity score as proof of support
   - Wrong answer. A strong score ranks the chunk; its text still needs to contain the rule.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Ranked: A nearby general benefits chunk.
   - Evidence: Missing: No parental-leave eligibility rule.
   - Outcome: Similarity alone does not verify the policy claim.

**Explanation:** Nearest-neighbor retrieval compares vectors in the same space, so related terms can rank together.

### vector-search.d1.q1 — mcq

**Prompt:** Nearest-neighbor search ranks chunks by their...

1. Exact words shared with the query
   - Semantic vectors can be close even when the exact terms differ.
   - Misconception: `embedding-needs-shared-words`
2. Distance from the query vector
   - Vector distance is the basis for the nearest-neighbor ranking.
3. The highest score treated as proof of support
   - A high similarity score ranks a chunk but does not prove support.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Distance from the query vector

**Explanation:** Nearest-neighbor search orders chunk vectors by distance from the query vector.

### vector-search.d1.q2 — mcq

**Prompt:** Why use vector distance when query wording differs from a policy chunk?

1. It can rank related chunks despite different wording
   - Vector distance can group semantically related phrases without exact word overlap.
2. It proves the closest chunk supports every answer claim
   - A close vector score ranks candidates but does not prove claim support.
   - Misconception: `cosine-equals-relevance`
3. It requires exact query terms before ranking chunks
   - Requiring exact terms would discard useful paraphrased chunks.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: It can rank related chunks despite different wording

**Explanation:** Vector proximity can rank related wording even when query and chunk use different terms.

### vector-search.d1.q3 — mcq

**Prompt:** In nearest-neighbor search, k tells retrieval...

1. How many closest chunks to return
   - k sets the count of nearest candidate chunks to return.
2. Which similarity score ends the search
   - k is a result count, not a similarity cutoff.
   - Misconception: `topk-is-the-context-budget`
3. How many candidates to inspect before returning results
   - k specifies returned results, not the search effort needed to find them.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: How many closest chunks to return

**Explanation:** Here k is the number of nearest chunks returned as candidates.

### vector-search.d1.q4 — mcq

**Prompt:** Two unrelated chunks should have vectors that...

1. Cluster because they share familiar support vocabulary
   - Shared vocabulary alone does not mean the chunks express the same idea.
   - Misconception: `cosine-equals-relevance`
2. Sit far apart in the vector space
   - Different meanings should not be nearest neighbors by design.
3. Stay close because a high score proves relevance
   - A high similarity score alone cannot prove relevance.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Sit far apart in the vector space

**Explanation:** Chunks with different meanings should generally be farther apart in vector space.

### vector-search.d1.q5 — mcq

**Prompt:** A customer asks about the refund window. Which chunk is the nearest neighbor?

1. Refund processing staff contact details
   - A shared refund term can point to contact details instead of the requested period.
   - Misconception: `cosine-equals-relevance`
2. Returns accepted within 30 days
   - This chunk states the return period using wording related to the query.
3. Return-shipment tracking instructions
   - Shipping logistics share return terms but do not state the refund window.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Returns accepted within 30 days

**Explanation:** The matching chunk states the refund window, while shared terms alone do not prove relevance.

### vector-search.d1.q6 — multi

**Prompt:** Pick TWO chunks likely to be nearest a query about refund eligibility.

1. Refund eligibility period
   - Eligibility wording directly addresses the refund question.
2. Exact “refund” overlap in fraud guidance
   - Sharing the word refund does not make fraud guidance relevant to eligibility.
   - Misconception: `cosine-equals-relevance`
3. Return requests accepted within thirty days
   - The return window describes when a refund is available.
4. Refund receipt formatting requirements
   - Receipt formatting does not establish who is eligible for a refund.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Refund eligibility period; 3: Return requests accepted within thirty days

**Explanation:** Refund eligibility and return-window chunks express the query’s topic.

### vector-search.d1.q7 — ordering

**Prompt:** Order nearest-neighbor retrieval from stored chunks to candidates.

1. Read the nearest chunks as answer candidates
2. Encode each stored chunk as a vector
3. Keep the k closest chunk vectors
4. Encode the query with the same model

**Answer:** Encode each stored chunk as a vector → Encode the query with the same model → Keep the k closest chunk vectors → Read the nearest chunks as answer candidates

**Explanation:** Encode both sides in the same vector space, then return the nearest candidates.

### vector-search.d1.q8 — matching

**Prompt:** Match each nearest-neighbor idea to its meaning.

1. Nearest ↔ Closest in vector space to the query
2. k ↔ Number of candidate chunks returned
3. Vector distance ↔ Ranks chunks by semantic proximity

**Answer:** Nearest ↔ Closest in vector space to the query; k ↔ Number of candidate chunks returned; Vector distance ↔ Ranks chunks by semantic proximity

**Explanation:** Nearest means close in vector space, and k counts returned candidates.

### vector-search.d1.q9 — mcq

**Prompt:** A relevant chunk ranks just below the returned top k. What might help?

1. Increase k to include more nearest candidates
   - A larger candidate count may include the relevant lower-ranked chunk.
2. Require exact query terms in every chunk
   - Semantic retrieval can find useful chunks without exact wording.
   - Misconception: `embedding-needs-shared-words`
3. Trust the top-ranked chunk as sufficient evidence
   - A top score cannot establish that the chunk answers the query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Increase k to include more nearest candidates

**Explanation:** Increasing k can include more candidates, but evaluate the added retrieval work.

### vector-search.d1.q10 — mcq

**Prompt:** A new chunk should rank near related queries when its vector...

1. Uses vectors made by the same embedding model as the query
   - The query and stored chunk vectors must be comparable.
2. Uses a different embedding model than the query
   - Different models can produce vectors that cannot be compared directly.
   - Misconception: `mixed-embedding-spaces`
3. Shares exact words with every related query
   - Exact shared terms are not required for semantic similarity.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: Uses vectors made by the same embedding model as the query

**Explanation:** Comparing vectors made by one embedding model allows meaningful nearest-neighbor search.

## Level 2

### Teaching panels

**A full scan checks every vector** — An exact flat scan compares the query vector with every stored chunk vector, then returns the closest k. As the collection grows, that work grows too. An index organizes vectors so a search can examine fewer candidates.

**Caption:** Flat scan compares every vector; an index narrows the search.

**Visual key:** `full-scan`

- Source: [Faiss index selection guidelines](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index)

**Organize the candidate search** — One index connects nearby vectors in a graph and follows those links toward the query. Another groups vectors by cluster and searches promising groups. Both aim to avoid checking every vector; their shortcuts can miss a neighbor.

**Caption:** A graph follows links; clustered groups narrow the search.

**Visual key:** `two-indexes`

- Source: [Faiss indexes](https://github.com/facebookresearch/faiss/wiki/Faiss-indexes)

### Scenarios and questions

### vector-search.d2.s1 — scenario

**Prompt:** The collection has millions of chunks, and every query scores them all.

**Situation:** An exact scan returned the right neighbors at launch. The catalog now holds millions of chunks, and full scans miss the latency target on ordinary queries.

**Input artifact:** Collection: Millions of vectors; the exact scan exceeds the wait budget.

1. Build an index that narrows which vectors search compares
   - **Best answer.** An index can avoid scoring most vectors while preserving useful candidates.
   - Evidence: Index: Organized vector search structure.
   - Evidence: Compared: A focused set; labeled-query coverage holds while response time falls.
   - Outcome: Queries avoid a full scan of the collection.
2. Keep the full scan because it stays fast as data grows
   - Wrong answer. A full scan adds distance comparisons as the collection grows.
   - Misconception: `exact-scan-scales`
   - Evidence: Scan: All stored vectors checked.
   - Evidence: Wait: Continues rising with collection size.
   - Outcome: The same linear scan misses the latency target.
3. Add compute to every full scan as the catalog keeps growing
   - Wrong answer. Extra compute does not remove the linear scan and raises serving cost.
   - Misconception: `exact-scan-scales`
   - Evidence: Compute: More workers score the same full collection.
   - Evidence: Scaling: Each added vector still adds comparison work.
   - Outcome: More compute may lower wait briefly, but every query still scans the growing catalog.

**Explanation:** An index organizes vectors so search can skip much of a large collection.

### vector-search.d2.s2 — scenario

**Prompt:** The collection doubled, but exact-search latency nearly doubled too.

**Situation:** A service grew from four million to eight million chunk vectors. Exact search still checks every vector, and response time now exceeds its budget.

**Input artifact:** Query path: Eight million vectors are scored on each request.

1. Organize vectors in an index before the next query
   - **Best answer.** An index narrows the search work without deleting corpus content.
   - Evidence: Index: Vectors organized for candidate lookup.
   - Evidence: Checked: A subset, not all eight million.
   - Outcome: Search compares fewer vectors per request.
2. Keep exact search because each scan has fixed work
   - Wrong answer. Every added vector increases the exact scan’s comparisons.
   - Misconception: `exact-scan-scales`
   - Evidence: Compared: Eight million vectors per query.
   - Evidence: Wait: Near twice the prior latency.
   - Outcome: Full-scan work grows with the collection.
3. Raise k and send every nearby chunk downstream
   - Wrong answer. Increasing result count does not reduce the cost of scoring all vectors.
   - Misconception: `more-context-better`
   - Evidence: Scored: Every vector remains in the scan.
   - Evidence: Returned: A larger candidate set.
   - Outcome: The scan still exceeds budget, with more results to process.

**Explanation:** A graph or cluster index reduces the vectors considered per query as the collection grows.

### vector-search.d2.s3 — scenario

**Prompt:** A 400-chunk corpus already scans within the latency budget.

**Situation:** Traffic is low, the corpus changes daily, and an exact scan finishes in a few milliseconds. A proposed index would add build and tuning work without meeting a current need.

**Input artifact:** Corpus: 400 chunks; exact scan already meets the latency target.

1. Keep exact search while the full scan remains cheap
   - **Best answer.** The measured scan meets the target, so index overhead buys little now.
   - Evidence: Search: All 400 vectors scored exactly.
   - Evidence: Wait: Within the current budget.
   - Outcome: The service keeps exact results with simple operations.
2. Build an index even when a small exact scan already meets target
   - Wrong answer. Index build and tuning add no measured benefit to this small workload.
   - Misconception: `exact-scan-scales`
   - Evidence: Index: Extra structure and tuning added.
   - Evidence: Result: No latency target improves.
   - Outcome: The proposed structure adds work without improving the measured service.
3. Raise k and send more chunks to generation despite adequate results
   - Wrong answer. Increasing k does not solve a problem when the small exact scan already meets retrieval and wait targets.
   - Misconception: `more-context-better`
   - Evidence: Search: The same exact scan returns more chunks.
   - Evidence: Prompt: More chunks enter generation despite no measured gap.
   - Outcome: The larger result set adds downstream work without addressing a missed target.

**Explanation:** A small exact scan can be simpler and cheaper than maintaining an index.

### vector-search.d2.q1 — mcq

**Prompt:** At scale, what does a vector index provide?

1. A structure that skips many distance comparisons
   - Index structures narrow which vectors search needs to compare.
2. A larger k value that improves answers by adding more context
   - Increasing output count does not change which vectors search compares.
   - Misconception: `more-context-better`
3. A score cutoff copied across unrelated datasets
   - Score cutoffs do not transfer reliably across corpora.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: A structure that skips many distance comparisons

**Explanation:** An index organizes vectors so search can avoid many comparisons.

### vector-search.d2.q2 — mcq

**Prompt:** Why does a full scan slow as the collection doubles?

1. Each added chunk adds another distance comparison
   - A full scan scores the added vector for each query.
2. Per-query work stays flat after warm-up
   - Exact scan work grows with the number of stored vectors.
   - Misconception: `exact-scan-scales`
3. k becomes a score threshold and skips comparisons
   - k controls result count rather than a score threshold.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Each added chunk adds another distance comparison

**Explanation:** Every new vector adds another distance comparison to an exact scan.

### vector-search.d2.q3 — mcq

**Prompt:** How does a neighbor graph guide vector search?

1. Links guide movement toward closer vectors
   - Neighbor links give search paths toward promising vectors.
2. A fixed score cutoff that replaces graph navigation
   - A score cutoff alone cannot choose a path through neighbor links.
   - Misconception: `cosine-equals-relevance`
3. A high similarity score that proves a linked chunk answers
   - Graph proximity ranks candidates but does not prove answer support.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Links guide movement toward closer vectors

**Explanation:** Graph links let search move toward vectors closer to the query.

### vector-search.d2.q4 — mcq

**Prompt:** How do cluster buckets reduce comparisons?

1. Search opens groups likely to contain close vectors
   - Searching likely groups avoids checking unrelated clusters.
2. A full scan stays low latency at any collection size
   - Full-scan comparisons rise with collection size.
   - Misconception: `exact-scan-scales`
3. An index is worthwhile even when a small scan is already cheap
   - A small, cheap exact scan may not benefit from index overhead.
   - Misconception: `exact-scan-scales`

**Answer:** 1: Search opens groups likely to contain close vectors

**Explanation:** Cluster buckets let search open likely groups instead of every vector.

### vector-search.d2.q5 — multi

**Prompt:** Pick TWO index shapes taught at this altitude.

1. Neighbor graph with links between vectors
   - Graph links give search paths toward nearby vectors.
2. Cluster buckets with likely groups to search
   - Buckets narrow search to promising vector groups.
3. Exact scan across every vector in the corpus
   - A full scan still grows with collection size.
   - Misconception: `exact-scan-scales`
4. A fixed score cutoff copied from another corpus
   - A score threshold is a tuning value, not an index structure.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Neighbor graph with links between vectors; 2: Cluster buckets with likely groups to search

**Explanation:** Neighbor graphs and cluster buckets organize search in different ways.

### vector-search.d2.q6 — ordering

**Prompt:** Order a move from a full scan to an index.

1. Search within the organized vector candidates
2. Notice comparisons grow with corpus size
3. Build the chosen index structure
4. Choose graph links or cluster buckets

**Answer:** Notice comparisons grow with corpus size → Choose graph links or cluster buckets → Build the chosen index structure → Search within the organized vector candidates

**Explanation:** Measure scan growth, choose an index shape, then search its organized candidates.

### vector-search.d2.q7 — matching

**Prompt:** Match each search structure to its work pattern.

1. Flat store ↔ Score every vector
2. Neighbor graph ↔ Hop toward close vectors
3. Cluster buckets ↔ Open likely groups

**Answer:** Flat store ↔ Score every vector; Neighbor graph ↔ Hop toward close vectors; Cluster buckets ↔ Open likely groups

**Explanation:** A flat store scans all vectors; graph and cluster indexes skip comparisons.

### vector-search.d2.q8 — mcq

**Prompt:** If an exact-scan collection doubles in size, its comparisons cost...

1. Roughly twice as many distance comparisons
   - Twice as many vectors means about twice as many comparisons.
2. About the same after the first full scan
   - Each exact query still scores every stored vector.
   - Misconception: `exact-scan-scales`
3. Fewer comparisons because k adapts to the corpus
   - k does not automatically reduce the scan’s comparison count.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Roughly twice as many distance comparisons

**Explanation:** Exact scans perform work proportional to the number of stored vectors.

### vector-search.d2.q9 — mcq

**Prompt:** Under a strict response-time target, when can a flat exact scan still be right?

1. When the corpus is small and the scan meets its target
   - Measured low scan cost can make an index unnecessary.
2. When exact coverage matters despite a measured time over target
   - An exact scan that misses the response-time target does not meet this requirement.
   - Misconception: `exact-scan-scales`
3. When a public benchmark ranks that index first
   - An external configuration does not determine whether an index is needed.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: When the corpus is small and the scan meets its target

**Explanation:** A small corpus can make exact scanning simpler than maintaining an index.

### vector-search.d2.q10 — mcq

**Prompt:** What does duplicating every vector do to an exact scan?

1. It scores both copies and increases scan work
   - Both stored copies still add comparisons to every full scan.
2. It raises recall without adding distance comparisons
   - A full scan still compares every stored vector, including repeated copies.
   - Misconception: `more-context-better`
3. Repeated chunks improve answers by adding extra evidence
   - Repeated copies are not independent evidence and still add scan work.
   - Misconception: `more-context-better`

**Answer:** 1: It scores both copies and increases scan work

**Explanation:** Duplicated vectors are still scored, so copying does not skip search work.

### vector-search.d2.q11 — scatter

**Prompt:** Place the query near relevant chunks and the unrelated chunk apart on the empty concept map.

1. query: reset password
2. Forgot password email
3. Change login credentials
4. Cafeteria lunch menu

**Answer:** query: reset password → (3, 2); Forgot password email → (3, 3); Change login credentials → (4, 2); Cafeteria lunch menu → (0, 5)

**Explanation:** Chunks on the same topic should appear near the query vector.
**Tags:** `vector-search`

## Level 3

### Teaching panels

**Shortcuts can miss neighbors** — An index that skips candidates may miss one of the true nearest chunk vectors. Compare its results with an exact scan on the same queries to measure that loss. Wider search usually checks more candidates and takes longer.

**Caption:** Compare indexed results with exact results on the same queries.

**Visual key:** `skip-can-miss`

- Source: [Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs](https://arxiv.org/abs/1603.09320)

**Measure approximate search** — Approximate nearest neighbor search (ANN) uses shortcuts for speed, with possible misses. For ANN, neighbor recall at k is the share of exact top-k neighbors it finds; RAG Recall@k asks whether relevant evidence was retrieved. Measure both on representative queries. Faithfulness still checks support for generated claims.

**Caption:** Measure neighbor recall and wait; check answer support separately.

**Visual key:** `name-ann`

- Source: [Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs](https://arxiv.org/abs/1603.09320)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### vector-search.d3.s1 — scenario

**Prompt:** Exact search takes 800 ms; the request budget is 50 ms.

**Situation:** The full scan finds exact nearest chunks, but its 800 ms latency exceeds a 50 ms target. Product can tolerate a measured tradeoff in both exact-neighbor coverage and relevant evidence coverage.

**Input artifact:** Latency target: Exact scan: 800 ms. Request budget: 50 ms.

1. Use approximate search; measure ANN neighbor recall and RAG Recall@k
   - **Best answer.** Approximate search can lower wait; both neighbor and relevant-evidence coverage need measurement.
   - Evidence: Search: Approximate nearest-neighbor index.
   - Evidence: Measure: Compare ANN neighbors with exact results and Recall@k on labeled queries.
   - Outcome: The team meets the wait target and measures both kinds of missed results.
2. Treat approximate results as identical to exact top-k
   - Wrong answer. Approximate search can omit a true neighbor, so exactness must be measured.
   - Misconception: `ann-is-exact`
   - Evidence: Search: Approximate results accepted as exact.
   - Evidence: Measure: No recall check.
   - Outcome: The team may ship missed neighbors as if none occurred.
3. Widen search to the maximum and return every candidate
   - Wrong answer. Unmeasured widening can erase the latency gain and overload later steps.
   - Misconception: `more-context-better`
   - Evidence: Search: Maximum exploration width.
   - Evidence: Returned: Every found candidate.
   - Outcome: The request may exceed its latency and context budgets.

**Explanation:** Approximate search can lower wait, but measure missed exact neighbors and relevant evidence separately.

### vector-search.d3.s2 — scenario

**Prompt:** The new index is fast, but labeled Recall@k fell below target.

**Situation:** After approximate search shipped to staging, response time improved while labeled queries missed needed chunks. The team must recover measured recall without losing the response-time budget.

**Input artifact:** Evaluation: Wait improved; measured Recall@k dropped below its target.

1. Widen index exploration, then recheck recall and wait
   - **Best answer.** More search effort can recover neighbors; evaluation confirms the tradeoff.
   - Evidence: Tuned: Exploration width increased.
   - Evidence: Measured: Recall@k and response time.
   - Outcome: The team keeps the smallest setting that meets both targets.
2. Assume approximate top-k matches exact results
   - Wrong answer. Approximate search may omit true neighbors despite lower latency.
   - Misconception: `ann-is-exact`
   - Evidence: Tuned: No change to index exploration.
   - Evidence: Measured: Latency only.
   - Outcome: The recall regression remains hidden from the release decision.
3. Raise output k and assume the missing chunks return
   - Wrong answer. A larger result count cannot recover candidates the index never explored.
   - Misconception: `more-context-better`
   - Evidence: Tuned: Output k increased only.
   - Evidence: Measured: Recall assumed unchanged.
   - Outcome: The missed neighbor can remain absent from the shortlist.

**Explanation:** Widen the index search and remeasure both recall and latency against labeled queries.

### vector-search.d3.s3 — scenario

**Prompt:** An 800-chunk collection scans instantly at current traffic.

**Situation:** The exact scan meets the latency target with low query volume. A proposal adds approximate search “for future scale,” but no forecast or measured need supports the extra index.

**Input artifact:** Current workload: 800 vectors; exact scan meets latency and recall targets.

1. Keep exact search while it meets current targets
   - **Best answer.** Measured latency and exact recall meet the stated workload needs.
   - Evidence: Search: Exact scan over 800 vectors.
   - Evidence: Result: Latency and recall targets met.
   - Outcome: The service avoids index overhead without missing its target.
2. Add an index even when exact search meets target
   - Wrong answer. Index build, memory, and tuning costs need a workload benefit.
   - Misconception: `exact-scan-scales`
   - Evidence: Index: New ANN structure added.
   - Evidence: Result: No current target improves.
   - Outcome: Operational overhead arrives without a measured gain.
3. Use ANN and treat its candidates as exact results
   - Wrong answer. Approximate search can miss exact neighbors even on a small collection.
   - Misconception: `ann-is-exact`
   - Evidence: Search: Approximate candidates returned.
   - Evidence: Check: No exact comparison or recall test.
   - Outcome: A possible miss is accepted without evidence.

**Explanation:** Keep the simple exact scan until workload measurements justify index overhead.

### vector-search.d3.q1 — mcq

**Prompt:** Which tradeoff defines approximate nearest-neighbor search?

1. Less search work, with possible missed nearest neighbors
   - Skipping candidates speeds search but may miss an exact neighbor.
2. Less search work, with guaranteed exact nearest neighbors
   - Shortcuts do not guarantee the exact nearest results.
   - Misconception: `ann-is-exact`
3. The same full-scan work, with fewer displayed results
   - Scanning every vector keeps full-scan work even if fewer results are shown.
   - Misconception: `exact-scan-scales`

**Answer:** 1: Less search work, with possible missed nearest neighbors

**Explanation:** ANN search reduces work by skipping vectors, so it can miss exact neighbors.

### vector-search.d3.q2 — mcq

**Prompt:** Why can an exact nearest-neighbor scan be slow at scale?

1. Each query scores all stored vectors
   - A full scan visits the complete vector collection per query.
2. Full-scan latency stays flat as the corpus grows
   - Every added vector increases work in an exact scan.
   - Misconception: `exact-scan-scales`
3. Using k as a score cutoff skips distance comparisons
   - k counts returned candidates; it is not a scan cutoff.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Each query scores all stored vectors

**Explanation:** Exact search compares the query against every stored vector.

### vector-search.d3.q3 — mcq

**Prompt:** Approximate search trades...

1. Trade some ANN neighbor recall to reduce retrieval wait
   - ANN neighbor recall against exact search may fall as retrieval wait improves.
2. Exact results for fewer distance calculations
   - Approximate search can omit candidates that exact search finds.
   - Misconception: `ann-is-exact`
3. More returned candidates without additional search work
   - More output does not come without retrieval and context costs.
   - Misconception: `more-context-better`

**Answer:** 1: Trade some ANN neighbor recall to reduce retrieval wait

**Explanation:** Approximate search can reduce wait while missing some true neighbors.

### vector-search.d3.q4 — mcq

**Prompt:** On labeled RAG questions, Recall@k asks whether...

1. A relevant chunk appears within the first k results
   - This metric checks retrieval coverage in the returned top k.
2. Its score passes a cutoff reused across all corpora
   - A portable score cutoff does not define Recall@k.
   - Misconception: `cosine-equals-relevance`
3. Whether raising k guarantees grounded answer claims
   - Recall@k measures retrieved evidence, not whether generation stays grounded.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: A relevant chunk appears within the first k results

**Explanation:** Recall@k checks whether a needed chunk appears within the first k results.

### vector-search.d3.q5 — multi

**Prompt:** Pick TWO true statements about approximate nearest-neighbor search.

1. It can miss a true nearest neighbor
   - Skipping some vectors can omit a true nearest neighbor.
2. Exact search provides a ground truth comparison
   - Exact search supplies the comparison set for recall checks.
3. It guarantees the same top-k as an exact scan
   - Approximation does not guarantee identical results to exact search.
   - Misconception: `ann-is-exact`
4. It proves generated claims are grounded without separate checks
   - Finding a chunk does not verify every generated claim.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: It can miss a true nearest neighbor; 2: Exact search provides a ground truth comparison

**Explanation:** Approximate search can miss exact neighbors; exact search is the reference.

### vector-search.d3.q6 — ordering

**Prompt:** Order a measured move from exact search to ANN.

1. Keep the smallest width that clears both targets
2. Record exact-search results on labeled queries
3. Widen how far the index explores
4. Measure recall and wait after the change

**Answer:** Record exact-search results on labeled queries → Widen how far the index explores → Measure recall and wait after the change → Keep the smallest width that clears both targets

**Explanation:** Compare against exact search, widen exploration, then keep the smallest setting that meets targets.

### vector-search.d3.q7 — matching

**Prompt:** Match each retrieval term to the job it measures.

1. ANN ↔ Faster search that may miss neighbors
2. Recall@k ↔ Did a needed chunk enter top k?
3. Faithfulness ↔ Did answer claims follow retrieved evidence?

**Answer:** ANN ↔ Faster search that may miss neighbors; Recall@k ↔ Did a needed chunk enter top k?; Faithfulness ↔ Did answer claims follow retrieved evidence?

**Explanation:** Recall measures retrieval coverage; Faithfulness checks whether claims follow evidence.

### vector-search.d3.q8 — mcq

**Prompt:** After a faster index, Faithfulness still checks...

1. Whether answer claims are supported by retrieved chunks
   - Faster search does not replace checking evidence for answer claims.
2. Whether a higher Recall@k guarantees every claim is grounded
   - Recall measures retrieval coverage, not every generated claim.
   - Misconception: `topk-fixes-faithfulness`
3. Whether a high vector score is proof that claims are supported
   - Similarity ranks candidates but does not prove answer support.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Whether answer claims are supported by retrieved chunks

**Explanation:** Faithfulness asks whether generated claims remain supported by retrieved chunks.

### vector-search.d3.q9 — mcq

**Prompt:** An 800-chunk corpus scans instantly at low traffic. What fits?

1. Use an exact scan while it meets the target
   - A small exact scan is simple when it meets current targets.
2. Add an index even while the scan meets its target
   - Index overhead can exceed the benefit on a small corpus.
   - Misconception: `exact-scan-scales`
3. Use approximate results and assume they match exact top-k
   - Approximate search can miss exact neighbors without measurement.
   - Misconception: `ann-is-exact`

**Answer:** 1: Use an exact scan while it meets the target

**Explanation:** Keep exact search while its measured latency and recall meet the need.

### vector-search.d3.q10 — mcq

**Prompt:** A green latency dashboard after ANN proves...

1. Speed improved; neighbor recall and RAG Recall@k still need tests
   - Latency shows speed; compare ANN neighbors with exact results and check labeled-query coverage.
2. No nearest neighbor was missed because ANN is exact
   - ANN can miss true neighbors despite a fast result.
   - Misconception: `ann-is-exact`
3. Public benchmark recall transfers to this workload
   - Different data and workloads can change benchmark performance.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Speed improved; neighbor recall and RAG Recall@k still need tests

**Explanation:** Low wait proves only speed, not exact-neighbor or relevant-evidence coverage.

## Level 4

### Teaching panels

**Filter by document metadata** — A metadata filter limits which chunks are eligible for a query. For example, a French support question can search chunks labeled French. Apply the filter during candidate search, then rank eligible chunks by vector distance.

**Caption:** Filter to the relevant language before ranking nearby vectors.

**Visual key:** `filter-first`

- Source: [Filtering in Weaviate](https://docs.weaviate.io/weaviate/concepts/filtering)

**Filtering after top k can starve results** — Suppose the global top ten has only two French chunks. Filtering that list afterward returns two, even if more French chunks were nearby outside the top ten. Filter during search or search more candidates, then measure both result coverage and response time.

**Caption:** A global top ten may leave too few eligible chunks after filtering.

**Visual key:** `postfilter-starve`

- Source: [Filtering in Weaviate](https://docs.weaviate.io/weaviate/concepts/filtering)

### Scenarios and questions

### vector-search.d4.s1 — scenario

**Prompt:** Search returns a chunk from the wrong product line.

**Situation:** A global nearest-neighbor search returns an enterprise-plan chunk for a consumer-plan query. Asking generation to omit other product lines does not change which chunk retrieval selected.

**Input artifact:** Product line: Return the nearest chunks for the consumer plan only.

1. Filter to the product line before ranking candidate chunks
   - **Best answer.** Filtering first makes the ranking operate only on chunks for the requested product line.
   - Evidence: Filter: product_line = consumer
   - Evidence: Returned: Consumer-plan chunks only.
   - Outcome: The result set contains chunks for the requested product line.
2. Keep global results and ask generation to omit other product lines
   - Wrong answer. Generation cannot change the candidate set after retrieval selects global neighbors.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Retrieved: Enterprise-plan chunk
   - Evidence: Prompt: Omit other product lines.
   - Outcome: The answer still receives a chunk from the wrong plan.
3. Filter after ANN and assume the shortlist stays complete
   - Wrong answer. Late filtering can leave too few chunks from the requested product line.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Retrieved: Global nearest chunks
   - Evidence: Filtered: Nonmatching plans removed.
   - Outcome: The product-line shortlist can be starved.

**Explanation:** Apply product-line constraints during retrieval, before ranking candidate chunks.

### vector-search.d4.s2 — scenario

**Prompt:** Filtering the global nearest ten leaves only two regional results.

**Situation:** Only 15% of chunks belong to the requested region. Search chooses ten global neighbors first, then drops eight; relevant regional chunks may rank outside that shortlist.

**Input artifact:** Region filter: Return the nearest chunks from the requested region only.

1. Filter to the region before selecting the nearest ten
   - **Best answer.** Filtering first prevents global candidates from starving the allowed result set.
   - Evidence: Filter: region = requested region
   - Evidence: Returned: Ten nearest allowed chunks.
   - Outcome: The shortlist is selected from eligible regional content.
2. Keep postfiltering and assume ten results remain available
   - Wrong answer. Dropping global neighbors can leave fewer than ten eligible chunks.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Retrieved: Ten global neighbors.
   - Evidence: Filtered: Eight removed; two remain.
   - Outcome: The result list is short despite eligible chunks elsewhere.
3. Increase global k and assume regional recall is guaranteed
   - Wrong answer. Over-fetching may help, but allowed neighbors can still fall outside the list.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Retrieved: A wider global shortlist.
   - Evidence: Filtered: Eligible neighbors still missing.
   - Outcome: A larger global list does not guarantee complete regional recall.

**Explanation:** Constrain the search to the region before selecting nearest neighbors, or scan the allowed set.

### vector-search.d4.s3 — scenario

**Prompt:** A region filter keeps 0.1% of a shared index’s chunks.

**Situation:** The team proposes k=5000, then dropping chunks from other regions. This sharp filter increases wait and cost, and some matching neighbors still sit beyond the global shortlist.

**Input artifact:** Region rule: Return only chunks from the requested region.

1. Search the region set, or scan that small matching set
   - **Best answer.** Applying the region rule first avoids global candidates starving the result set.
   - Evidence: Filter: region = requested
   - Evidence: Search: Nearest chunks in that region.
   - Outcome: Only matching regional chunks enter the candidate list.
2. Over-fetch globally and assume the late region filter is safe
   - Wrong answer. A large global shortlist can still omit matching regional neighbors and costs more.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Retrieved: Five thousand global neighbors
   - Evidence: Filtered: Region matches only.
   - Outcome: The workaround adds cost without guaranteeing a complete regional list.
3. Leave search global and ask generation to ignore other regions
   - Wrong answer. Generation sees mismatched chunks before it can omit them.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Retrieved: Global nearest chunks
   - Evidence: Prompt: Omit other regions.
   - Outcome: The answer still receives out-of-region candidates.

**Explanation:** Filter before search or scan the matching region set; over-fetching does not guarantee complete results.

### vector-search.d4.q1 — mcq

**Prompt:** Hard metadata rules such as region or product line belong...

1. Before ranking, within the requested metadata values
   - Filtering first keeps nonmatching metadata values out of the candidate list.
2. After retrieval, because generation can ignore mismatched chunks
   - Generation cannot change which metadata values retrieval selected.
   - Misconception: `prompt-replaces-retrieval`
3. After ANN, since filtering preserves a complete shortlist
   - Late filtering can remove candidates and starve the matching result set.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: Before ranking, within the requested metadata values

**Explanation:** Apply region or product-line constraints during retrieval before ranking.

### vector-search.d4.q2 — multi

**Prompt:** Select TWO effects of filtering the global top ten after search.

1. Fewer than k eligible chunks may remain
   - Ineligible global neighbors can consume slots before filtering.
2. Eligible chunks outside the global ten may be missed
   - Late filtering cannot retrieve allowed neighbors beyond the global shortlist.
3. The eligible top-k is complete by construction
   - Postfiltering cannot guarantee the eligible nearest top-k.
   - Misconception: `filter-after-ann-is-safe`
4. Search automatically refills the list after filtering
   - A late filter does not automatically repeat retrieval for missing eligible results.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: Fewer than k eligible chunks may remain; 2: Eligible chunks outside the global ten may be missed

**Explanation:** Postfiltering can return fewer than k and miss allowed neighbors outside the global shortlist.

### vector-search.d4.q3 — mcq

**Prompt:** A selective region filter leaves a small matching set. Prefer...

1. Scanning only the matching regional vectors
   - A small matching set can be scanned directly without global candidates.
2. Searching globally and filtering after ranking
   - Postfiltering can omit regional neighbors outside the global shortlist.
   - Misconception: `filter-after-ann-is-safe`
3. Asking generation to choose chunks for the requested region
   - Generation cannot repair a candidate set selected without the region rule.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Scanning only the matching regional vectors

**Explanation:** A direct scan can be cheaper and complete when few vectors match.

### vector-search.d4.q4 — mcq

**Prompt:** Over-fetching globally and filtering afterward is...

1. A workaround that may still miss allowed neighbors
   - More global candidates can help, but allowed matches may remain outside.
2. A guarantee that every allowed nearest chunk is returned
   - Late filtering cannot guarantee complete eligible retrieval.
   - Misconception: `filter-after-ann-is-safe`
3. A way to avoid measuring filter selectivity
   - Filter selectivity affects wait, cost, and result completeness.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: A workaround that may still miss allowed neighbors

**Explanation:** Over-fetching can help mild filters but cannot guarantee enough legal results.

### vector-search.d4.q5 — multi

**Prompt:** Pick TWO failures of search-then-filter on a selective region rule.

1. Fewer than k matching regional chunks are returned
   - Nonmatching global neighbors can occupy slots before the filter runs.
2. Matching neighbors outside the global shortlist are missed
   - A matching chunk outside the initial shortlist cannot be recovered afterward.
3. Generation can filter nonmatching chunks after seeing them
   - Generation cannot change the retrieved set after seeing its contents.
   - Misconception: `prompt-replaces-retrieval`
4. A full-looking global list proves every chunk matches
   - A global list can include chunks from outside the requested region.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: Fewer than k matching regional chunks are returned; 2: Matching neighbors outside the global shortlist are missed

**Explanation:** Postfiltering can starve results and omit matches beyond the shortlist.

### vector-search.d4.q6 — ordering

**Prompt:** Order a metadata-filtered nearest-neighbor lookup.

1. Return the nearest k matching chunks
2. Name the metadata rule, such as region or product line
3. Generate from the matching chunks
4. Constrain search or scan the matching set

**Answer:** Name the metadata rule, such as region or product line → Constrain search or scan the matching set → Return the nearest k matching chunks → Generate from the matching chunks

**Explanation:** Apply the hard rule first, retrieve allowed candidates, then generate from them.

### vector-search.d4.q7 — matching

**Prompt:** Match each metadata-filtering move to its likely result.

1. Filter before ranking ↔ Nonmatching chunks stay out
2. Search then filter ↔ May return fewer than k
3. Generation-only filter ↔ Mismatched chunks already arrived

**Answer:** Filter before ranking ↔ Nonmatching chunks stay out; Search then filter ↔ May return fewer than k; Generation-only filter ↔ Mismatched chunks already arrived

**Explanation:** Filter first to constrain candidates; late filtering can starve the list.

### vector-search.d4.q8 — mcq

**Prompt:** When a hard filter changes the candidate set, measure...

1. Allowed-result coverage and end-to-end response time
   - Measure both allowed-result coverage and the response time of the filtered search.
2. Only result count; a larger context is usually better
   - Result count alone does not show search effort or whether it met the wait target.
   - Misconception: `more-context-better`
3. Only generation time, since retrieval is separate
   - End-to-end wait includes retrieval as well as generation.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Allowed-result coverage and end-to-end response time

**Explanation:** Check whether the filter keeps enough allowed results and meets the response-time target.

### vector-search.d4.q9 — mcq

**Prompt:** Why not leave the region rule to generation?

1. The mismatched chunk is already in the model input
   - Retrieval has already placed an out-of-region chunk in the request.
2. A generation instruction can reliably suppress out-of-region chunks after retrieval
   - Instructions do not enforce a region filter on the candidate set.
   - Misconception: `prompt-replaces-retrieval`
3. A late filter after ranking still returns the complete regional top k
   - Semantic proximity does not enforce the region metadata constraint.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: The mismatched chunk is already in the model input

**Explanation:** Apply the region rule before retrieval returns candidate chunks.

### vector-search.d4.q10 — mcq

**Prompt:** A filter that keeps 80% of chunks is milder than one keeping 0.1%. It is...

1. Less likely to empty a postfiltered shortlist, but not guaranteed safe
   - More eligible chunks make shortlist starvation less likely.
2. Safe to apply after ANN because most vectors pass
   - A mild filter can still remove enough neighbors to leave fewer than k.
   - Misconception: `filter-after-ann-is-safe`
3. A reason to stop measuring whether regional results meet recall targets
   - Even a mild filter can change which regional neighbors reach the shortlist.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: Less likely to empty a postfiltered shortlist, but not guaranteed safe

**Explanation:** Mild filters starve a shortlist less often, but still need validation.

## Level 5

### Teaching panels

**Name two index families** — Hierarchical navigable small world (HNSW) is a graph index that spends extra memory on links. Inverted file (IVF) groups vectors by cluster and searches selected groups. Increase HNSW search breadth or the number of IVF groups examined to improve neighbor recall, usually with more work.

**Caption:** HNSW follows links; IVF visits clusters. Tune recall against wait.

**Visual key:** `hnsw-vs-ivf`

- Source: [Faiss index selection guidelines](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index)
- Source: [Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs](https://arxiv.org/abs/1603.09320)

**Choose from measured constraints** — For a few hundred eligible vectors, an exact scan may be simpler. At larger scale, test HNSW and IVF with your query set, collection size, memory budget, and filters. Compare neighbor recall against exact results and measure query time; do not assume one index wins everywhere.

**Caption:** Select an index with measured recall, time, and memory.

**Visual key:** `scale-choice`

- Source: [Faiss index selection guidelines](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index)

### Scenarios and questions

### vector-search.d5.s1 — scenario

**Prompt:** Twenty million vectors; RAM is available, and wait must stay low.

**Situation:** Reads dominate, the corpus changes on a weekly schedule, and memory is available for graph links. Labeled Recall@k must hold while a full scan exceeds the latency budget.

**Input artifact:** Workload: Large corpus; spare RAM; low wait; labeled recall target.

1. Use HNSW and tune graph exploration against labeled queries
   - **Best answer.** HNSW spends memory on links and can balance recall against wait.
   - Evidence: Index: HNSW neighbor graph.
   - Evidence: Tuned: Graph exploration measured.
   - Outcome: The measured search width meets recall and latency targets.
2. Copy benchmark settings and assume they fit this corpus
   - Wrong answer. Different data and hardware can change the best search settings.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Settings: Public benchmark defaults copied.
   - Evidence: Measure: No local query evaluation.
   - Outcome: Unverified settings may miss the recall or wait target.
3. Hold the narrowest graph search because HNSW is exact
   - Wrong answer. HNSW remains approximate and narrow exploration can miss neighbors.
   - Misconception: `ann-is-exact`
   - Evidence: Search: Narrow graph exploration.
   - Evidence: Assumption: Exact top-k without validation.
   - Outcome: Missed neighbors can pass without a recall check.

**Explanation:** HNSW uses graph hops and extra memory; tune its exploration width against the target queries.

### vector-search.d5.s2 — scenario

**Prompt:** RAM is tight and exact scanning misses the 100 ms request target.

**Situation:** The stable collection has 20 million vectors. Exact scanning takes 420 ms against a 100 ms target. Memory cannot grow, overnight index training is available, and labeled Recall@k must hold.

**Input artifact:** Constraints: 20 million vectors; exact scan 420 ms; target 100 ms; limited RAM; training window available.

1. Use IVF, then visit more promising groups as needed
   - **Best answer.** IVF trades cluster training and query work for lower memory use.
   - Evidence: Index: Trained IVF clusters.
   - Evidence: Tuned: More groups visited to meet recall.
   - Outcome: The memory constraint is respected while recall is measured.
2. Use HNSW because one public chart ranked it fastest
   - Wrong answer. A benchmark ranking does not establish fit for this memory limit or corpus.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Index: HNSW chosen from external chart.
   - Evidence: Measure: RAM constraint exceeded.
   - Outcome: The chosen index violates the stated memory budget.
3. Keep exact scanning for coverage despite the measured 420 ms wait
   - Wrong answer. Exact coverage alone does not satisfy the measured 100 ms response target.
   - Misconception: `exact-scan-scales`
   - Evidence: Search: All vectors compared on every query.
   - Evidence: Wait: 420 ms exceeds the 100 ms target.
   - Outcome: The scan preserves exact neighbors but misses the stated service target.

**Explanation:** IVF groups vectors into clusters and searches more groups when recall needs improvement.

### vector-search.d5.s3 — scenario

**Prompt:** A highly selective region filter starves a shared-index shortlist.

**Situation:** A shared catalog has many regions, and one small region owns very few vectors. A global ANN query followed by a late region filter often returns an empty list because matching neighbors fell outside the shortlist.

**Input artifact:** Region query: Route to the requested region and return its nearest chunks.

1. Search only the requested region, scanning its eligible vectors when few match
   - **Best answer.** Filtering during search keeps other regions out; a small eligible set can be scanned exactly.
   - Evidence: Route: region = requested
   - Evidence: Search: Filtered eligible set; exact scan when it is small.
   - Outcome: The candidate search includes only chunks from the requested region.
2. Keep global ANN and assume the late filter preserves k
   - Wrong answer. Late filtering can starve a small region’s shortlist even when matches exist.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Search: Global approximate neighbors
   - Evidence: Filter: Requested region afterward.
   - Outcome: The regional result list can remain empty or incomplete.
3. Ask generation to discard chunks from other regions
   - Wrong answer. Generation sees global candidates before it can discard mismatched chunks.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Search: Global nearest chunks
   - Evidence: Prompt: Discard other regions.
   - Outcome: The answer still receives unrelated regional candidates.

**Explanation:** For an extreme metadata filter, search only eligible vectors and scan them exactly when few match.

### vector-search.d5.q1 — mcq

**Prompt:** Which structure guides HNSW search?

1. Graph links support hops toward nearby vectors
   - Neighbor links guide graph navigation between close vectors.
2. Cluster assignments choose groups to probe
   - Cluster groups and probing describe IVF, not HNSW.
   - Misconception: `ann-is-exact`
3. A fixed search width guarantees exact neighbors
   - HNSW remains approximate and does not guarantee exact neighbors.
   - Misconception: `ann-is-exact`

**Answer:** 1: Graph links support hops toward nearby vectors

**Explanation:** HNSW follows graph links to move toward nearby vectors.

### vector-search.d5.q2 — mcq

**Prompt:** What does IVF use to narrow vector search?

1. Clusters with selected groups to search
   - Cluster probing narrows which groups the query examines.
2. Graph links that guide hops between neighbors
   - Graph navigation describes HNSW, not IVF.
   - Misconception: `ann-is-exact`
3. A fixed score threshold copied from another corpus
   - IVF probes selected clusters; a copied cutoff is not its structure.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Clusters with selected groups to search

**Explanation:** IVF groups vectors into clusters and searches selected groups.

### vector-search.d5.q3 — mcq

**Prompt:** Against exact top-k neighbors, widening HNSW exploration or visiting more IVF groups usually...

1. Raises neighbor recall at k while adding search work
   - More explored candidates can recover misses but cost more work.
2. Guarantees exact results without additional wait
   - Approximate search remains approximate and widening costs effort.
   - Misconception: `ann-is-exact`
3. Transfers the same recall gain across corpora without retesting
   - A search-width change can behave differently on another corpus.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Raises neighbor recall at k while adding search work

**Explanation:** More search effort can recover exact neighbors while increasing query work and wait.

### vector-search.d5.q4 — multi

**Prompt:** Pick TWO cases where exact scanning can still win.

1. A few hundred vectors with low query volume
   - A small corpus can meet latency without index overhead.
2. A hard filter leaves a few hundred allowed vectors
   - A tiny allowed subset can be scanned directly and exactly.
3. Millions of vectors with a tight wait target
   - A full scan over millions may miss a tight latency target.
   - Misconception: `exact-scan-scales`
4. A public benchmark ranked one index first
   - A public ranking does not determine the best local choice.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: A few hundred vectors with low query volume; 2: A hard filter leaves a few hundred allowed vectors

**Explanation:** Exact scans suit a small total collection or a small allowed subset.

### vector-search.d5.q5 — mcq

**Prompt:** Why does HNSW need more RAM than raw vectors?

1. It stores neighbor links for graph navigation
   - The graph links consume memory beyond the raw vector data.
2. Centroids and assignments used to select IVF groups
   - Cluster assignments describe IVF; HNSW spends memory on graph links.
   - Misconception: `ann-is-exact`
3. Extra graph links that make every top-k result exact
   - More links can improve navigation but do not guarantee exact results.
   - Misconception: `ann-is-exact`

**Answer:** 1: It stores neighbor links for graph navigation

**Explanation:** HNSW stores neighbor links that let search navigate between vectors.

### vector-search.d5.q6 — ordering

**Prompt:** Order a measured index choice for a production workload.

1. Keep the lowest-cost setting that clears targets
2. Record corpus size, RAM, and filter selectivity
3. Score the candidate on labeled queries
4. Choose HNSW, IVF, or an exact scan of eligible vectors

**Answer:** Record corpus size, RAM, and filter selectivity → Choose HNSW, IVF, or an exact scan of eligible vectors → Score the candidate on labeled queries → Keep the lowest-cost setting that clears targets

**Explanation:** Use workload constraints and labeled queries to choose the simplest index that meets targets.

### vector-search.d5.q7 — matching

**Prompt:** Match each vector-search structure to its operating tradeoff.

1. HNSW ↔ Graph hops; extra link memory
2. IVF ↔ Clusters; select groups to probe
3. Exact scan ↔ Small corpus or allowed set

**Answer:** HNSW ↔ Graph hops; extra link memory; IVF ↔ Clusters; select groups to probe; Exact scan ↔ Small corpus or allowed set

**Explanation:** HNSW spends memory on graph links; IVF trades training and group visits for memory.

### vector-search.d5.q8 — mcq

**Prompt:** Why scan an extremely selective region’s eligible vectors directly?

1. A late global filter can miss that region, while few eligible vectors are cheap to scan
   - Filtering first preserves eligible candidates; a small set is practical to scan.
2. Filtering after a global shortlist preserves all nearby regional chunks
   - A global shortlist may exclude nearby regional chunks before filtering.
   - Misconception: `filter-after-ann-is-safe`
3. Generation can discard other regions after receiving their chunks
   - Generation cannot recover eligible chunks never selected by retrieval.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: A late global filter can miss that region, while few eligible vectors are cheap to scan

**Explanation:** A small filtered set can be scanned without starving a global shortlist.

### vector-search.d5.q9 — mcq

**Prompt:** How should a public ANN speed chart influence your index choice?

1. Use it as a starting point, then test your queries
   - Your corpus, filters, and hardware can change the tradeoff.
2. Ship its fastest setting because rankings transfer
   - Public benchmark rankings do not establish local performance.
   - Misconception: `public-benchmark-transfers`
3. Assume its Recall@k equals exact search on your data
   - ANN must be compared with exact results on labeled queries.
   - Misconception: `ann-is-exact`

**Answer:** 1: Use it as a starting point, then test your queries

**Explanation:** A public chart offers a starting point, not a local shipping decision.

### vector-search.d5.q10 — mcq

**Prompt:** After changing graph width or IVF groups visited, you should...

1. Recheck Recall@k on labeled queries
   - Tuning changes the recall-wait balance on your workload.
2. Keep the prior setting because ANN is exact
   - Approximate search may miss neighbors after a setting change.
   - Misconception: `ann-is-exact`
3. Copy the setting with the best public benchmark score
   - Public results do not replace local labeled evaluation.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Recheck Recall@k on labeled queries

**Explanation:** Recheck Recall@k and wait on labeled queries after each search change.

## Blind-solver result

Fresh blind review: **66/66 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
