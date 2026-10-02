# Embeddings — content review

World: `embeddings` · 67 items

## Level 1

### Teaching panels

**Meaning can match different wording** — An embedding is a numerical representation of text that lets retrieval compare meaning, not just identical words. It can help a query for “pause billing” find a passage about “suspend charges,” but a close match is only a candidate; check whether it contains the requested rule.

**Visual key:** `none`

- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://aclanthology.org/D19-1410/)
- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)
- Source: [Semantic textual similarity | Sentence Transformers](https://sbert.net/docs/sentence_transformer/usage/semantic_textual_similarity.html)

**Paraphrases can share meaning** — A paraphrase (the same request expressed in different words) can describe the same intent. An embedding model—the model that produces text representations—can place related requests near one another, helping retrieval bridge wording gaps. Similarity alone does not prove relevance.

**Visual key:** `none`

- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://aclanthology.org/D19-1410/)
- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)

### Scenarios and questions

### embeddings.d1.s1 — scenario

**Prompt:** Keyword retrieval misses a support document that describes the same issue with different terms.

**Situation:** A customer asks how to pause recurring billing. The matching help article is titled “Suspend automatic charges.” Retrieval returns no result because the query and document use different wording.

**Input artifact:** Question: How do I stop the next subscription charge?

1. Use embeddings to match meaning across different wording.
   - **Best answer.** Related meaning can connect the query with the matching document.
   - Evidence: Retrieved document: Suspend automatic charges.
   - Outcome: The relevant help article appears despite the different terms.
2. Use a hand-built synonym table so each query shares a term with the article.
   - Wrong answer. A fixed synonym table covers only listed phrases and still depends on term overlap.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Synonym rules: A fixed list covers only the phrases it names.
   - Outcome: Unlisted wording still has no shared term for keyword retrieval.
3. Require each query to repeat terms from the document title.
   - Wrong answer. Requiring exact terms prevents retrieval across paraphrases.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Keyword requirement: The customer’s wording does not include “suspend.”
   - Outcome: The matching article stays out of results until wording changes.

**Explanation:** Embeddings can connect phrases that express the same intent with different wording.

### embeddings.d1.s2 — scenario

**Prompt:** Keyword retrieval ranks repeated terms above the document with the requested billing rule.

**Situation:** A billing FAQ repeats “refund” throughout. The current policy calls the relevant period a “reimbursement window,” so the answer document shares few terms with the customer query.

**Input artifact:** Question: How long is the money-back window?

1. Require the query and policy to share the same billing term before retrieving it.
   - Wrong answer. This exact-term requirement still misses related phrases such as “money-back” and “reimbursement.”
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Required term: The query says “money-back”; the policy says “reimbursement.”
   - Outcome: The matching policy remains excluded because the wording differs.
2. Use embeddings to match the query with the related policy text.
   - **Best answer.** Embeddings can connect related terms without requiring an exact match.
   - Evidence: Retrieved document: Reimbursement window and refund period.
   - Outcome: The policy describing the requested period now ranks first.
3. Use a hand-built synonym list so each query shares an exact policy term.
   - Wrong answer. A fixed list cannot cover new phrasing and still depends on exact term overlap.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Synonym rules: A fixed list maps only the phrases it contains.
   - Outcome: Unlisted wording still has no shared term with the policy.

**Explanation:** Related meaning can matter more than repeated query terms in this case.

### embeddings.d1.s3 — scenario

**Prompt:** Support searches split similar account-recovery issues because customers describe them differently.

**Situation:** One ticket says “lost access after changing phones.” Another says “new device, cannot sign in.” Keyword search misses the first ticket even though both describe the same recovery problem.

**Input artifact:** Question: Find account-recovery tickets like “new phone, cannot sign in.”

1. Retrieve similar tickets by meaning, despite different wording.
   - **Best answer.** The texts express a similar recovery issue despite different wording.
   - Evidence: Related tickets: Lost access after changing phones; new device, cannot sign in.
   - Outcome: The search brings both descriptions into the candidate results.
2. Require every ticket to use the same account-recovery phrase.
   - Wrong answer. Exact wording excludes valid tickets that describe the same issue differently.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Required phrase: Only tickets containing “account recovery” match.
   - Outcome: Tickets with other descriptions remain outside the result set.
3. Store near-duplicate copies of each ticket phrased for different search terms.
   - Wrong answer. Near-duplicate records can crowd results without representing the underlying meaning more reliably.
   - Misconception: `more-context-better`
   - Evidence: Ticket records: Several near-duplicate copies describe the same recovery issue.
   - Outcome: Duplicates increase, while unseen descriptions still need manual coverage.

**Explanation:** Embeddings can retrieve related ticket descriptions despite different wording.

### embeddings.d1.q1 — mcq

**Prompt:** When two documents express related meaning, their embeddings should…

1. Rank them near each other despite different terms.
   - Related meanings can produce nearby vectors despite different wording.
2. Keep them close only when their text shares the same words.
   - The requirement for exact terms excludes valid paraphrases from semantic retrieval.
   - Misconception: `embedding-needs-shared-words`
3. Rank them together when their titles repeat the query terms.
   - Title term overlap does not represent similarity between the document meanings.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: Rank them near each other despite different terms.

**Explanation:** Related meaning can place documents near each other even when their wording differs.

### embeddings.d1.q2 — mcq

**Prompt:** What does an embedding add to text retrieval?

1. A semantic representation for finding related text.
   - Embeddings represent text so related meanings can be found despite different terms.
2. An exact phrase check that requires matching source terms.
   - Requiring exact terms repeats the limitation that semantic retrieval addresses.
   - Misconception: `embedding-needs-shared-words`
3. A lossless encoding that can recreate the original document.
   - An embedding is not a reversible copy of the source document.
   - Misconception: `embedding-is-lossless-text`

**Answer:** 1: A semantic representation for finding related text.

**Explanation:** An embedding helps retrieval compare meaning across different wording.

### embeddings.d1.q3 — mcq

**Prompt:** Why can “money-back” retrieve a document about a “refund”?

1. The phrases share terms that keyword retrieval can match.
   - Shared terms can help keyword retrieval, but they are not required here.
   - Misconception: `embedding-needs-shared-words`
2. The model represents their meanings as related.
   - The embedding model can represent these phrases as related in meaning.
3. A close embedding guarantees the document answers the query.
   - Similarity does not prove that a document answers the specific query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: The model represents their meanings as related.

**Explanation:** Related meanings can be close even when the terms differ.

### embeddings.d1.q4 — mcq

**Prompt:** How should embeddings represent documents about unrelated topics?

1. Place them close when their titles share common words.
   - Shared title words alone do not establish that the document meanings match.
   - Misconception: `embedding-needs-shared-words`
2. Represent unrelated text with lower similarity.
   - This is correct because unrelated topics should have lower similarity.
3. Treat any close result as proof it answers the query.
   - Closeness alone does not prove that a result answers the query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Represent unrelated text with lower similarity.

