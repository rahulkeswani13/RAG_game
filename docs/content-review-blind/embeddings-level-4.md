# Embeddings — blind review

World: `embeddings` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Dimensions add storage and compute** — A dimension is one position in an embedding vector. A larger output stores more values and needs more work for each similarity comparison, which can increase memory use and query wait. A trained longer vector may separate relevant and irrelevant chunks better, but test it; more dimensions alone do not guarantee a gain.

**Caption:** Measure retrieval quality alongside query wait and storage/comparison cost.

**Choose dimensions with evidence** — On labeled queries (questions with known relevant chunks), Recall@k is the fraction of those chunks found in the top k results. Compare supported output sizes on the same set. Keep the shortest that meets your recall target while lowering query wait and storage cost. Higher recall and lower wait/cost are better. Use a trained dimension option; arbitrary deletion can lose information.

### Scenarios and questions

### embeddings.d4.s1 — scenario

**Prompt:** Retrieval quality has plateaued, but a larger embedding output still costs more.

**Answer format:** One displayed option number.

**Situation:** The current system uses a longer embedding output. Offline evaluations show the shorter trained output meets the agreed Recall@k target with the same score, while the longer output increases storage and comparison work.

**Input artifact:** Stored list: Both outputs meet the agreed Recall@k target; the current longer output costs more.

1. Remove arbitrary coordinates from the longer output before indexing.
2. Choose the shorter model output after it meets the quality target.
3. Keep the longer output because more dimensions should improve quality.

### embeddings.d4.s2 — scenario

**Prompt:** The vector index exceeds its memory budget, so a team proposes dropping coordinates.

**Answer format:** One displayed option number.

**Situation:** The service can meet its memory target only by shrinking the stored vectors. The current proposal removes the same random coordinates from every document and query.

**Input artifact:** Stored list: Memory limit: exceeded. Proposed change: delete random coordinates.

1. Use a trained shorter-output model and test it.
2. Drop the same random coordinates from every stored vector.
3. Remove low-magnitude coordinates and assume neighbor order stays unchanged.

### embeddings.d4.s3 — scenario

**Prompt:** Leadership favors the longest vector output despite higher cost and flat quality.

**Answer format:** One displayed option number.

**Situation:** The current system uses a longer output that doubles storage and comparison work. A mid-sized output scores equally on labeled product queries, and both meet the agreed minimum retrieval target.

**Input artifact:** Two lists: Current long and candidate mid-sized outputs tie and both meet the agreed retrieval target.

1. Compare both outputs, then keep the cheaper one that meets the target.
2. Select the longest output because extra dimensions guarantee better retrieval.
3. Ship the public benchmark leader without testing labeled product queries.

### embeddings.d4.q1 — mcq

**Prompt:** A dimension in an embedding is…

**Answer format:** One displayed option number.

1. The maximum source-token count the embedding model accepts.
2. One numbered position in the embedding vector.
3. One word or token in the source text.

### embeddings.d4.q2 — mcq

**Prompt:** Doubling embedding dimensions roughly doubles…

**Answer format:** One displayed option number.

1. Storage and per-comparison compute.
2. Recall@k across every evaluation dataset.
3. The maximum source length the model can encode.

### embeddings.d4.q3 — mcq

**Prompt:** Quality has plateaued while longer vectors cost more. What should you do?

**Answer format:** One displayed option number.

1. Keep the longest output because size guarantees better quality.
2. Delete random coordinates until the storage bill falls.
3. Evaluate a shorter trained output on the same labeled queries.

### embeddings.d4.q4 — multi

**Prompt:** Pick TWO likely costs of choosing a longer embedding output.

**Answer format:** All correct displayed option numbers, comma separated.

1. More computation for each similarity comparison.
2. A guaranteed Recall@k gain on every corpus.
3. More storage for each indexed representation.
4. Randomly removed coordinates preserve neighbor order.

### embeddings.d4.q5 — mcq

**Prompt:** How should a team choose between shorter and longer output vectors?

**Answer format:** One displayed option number.

1. Use the best public benchmark score without testing this corpus.
2. Choose the larger output because representation size predicts quality.
3. Compare quality per cost on the same labeled queries.

### embeddings.d4.q6 — ordering

**Prompt:** Order an evidence-based reduction in embedding dimensions.

**Answer format:** Displayed option numbers in the correct sequence.

1. Choose a shorter trained candidate model to test
2. Record baseline quality and operating costs
3. Switch only after retrieval quality holds and costs fall
4. Measure the shorter model on the same labeled queries

### embeddings.d4.q7 — matching

**Prompt:** Match each model choice to its likely effect.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Arbitrary coordinate deletion
2. Shorter trained vector that meets targets
3. Longer trained vector

**Right terms:**
1. Comparable retrieval at lower storage and compute
2. May improve separation; increases storage and comparison work
3. Can distort distances and nearest neighbors

### embeddings.d4.q8 — mcq

**Prompt:** Why should a team avoid deleting arbitrary embedding coordinates?

**Answer format:** One displayed option number.

1. Dropping the same coordinates from every vector preserves neighbor order.
2. Renormalizing after coordinate removal preserves nearest-neighbor order.
3. Removing coordinates can change similarity between learned vectors.

### embeddings.d4.q9 — mcq

**Prompt:** For vector dimensions, what do the Level 4 wait and cost measures track?

**Answer format:** One displayed option number.

1. Only the model’s training time and cost of collecting training examples.
2. Search wait and vector storage/comparison costs.
3. Only language-model generation time and answer-token charges.

### embeddings.d4.q10 — mcq

**Prompt:** A longer vector leaves Recall@k unchanged on labeled queries. What follows?

**Answer format:** One displayed option number.

1. A shorter model may meet the target at lower cost.
2. The shorter model is broken because it has fewer coordinates.
3. The longer output must improve retrieval on unseen queries.
