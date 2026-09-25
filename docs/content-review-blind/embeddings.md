# Embeddings — blind review

World: `embeddings` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Meaning can match different wording** — An embedding is a numerical representation of text that lets retrieval compare meaning, not just identical words. It can help a query for “pause billing” find a passage about “suspend charges,” but a close match is only a candidate; check whether it contains the requested rule.

**Paraphrases can share meaning** — A paraphrase (the same request expressed in different words) can describe the same intent. An embedding model—the model that produces text representations—can place related requests near one another, helping retrieval bridge wording gaps. Similarity alone does not prove relevance.

### Scenarios and questions

### embeddings.d1.s1 — scenario

**Prompt:** Keyword retrieval misses a support document that describes the same issue with different terms.

**Answer format:** One displayed option number.

**Situation:** A customer asks how to pause recurring billing. The matching help article is titled “Suspend automatic charges.” Retrieval returns no result because the query and document use different wording.

**Input artifact:** Question: How do I stop the next subscription charge?

1. Use a hand-built synonym table so each query shares a term with the article.
2. Require each query to repeat terms from the document title.
3. Use embeddings to match meaning across different wording.

### embeddings.d1.s2 — scenario

**Prompt:** Keyword retrieval ranks repeated terms above the document with the requested billing rule.

**Answer format:** One displayed option number.

**Situation:** A billing FAQ repeats “refund” throughout. The current policy calls the relevant period a “reimbursement window,” so the answer document shares few terms with the customer query.

**Input artifact:** Question: How long is the money-back window?

1. Require the query and policy to share the same billing term before retrieving it.
2. Use a hand-built synonym list so each query shares an exact policy term.
3. Use embeddings to match the query with the related policy text.

### embeddings.d1.s3 — scenario

**Prompt:** Support searches split similar account-recovery issues because customers describe them differently.

**Answer format:** One displayed option number.

**Situation:** One ticket says “lost access after changing phones.” Another says “new device, cannot sign in.” Keyword search misses the first ticket even though both describe the same recovery problem.

**Input artifact:** Question: Find account-recovery tickets like “new phone, cannot sign in.”

1. Retrieve similar tickets by meaning, despite different wording.
2. Require every ticket to use the same account-recovery phrase.
3. Store near-duplicate copies of each ticket phrased for different search terms.

### embeddings.d1.q1 — mcq

**Prompt:** When two documents express related meaning, their embeddings should…

**Answer format:** One displayed option number.

1. Rank them together when their titles repeat the query terms.
2. Keep them close only when their text shares the same words.
3. Rank them near each other despite different terms.

### embeddings.d1.q2 — mcq

**Prompt:** What does an embedding add to text retrieval?

**Answer format:** One displayed option number.

1. An exact phrase check that requires matching source terms.
2. A semantic representation for finding related text.
3. A lossless encoding that can recreate the original document.

### embeddings.d1.q3 — mcq

**Prompt:** Why can “money-back” retrieve a document about a “refund”?

**Answer format:** One displayed option number.

1. A close embedding guarantees the document answers the query.
2. The model represents their meanings as related.
3. The phrases share terms that keyword retrieval can match.

### embeddings.d1.q4 — mcq

**Prompt:** How should embeddings represent documents about unrelated topics?

**Answer format:** One displayed option number.

1. Represent unrelated text with lower similarity.
2. Place them close when their titles share common words.
3. Treat any close result as proof it answers the query.

### embeddings.d1.q5 — mcq

**Prompt:** What should determine whether two document embeddings are nearby?

**Answer format:** One displayed option number.

1. How many query terms occur in both documents.
2. Whether the two documents express related meaning.
3. How often the document titles repeat those terms.

### embeddings.d1.q6 — multi

**Prompt:** Select TWO pairs that express the same request with different wording.

**Answer format:** All correct displayed option numbers, comma separated.

1. Query: restore account access; document: update notification preferences.
2. Query: pause recurring billing; document: suspend automatic charges.
3. Query: restore account access; document: recover access after losing a phone.
4. Query: pause recurring billing; document: review the monthly invoice.

### embeddings.d1.q7 — ordering

**Prompt:** Order the steps for searching source documents with embeddings.

**Answer format:** Displayed option numbers in the correct sequence.

1. Collect the source documents to search
2. Compare the query embedding with document embeddings
3. Inspect the closest documents as answer candidates
4. Represent documents and the query as embeddings

### embeddings.d1.q8 — matching

**Prompt:** Match each embedding term to its meaning.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Document embedding
2. High embedding similarity
3. Low embedding similarity

**Right terms:**
1. Numerical representation of document text
2. Texts express less-related meaning
3. Texts express related meaning

### embeddings.d1.q9 — mcq

**Prompt:** An invoice document ranks near a bill document despite different wording. What explains this?

**Answer format:** One displayed option number.