**Explanation:** Embeddings should distinguish unrelated topics from related text.

### embeddings.d1.q5 — mcq

**Prompt:** What should determine whether two document embeddings are nearby?

1. How many query terms occur in both documents.
   - Term overlap can be useful, but it is not the meaning signal described here.
   - Misconception: `embedding-needs-shared-words`
2. Whether the two documents express related meaning.
   - Related documents should have nearby numerical representations.
3. How often the document titles repeat those terms.
   - Repeated title terms do not establish that the documents address the same topic.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 2: Whether the two documents express related meaning.

**Explanation:** Semantic similarity should reflect meaning rather than repeated terms.

### embeddings.d1.q6 — multi

**Prompt:** Select TWO pairs that express the same request with different wording.

1. Query: pause recurring billing; document: suspend automatic charges.
   - These phrases describe stopping recurring charges using different wording.
2. Query: pause recurring billing; document: review the monthly invoice.
   - Both concern billing, but invoice history does not answer how to pause charges.
   - Misconception: `cosine-equals-relevance`
3. Query: restore account access; document: recover access after losing a phone.
   - These phrases describe restoring access after a phone change.
4. Query: restore account access; document: update notification preferences.
   - Both concern an account, but notification settings do not answer an access problem.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Query: pause recurring billing; document: suspend automatic charges.; 3: Query: restore account access; document: recover access after losing a phone.

**Explanation:** Embedding similarity should connect paraphrases that preserve the request intent.

### embeddings.d1.q7 — ordering

**Prompt:** Order the steps for searching source documents with embeddings.

1. Compare the query embedding with document embeddings
2. Represent documents and the query as embeddings
3. Collect the source documents to search
4. Inspect the closest documents as answer candidates

**Answer:** Collect the source documents to search → Represent documents and the query as embeddings → Compare the query embedding with document embeddings → Inspect the closest documents as answer candidates

**Explanation:** Collect the documents, encode both sides, compare embeddings, then inspect candidates.

### embeddings.d1.q8 — matching

**Prompt:** Match each embedding term to its meaning.

1. High embedding similarity ↔ Texts express related meaning
2. Low embedding similarity ↔ Texts express less-related meaning
3. Document embedding ↔ Numerical representation of document text

**Answer:** High embedding similarity ↔ Texts express related meaning; Low embedding similarity ↔ Texts express less-related meaning; Document embedding ↔ Numerical representation of document text

**Explanation:** Embedding similarity estimates how closely two texts relate in meaning.

### embeddings.d1.q9 — mcq

**Prompt:** An invoice document ranks near a bill document despite different wording. What explains this?

1. A synonym list must have rewritten invoice to bill for exact matching.
   - No synonym rewrite is described; the vector representation connects related wording directly.
   - Misconception: `embedding-needs-shared-words`
2. Their meanings are related despite different wording.
   - This is correct because both terms describe a payment document.
3. Their similarity proves the invoice document answers the query.
   - Semantic similarity alone does not prove that the document answers the query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Their meanings are related despite different wording.

**Explanation:** Embeddings can capture related meaning without identical terms.

### embeddings.d1.q10 — mcq

**Prompt:** A customer uses a new phrase that is absent from document titles. How can retrieval find candidates?

1. It can retrieve text with related meaning despite new wording.
   - This is correct because embeddings can connect related wording at query time.
2. Only documents containing the exact phrase can be retrieved.
   - Exact phrase matching would miss documents that express the same idea differently.
   - Misconception: `embedding-needs-shared-words`
3. Generate a likely answer without retrieving a source document.
   - Generating an answer without retrieval supplies no source evidence.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: It can retrieve text with related meaning despite new wording.

**Explanation:** Embeddings can represent new wording and retrieve related source text.

## Level 2

### Teaching panels

**Use one embedding model** — Use one embedding model (software that turns text into numerical representations) for both stored chunks and live queries. Its outputs share an embedding space, the coordinate system learned by that model; equal-length outputs from different models are not necessarily comparable. Stored embeddings live in an index, a searchable collection.

**Caption:** Use one model for indexed passages and new queries.

**Visual key:** `same-embedder`

- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)

**Rebuild after a model change** — When the model changes, encode every stored chunk again before sending live queries to the new model. A constant offset (adding the same value to each output) is not a reliable alignment method: a model change can alter directions and neighbors, not just shift values. A complete rebuild keeps the corpus and query model on one version.

**Caption:** Re-encode stored text before routing queries to the new model.

**Visual key:** `mixed-spaces`

- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)

### Scenarios and questions

### embeddings.d2.s1 — scenario

**Prompt:** Queries and indexed documents were encoded with separate embedding models.

**Situation:** The support index was built with model A. After a deployment, incoming billing queries use model B. Retrieval quality drops even though both services return valid outputs.

**Input artifact:** Question: Which change restores comparable stored and incoming representations?

1. Use one model for queries and indexed documents.
   - **Best answer.** One model keeps query and document embeddings compatible.
   - Evidence: Model versions: Stored documents and live queries use model A.
   - Outcome: Results become comparable because both sides share one representation space.
2. Keep model B for queries and offset its outputs to match model A.
   - Wrong answer. A constant offset does not align independently learned spaces.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Query outputs: A constant offset is applied to model B.
   - Outcome: Independent model spaces remain misaligned after a fixed shift.
3. Increase the result count while both models remain in service.
   - Wrong answer. More candidates do not make separate model spaces comparable.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Retrieved candidates: More results come from mismatched representations.
   - Outcome: A larger candidate list still ranks from incompatible outputs.

**Explanation:** Queries and stored documents need representations from the same model.

### embeddings.d2.s2 — scenario

**Prompt:** The query model was upgraded, but the document index was not rebuilt.

**Situation:** The new query model is live while stored support documents retain their old embeddings. The service reports normal latency, but relevant policy documents stop appearing near the top.

**Input artifact:** Question: Query model: new version. Document index: previous version.

1. Roll back or rebuild the full index with the new model.
   - **Best answer.** Rollback restores compatibility, while a full rebuild enables the upgrade.
   - Evidence: Compatible versions: Queries and indexed documents use the same model version.
   - Evidence: Indexed documents: Still encoded with the old model unless re-encoded.
   - Outcome: Retrieval quality can recover once both sides use compatible representations.
2. Average similarity scores from both model versions.
   - Wrong answer. Score averaging cannot make independently learned spaces compatible.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Combined scores: The mean of release 3 and release 4 scores.
   - Outcome: Averaging does not align the underlying representations.
3. Increase the result count to compensate for the mismatch.
   - Wrong answer. Raising result count does not align query and document models.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Candidate set: More documents from the old model index.
   - Outcome: A larger candidate set still compares incompatible representations.

**Explanation:** A one-sided model upgrade creates incompatible query and document representations.

### embeddings.d2.s3 — scenario

**Prompt:** A planned rebuild would mix old document embeddings with the current model.

**Situation:** Rebuilding the support index takes several hours. A release proposal keeps old representations where available and uses the current model only for newly published documents.

