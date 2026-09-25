# Embeddings — blind review

World: `embeddings` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Keep query and index versions aligned** — Changing the embedding model changes how text is represented. Re-encode every stored chunk with the selected version before routing new queries to it, then freeze that version until a planned rebuild. Matching output length alone does not make model versions compatible.

**Evaluate candidates on your workload** — A public benchmark (a fixed test suite) can shortlist models, but results vary by task. Score Recall@k on labeled questions held out from training. Domain adaptation (tuning for your corpus) can address specialist terms the base model maps poorly. In pairwise training, reviewers label whether a passage answers a query; relevant pairs move closer and irrelevant pairs apart. Measure before rollout.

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

**Situation:** Queries use “payout hold” and “rev share.” A labeled trial compares a domain-adapted model with the current general model against agreed quality, wait, and cost limits. Infrastructure checks are healthy.

**Input artifact:** Note: Current→domain-adapted model: Recall@k 55%→83%; wait 0.9s→1.26s; cost $1.00→$3.20/1k. Gates: ≥80%, ≤1.3s, ≤$3.50.

1. Keep the current general model because it costs less and answers sooner.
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

1. Build a held-out evaluation set with known relevant chunks
2. Select a candidate that meets quality and cost targets
3. Freeze the chosen model version and re-encode the corpus
4. Evaluate candidates on the held-out labeled query set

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