1. Their similarity proves the invoice document answers the query.
2. Their meanings are related despite different wording.
3. A synonym list must have rewritten invoice to bill for exact matching.

### embeddings.d1.q10 — mcq

**Prompt:** A customer uses a new phrase that is absent from document titles. How can retrieval find candidates?

**Answer format:** One displayed option number.

1. It can retrieve text with related meaning despite new wording.
2. Generate a likely answer without retrieving a source document.
3. Only documents containing the exact phrase can be retrieved.

## Level 2

### Teaching panels

**Use one embedding model** — Use one embedding model (software that turns text into numerical representations) for both stored chunks and live queries. Its outputs share an embedding space, the coordinate system learned by that model; equal-length outputs from different models are not necessarily comparable. Stored embeddings live in an index, a searchable collection.

**Caption:** Use one model for indexed passages and new queries.

**Rebuild after a model change** — When the model changes, encode every stored chunk again before sending live queries to the new model. A constant offset (adding the same value to each output) cannot align spaces learned independently; a complete rebuild keeps the corpus and query model on one version.

**Caption:** Re-encode stored text before routing queries to the new model.

### Scenarios and questions

### embeddings.d2.s1 — scenario

**Prompt:** Queries and indexed documents were encoded with separate embedding models.

**Answer format:** One displayed option number.

**Situation:** The support index was built with model A. After a deployment, incoming billing queries use model B. Retrieval quality drops even though both services return valid outputs.

**Input artifact:** Question: Which model produced the stored and incoming representations?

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

1. Compare only outputs from the same model.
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

**Prompt:** Why does adding a constant to one model’s outputs fail to align them?

**Answer format:** One displayed option number.

1. A small offset can align spaces during index refresh.
2. A constant offset converts any two model spaces.
3. It does not align learned model spaces.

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

1. Route queries to the validated new index
2. Pin the selected embedding model version
3. Select one model for queries and documents
4. Re-encode every indexed document with that version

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
3. Use cosine and validate on labeled retrieval queries.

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

**Prompt:** Order semantic retrieval after documents are chunked.

**Answer format:** Displayed option numbers in the correct sequence.

1. Return the nearest candidates to the generator
2. Compare query and document vectors by cosine similarity
3. Encode each document chunk as an embedding vector
4. Encode the query with the same embedding model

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
3. Its nearest-neighbor order when raw dot product replaces cosine.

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

## Level 4

### Teaching panels

**Dimensions add storage and compute** — A dimension is one position in an embedding vector. A larger output stores more values and needs more work for each similarity comparison, which can increase memory use and query wait. More dimensions alone do not guarantee better Recall@k on your questions.

**Caption:** Measure retrieval quality alongside query wait and storage/comparison cost.

**Choose dimensions with evidence** — Compare supported output sizes on the same questions. Keep the shortest one that meets your Recall@k target while reducing query wait and storage/comparison cost; higher recall and lower wait/cost are better. Use a model’s trained dimension option when available; dropping arbitrary coordinates can discard learned information.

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

1. A position that lets the system recover the exact source document.
2. A coordinate value in the embedding.
3. One word or token in the source text.

### embeddings.d4.q2 — mcq

**Prompt:** Doubling embedding dimensions roughly doubles…

**Answer format:** One displayed option number.

1. Storage and per-comparison compute.
2. Recall@k across every evaluation dataset.
3. The amount of source text that can be reconstructed exactly.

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

1. Random coordinate removal preserves nearest-neighbor order.
2. The remaining coordinates still contain enough information to recover the exact source text.
3. The model learned relationships across all coordinates.

### embeddings.d4.q9 — mcq

**Prompt:** For vector dimensions, what do the Level 4 wait and cost measures track?

**Answer format:** One displayed option number.

1. Only one coordinate for each word in the query and indexed documents.
2. Search wait and vector storage/comparison costs.
3. Only language-model generation time and answer-token charges.

### embeddings.d4.q10 — mcq

**Prompt:** A longer vector leaves Recall@k unchanged on labeled queries. What follows?

**Answer format:** One displayed option number.

1. A shorter model may meet the target at lower cost.
2. The shorter model is broken because it has fewer coordinates.
3. The longer output must improve retrieval on unseen queries.

## Level 5

### Teaching panels

**Keep query and index versions aligned** — Changing the embedding model changes how text is represented. Re-encode every stored chunk with the selected version before routing new queries to it, then freeze that version until a planned rebuild. Matching output length alone does not make model versions compatible.

**Evaluate candidates on your workload** — A public benchmark (a fixed evaluation suite) can shortlist models, but results vary by task. Score Recall@k on labeled questions held out from training. Domain adaptation (tuning for your corpus) can train embeddings on relevant and irrelevant query–passage pairs, bringing relevant pairs closer. Measure before rollout.

### Scenarios and questions