**Input artifact:** Indexed documents: Current query model: release 4. Stored document models: releases 2 and 4.

1. Re-encode the full index before routing queries to release 4.
   - **Best answer.** A complete rebuild keeps the index compatible with current queries.
   - Evidence: Rebuilt index: All stored documents use release 4.
   - Outcome: Queries and documents share the same representation space.
2. Keep old embeddings when their values look close to current outputs.
   - Wrong answer. Similar-looking outputs from separate models are not directly interchangeable.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Mixed versions: Old and current representations remain together.
   - Outcome: Visual similarity does not establish compatibility between model spaces.
3. Use the current model only for newly published documents.
   - Wrong answer. Partial migration leaves existing documents incompatible with new queries.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Partial update: Older documents remain encoded by earlier models.
   - Outcome: The index contains representations from multiple model spaces.

**Explanation:** A consistent rebuild keeps every stored document in one model space.

### embeddings.d2.q1 — mcq

**Prompt:** How should query and document embeddings from separate models be handled?

1. Compare them if they represent the same language.
   - Shared language does not make independently learned representations compatible.
   - Misconception: `mixed-embedding-spaces`
2. Re-encode both sides with one model version.
   - This is correct because one model version gives both sides a shared space.
3. Add a constant offset to align their output values.
   - A fixed offset does not align separately learned model spaces.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: Re-encode both sides with one model version.

**Explanation:** Separate models can learn different representation spaces.

### embeddings.d2.q2 — mcq

**Prompt:** Which model setup keeps retrieval representations compatible?

1. Use one embedding model for queries and indexed documents.
   - One model gives queries and indexed documents compatible representations.
2. Choose the cheapest model independently for each query.
   - Changing models per query breaks compatibility with the existing index.
   - Misconception: `mixed-embedding-spaces`
3. Rotate models between requests to increase result diversity.
   - Model rotation mixes representations instead of producing valid diversity.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 1: Use one embedding model for queries and indexed documents.

**Explanation:** The query and indexed text need a consistent embedding model.

### embeddings.d2.q3 — mcq

**Prompt:** The query model changes while the index stays untouched. What follows?

1. The index automatically converts every stored embedding.
   - Stored embeddings do not change when the query model is replaced.
   - Misconception: `mixed-embedding-spaces`
2. Queries and documents now use different model versions.
   - This is correct because the index still contains the previous model’s representations.
3. Only query wording changes; stored representations remain compatible.
   - The query and indexed documents no longer share a model space.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: Queries and documents now use different model versions.

**Explanation:** A query-only model change creates a representation mismatch.

### embeddings.d2.q4 — mcq

**Prompt:** Why is adding a constant to model B’s outputs an unreliable way to align them with model A?

1. An offset maps any equal-length outputs into the same model space.
   - Equal output length alone does not make two embedding spaces compatible.
   - Misconception: `mixed-embedding-spaces`
2. A model change can alter directions and neighbors, not just shift values.
   - A fixed shift cannot reliably repair changed directions and neighbor relationships.
3. An offset aligns spaces whenever both models encode the same text.
   - Encoding the same text does not guarantee compatible coordinates across models.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: A model change can alter directions and neighbors, not just shift values.

**Explanation:** Model changes can alter neighbor relationships that a constant shift cannot repair.

### embeddings.d2.q5 — multi

**Prompt:** Pick TWO practices that keep query and document embeddings comparable.

1. Use model B for queries against documents encoded by model A.
   - Different models can place the same text in incompatible spaces.
   - Misconception: `mixed-embedding-spaces`
2. Keep previous-model embeddings after changing the query encoder.
   - Old embeddings remain incompatible after the query model changes.
   - Misconception: `mixed-embedding-spaces`
3. Rebuild all indexed documents with the query model version.
   - A full rebuild restores compatibility with the query model.
4. Use the same model version for queries and stored documents.
   - A shared model version keeps the representations comparable.

**Answer:** 3: Rebuild all indexed documents with the query model version.; 4: Use the same model version for queries and stored documents.

**Explanation:** Queries and documents must use a consistent embedding model.

### embeddings.d2.q6 — ordering

**Prompt:** Order a safe embedding model migration.

1. Re-encode every indexed document with the replacement model
2. Keep live queries on the old model during the rebuild
3. Route queries to the new model after the rebuilt index is ready
4. Choose the replacement embedding model

**Answer:** Choose the replacement embedding model → Keep live queries on the old model during the rebuild → Re-encode every indexed document with the replacement model → Route queries to the new model after the rebuilt index is ready

**Explanation:** Re-encode the complete document index before switching queries to the new model.

### embeddings.d2.q7 — matching

**Prompt:** Match each migration failure to its fix.

1. Query model changed; index stayed ↔ Re-encode documents or roll back the query model
2. Queries and documents use separate models ↔ Use one embedding model for both sides
3. Old document embeddings remain ↔ Rebuild every indexed document

**Answer:** Query model changed; index stayed ↔ Re-encode documents or roll back the query model; Queries and documents use separate models ↔ Use one embedding model for both sides; Old document embeddings remain ↔ Rebuild every indexed document

**Explanation:** A consistent model version keeps query and document embeddings comparable.

### embeddings.d2.q8 — mcq

**Prompt:** Retrieval quality fell after a model upgrade. What is the likely cause?

1. The query encoder changed, but indexed documents still use the old model.
   - This is correct because stored documents were not re-encoded with the new model.
2. Assume equal output length makes release 4 queries compatible with release 3 documents.
   - Equal vector length does not mean the two models assign the same meaning to each coordinate.
   - Misconception: `mixed-embedding-spaces`
3. Re-encode only changed documents and leave older documents in release 3 space.
   - The index would still mix release 3 and release 4 document representations.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 1: The query encoder changed, but indexed documents still use the old model.

**Explanation:** A query-side upgrade can misalign queries with the existing index.

### embeddings.d2.q9 — mcq

**Prompt:** Two embedding models produce outputs of the same length. What does that establish?

1. Their representations are compatible because lengths match.
   - Matching lengths do not ensure that coordinates have the same meaning.
   - Misconception: `mixed-embedding-spaces`
2. Equal length does not align independently learned spaces.
   - This is correct because compatibility depends on the learned representation space.
3. A database can translate the outputs automatically.
   - A database cannot infer a translation between independently learned models.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: Equal length does not align independently learned spaces.

**Explanation:** Equal output length does not make model spaces compatible.

### embeddings.d2.q10 — mcq

**Prompt:** What is the fastest safe recovery from a query-only model upgrade?

1. Route queries through the index’s model version.
   - This is correct because the query encoder will again match the stored index.
2. Average old and new model outputs for each query.
   - Averaging representations from different models does not align their spaces.
   - Misconception: `mixed-embedding-spaces`
3. Raise the result count and retain both model versions.
   - More results do not repair model incompatibility.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 1: Route queries through the index’s model version.

**Explanation:** Rollback restores compatibility before a complete model migration.

### embeddings.d2.q11 — scatter

