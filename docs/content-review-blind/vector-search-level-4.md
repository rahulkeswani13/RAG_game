# Vector Search — blind review

World: `vector-search` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