### embeddings.d5.s1 — scenario

**Prompt:** A public embedding benchmark does not predict results on your product-support corpus.

**Answer format:** One displayed option number.

**Situation:** A model tops a public benchmark, but scores below a smaller candidate on 200 labeled support queries from the product knowledge base. The team needs a defensible release decision.

**Input artifact:** Your questions: Candidate models; 200 labeled support queries; production index.

1. Score only easy queries whose wording matches the policy text.
2. Ship the public benchmark leader because it has the strongest overall score.
3. Choose the candidate that wins on labeled support queries.

### embeddings.d5.s2 — scenario

**Prompt:** Developer-support abbreviations remain far from documents that explain them.

**Answer format:** One displayed option number.

**Situation:** Queries use “payout hold” and “rev share.” A labeled trial found that a domain-adapted embedding model ranks the current payout policy higher than the general model, with measured extra wait and cost. Infrastructure checks are healthy.

**Input artifact:** Note: Query: “rev share payout hold.” Expected document: current developer payout policy.

1. Reuse the cosine cutoff calibrated on another corpus to judge developer-support results.
2. Adopt the largest model based on its strong public benchmark score.
3. Use the domain-adapted model after its labeled trial shows a worthwhile gain.

### embeddings.d5.s3 — scenario

**Prompt:** A production embedder changed, but stored documents still use yesterday’s model.

**Answer format:** One displayed option number.

**Situation:** New queries use model release 4 while existing support documents retain release 3 embeddings. Latency remains normal, but policy results disappear from the top candidates.

**Input artifact:** Index: Query model: release 4. Existing document index: release 3.

1. Re-encode only the documents changed since release 3.
2. Re-encode all documents with release 4 and freeze it.
3. Scale old embeddings by a constant so they blend with new outputs.

### embeddings.d5.q1 — mcq

**Prompt:** How should a team use a public embedding benchmark?

**Answer format:** One displayed option number.

1. Select the top-ranked model as a production guarantee.
2. Shortlist candidates for local workload evaluation.
3. Assume the benchmark workload matches your production query distribution.

### embeddings.d5.q2 — mcq

**Prompt:** What is the strongest evidence that an embedding model fits your corpus?

**Answer format:** One displayed option number.

1. A larger parameter count than the current model.
2. Recall@k on labeled target queries.
3. A high score on a public benchmark with similar documents.

### embeddings.d5.q3 — mcq

**Prompt:** What must change when the production embedding model changes?

**Answer format:** One displayed option number.

1. Update the prompt and keep the existing index.
2. Re-encode stored documents with the new model version.
3. Wait for the index to translate old representations automatically.

### embeddings.d5.q4 — multi

**Prompt:** Pick TWO intended effects of training an embedding model on domain pairs.

**Answer format:** All correct displayed option numbers, comma separated.

1. Relevant query-document pairs become closer in the learned space.
2. Irrelevant pairs are separated under the training objective.
3. Use training pairs phrased like indexed documents as an unbiased production test set.
4. Index migration is unnecessary after model training finishes.

### embeddings.d5.q5 — mcq

**Prompt:** Domain adaptation is most useful when retrieval failures come from…

**Answer format:** One displayed option number.

1. Specialist terms the base model represents poorly.
2. Mixed embeddings from two model versions in one index.
3. A stale index missing recently published support documents.

### embeddings.d5.q6 — ordering

**Prompt:** Order a controlled embedding model evaluation and rollout.

**Answer format:** Displayed option numbers in the correct sequence.

1. Assemble labeled query-document pairs from the target corpus
2. Select a candidate that meets quality and cost targets
3. Freeze the chosen model version and re-encode the corpus
4. Evaluate candidates against the labeled query set

### embeddings.d5.q7 — matching

**Prompt:** Match each production decision to its purpose.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Pinned model version
2. Public benchmark results
3. Labeled target queries

**Right terms:**
1. Shortlist models for local testing
2. Keep queries and index on one model
3. Measure retrieval quality on your corpus

### embeddings.d5.q8 — mcq

**Prompt:** Why freeze the embedding model version after rebuilding the index?

**Answer format:** One displayed option number.

1. Rely on the database to translate stored embeddings at query time.
2. Keep query and document encoders on one model version.
3. Let the query model update while the index retains older embeddings.

### embeddings.d5.q9 — mcq

**Prompt:** What should happen to document embeddings from the previous model?

**Answer format:** One displayed option number.

1. Re-encode every document with the selected model.
2. Average old and new representations for each document.
3. Scale them so they blend with the new model outputs.

### embeddings.d5.q10 — mcq

**Prompt:** When should you consider adapting an embedding model to your own pairs?

**Answer format:** One displayed option number.

1. When current source documents have not been added to the index.
2. When target queries expose a domain-language gap.
3. When a public benchmark ranks a different model first.