**Prompt:** Place related documents near each other and the unrelated one apart on the empty concept map.

1. Refund policy
2. Money-back window
3. API auth guide

**Answer:** Refund policy → (1, 1); Money-back window → (1, 2); API auth guide → (6, 2)

**Explanation:** The two refund phrasings are related; account authentication is a separate topic.
**Tags:** `embedding`

## Level 3

### Teaching panels

**Separate vector direction and magnitude** — A vector is an ordered list of numbers representing text. It has a direction and a magnitude (its overall length). Euclidean distance (straight-line distance between vectors) reflects both, so length differences can dominate comparisons.

**Caption:** A vector has direction and length; distance can reflect both.

**Visual key:** `angle-not-length`

- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://aclanthology.org/D19-1410/)
- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)

**Cosine compares vector directions** — Cosine similarity compares the angle between vector directions: 1 means the same direction, 0 a right angle, and −1 opposite directions. L2 normalization (rescaling a nonzero vector to length 1) preserves direction. Raw dot product (sum of coordinate products) grows with magnitude; for unit vectors it equals cosine. Scores do not prove relevance.

**Caption:** Cosine measures direction; check the retrieved source for relevance.

**Visual key:** `name-cosine`

- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://aclanthology.org/D19-1410/)
- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)
- Source: [Semantic textual similarity | Sentence Transformers](https://sbert.net/docs/sentence_transformer/usage/semantic_textual_similarity.html)

### Scenarios and questions

### embeddings.d3.s1 — scenario

**Prompt:** Raw Euclidean distance favors vector magnitude over semantic direction.

**Situation:** The model emits vectors with different magnitudes for long and short documents. Raw Euclidean distance ranks a long manual above a short policy chunk that answers the query.

**Input artifact:** Comparison: Which comparison should rank the matching policy chunk?

1. Normalize vectors, then compare the query by cosine similarity.
   - **Best answer.** Normalization removes magnitude differences before cosine compares direction.
   - Evidence: Ranked result: Short matching policy chunk.
   - Evidence: After: Cosine ranks the short refund chunk first.
   - Outcome: The comparison follows vector direction instead of raw magnitude.
2. Use raw dot product and assume it preserves cosine ranking despite unequal magnitudes.
   - Wrong answer. Raw dot product rewards magnitude, so it can rank the long manual above the matching short chunk.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Raw dot product: The long manual wins because its vector has greater magnitude.
   - Outcome: The ranking differs from cosine because magnitude affects the dot product.
3. Accept the closest result without checking its document text.
   - Wrong answer. Embedding similarity ranks candidates but does not verify answer relevance.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Top result: A high-scoring manual does not contain the refund rule.
   - Outcome: Similarity alone does not confirm that a document answers the query.

**Explanation:** Cosine similarity compares direction instead of raw vector magnitude.

### embeddings.d3.s2 — scenario

**Prompt:** Unnormalized vectors let magnitude dominate a direction-based retrieval task.

**Situation:** The retrieval model was trained to use direction as the similarity signal. Longer text produces larger vector magnitudes, so relevant short chunks lose under the current ranking method.

**Input artifact:** Rank: Relevant short policy chunk; unrelated long document.

1. Normalize vectors and use cosine so ranking reflects direction, not magnitude.
   - **Best answer.** Cosine on normalized vectors matches the model’s direction-based signal.
   - Evidence: Top candidate: Short chunk that matches the query direction.
   - Evidence: After: Each vector is the same length, then cosine ranks.
   - Outcome: The ranking reflects directional similarity rather than magnitude.
2. Use unnormalized raw dot product, assuming it preserves cosine ranking.
   - Wrong answer. Raw dot product is affected by vector magnitude and can still favor the long document.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Raw dot product: The long document has larger magnitude than the matching short chunk.
   - Outcome: Magnitude changes the ranking instead of isolating direction.
3. Accept the highest-ranked document as the answer without checking its text.
   - Wrong answer. A similarity ranking retrieves candidates; it does not prove that the top document answers the query.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Top result: The high-ranked long document does not contain the requested policy.
   - Outcome: The system can present a strong match score for a document that lacks the answer.

**Explanation:** Normalizing vectors lets cosine focus on their directional similarity.

### embeddings.d3.s3 — scenario

**Prompt:** The index uses Euclidean distance even though the model was trained for direction-based similarity.

**Situation:** The default metric is Euclidean distance over unnormalized vectors. Longer documents receive larger magnitudes, and relevant short policy chunks rank below unrelated manuals.

**Input artifact:** Comparison: Which metric matches a model trained to represent direction?

1. Use cosine and inspect whether the top chunks answer the query.
   - **Best answer.** Cosine matches the model’s direction-based representation; inspecting chunks checks relevance.
   - Evidence: Ranked result: Candidates ordered by cosine similarity.
   - Outcome: The comparison uses direction, and the top chunks can be checked for relevance.
2. Use unnormalized raw dot product, assuming its ranking matches cosine.
   - Wrong answer. Raw dot product remains sensitive to magnitude, so the long manuals can still outrank matching short chunks.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Raw dot product: Long manuals retain larger vector magnitudes.
   - Outcome: Magnitude still affects ranking, unlike cosine similarity.
3. Switch to cosine, then treat its top score as proof the result answers the query.
   - Wrong answer. Cosine compares vector direction but does not verify whether a document contains the requested rule.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Top cosine result: The highest-scoring manual does not contain the requested policy.
   - Outcome: A strong cosine score alone cannot establish answer relevance.

**Explanation:** Use the model’s intended similarity measure and validate its retrieval results.

### embeddings.d3.q1 — mcq

**Prompt:** A vector in this world is…

1. An ordered list of numbers representing embedded text.
   - This is correct because an embedding vector is an ordered numeric representation.
2. A lossless encoding that can reconstruct the source document.
   - Vectors do not preserve enough information to reconstruct their source text.
   - Misconception: `embedding-is-lossless-text`
3. An answer-quality score for a query and a document.
   - A vector represents text; a later similarity comparison produces a score that does not prove answer quality.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: An ordered list of numbers representing embedded text.

**Explanation:** A vector is a numeric representation, not source text or a relevance score.

### embeddings.d3.q2 — mcq

**Prompt:** Cosine similarity between two vectors is based on their…

1. One vector coordinate per source token.
   - Cosine measures the angle between vectors, not token-aligned dimensions.
   - Misconception: `embedding-is-lossless-text`
2. Angle between their directions.
   - This is correct because cosine similarity is defined by the angle between vectors.
3. Number of words shared by the texts.
   - Cosine does not count shared words in the source text.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Angle between their directions.

**Explanation:** Cosine similarity compares vector direction rather than text length or overlap.

### embeddings.d3.q3 — mcq

**Prompt:** Two normalized vectors have cosine similarity 1. What does this establish?

1. Vectors preserve exact source wording.
   - A cosine score of one establishes shared direction, not lossless recovery of original text.
   - Misconception: `embedding-is-lossless-text`
2. They point in the same direction.
   - This is correct because normalized vectors with cosine one share direction.
3. Either document answers every query equally well.
   - The score does not show whether either document answers a particular query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: They point in the same direction.

**Explanation:** A cosine value of one means the vector directions match.

### embeddings.d3.q4 — mcq

**Prompt:** For vectors with cosine similarity −1, choose the accurate interpretation.

1. They share no words, so similarity is undefined.
   - Cosine remains defined for vectors with a negative score.
   - Misconception: `cosine-equals-relevance`
2. They are unrelated to every possible query.
   - The score describes vector direction, not relevance to every possible query.
   - Misconception: `cosine-equals-relevance`
3. They point in opposite directions.
   - This is correct because negative one indicates opposite directions.

**Answer:** 3: They point in opposite directions.

**Explanation:** A cosine value of negative one means opposite vector directions.

### embeddings.d3.q5 — multi

**Prompt:** Pick TWO accurate statements about cosine similarity.

1. Its value depends on direction rather than raw magnitude.
   - This is correct because cosine compares direction after accounting for magnitude.
2. It counts terms shared between the source texts.
   - Cosine uses vector values and does not count shared source terms.
   - Misconception: `cosine-equals-relevance`
3. For unit vectors, cosine and dot product give the same ranking.
   - This is correct because cosine equals dot product for unit-length vectors.
4. It guarantees that the highest-ranked document answers the query.
   - A high cosine score does not prove that a result answers the query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Its value depends on direction rather than raw magnitude.; 3: For unit vectors, cosine and dot product give the same ranking.

**Explanation:** Cosine describes vector geometry, not shared words or answer correctness.

### embeddings.d3.q6 — ordering

**Prompt:** Order semantic retrieval from indexing to a later user query.

1. Build the index by encoding each document chunk as an embedding vector
2. When a user submits a query, encode it with the same embedding model
3. Compare query and document vectors by cosine similarity
4. Return the nearest document chunks for the answer

**Answer:** Build the index by encoding each document chunk as an embedding vector → When a user submits a query, encode it with the same embedding model → Compare query and document vectors by cosine similarity → Return the nearest document chunks for the answer

**Explanation:** Encode both sides, compare cosine similarity, and return the nearest candidates.

### embeddings.d3.q7 — matching

**Prompt:** Match each retrieval term to its job.

1. Cosine similarity ↔ Angle-based comparison of vector direction
2. L2 normalization ↔ Rescale a vector to unit length
3. Euclidean distance ↔ Straight-line distance between two vectors

**Answer:** Cosine similarity ↔ Angle-based comparison of vector direction; L2 normalization ↔ Rescale a vector to unit length; Euclidean distance ↔ Straight-line distance between two vectors

**Explanation:** Cosine compares direction, normalization sets unit length, and Euclidean distance measures straight-line separation.

### embeddings.d3.q8 — mcq

**Prompt:** L2 normalization changes a vector’s magnitude. What does it preserve?

1. Its raw dot-product scores against unnormalized documents.
   - Rescaling changes raw dot-product values unless the vector was already unit length.
   - Misconception: `normalization-preserves-dot`
2. Its direction after magnitude is rescaled.
   - This is correct because multiplying by a positive scale preserves direction.
3. Its ranking relative to vectors from other models.
   - Normalization does not align representations from independently trained models.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: Its direction after magnitude is rescaled.

**Explanation:** Normalization rescales magnitude while preserving vector direction.

### embeddings.d3.q9 — mcq

**Prompt:** A cosine score near zero between two vectors suggests…

1. The exact source wording can be recovered from the vectors.
   - A near-right angle describes vector direction; it does not make the vectors reversible text.
   - Misconception: `embedding-is-lossless-text`
2. Their angle is near a right angle.
   - This is correct because directions at right angles have cosine near zero.
3. The texts have no words in common.
   - Cosine does not directly measure whether two texts share words.
   - Misconception: `cosine-equals-relevance`

**Answer:** 2: Their angle is near a right angle.

**Explanation:** A near-zero cosine indicates little directional alignment, not whether words match.

### embeddings.d3.q10 — mcq

**Prompt:** Why can vectors from two embedding models be unsafe to compare?

1. Normalization makes them compatible automatically.
   - Rescaling vectors cannot align independently learned coordinates.
   - Misconception: `mixed-embedding-spaces`
2. The models may learn different representation spaces.
   - This is correct because each model defines its own representation space.
3. Combining them is the standard way to improve retrieval.
   - Combining incompatible representations does not guarantee better retrieval.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: The models may learn different representation spaces.

**Explanation:** Normalization does not translate one learned model space into another.

### embeddings.d3.q11 — scatter

**Prompt:** Cluster paraphrases near each other and separate unrelated intents on the empty concept map.

1. Returns within 30 days
2. Send goods back in a month
3. Rotate login keys quarterly
4. Replace login keys every season

**Answer:** Returns within 30 days → (1, 1); Send goods back in a month → (2, 1); Rotate login keys quarterly → (6, 1); Replace login keys every season → (6, 2)

**Explanation:** Refund paraphrases should cluster together, as should the two key-rotation requests.
**Tags:** `embedding`

## Level 4

### Teaching panels

**Dimensions add storage and compute** — A dimension is one position in an embedding vector. A larger output stores more values and needs more work for each similarity comparison, which can increase memory use and query wait. A trained longer vector may separate relevant and irrelevant chunks better, but test it; more dimensions alone do not guarantee a gain.

**Caption:** Measure retrieval quality alongside query wait and storage/comparison cost.

**Visual key:** `dims-cost`

- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)

