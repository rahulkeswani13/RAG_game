# Embeddings — blind review

World: `embeddings` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Separate vector direction and magnitude** — A vector is an ordered list of numbers representing text. It has a direction and a magnitude (its overall length). Euclidean distance (straight-line distance between vectors) reflects both, so length differences can dominate comparisons.

**Caption:** A vector has direction and length; distance can reflect both.

**Cosine compares vector directions** — Cosine similarity compares the angle between vector directions: 1 means the same direction, 0 a right angle, and −1 opposite directions. L2 normalization (rescaling a nonzero vector to length 1) preserves direction. Raw dot product (sum of coordinate products) grows with magnitude; for unit vectors it equals cosine. Scores do not prove relevance.

**Caption:** Cosine measures direction; check the retrieved source for relevance.

### Scenarios and questions

### embeddings.d3.s1 — scenario

**Prompt:** Raw Euclidean distance favors vector magnitude over semantic direction.

**Answer format:** One displayed option number.

**Situation:** The model emits vectors with different magnitudes for long and short documents. Raw Euclidean distance ranks a long manual above a short policy chunk that answers the query.

**Input artifact:** Comparison: Which comparison should rank the matching policy chunk?

1. Accept the closest result without checking its document text.
2. Use raw dot product and assume it preserves cosine ranking despite unequal magnitudes.
3. Normalize vectors, then compare the query by cosine similarity.

### embeddings.d3.s2 — scenario

**Prompt:** Unnormalized vectors let magnitude dominate a direction-based retrieval task.

**Answer format:** One displayed option number.

**Situation:** The retrieval model was trained to use direction as the similarity signal. Longer text produces larger vector magnitudes, so relevant short chunks lose under the current ranking method.

**Input artifact:** Rank: Relevant short policy chunk; unrelated long document.

1. Normalize vectors and use cosine so ranking reflects direction, not magnitude.
2. Accept the highest-ranked document as the answer without checking its text.
3. Use unnormalized raw dot product, assuming it preserves cosine ranking.

### embeddings.d3.s3 — scenario

**Prompt:** The index uses Euclidean distance even though the model was trained for direction-based similarity.

**Answer format:** One displayed option number.

**Situation:** The default metric is Euclidean distance over unnormalized vectors. Longer documents receive larger magnitudes, and relevant short policy chunks rank below unrelated manuals.

**Input artifact:** Comparison: Which metric matches a model trained to represent direction?

1. Use unnormalized raw dot product, assuming its ranking matches cosine.
2. Switch to cosine, then treat its top score as proof the result answers the query.
3. Use cosine and inspect whether the top chunks answer the query.

### embeddings.d3.q1 — mcq

**Prompt:** A vector in this world is…

**Answer format:** One displayed option number.

1. An ordered list of numbers representing embedded text.
2. An answer-quality score for a query and a document.
3. A lossless encoding that can reconstruct the source document.

### embeddings.d3.q2 — mcq

**Prompt:** Cosine similarity between two vectors is based on their…

**Answer format:** One displayed option number.

1. One vector coordinate per source token.
2. Number of words shared by the texts.
3. Angle between their directions.

### embeddings.d3.q3 — mcq

**Prompt:** Two normalized vectors have cosine similarity 1. What does this establish?

**Answer format:** One displayed option number.

1. Either document answers every query equally well.
2. They point in the same direction.
3. Vectors preserve exact source wording.

### embeddings.d3.q4 — mcq

**Prompt:** For vectors with cosine similarity −1, choose the accurate interpretation.

**Answer format:** One displayed option number.

1. They share no words, so similarity is undefined.
2. They point in opposite directions.
3. They are unrelated to every possible query.

### embeddings.d3.q5 — multi

**Prompt:** Pick TWO accurate statements about cosine similarity.

**Answer format:** All correct displayed option numbers, comma separated.

1. It guarantees that the highest-ranked document answers the query.
2. For unit vectors, cosine and dot product give the same ranking.
3. Its value depends on direction rather than raw magnitude.
4. It counts terms shared between the source texts.

### embeddings.d3.q6 — ordering

**Prompt:** Order semantic retrieval from indexing to a later user query.

**Answer format:** Displayed option numbers in the correct sequence.

1. Return the nearest document chunks for the answer
2. Compare query and document vectors by cosine similarity
3. Build the index by encoding each document chunk as an embedding vector
4. When a user submits a query, encode it with the same embedding model

### embeddings.d3.q7 — matching

**Prompt:** Match each retrieval term to its job.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Cosine similarity
2. L2 normalization
3. Euclidean distance

**Right terms:**
1. Rescale a vector to unit length
2. Angle-based comparison of vector direction
3. Straight-line distance between two vectors

### embeddings.d3.q8 — mcq

**Prompt:** L2 normalization changes a vector’s magnitude. What does it preserve?

**Answer format:** One displayed option number.

1. Its direction after magnitude is rescaled.
2. Its ranking relative to vectors from other models.
3. Its raw dot-product scores against unnormalized documents.

### embeddings.d3.q9 — mcq

**Prompt:** A cosine score near zero between two vectors suggests…

**Answer format:** One displayed option number.

1. Their angle is near a right angle.
2. The exact source wording can be recovered from the vectors.
3. The texts have no words in common.

### embeddings.d3.q10 — mcq

**Prompt:** Why can vectors from two embedding models be unsafe to compare?

**Answer format:** One displayed option number.

1. Combining them is the standard way to improve retrieval.
2. Normalization makes them compatible automatically.
3. The models may learn different representation spaces.

### embeddings.d3.q11 — scatter

**Prompt:** Cluster paraphrases near each other and separate unrelated intents on the empty concept map.

**Answer format:** For each displayed chip, give [x,y] on an empty 8×6 grid (x: 0–7, y: 0–5). Any location works if related chips cluster and unrelated chips are apart.

1. Send goods back in a month
2. Replace login keys every season
3. Returns within 30 days
4. Rotate login keys quarterly
