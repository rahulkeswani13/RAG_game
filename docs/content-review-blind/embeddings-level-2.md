# Embeddings — blind review

World: `embeddings` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Use one embedding model** — Use one embedding model (software that turns text into numerical representations) for both stored chunks and live queries. Its outputs share an embedding space, the coordinate system learned by that model; equal-length outputs from different models are not necessarily comparable. Stored embeddings live in an index, a searchable collection.

**Caption:** Use one model for indexed passages and new queries.

**Rebuild after a model change** — When the model changes, encode every stored chunk again before sending live queries to the new model. A constant offset (adding the same value to each output) is not a reliable alignment method: a model change can alter directions and neighbors, not just shift values. A complete rebuild keeps the corpus and query model on one version.

**Caption:** Re-encode stored text before routing queries to the new model.

### Scenarios and questions

### embeddings.d2.s1 — scenario

**Prompt:** Queries and indexed documents were encoded with separate embedding models.

**Answer format:** One displayed option number.

**Situation:** The support index was built with model A. After a deployment, incoming billing queries use model B. Retrieval quality drops even though both services return valid outputs.

**Input artifact:** Question: Which change restores comparable stored and incoming representations?

1. Use one model for queries and indexed documents.
2. Keep model B for queries and offset its outputs to match model A.
3. Increase the result count while both models remain in service.

### embeddings.d2.s2 — scenario

**Prompt:** The query model was upgraded, but the document index was not rebuilt.

**Answer format:** One displayed option number.

**Situation:** The new query model is live while stored support documents retain their old embeddings. The service reports normal latency, but relevant policy documents stop appearing near the top.

**Input artifact:** Question: Query model: new version. Document index: previous version.

1. Roll back or rebuild the full index with the new model.
2. Average similarity scores from both model versions.
3. Increase the result count to compensate for the mismatch.

### embeddings.d2.s3 — scenario

**Prompt:** A planned rebuild would mix old document embeddings with the current model.

**Answer format:** One displayed option number.

**Situation:** Rebuilding the support index takes several hours. A release proposal keeps old representations where available and uses the current model only for newly published documents.

**Input artifact:** Indexed documents: Current query model: release 4. Stored document models: releases 2 and 4.

1. Keep old embeddings when their values look close to current outputs.
2. Re-encode the full index before routing queries to release 4.
3. Use the current model only for newly published documents.

### embeddings.d2.q1 — mcq

**Prompt:** How should query and document embeddings from separate models be handled?

**Answer format:** One displayed option number.

1. Re-encode both sides with one model version.
2. Compare them if they represent the same language.
3. Add a constant offset to align their output values.

### embeddings.d2.q2 — mcq

**Prompt:** Which model setup keeps retrieval representations compatible?

**Answer format:** One displayed option number.

1. Choose the cheapest model independently for each query.
2. Rotate models between requests to increase result diversity.
3. Use one embedding model for queries and indexed documents.

### embeddings.d2.q3 — mcq

**Prompt:** The query model changes while the index stays untouched. What follows?

**Answer format:** One displayed option number.

1. Queries and documents now use different model versions.
2. The index automatically converts every stored embedding.
3. Only query wording changes; stored representations remain compatible.

### embeddings.d2.q4 — mcq

**Prompt:** Why is adding a constant to model B’s outputs an unreliable way to align them with model A?

**Answer format:** One displayed option number.

1. An offset aligns spaces whenever both models encode the same text.
2. An offset maps any equal-length outputs into the same model space.
3. A model change can alter directions and neighbors, not just shift values.

### embeddings.d2.q5 — multi

**Prompt:** Pick TWO practices that keep query and document embeddings comparable.

**Answer format:** All correct displayed option numbers, comma separated.

1. Rebuild all indexed documents with the query model version.
2. Use model B for queries against documents encoded by model A.
3. Use the same model version for queries and stored documents.
4. Keep previous-model embeddings after changing the query encoder.

### embeddings.d2.q6 — ordering

**Prompt:** Order a safe embedding model migration.

**Answer format:** Displayed option numbers in the correct sequence.

1. Route queries to the new model after the rebuilt index is ready
2. Keep live queries on the old model during the rebuild
3. Choose the replacement embedding model
4. Re-encode every indexed document with the replacement model

### embeddings.d2.q7 — matching

**Prompt:** Match each migration failure to its fix.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Old document embeddings remain
2. Queries and documents use separate models
3. Query model changed; index stayed

**Right terms:**
1. Use one embedding model for both sides
2. Re-encode documents or roll back the query model
3. Rebuild every indexed document

### embeddings.d2.q8 — mcq

**Prompt:** Retrieval quality fell after a model upgrade. What is the likely cause?

**Answer format:** One displayed option number.

1. The query encoder changed, but indexed documents still use the old model.
2. Re-encode only changed documents and leave older documents in release 3 space.
3. Assume equal output length makes release 4 queries compatible with release 3 documents.

### embeddings.d2.q9 — mcq

**Prompt:** Two embedding models produce outputs of the same length. What does that establish?

**Answer format:** One displayed option number.

1. A database can translate the outputs automatically.
2. Their representations are compatible because lengths match.
3. Equal length does not align independently learned spaces.

### embeddings.d2.q10 — mcq

**Prompt:** What is the fastest safe recovery from a query-only model upgrade?

**Answer format:** One displayed option number.

1. Raise the result count and retain both model versions.
2. Route queries through the index’s model version.
3. Average old and new model outputs for each query.

### embeddings.d2.q11 — scatter

**Prompt:** Place related documents near each other and the unrelated one apart on the empty concept map.

**Answer format:** For each displayed chip, give [x,y] on an empty 8×6 grid (x: 0–7, y: 0–5). Any location works if related chips cluster and unrelated chips are apart.

1. Money-back window
2. Refund policy
3. API auth guide