**Choose dimensions with evidence** — On labeled queries (questions with known relevant chunks), Recall@k is the fraction of those chunks found in the top k results. Compare supported output sizes on the same set. Keep the shortest that meets your recall target while lowering query wait and storage cost. Higher recall and lower wait/cost are better. Use a trained dimension option; arbitrary deletion can lose information.

**Visual key:** `none`

- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)
- Source: [Matryoshka Representation Learning](https://arxiv.org/abs/2205.13147)
- Source: [TREC 2023 overview](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)

### Scenarios and questions

### embeddings.d4.s1 — scenario

**Prompt:** Retrieval quality has plateaued, but a larger embedding output still costs more.

**Situation:** The current system uses a longer embedding output. Offline evaluations show the shorter trained output meets the agreed Recall@k target with the same score, while the longer output increases storage and comparison work.

**Input artifact:** Stored list: Both outputs meet the agreed Recall@k target; the current longer output costs more.

1. Choose the shorter model output after it meets the quality target.
   - **Best answer.** A validated shorter output preserves quality while lowering resource use.
   - Evidence: Selected output: The shorter representation meets the same labeled-query target.
   - Evidence: Wait and bill: Both drop versus the long list.
   - Outcome: Storage and comparison work fall without reducing measured quality.
2. Keep the longer output because more dimensions should improve quality.
   - Wrong answer. More dimensions do not guarantee better retrieval on the evaluated queries.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Selected output: The longer representation costs more with no measured gain.
   - Evidence: Wait and bill: Both remain at the current baseline.
   - Outcome: The current larger output keeps its extra cost without improving retrieval.
3. Remove arbitrary coordinates from the longer output before indexing.
   - Wrong answer. Arbitrary truncation changes a representation the model learned as a whole.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Modified output: Pilot Recall@k falls from 0.80 to 0.58 after arbitrary coordinate removal.
   - Outcome: Changing coordinates can damage the learned relationships between texts.

**Explanation:** Keep the shorter trained output when it meets the measured quality target.

### embeddings.d4.s2 — scenario

**Prompt:** The vector index exceeds its memory budget, so a team proposes dropping coordinates.

**Situation:** The service can meet its memory target only by shrinking the stored vectors. The current proposal removes the same random coordinates from every document and query.

**Input artifact:** Stored list: Memory limit: exceeded. Proposed change: delete random coordinates.

1. Use a trained shorter-output model and test it.
   - **Best answer.** A trained shorter output preserves its learned structure for evaluation.
   - Evidence: Replacement model: A model trained to emit shorter vectors replaces the current model.
   - Outcome: The new representation is evaluated before the index is rebuilt.
2. Drop the same random coordinates from every stored vector.
   - Wrong answer. Randomly dropping coordinates does not preserve trained relationships.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Truncated vectors: All vectors lose information in unselected coordinates.
   - Outcome: The index becomes smaller but its learned geometry may change.
3. Remove low-magnitude coordinates and assume neighbor order stays unchanged.
   - Wrong answer. Even small coordinates can contribute to the learned geometry and nearest-neighbor ranking.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Truncated index: Low-magnitude coordinates are removed from every vector.
   - Outcome: The shortened vectors may have different distances and nearest neighbors.

**Explanation:** Choose a model trained for shorter vectors instead of deleting coordinates.

### embeddings.d4.s3 — scenario

**Prompt:** Leadership favors the longest vector output despite higher cost and flat quality.

**Situation:** The current system uses a longer output that doubles storage and comparison work. A mid-sized output scores equally on labeled product queries, and both meet the agreed minimum retrieval target.

**Input artifact:** Two lists: Current long and candidate mid-sized outputs tie and both meet the agreed retrieval target.

1. Compare both outputs, then keep the cheaper one that meets the target.
   - **Best answer.** Labeled queries show whether the extra representation size earns its cost.
   - Evidence: Evaluation result: The shorter output meets the agreed retrieval target.
   - Evidence: Long list: Doubles wait and storage.
   - Outcome: The system keeps the lower-cost representation with equivalent measured quality.
2. Select the longest output because extra dimensions guarantee better retrieval.
   - Wrong answer. Output length alone does not prove the model fits this workload.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Selected output: The highest-cost output remains despite flat quality.
   - Outcome: The current higher resource use persists without a measured retrieval benefit.
3. Ship the public benchmark leader without testing labeled product queries.
   - Wrong answer. A public ranking may not transfer to this corpus, so the local quality target remains unverified.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Public benchmark: After release, product Recall@k falls from 0.80 to 0.65.
   - Outcome: The team discovers a product retrieval regression after release.

**Explanation:** Compare outputs on labeled queries and keep the lower-cost option that meets the target.

### embeddings.d4.q1 — mcq

**Prompt:** A dimension in an embedding is…

1. One numbered position in the embedding vector.
   - Each dimension names a vector position that holds a numeric value.
2. One word or token in the source text.
   - Dimensions are not counts of words or tokens in the input.
   - Misconception: `embedding-is-lossless-text`
3. The maximum source-token count the embedding model accepts.
   - Input length and output vector dimensions are separate model properties.
   - Misconception: `dimension-is-input-length`

**Answer:** 1: One numbered position in the embedding vector.

**Explanation:** A dimension names one position in the embedding vector.

### embeddings.d4.q2 — mcq

**Prompt:** Doubling embedding dimensions roughly doubles…

1. Storage and per-comparison compute.
   - This is correct because each stored vector and comparison uses more values.
2. The maximum source length the model can encode.
   - Output dimensions do not determine the model’s input length limit.
   - Misconception: `dimension-is-input-length`
3. Recall@k across every evaluation dataset.
   - More dimensions do not guarantee the same retrieval gain on every dataset.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Storage and per-comparison compute.

**Explanation:** More dimensions increase storage and comparison work, not guaranteed quality.

### embeddings.d4.q3 — mcq

**Prompt:** Quality has plateaued while longer vectors cost more. What should you do?

1. Evaluate a shorter trained output on the same labeled queries.
   - This is correct because a controlled comparison tests quality and cost together.
2. Delete random coordinates until the storage bill falls.
   - Arbitrary coordinate deletion changes the representation learned by the model.
   - Misconception: `mixed-embedding-spaces`
3. Keep the longest output because size guarantees better quality.
   - Output length alone does not guarantee better retrieval quality.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Evaluate a shorter trained output on the same labeled queries.

**Explanation:** Measure a shorter trained representation against the same quality target.

### embeddings.d4.q4 — multi

**Prompt:** Pick TWO likely costs of choosing a longer embedding output.

1. More storage for each indexed representation.
   - This is correct because each stored representation contains more values.
2. More computation for each similarity comparison.
   - This is correct because each similarity comparison processes more coordinates.
3. A guaranteed Recall@k gain on every corpus.
   - Quality gains depend on the evaluated corpus and model.
   - Misconception: `public-benchmark-transfers`
4. Randomly removed coordinates preserve neighbor order.
   - Removing coordinates can change the learned geometry and neighbor ranking.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 1: More storage for each indexed representation.; 2: More computation for each similarity comparison.

**Explanation:** Longer vectors increase resource use without guaranteeing a quality gain.

### embeddings.d4.q5 — mcq

**Prompt:** How should a team choose between shorter and longer output vectors?

1. Compare quality per cost on the same labeled queries.
   - This is correct because both retrieval quality and operating cost matter.
2. Choose the larger output because representation size predicts quality.
   - A larger representation does not guarantee higher retrieval quality.
   - Misconception: `public-benchmark-transfers`
3. Use the best public benchmark score without testing this corpus.
   - Public benchmark performance may not transfer to this corpus.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Compare quality per cost on the same labeled queries.

**Explanation:** Evaluate each model on the target queries and compare its resource cost.

### embeddings.d4.q6 — ordering

**Prompt:** Order an evidence-based reduction in embedding dimensions.

1. Switch only after retrieval quality holds and costs fall
2. Measure the shorter model on the same labeled queries
3. Choose a shorter trained candidate model to test
4. Record baseline quality and operating costs

**Answer:** Record baseline quality and operating costs → Choose a shorter trained candidate model to test → Measure the shorter model on the same labeled queries → Switch only after retrieval quality holds and costs fall

**Explanation:** Record the baseline, choose a shorter trained candidate, test it, then migrate if quality holds.

### embeddings.d4.q7 — matching

**Prompt:** Match each model choice to its likely effect.

1. Longer trained vector ↔ May improve separation; increases storage and comparison work
2. Arbitrary coordinate deletion ↔ Can distort distances and nearest neighbors
3. Shorter trained vector that meets targets ↔ Comparable retrieval at lower storage and compute

**Answer:** Longer trained vector ↔ May improve separation; increases storage and comparison work; Arbitrary coordinate deletion ↔ Can distort distances and nearest neighbors; Shorter trained vector that meets targets ↔ Comparable retrieval at lower storage and compute

**Explanation:** Evaluate trained output lengths instead of removing arbitrary coordinates.

### embeddings.d4.q8 — mcq

**Prompt:** Why should a team avoid deleting arbitrary embedding coordinates?

1. Removing coordinates can change similarity between learned vectors.
   - This is correct because removing arbitrary coordinates can change vector similarities.
2. Dropping the same coordinates from every vector preserves neighbor order.
   - Using the same reduced coordinates is consistent, but can still change neighbors.
   - Misconception: `dimension-pruning-preserves-neighbors`
3. Renormalizing after coordinate removal preserves nearest-neighbor order.
   - Renormalization changes vector length, but cannot restore removed information.
   - Misconception: `dimension-pruning-preserves-neighbors`

**Answer:** 1: Removing coordinates can change similarity between learned vectors.

**Explanation:** Arbitrary coordinate deletion can damage the learned representation.

### embeddings.d4.q9 — mcq

**Prompt:** For vector dimensions, what do the Level 4 wait and cost measures track?

1. Search wait and vector storage/comparison costs.
   - This is correct because storing and comparing more coordinates takes resources.
2. Only language-model generation time and answer-token charges.
   - End-to-end latency and cost also include work outside language-model generation.
   - Misconception: `hybrid-parallel-is-free`
3. Only the model’s training time and cost of collecting training examples.
   - These meters measure search and storage during use, not model training.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Search wait and vector storage/comparison costs.

**Explanation:** Vector size affects search work and storage alongside the measured wait and cost.

### embeddings.d4.q10 — mcq

**Prompt:** A longer vector leaves Recall@k unchanged on labeled queries. What follows?

1. A shorter model may meet the target at lower cost.
   - This is correct because the longer output adds cost without measured recall gain.
2. The longer output must improve retrieval on unseen queries.
   - More dimensions alone do not guarantee better retrieval on other questions.
   - Misconception: `public-benchmark-transfers`
3. The shorter model is broken because it has fewer coordinates.
   - Fewer coordinates do not make a trained model invalid.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: A shorter model may meet the target at lower cost.

**Explanation:** A shorter output is preferable when quality holds and costs fall.

## Level 5

### Teaching panels

**Keep query and index versions aligned** — Changing the embedding model changes how text is represented. Re-encode every stored chunk with the selected version before routing new queries to it, then freeze that version until a planned rebuild. Matching output length alone does not make model versions compatible.

**Visual key:** `none`

- Source: [Vector embeddings | OpenAI API](https://developers.openai.com/api/docs/guides/embeddings)

**Evaluate candidates on your workload** — A public benchmark (a fixed test suite) can shortlist models, but results vary by task. Score Recall@k on labeled questions held out from training. Domain adaptation (tuning for your corpus) can address specialist terms the base model maps poorly. In pairwise training, reviewers label whether a passage answers a query; relevant pairs move closer and irrelevant pairs apart. Measure before rollout.

**Visual key:** `none`

- Source: [MTEB: Massive Text Embedding Benchmark](https://arxiv.org/abs/2210.07316)
- Source: [Domain adaptation | Sentence Transformers](https://www.sbert.net/examples/sentence_transformer/domain_adaptation/README.html)

### Scenarios and questions

### embeddings.d5.s1 — scenario

**Prompt:** A public embedding benchmark does not predict results on your product-support corpus.

**Situation:** A model tops a public benchmark, but scores below a smaller candidate on 200 labeled support queries from the product knowledge base. The team needs a defensible release decision.

**Input artifact:** Your questions: Candidate models; 200 labeled support queries; production index.

1. Ship the public benchmark leader because it has the strongest overall score.
   - Wrong answer. A public score does not establish fit for this corpus.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Public benchmark: The benchmark reflects a different query and document distribution.
   - Evidence: Your questions: It loses. Ship anyway.
   - Outcome: The support workload remains untested by the release decision.
2. Score only easy queries whose wording matches the policy text.
   - Wrong answer. Scoring on training examples overstates how well the model generalizes.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Training result: The evaluation queries also trained the selected candidate.
   - Outcome: The reported score cannot show performance on unseen requests.
3. Choose the candidate that wins on labeled support queries.
   - **Best answer.** A same-corpus evaluation provides evidence for the deployment choice.
   - Evidence: Measured result: The smaller candidate ranks relevant support documents more reliably.
   - Outcome: The release decision follows evidence from the target workload.

**Explanation:** Compare candidate models on labeled queries from the target corpus.

### embeddings.d5.s2 — scenario

**Prompt:** Developer-support abbreviations remain far from documents that explain them.

**Situation:** Queries use “payout hold” and “rev share.” A labeled trial compares a domain-adapted model with the current general model against agreed quality, wait, and cost limits. Infrastructure checks are healthy.

**Input artifact:** Note: Current→domain-adapted model: Recall@k 55%→83%; wait 0.9s→1.26s; cost $1.00→$3.20/1k. Gates: ≥80%, ≤1.3s, ≤$3.50.

1. Keep the current general model because it costs less and answers sooner.
   - Wrong answer. Lower wait and cost do not waive the agreed retrieval-quality gate.
   - Misconception: `cost-cap-waives-gates`
   - Evidence: Current model: Recall@k stays at 55%; wait and cost remain below their limits.
   - Outcome: Wait and cost pass, but recall remains below the 80% release gate.
2. Use the domain-adapted model after its labeled trial shows a worthwhile gain.
   - **Best answer.** The candidate meets the agreed recall, wait, and cost limits on labeled queries.
   - Evidence: Candidate model: The selected model represents the support terminology more closely.
   - Outcome: The candidate meets all three release gates on the labeled trial.
3. Adopt the largest model based on its strong public benchmark score.
   - Wrong answer. A public score and model size do not prove domain fit.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Public score: The largest model leads on a public benchmark.
   - Outcome: A larger model still may not represent this support terminology.

**Explanation:** The domain model clears the recall gate while staying within wait and cost limits.

### embeddings.d5.s3 — scenario

**Prompt:** A production embedder changed, but stored documents still use yesterday’s model.

**Situation:** New queries use model release 4 while existing support documents retain release 3 embeddings. Latency remains normal, but policy results disappear from the top candidates.

**Input artifact:** Index: Query model: release 4. Existing document index: release 3.

1. Scale old embeddings by a constant so they blend with new outputs.
   - Wrong answer. Scaling one model’s embeddings does not translate them into another space.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Mixed index: Old representations are shifted but remain from release 3.
   - Outcome: A constant scale does not align separately learned spaces.
2. Re-encode only the documents changed since release 3.
   - Wrong answer. Unchanged documents still use a different model space from queries.
   - Misconception: `mixed-embedding-spaces`
   - Evidence: Partially rebuilt index: Newer documents use release 4; older records still use release 3.
   - Outcome: The index continues to mix representations from both model versions.
3. Re-encode all documents with release 4 and freeze it.
   - **Best answer.** A full rebuild restores consistency between documents and queries.
   - Evidence: Rebuilt index: All documents and queries use release 4.
   - Outcome: The new index becomes compatible with live query embeddings.

**Explanation:** Re-encode the full corpus before routing queries to the new model.

### embeddings.d5.q1 — mcq

**Prompt:** How should a team use a public embedding benchmark?

1. Shortlist candidates for local workload evaluation.
   - This is correct because the target corpus must determine model selection.
2. Select the top-ranked model as a production guarantee.
   - Public ranking does not guarantee performance on a different workload.
   - Misconception: `public-benchmark-transfers`
3. Assume the benchmark workload matches your production query distribution.
   - A benchmark measures its own workload; it does not establish that its queries match production.
   - Misconception: `public-benchmark-transfers`

**Answer:** 1: Shortlist candidates for local workload evaluation.

**Explanation:** Public benchmarks can suggest candidates but cannot replace task evaluation.

### embeddings.d5.q2 — mcq

**Prompt:** What is the strongest evidence that an embedding model fits your corpus?

1. A high score on a public benchmark with similar documents.
   - Similarity between benchmarks is not a substitute for evaluating the target workload.
   - Misconception: `public-benchmark-transfers`
2. Recall@k on labeled target queries.
   - This is correct because it measures retrieval against your own labeled evidence.
3. A larger parameter count than the current model.
   - Model size alone does not establish retrieval quality.
   - Misconception: `public-benchmark-transfers`

**Answer:** 2: Recall@k on labeled target queries.

**Explanation:** Labeled target queries provide direct evidence of retrieval fit.

### embeddings.d5.q3 — mcq

**Prompt:** What must change when the production embedding model changes?

1. Update the prompt and keep the existing index.
   - A prompt update does not make old document embeddings compatible.
   - Misconception: `mixed-embedding-spaces`
2. Re-encode stored documents with the new model version.
   - This is correct because stored documents need the new model’s representations.
3. Wait for the index to translate old representations automatically.
   - Indexes cannot translate old vectors into a new learned space automatically.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: Re-encode stored documents with the new model version.

**Explanation:** A model change requires a matching document index rebuild.

### embeddings.d5.q4 — multi

**Prompt:** Pick TWO intended effects of training an embedding model on domain pairs.

1. Relevant query-document pairs become closer in the learned space.
   - This is correct because training teaches the model which pairs are related.
2. Irrelevant pairs are separated under the training objective.
   - This is correct because negative examples can separate unrelated pairs.
3. Index migration is unnecessary after model training finishes.
   - A trained model does not update the stored index automatically.
   - Misconception: `retrain-for-fresh-facts`
4. Use training pairs phrased like indexed documents as an unbiased production test set.
   - Matching evaluation wording to indexed text can overstate performance on unseen customer queries.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: Relevant query-document pairs become closer in the learned space.; 2: Irrelevant pairs are separated under the training objective.

**Explanation:** Domain-pair training changes representations, but evaluation and reindexing remain necessary.

### embeddings.d5.q5 — mcq

**Prompt:** Domain adaptation is most useful when retrieval failures come from…

1. Specialist terms the base model represents poorly.
   - This is correct because the model needs a better representation of domain terms.
2. A stale index missing recently published support documents.
   - Missing current documents require index refresh, not domain adaptation.
   - Misconception: `retrain-for-fresh-facts`
3. Mixed embeddings from two model versions in one index.
   - Mixed model versions require a consistent rebuild before model adaptation.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 1: Specialist terms the base model represents poorly.

**Explanation:** Domain examples can help when the base model misrepresents specialist language.

### embeddings.d5.q6 — ordering

**Prompt:** Order a controlled embedding model evaluation and rollout.

1. Evaluate candidates on the held-out labeled query set
2. Build a held-out evaluation set with known relevant chunks
3. Freeze the chosen model version and re-encode the corpus
4. Select a candidate that meets quality and cost targets

**Answer:** Build a held-out evaluation set with known relevant chunks → Evaluate candidates on the held-out labeled query set → Select a candidate that meets quality and cost targets → Freeze the chosen model version and re-encode the corpus

**Explanation:** Build held-out relevance labels, evaluate candidates, select a model, then re-encode.

### embeddings.d5.q7 — matching

**Prompt:** Match each production decision to its purpose.

1. Public benchmark results ↔ Shortlist models for local testing
2. Labeled target queries ↔ Measure retrieval quality on your corpus
3. Pinned model version ↔ Keep queries and index on one model

**Answer:** Public benchmark results ↔ Shortlist models for local testing; Labeled target queries ↔ Measure retrieval quality on your corpus; Pinned model version ↔ Keep queries and index on one model

**Explanation:** Benchmark results shortlist candidates; labeled queries decide deployment.

### embeddings.d5.q8 — mcq

**Prompt:** Why freeze the embedding model version after rebuilding the index?

1. Keep query and document encoders on one model version.
   - This is correct because queries and documents stay in the same model space.
2. Let the query model update while the index retains older embeddings.
   - Changing only the query model makes stored document embeddings incompatible.
   - Misconception: `mixed-embedding-spaces`
3. Rely on the database to translate stored embeddings at query time.
   - The database cannot translate representations across model versions.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 1: Keep query and document encoders on one model version.

**Explanation:** Freezing the version prevents an unplanned query-index mismatch.

### embeddings.d5.q9 — mcq

**Prompt:** What should happen to document embeddings from the previous model?

1. Scale them so they blend with the new model outputs.
   - Scaling does not align independently learned representations.
   - Misconception: `mixed-embedding-spaces`
2. Re-encode every document with the selected model.
   - This is correct because every indexed document uses the selected model.
3. Average old and new representations for each document.
   - Averaging incompatible model outputs does not create a shared space.
   - Misconception: `mixed-embedding-spaces`

**Answer:** 2: Re-encode every document with the selected model.

**Explanation:** Re-encoding all documents restores a consistent model space.

### embeddings.d5.q10 — mcq

**Prompt:** When should you consider adapting an embedding model to your own pairs?

1. When target queries expose a domain-language gap.
   - This is correct because evidence shows the base model mishandles domain language.
2. When a public benchmark ranks a different model first.
   - A benchmark change alone does not show that your workload has a problem.
   - Misconception: `public-benchmark-transfers`
3. When current source documents have not been added to the index.
   - Missing source documents require an index refresh rather than model adaptation.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: When target queries expose a domain-language gap.

**Explanation:** Adapt the model when evaluation exposes a domain representation gap.

## Blind-solver result

Fresh blind review: **67/67 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
