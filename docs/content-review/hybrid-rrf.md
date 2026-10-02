# Hybrid Search — content review

World: `hybrid-rrf` · 65 items

## Level 1

### Teaching panels

**Two searches find different evidence** — Keyword retrieval matches terms in the query, which helps with exact codes. Vector retrieval compares embeddings, which can find paraphrases. Either method can miss useful chunks. Run both to collect candidates for the same query.

**Caption:** Keyword retrieval catches exact codes; vector retrieval can catch reworded questions.

**Visual key:** `two-lists`

- Source: [Hybrid search in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)
- Source: [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://aclanthology.org/D19-1410/)

**Combine the two result lists** — Hybrid search combines keyword and vector retrieval into one ranked list. A chunk can appear in either list or both. Combining them can recover a useful chunk missed by one method, but the final ranking still needs to be checked.

**Caption:** Two retrieval methods contribute candidates to one list.

**Visual key:** `name-hybrid`

- Source: [Hybrid search in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)

### Scenarios and questions

### hybrid-rrf.d1.s1 — scenario

**Prompt:** A part-number query retrieves similar products but misses the exact catalog record.

**Situation:** A support engineer searches for warranty terms for sensor AX-2407B. Meaning-based retrieval returns manuals for nearby models, but the catalog record with the exact identifier is absent from its candidates.

**Input artifact:** Part number: AX-2407B warranty terms

1. Run exact-term and meaning-based retrieval, then combine their candidates.
   - **Best answer.** Keyword retrieval matches exact identifiers that semantic similarity can miss.
   - Evidence: Exact-term result: AX-2407B warranty record
   - Evidence: Meaning-based result: AX-2407A installation manual
   - Outcome: The exact identifier enters the candidate set while related results remain available.
2. Expand semantic retrieval and expect a larger candidate set to surface the exact identifier.
   - Wrong answer. Increasing candidate count does not guarantee exact code retrieval.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Expanded candidates: AX-2407A and AX-2407C manuals
   - Outcome: The exact catalog record may still be absent from semantic candidates.
3. Remove the model suffix before searching for similar devices.
   - Wrong answer. Normalization erases the exact characters needed to identify this product.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Normalized query: AX-2407
   - Outcome: Removing distinguishing characters can hide the requested model record.

**Explanation:** Exact-term retrieval catches identifiers while meaning-based results retain useful related documents.

### hybrid-rrf.d1.s2 — scenario

**Prompt:** The support article uses different wording from a paraphrased query.

**Situation:** A customer asks how to stop automatic renewal. The relevant article is titled “Suspend recurring charges.” This workload also contains invoice and product identifiers that require exact-term retrieval.

**Input artifact:** Customer query: Stop automatic renewal

1. Add meaning-based retrieval and keep exact-term results available.
   - **Best answer.** Related intent connects the paraphrase with the support article.
   - Evidence: Meaning result: Suspend recurring charges
   - Evidence: Keyword result: No matching phrase
   - Outcome: The relevant article becomes a candidate without removing exact-term coverage.
2. Require meaning-based candidates to share a query term.
   - Wrong answer. A shared-term requirement blocks valid paraphrase matches.
   - Misconception: `embedding-needs-shared-words`
   - Evidence: Filtered result: Suspend recurring charges removed: no shared term
   - Outcome: The matching article is discarded by the additional keyword filter.
3. Replace exact-term retrieval because meaning search handles every query.
   - Wrong answer. Meaning similarity does not guarantee retrieval of exact identifiers.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Identifier query: No exact product-code result
   - Outcome: Exact identifiers lose the retrieval path that matches their characters.

**Explanation:** Meaning-based retrieval can recover paraphrases while exact-term retrieval remains useful for identifiers.

### hybrid-rrf.d1.s3 — scenario

**Prompt:** Two retrieval methods return duplicate documents and separate ranked lists.

**Situation:** For the same query, both methods return the current refund policy. Their separate result panels repeat it, pushing a distinct eligibility document below the visible results.

**Input artifact:** Candidate lists: Keyword: refund policy, eligibility. Meaning: refund policy, cancellation terms.

1. Merge candidates by document ID into one ranked result list.
   - **Best answer.** Deduplication preserves distinct candidates while presenting one result list.
   - Evidence: Unified results: Refund policy; eligibility; cancellation terms
   - Outcome: Each document appears once in the combined ranking.
2. Keep the lists side by side without deduplicating the results.
   - Wrong answer. Separate panels still repeat the policy and hide distinct eligibility evidence below the visible results.
   - Misconception: `more-context-better`
   - Evidence: Repeated result: Refund policy appears twice above eligibility
   - Outcome: Duplicate entries push distinct evidence farther down the list.
3. Show only the semantic list because its top result looks closest.
   - Wrong answer. One top semantic match does not make the other retrieval list unnecessary.
   - Misconception: `cosine-equals-relevance`
   - Evidence: Shown results: Refund policy; cancellation terms. Eligibility is omitted.
   - Outcome: The semantic list alone omits a distinct document found by keyword retrieval.

**Explanation:** Combine the candidate sets into one ranking and avoid duplicate entries crowding distinct evidence.

### hybrid-rrf.d1.q1 — mcq

**Prompt:** A search must find a document containing an exact equipment code. Which signal is most useful?

1. A keyword match for the exact code in the document.
   - This is correct because the code must match the indexed text.
2. A semantically similar manual for another device model.
   - Related equipment may not contain the requested identifier.
   - Misconception: `dense-matches-exact-codes`
3. A broad topic match from the product description.
   - A broad topic match does not establish an exact code match.
   - Misconception: `dense-matches-exact-codes`

**Answer:** 1: A keyword match for the exact code in the document.

**Explanation:** Exact-term retrieval can find identifiers that similarity search may overlook.

### hybrid-rrf.d1.q2 — mcq

**Prompt:** Which method can find a policy whose title paraphrases the query?

1. Meaning-based retrieval can match related intent.
   - This is correct because related intent can survive different wording.
2. Meaning-based retrieval requires identical query and title terms.
   - Semantic retrieval can match meaning without identical terms.
   - Misconception: `embedding-needs-shared-words`
3. Any article with matching intent must answer the query.
   - Similarity ranks candidates but does not prove that an article answers the query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Meaning-based retrieval can match related intent.

**Explanation:** Meaning-based retrieval can match related wording, but results still need review.

### hybrid-rrf.d1.q3 — mcq

**Prompt:** Why combine exact-term and meaning-based retrieval?

1. Their misses differ, so candidates can cover more query types.
   - This is correct because exact terms and paraphrases stress different signals.
2. Meaning-based retrieval handles paraphrases and exact codes equally well.
   - Meaning similarity does not reliably find every exact identifier.
   - Misconception: `dense-matches-exact-codes`
3. Exclude meaning-based candidates whenever the wording differs.
   - Different wording is precisely where meaning-based retrieval can help.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: Their misses differ, so candidates can cover more query types.

**Explanation:** The methods find different evidence, so their candidates complement each other.

### hybrid-rrf.d1.q4 — mcq

**Prompt:** A support query contains error code ERR-7812. Which retrieval signal should lead?

1. Exact-term retrieval for ERR-7812 in the source text.
   - This is correct because the exact identifier distinguishes the incident.
2. Meaning-based retrieval for documents about similar errors.
   - A related error may use a different code and describe another issue.
   - Misconception: `dense-matches-exact-codes`
3. Semantic similarity to a general troubleshooting article.
   - Topic similarity cannot verify the requested error identifier.
   - Misconception: `dense-matches-exact-codes`

**Answer:** 1: Exact-term retrieval for ERR-7812 in the source text.

**Explanation:** Exact codes depend on matching their characters in source text.

### hybrid-rrf.d1.q5 — mcq

**Prompt:** What does hybrid search do at this level?

1. Combines exact-term and meaning-based candidates in one ranking.
   - This is correct because both methods contribute candidates.
2. Replaces exact-term retrieval because meaning search covers every query.
   - Meaning-based retrieval does not reliably surface every exact identifier.
   - Misconception: `dense-matches-exact-codes`
3. Keeps only exact-term results because paraphrases cannot be matched.
   - Different wording can still express the query’s intent.
   - Misconception: `embedding-needs-shared-words`

**Answer:** 1: Combines exact-term and meaning-based candidates in one ranking.

**Explanation:** Hybrid search combines complementary retrieval results into one ranking.

### hybrid-rrf.d1.q6 — multi

**Prompt:** Select TWO queries where meaning-based retrieval can match relevant documents with different wording.

1. How can I stop the next subscription charge?
   - This is correct because the policy may use different billing terms.
2. Warranty status for part code AX-2407B
   - Exact identifiers are a strong use for keyword retrieval.
   - Misconception: `dense-matches-exact-codes`
3. How do I regain access after changing phones?
   - This is correct because account-recovery wording varies across users.
4. Release notes for build ERR-7812
   - A build or incident code depends on exact character matching.
   - Misconception: `dense-matches-exact-codes`

**Answer:** 1: How can I stop the next subscription charge?; 3: How do I regain access after changing phones?

**Explanation:** Meaning-based retrieval helps when the query and source express the same intent differently.

### hybrid-rrf.d1.q7 — ordering

**Prompt:** Order one query through hybrid retrieval.

1. Present the combined ranking to the user.
2. Run keyword retrieval for the query.
3. Merge candidate documents into one ranking.
4. Run meaning-based retrieval for the query.

**Answer:** Run keyword retrieval for the query. → Run meaning-based retrieval for the query. → Merge candidate documents into one ranking. → Present the combined ranking to the user.

**Explanation:** Run both retrieval methods, merge their candidates, then present one ranking.

### hybrid-rrf.d1.q8 — matching

**Prompt:** Match each retrieval method to its strength.

1. Keyword retrieval ↔ Finds matching codes and terms
2. Meaning-based retrieval ↔ Finds related intent across wording
3. Hybrid retrieval ↔ Combines candidates into one ranking

**Answer:** Keyword retrieval ↔ Finds matching codes and terms; Meaning-based retrieval ↔ Finds related intent across wording; Hybrid retrieval ↔ Combines candidates into one ranking

**Explanation:** Exact terms and paraphrases provide complementary retrieval signals.

### hybrid-rrf.d1.q9 — mcq

**Prompt:** Both retrieval methods rank the same document first. How should you interpret that agreement?

1. Prioritize it for source review because both methods ranked it first.
   - Matching ranks justify reviewing this candidate first, not trusting its factual claims.
2. It is verified as the final answer without source review.
   - Retrieval agreement does not prove that the document answers the query.
   - Misconception: `cosine-equals-relevance`
3. Stop running keyword lookup on future queries because meaning search also found this one.
   - Agreement on one document does not show that keyword lookup is unnecessary for other queries.
   - Misconception: `dense-matches-exact-codes`

**Answer:** 1: Prioritize it for source review because both methods ranked it first.

**Explanation:** Agreement raises confidence in a candidate but does not replace source review.

### hybrid-rrf.d1.q10 — mcq

**Prompt:** A meaning-based candidate uses different wording from the query. What is the sound next step?

1. Keep it as a candidate and review it in the combined ranking.
   - This is correct because paraphrases can be useful candidates for review.
2. Discard it unless the document repeats at least one query term before ranking.
   - A shared-term requirement can remove relevant paraphrases.
   - Misconception: `embedding-needs-shared-words`
3. Treat it as the answer before checking the source text.
   - Similarity alone does not verify that the source answers the query.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Keep it as a candidate and review it in the combined ranking.

**Explanation:** Different wording can still match intent, but the source must support the answer.

## Level 2

### Teaching panels

**Raw scores have different scales** — A keyword score and a vector similarity score may use different ranges. Each index (a searchable structure of stored chunks) can use its own scale. Adding raw values can let one scale dominate. Rank fusion uses each chunk’s position in each list instead; positions can be combined without treating the raw scores as equivalent.

**Caption:** Compare each chunk’s rank, not uncalibrated raw scores.

**Visual key:** `rank-not-score`

- Source: [Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf)

**Use reciprocal rank fusion** — Reciprocal rank fusion (RRF) gives a listed chunk 1 / (k + rank) from each result list, then adds its contributions. Here k is the RRF rank constant, not the result count; the original paper commonly uses k = 60. A chunk absent from a list gets no contribution.

**Caption:** RRF adds 1 / (60 + rank) for each list containing the chunk.

**Visual key:** `name-rrf`

- Source: [Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf)

### Scenarios and questions

### hybrid-rrf.d2.s1 — scenario

**Prompt:** Adding raw keyword and vector scores lets one scale dominate.

**Situation:** The policy scores 12 in keyword search and 0.8 in vector search, ranking second and third. A less relevant document scores 14 by keyword but is absent from vector results. Only the top fused result is kept; raw addition favors the keyword scale.

**Input artifact:** Raw scores: Policy: keyword 12/rank 2, vector 0.8/rank 3. Other: keyword 14/rank 1, absent from vector results.

1. Fuse documents by rank instead of adding scores with different scales.
   - **Best answer.** Rank positions provide a common basis when source scores use different scales.
   - Evidence: Rank positions: Policy: 2nd by keyword, 3rd by meaning
   - Outcome: List positions contribute consistently despite different raw score scales.
2. Average the raw scores and retain the previous numeric cutoff.
   - Wrong answer. A raw-score average still combines values without a shared scale.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Averaged scores: Keyword and meaning values remain differently distributed
   - Outcome: Averaging does not calibrate the underlying score distributions.
3. Trust the numerically larger retrieval score as the stronger signal on every query.
   - Wrong answer. Score magnitude cannot identify the more reliable retrieval source.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Score comparison: Keyword value is larger because its scale is larger
   - Outcome: The larger number reflects its scale, not necessarily better retrieval evidence.

**Explanation:** Reciprocal rank fusion uses comparable list positions rather than uncalibrated score magnitudes.

### hybrid-rrf.d2.s2 — scenario

**Prompt:** A document appears near the top of one list and is absent from the other.

**Situation:** The exact policy appears at rank 1 in keyword results and is absent from meaning-based results. The current fusion code inserts an artificial first-place contribution for the missing list.

**Input artifact:** Candidate status: Keyword rank: 1. Meaning-based list: absent.

1. Give the document a contribution only from the list that returned it.
   - **Best answer.** An absent document has no position and contributes nothing from that list.
   - Evidence: RRF contributions: Keyword: rank 1. Meaning-based: no result.
   - Outcome: The fused score reflects the actual keyword result without inventing evidence.
2. Assign absent results rank 1 so both retrieval methods contribute to every fused candidate.
   - Wrong answer. A missing result cannot supply a genuine first-place vote.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Imputed rank: Keyword: rank 1. Meaning-based: artificial rank 1.
   - Outcome: The fabricated rank creates support that the retrieval method did not return.
3. Assign absent results the final rank in the other list.
   - Wrong answer. A document absent from a list should not receive an imputed rank.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Imputed rank: Meaning-based: artificial last-place position.
   - Outcome: An invented position adds a vote that was never observed.

**Explanation:** A missing result has no rank contribution; only lists that returned the document vote.

### hybrid-rrf.d2.s3 — scenario

**Prompt:** Raw score fusion buries a document that both retrieval methods rank highly.

**Situation:** The requested policy ranks second in keyword results and third in meaning-based results. A different document wins the raw-score sum because its keyword score is on a larger scale.

**Input artifact:** Policy position: Keyword rank: 2. Meaning rank: 3.

1. Sum reciprocal-rank contributions from both lists for each document.
   - **Best answer.** Both strong positions contribute evidence to the combined ranking.
   - Evidence: Fused candidate: The policy receives a contribution from both ranks.
   - Outcome: Agreement can outweigh one large score from a single retrieval method.
2. Average the policy’s raw keyword and meaning scores.
   - Wrong answer. Arithmetic averaging does not calibrate different source scores.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Raw score average: Keyword score dominates after scale shifts.
   - Outcome: The average still reflects incompatible scales rather than list agreement.
3. Use only the numerically largest raw score and ignore the other list’s rank evidence.
   - Wrong answer. Raw score magnitude does not measure cross-list agreement.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Chosen signal: The keyword score wins because its scale is larger.
   - Outcome: The scale advantage hides the document supported by both lists.

**Explanation:** Reciprocal rank fusion rewards agreement across ranked lists without comparing raw score scales.

### hybrid-rrf.d2.q1 — mcq

**Prompt:** Why should you avoid adding raw keyword and meaning scores directly?

1. Their numeric scales may not be comparable.
   - This is correct because each retrieval method produces its own scale.
2. Averaging the raw values calibrates their different scales.
   - A raw average does not calibrate separate score distributions.
   - Misconception: `hybrid-means-score-average`
3. The larger value identifies the better document across the workload.
   - A larger number may reflect scale rather than retrieval quality.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Their numeric scales may not be comparable.

**Explanation:** Different score distributions make an uncalibrated sum misleading.

### hybrid-rrf.d2.q2 — mcq

**Prompt:** Reciprocal rank fusion combines ranked lists by…

1. Summing a reciprocal-rank contribution from each returned list.
   - This is correct because each list contributes according to its rank.
2. Averaging the raw keyword and meaning scores for each document.
   - Raw scores may use different scales and cannot be averaged safely.
   - Misconception: `hybrid-means-score-average`
3. Multiplying the two retrieval scores to favor larger values.
   - Multiplying raw scores still treats their scales as comparable.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Summing a reciprocal-rank contribution from each returned list.

**Explanation:** It converts each returned position into a contribution and sums them.

### hybrid-rrf.d2.q3 — mcq

**Prompt:** A document is absent from one input list. What should that list contribute?

1. No contribution because the document has no rank there.
   - This is correct because the input list returned no position for that document.
2. A first-place contribution so the other list is balanced.
   - An artificial first place invents evidence the list did not return.
   - Misconception: `hybrid-means-score-average`
3. A last-place contribution to represent a weak match.
   - An absent result has no ordinal position to score.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: No contribution because the document has no rank there.

**Explanation:** Only observed ranks contribute; an absent result adds nothing.

### hybrid-rrf.d2.q4 — mcq

**Prompt:** In the common formula 1 / (k + rank), what value is usually used for k?

1. Sixty, which reduces the effect of a one-position difference.
   - This is correct because the conventional constant is sixty.
2. Zero, which should flatten first-place changes and stabilize the top ranks.
   - With zero, rank one contributes twice as much as rank two.
   - Misconception: `hybrid-means-score-average`
3. One, because every RRF contribution is a probability.
   - RRF contributions are ranking scores, not calibrated probabilities.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Sixty, which reduces the effect of a one-position difference.

**Explanation:** A constant near sixty softens rank gaps in this common setup.

### hybrid-rrf.d2.q5 — multi

**Prompt:** Pick TWO properties of reciprocal rank fusion.

1. It does not require source scores to share a numeric scale.
   - This is correct because RRF uses rank positions from each source.
2. A result returned by both lists can receive two contributions.
   - This is correct because each returned list contributes its own rank.
3. Its output is a calibrated probability of relevance.
   - RRF scores are not probabilities calibrated against relevance.
   - Misconception: `hybrid-means-score-average`
4. It averages the original keyword and meaning scores.
   - The method sums reciprocal-rank contributions instead of raw score averages.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: It does not require source scores to share a numeric scale.; 2: A result returned by both lists can receive two contributions.

**Explanation:** Rank fusion combines reciprocal-rank contributions while leaving raw score scales separate.

### hybrid-rrf.d2.q6 — ordering

**Prompt:** Order reciprocal rank fusion from retrieval through output.

1. Return the highest-ranked candidates for context.
2. Run keyword and meaning-based retrieval.
3. Record each document’s position in each list.
4. Sum reciprocal-rank contributions for each document.

**Answer:** Run keyword and meaning-based retrieval. → Record each document’s position in each list. → Sum reciprocal-rank contributions for each document. → Return the highest-ranked candidates for context.

**Explanation:** Retrieve documents, convert positions to contributions, sum, and trim.

### hybrid-rrf.d2.q7 — matching

**Prompt:** Match each fusion input to its meaning.

1. Rank ↔ Document position in one result list
2. Raw score ↔ Scale-specific value from one retrieval method
3. Absent from a list ↔ No contribution from that list

**Answer:** Rank ↔ Document position in one result list; Raw score ↔ Scale-specific value from one retrieval method; Absent from a list ↔ No contribution from that list

**Explanation:** Fusion adds rank contributions while ignoring incomparable raw score scales.

### hybrid-rrf.d2.q8 — mcq

**Prompt:** A document is rank 2 in one list and rank 5 in the other. What does fusion do?

1. Add one reciprocal-rank contribution from each list.
   - This is correct because both observed positions contribute to its ranking.
2. Average the document’s raw keyword and meaning scores.
   - RRF avoids direct averages of uncalibrated source scores.
   - Misconception: `hybrid-means-score-average`
3. Keep only the higher raw score and discard the other list.
   - Selecting the largest score discards evidence from the other list.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Add one reciprocal-rank contribution from each list.

**Explanation:** The fused result receives a contribution from each list that returned it.

### hybrid-rrf.d2.q9 — mcq

**Prompt:** What effect does a positive constant k have in 1 / (k + rank)?

1. It reduces how sharply nearby ranks differ in contribution.
   - This is correct because the constant reduces rank differences.
2. It converts every list contribution into a calibrated relevance probability.
   - The fused value is a ranking score, not a probability.
   - Misconception: `hybrid-means-score-average`
3. It assigns a synthetic rank to absent documents.
   - Absent results contribute nothing rather than receiving a synthetic rank.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: It reduces how sharply nearby ranks differ in contribution.

**Explanation:** A positive constant softens the contribution gap between nearby ranks.

### hybrid-rrf.d2.q10 — mcq

**Prompt:** What trade-off comes from using ranks rather than raw retrieval scores?

1. It discards raw score magnitudes from each retrieval method.
   - This is correct because RRF uses positions rather than raw score sizes.
2. It preserves raw magnitudes because both sources share score units.
   - The raw scales remain incomparable, so rank fusion does not preserve their values.
   - Misconception: `hybrid-means-score-average`
3. It converts reciprocal-rank values into calibrated relevance probabilities.
   - Reciprocal-rank contributions are scores, not calibrated probabilities.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: It discards raw score magnitudes from each retrieval method.

**Explanation:** Rank fusion retains ordered positions while discarding source score magnitudes.

## Level 3

### Teaching panels

**Weight lists for your queries** — Weighted RRF multiplies each list’s rank contribution by a chosen weight. More keyword weight can help exact identifiers; more vector weight can help paraphrases. Tune the weights on labeled queries rather than assuming one mix works everywhere.

**Caption:** Use labeled queries to tune keyword and vector contributions.

**Visual key:** `weight-knobs`

- Source: [Hybrid search in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)

**Name the keyword ranker** — BM25 is a keyword ranking method that weighs matching terms, including their frequency and how common they are across documents. Check Recall@k to see whether relevant evidence reaches the top k. Faithfulness separately checks whether answer claims are supported.

**Caption:** BM25 ranks keyword matches; retrieval and answer support remain separate checks.

**Visual key:** `named-scores-hybrid`

- Source: [The Probabilistic Relevance Framework: BM25 and Beyond](https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### hybrid-rrf.d3.s1 — scenario

**Prompt:** Equal RRF weights let a noisy keyword list bury paraphrased support matches.

**Situation:** On labeled support queries, meaning-based retrieval finds the correct article for reworded questions. BM25 returns generic documents; equal weights let that noise push correct chunks below the retrieval cutoff.

**Input artifact:** Labeled support query: Meaning rank: 2. BM25 rank: 19.

1. Increase meaning weight for paraphrases while keeping BM25 available.
   - **Best answer.** A higher meaning weight helps with wording variation without removing exact-term coverage.
   - Evidence: Weighted ranking: The relevant article moves into the top results; BM25 remains active.
   - Outcome: The ranked list reflects the retrieval method that performed better on these queries.
2. Keep equal weights because both retrieval methods deserve equal influence.
   - Wrong answer. Fixed equal weights do not reflect the methods’ measured reliability.
   - Misconception: `hybrid-equal-weights-generalize`
   - Evidence: Equal-weight ranking: Noisy BM25 results continue to displace the relevant article.
   - Outcome: Equal weights preserve noise despite the labeled performance difference.
3. Remove BM25 from every query because this request is paraphrased.
   - Wrong answer. A paraphrase result does not make exact-term retrieval obsolete.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Global keyword setting: Exact product identifiers lose keyword coverage.
   - Outcome: Removing keyword retrieval harms other query types in the same workload.

**Explanation:** Increase the useful meaning signal for these queries while retaining keyword coverage for exact terms.

### hybrid-rrf.d3.s2 — scenario

**Prompt:** Exact catalog codes still rank below similar products after an equal-weight fuse.

**Situation:** A catalog query asks for sensor AX-2407B. BM25 places its exact record first, but meaning-based retrieval returns nearby models, and equal weighting moves the requested record below the candidate cutoff.

**Input artifact:** Catalog query: AX-2407B replacement sensor

1. Raise BM25 weight for SKU queries and retain meaning-based candidates.
   - **Best answer.** BM25 rewards the exact code while semantic results remain available.
   - Evidence: Weighted result: AX-2407B ranks above related models.
   - Outcome: The exact record gains influence without removing complementary results.
2. Raise meaning weight because embeddings reliably find exact product codes.
   - Wrong answer. Semantic similarity does not guarantee exact identifier retrieval.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Similarity results: AX-2407A and AX-2407C rank above AX-2407B.
   - Outcome: Similar products remain candidates while the exact code is still missed.
3. Remove punctuation from indexed SKUs to improve semantic matching.
   - Wrong answer. Exact identifiers depend on preserving their indexed characters.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Normalized identifiers: AX2407B no longer matches AX-2407B exactly.
   - Outcome: Normalization can erase characters that distinguish catalog records.

**Explanation:** Give BM25 more influence on identifier-shaped queries while preserving meaning-based candidates.

### hybrid-rrf.d3.s3 — scenario

**Prompt:** A single blended score hides whether retrieval missed or the answer went unsupported.

**Situation:** Across a support evaluation set, some queries miss the required document. Other queries retrieve it but produce unsupported answer claims. The dashboard combines both outcomes into one score.

**Input artifact:** Evaluation results: Some required documents missed; some answers unsupported.

1. Track Recall@k and Faithfulness as separate evaluation measures.
   - **Best answer.** Recall@k measures retrieval coverage; Faithfulness measures answer support.
   - Evidence: Two measures: Required-document coverage; claims supported by retrieved context.
   - Outcome: Separate results reveal whether retrieval or answer grounding needs work.
2. Use high Recall@k as proof that generated answers stay supported.
   - Wrong answer. Retrieval coverage and grounded generation measure different outcomes.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Blended view: Retrieval improves while unsupported claims continue.
   - Outcome: Better document coverage does not stop unsupported answer claims.
3. Treat Faithfulness as word overlap and combine it with recall.
   - Wrong answer. Faithfulness checks support, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`
   - Evidence: Combined score: An answer can paraphrase evidence and still be supported.
   - Outcome: Word overlap would misclassify supported paraphrases and obscure misses.

**Explanation:** Measure retrieval coverage and answer support separately to locate the failing stage.

### hybrid-rrf.d3.q1 — mcq

**Prompt:** What does BM25, a keyword-ranking function, contribute to hybrid retrieval?

1. A term-match score that gives rare query terms more weight.
   - This is correct because BM25 scores term overlap with term-frequency weighting.
2. A semantic embedding score that makes keyword retrieval obsolete.
   - Meaning-based retrieval complements BM25 rather than making it obsolete.
   - Misconception: `dense-matches-exact-codes`
3. A reciprocal-rank score calibrated as the probability of a correct answer.
   - BM25 is a keyword score, not a calibrated probability from rank fusion.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: A term-match score that gives rare query terms more weight.

**Explanation:** BM25 ranks keyword matches and gives uncommon query terms stronger weight.

### hybrid-rrf.d3.q2 — mcq

**Prompt:** Weighted reciprocal rank fusion multiplies each rank contribution by…

1. The weight assigned to the list that returned the document.
   - This is correct because the source weight scales its rank contribution.
2. The raw BM25 and semantic scores before adding them into one list.
   - Weighted RRF still avoids direct comparison of raw source scores.
   - Misconception: `hybrid-means-score-average`
3. A fixed 50/50 split that applies to every query.
   - Weights should reflect measured retrieval quality rather than a universal split.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: The weight assigned to the list that returned the document.

**Explanation:** Each list’s reciprocal-rank contribution is scaled by its configured weight.

### hybrid-rrf.d3.q3 — mcq

**Prompt:** After a hybrid merge, what does Recall@k measure?

1. Whether the required document appears among the top k results.
   - This is correct because it measures retrieval coverage at the selected cutoff.
2. Whether generated claims are supported by retrieved documents.
   - That describes answer Faithfulness rather than document recall.
   - Misconception: `topk-fixes-faithfulness`
3. Whether the retrieved text repeats the query’s exact wording.
   - Shared words alone do not define retrieval coverage.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Whether the required document appears among the top k results.

**Explanation:** Recall@k measures whether the expected document reaches the result cutoff.

### hybrid-rrf.d3.q4 — mcq

**Prompt:** After a hybrid merge, what does Faithfulness measure?

1. Whether answer claims are supported by retrieved documents.
   - This is correct because answer claims should follow the retrieved evidence.
2. Whether the required document appears within the top k results.
   - That describes Recall@k, which measures whether retrieval found the document.
   - Misconception: `topk-fixes-faithfulness`
3. Whether the answer repeats source wording exactly.
   - Supported answers can paraphrase source text without repeating its words.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: Whether answer claims are supported by retrieved documents.

**Explanation:** Faithfulness checks support from retrieved evidence, not retrieval coverage alone.

### hybrid-rrf.d3.q5 — multi

**Prompt:** Pick TWO weight changes supported by the query-type evidence.

1. Raise BM25 weight for exact SKU queries.
   - This is correct because keyword matching helps preserve exact identifiers.
2. Raise meaning-based weight for paraphrased support queries.
   - This is correct because meaning-based retrieval handles paraphrases.
3. Use equal weights for all query types without testing.
   - A fixed split can ignore different performance across query types.
   - Misconception: `hybrid-equal-weights-generalize`
4. Disable BM25 after adding semantic retrieval.
   - Semantic retrieval does not replace the exact-code signal from BM25.
   - Misconception: `dense-matches-exact-codes`

**Answer:** 1: Raise BM25 weight for exact SKU queries.; 2: Raise meaning-based weight for paraphrased support queries.

**Explanation:** Use labels to give more weight to the retrieval method that fits each query type.

### hybrid-rrf.d3.q6 — ordering

**Prompt:** Order weighted reciprocal rank fusion and its evaluation.

1. Measure Recall@k and Faithfulness separately.
2. Run BM25 and meaning-based retrieval.
3. Convert returned positions into reciprocal-rank contributions.
4. Apply each list’s weight and sum contributions.

**Answer:** Run BM25 and meaning-based retrieval. → Convert returned positions into reciprocal-rank contributions. → Apply each list’s weight and sum contributions. → Measure Recall@k and Faithfulness separately.

**Explanation:** Retrieve, rank, apply the source weights, and measure both outcomes.

### hybrid-rrf.d3.q7 — matching

**Prompt:** Match each setting or measure to its function.

1. BM25 weight ↔ Adjusts exact-term influence
2. Meaning weight ↔ Adjusts paraphrase influence
3. Recall@k ↔ Checks required-document coverage

**Answer:** BM25 weight ↔ Adjusts exact-term influence; Meaning weight ↔ Adjusts paraphrase influence; Recall@k ↔ Checks required-document coverage

**Explanation:** Tune source weights to task evidence and measure retrieval and answer support separately.

### hybrid-rrf.d3.q8 — mcq

**Prompt:** When are equal retrieval weights likely to underperform?

1. When one method is much noisier for the evaluated query type.
   - This is correct because equal votes do not account for measured noise.
2. When both methods agree, so equal weights suit the whole corpus.
   - Agreement on one query does not establish one weight split for the corpus.
   - Misconception: `hybrid-equal-weights-generalize`
3. When both methods return the same relevant document.
   - Agreement can strengthen a result when both signals are useful.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: When one method is much noisier for the evaluated query type.

**Explanation:** Equal weights can overvalue a retrieval method that performs poorly on the workload.

### hybrid-rrf.d3.q9 — mcq

**Prompt:** What should an evaluation dashboard show after hybrid retrieval?

1. Separate retrieval coverage from answer support.
   - This is correct because the measures track different failure modes.
2. Only Recall@k, because finding a document guarantees grounded claims.
   - Document coverage does not guarantee that answer claims are supported.
   - Misconception: `topk-fixes-faithfulness`
3. Only Faithfulness, because support proves retrieval found every required document.
   - Supported claims do not prove that retrieval found every required document.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: Separate retrieval coverage from answer support.

**Explanation:** Separate measures locate retrieval misses and unsupported generated claims.

### hybrid-rrf.d3.q10 — mcq

**Prompt:** What does task-specific weighting change in reciprocal rank fusion?

1. It scales each list’s rank contributions by a measured weight.
   - This is correct because each source weight scales its reciprocal-rank contributions.
2. It adds raw BM25 and meaning scores as if their scales matched.
   - Raw score addition still assumes incompatible scales are comparable.
   - Misconception: `hybrid-means-score-average`
3. It applies the same equal split regardless of query-type results.
   - A fixed equal split can ignore measured differences between query types.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: It scales each list’s rank contributions by a measured weight.

**Explanation:** Source weights scale rank contributions according to measured task performance.

## Level 4

### Teaching panels

**Diagnose a faulty fusion** — If one list is missing a chunk, it contributes zero to that chunk’s RRF score. A made-up rank for an absent chunk changes the ordering. Setting the RRF constant k to zero gives the first position excessive influence compared with k = 60; test changes on labeled queries.

**Caption:** Absent chunks add zero; the rank constant changes how strongly top positions count.

**Visual key:** `fuse-fail`

- Source: [Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf)

**Measure the extra search work** — Hybrid search runs two retrieval methods. If they run in parallel, the slower search constrains retrieval time before fusion and generation. First-word wait runs from the request until the first generated word, so both searches count. Measure that latency and the per-request cost on your system.

**Caption:** Check response time and cost after adding the second retrieval path.

**Visual key:** `dual-retrieve`

- Source: [Hybrid search in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)
- Source: [Latency optimization | OpenAI API](https://developers.openai.com/api/docs/guides/latency-optimization)

### Scenarios and questions

### hybrid-rrf.d4.s1 — scenario

**Prompt:** A timed-out retrieval list is assigned artificial first-place ranks.

**Situation:** Keyword retrieval timed out and returned no documents. The fusion service assigns rank 1 to each document found by semantic retrieval, changing the ranking and hiding the policy that would otherwise remain in the list.

**Input artifact:** Keyword retrieval: Timed out; no keyword results were returned.

1. Use observed semantic ranks only; record the keyword timeout.
   - **Best answer.** A timed-out list has no observed ranks for this response, and the failure must be recorded for recovery.
   - Evidence: RRF inputs: Keyword: empty. Meaning-based: observed ranks.
   - Outcome: The current merge uses observed candidates, while operations can retry or investigate the keyword timeout.
2. Assign every remaining document an artificial rank 1 in the empty list before fusion.
   - Wrong answer. Missing documents should not receive fabricated positions.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Imputed ranks: Each meaning result receives a fake keyword rank of 1.
   - Outcome: Artificial ranks add evidence that the failed lookup never produced.
3. Assign each absent document its last observed rank from an earlier query.
   - Wrong answer. A previous query’s rank is not an observed position for this request.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Imputed ranks: Earlier query positions are copied into the current empty list.
   - Outcome: Ranks from another request add unsupported evidence to this merge.

**Explanation:** A timed-out input contributes no invented ranks to this response; record the failure separately.

### hybrid-rrf.d4.s2 — scenario

**Prompt:** Setting the RRF constant to zero makes adjacent rank changes unusually influential.

**Situation:** With k = 0, rank 1 contributes 1.0 and rank 2 contributes 0.5. In a close fused ranking, a one-position change can swing the top results.

**Input artifact:** RRF configuration: k = 0; rank 1 contributes 1.0 and rank 2 contributes 0.5.

1. Use a positive RRF constant near 60, then retest the rankings.
   - **Best answer.** A positive constant reduces the impact of adjacent rank changes.
   - Evidence: Retest result: A one-position change produces a smaller contribution shift.
   - Outcome: The less sensitive fuse should be checked against the target queries.
2. Set k to 1, assuming a small positive constant smooths rank gaps.
   - Wrong answer. A small constant does not damp rank differences enough for this instability.
   - Misconception: `hybrid-means-score-average`
   - Evidence: RRF constant: k = 1, so adjacent ranks still have a large contribution gap.
   - Outcome: A small constant leaves the fusion sensitive to one-position changes.
3. Keep k at zero because first place should dominate every list.
   - Wrong answer. A zero constant increases sensitivity to a small rank movement.
   - Misconception: `hybrid-means-score-average`
   - Evidence: Rank contributions: Rank 1 remains twice the value of rank 2.
   - Outcome: A zero constant preserves the sharp ranking change seen in the incident.

**Explanation:** A positive constant near the common value of sixty softens rank gaps; evaluate the setting on labeled queries.

### hybrid-rrf.d4.s3 — scenario

**Prompt:** Two retrieval calls improve coverage but affect response wait and serving cost.

**Situation:** On 500 labeled queries, the bot right now finds the required document in 64%, waits 0.90s, and costs $1.00 per 1,000 requests. The hybrid trial reaches Recall@k 70%, wait 0.98s, and cost $1.20. Targets: at least 70% Recall@k, at most 1.0s wait, and $1.25.

**Input artifact:** Bot performance now: Recall@k: 64%. Wait: 0.9s. Cost: $1.00 per 1,000 requests.

1. Keep both calls because the measured trial meets quality, wait, and cost targets.
   - **Best answer.** The labeled trial clears all three targets despite higher wait and cost.
   - Evidence: Hybrid trial: Recall@k 70%; wait 0.98s; cost $1.20 per 1,000.
   - Evidence: Targets: Recall at least 70%; wait at most 1.0s; cost at most $1.25.
   - Outcome: The trial meets the stated quality, response-time, and cost targets.
2. Assume parallel execution makes the second retrieval call free.
   - Wrong answer. Parallel retrieval overlaps work but does not remove serving cost.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Cost report: The trial uses both indexes and costs $1.20 per 1,000.
   - Outcome: Omitting one index from accounting understates the trial cost.
3. Exclude retrieval from first-word wait and count generation time only.
   - Wrong answer. End-to-end first-word wait includes retrieval before generation starts.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Latency report: The recorded 0.98s begins after both lookups finish.
   - Outcome: The reported wait omits retrieval time before generation.

**Explanation:** Keep both methods when measured coverage justifies their cost, and report wait and cost separately.

### hybrid-rrf.d4.q1 — mcq

**Prompt:** How should an empty RRF input list affect a document absent from it?

1. It should add zero because the list returned no rank.
   - This is correct because absence supplies no reciprocal-rank term.
2. It should assign rank 1 to every remaining document.
   - A fabricated rank introduces evidence the search did not return.
   - Misconception: `hybrid-means-score-average`
3. It should assign a low rank so absence contributes weak negative evidence.
   - An absent document has no observed position to contribute.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: It should add zero because the list returned no rank.

**Explanation:** An empty list has no observed document positions to contribute.

### hybrid-rrf.d4.q2 — mcq

**Prompt:** What goes wrong when the RRF constant k is zero?

1. A one-position rank change has an unusually large effect.
   - This is correct because adjacent ranks differ sharply when k is zero.
2. Every document absent from a list receives rank zero instead of having no rank.
   - Missing documents have no rank and add no contribution.
   - Misconception: `hybrid-means-score-average`
3. Each fused score becomes a calibrated probability.
   - RRF scores are not calibrated probabilities of relevance.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: A one-position rank change has an unusually large effect.

**Explanation:** A zero constant gives leading ranks much larger relative contributions.

### hybrid-rrf.d4.q3 — mcq

**Prompt:** At this level, what does response speed measure?

1. Wait from the request until the first generated word.
   - This is correct because the metric covers the request through first output.
2. Time spent generating after retrieval, excluding all search work.
   - Retrieval latency is part of end-to-end first-word wait.
   - Misconception: `hybrid-parallel-is-free`
3. Time of the fastest lookup because parallel calls finish together.
   - The slowest parallel call still gates the next stage.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Wait from the request until the first generated word.

**Explanation:** First-word wait includes retrieval work that happens before generation.

### hybrid-rrf.d4.q4 — mcq

**Prompt:** What should the hybrid-search cost measure include?

1. Both retrieval calls and the documents passed to generation.
   - This is correct because each search and selected document uses resources.
2. Only the slower retrieval call because the requests run together.
   - Parallel calls still incur the resource cost of both retrieval methods.
   - Misconception: `hybrid-parallel-is-free`
3. Only the faster retrieval call, because overlapping calls share one serving bill.
   - Parallel execution does not remove the resources used by either call.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Both retrieval calls and the documents passed to generation.

**Explanation:** A production cost read includes both searches and downstream context use.

### hybrid-rrf.d4.q5 — multi

**Prompt:** Pick TWO configuration errors that can hide relevant documents.

1. Adding raw keyword and meaning scores without calibration.
   - This is correct because the raw source scales may differ.
2. Assigning an artificial rank to results missing from a list.
   - This is correct because a missing result has no observed rank.
3. Using a positive RRF constant and checking labeled queries.
   - A positive constant and evaluation help diagnose the configuration.
   - Misconception: `hybrid-means-score-average`
4. Measuring first-word wait and retrieval cost.
   - Tracking wait and cost does not itself corrupt the ranking.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Adding raw keyword and meaning scores without calibration.; 2: Assigning an artificial rank to results missing from a list.

**Explanation:** Uncalibrated score sums and fabricated ranks can distort the fused order.

### hybrid-rrf.d4.q6 — ordering

**Prompt:** Order a repeatable investigation of a retrieval regression.

1. Measure Recall@k, first-word wait, and serving cost again.
2. Inspect empty inputs, raw-score fusion, and constant k.
3. Restore observed-rank fusion with a positive constant.
4. Reproduce the same query and inspect its candidates.

**Answer:** Reproduce the same query and inspect its candidates. → Inspect empty inputs, raw-score fusion, and constant k. → Restore observed-rank fusion with a positive constant. → Measure Recall@k, first-word wait, and serving cost again.

**Explanation:** Reproduce the miss, inspect fusion inputs, correct the configuration, and remeasure.

### hybrid-rrf.d4.q7 — matching

**Prompt:** Match each RRF failure to its corrective action.

1. Empty retrieval list ↔ Add zero without inventing a rank
2. Raw source scores added ↔ Fuse by reciprocal-rank contributions
3. Constant k equals zero ↔ Use a positive value and retest

**Answer:** Empty retrieval list ↔ Add zero without inventing a rank; Raw source scores added ↔ Fuse by reciprocal-rank contributions; Constant k equals zero ↔ Use a positive value and retest

**Explanation:** Handle absent results, raw score scales, and the RRF constant separately.

### hybrid-rrf.d4.q8 — mcq

**Prompt:** Why do parallel retrieval calls still affect both wait and cost?

1. Wait follows the slower call, while both calls consume resources.
   - This is correct because the slower call still gates generation and both calls use resources.
2. The faster call has no separate wait and no serving cost after requests run in parallel.
   - Parallel execution does not make retrieval latency or serving cost disappear.
   - Misconception: `hybrid-parallel-is-free`
3. Retrieval time is excluded from the first generated word.
   - End-to-end first-word wait includes retrieval before generation begins.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Wait follows the slower call, while both calls consume resources.

**Explanation:** Parallel execution can reduce combined wait but does not remove either call’s cost.

### hybrid-rrf.d4.q9 — mcq

**Prompt:** A second retrieval call leaves Recall@k unchanged but raises wait. What follows?

1. Drop the call unless another measured quality gain justifies its extra wait.
   - This is correct because extra wait needs a demonstrated quality benefit.
2. Keep the call because higher RRF scores prove better answers across the target set.
   - An RRF score is not a probability or proof of answer quality.
   - Misconception: `hybrid-means-score-average`
3. Keep the call because more retrieved documents will prevent unsupported answer claims.
   - More retrieved documents do not guarantee that answer claims stay supported.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: Drop the call unless another measured quality gain justifies its extra wait.

**Explanation:** Unchanged coverage does not justify extra wait without another measured quality gain.

### hybrid-rrf.d4.q10 — mcq

**Prompt:** Which directions are desirable for the four production measures?

1. Higher Recall@k and Faithfulness; lower wait and cost.
   - This is correct because the quality measures rise and operational measures fall.
2. Higher wait because two searches guarantee grounded answers.
   - More retrieval wait does not guarantee supported answers.
   - Misconception: `topk-fixes-faithfulness`
3. Higher RRF scores because they certify relevance and budget fit.
   - RRF scores do not certify relevance or operating cost.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Higher Recall@k and Faithfulness; lower wait and cost.

**Explanation:** Retrieval coverage and answer support should rise while wait and cost fall.

## Level 5

### Teaching panels

**Compare retrieval methods on your data** — Build a labeled query set with exact identifiers and paraphrases from your domain. Compare keyword-only, vector-only, and fused rankings at the same k. Check where each method finds relevant chunks, and measure latency before choosing weights.

**Caption:** Compare the three rankings on the same labeled questions.

**Visual key:** `measure-mix`

- Source: [Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf)
- Source: [Hybrid search in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)

**Tune for observed failures** — If exact part numbers are missed, test stronger keyword contribution. If paraphrases are missed, test stronger vector contribution. Keep a held-out set of labeled queries so a weight change that fixes one example does not quietly degrade the rest.

**Caption:** Choose weights from measured failures, then confirm them on held-out queries.

**Visual key:** `lean-mix`

- Source: [Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf)

### Scenarios and questions

### hybrid-rrf.d5.s1 — scenario

**Prompt:** A vendor’s default weights underperform on labeled catalog and support queries.

**Situation:** On 200 labeled queries, a 50/50 default loses to keyword-only for product codes and to meaning-only for paraphrased support requests. The team needs evidence for a production mix.

**Input artifact:** Evaluation set: 200 labeled queries: product codes and support paraphrases.

1. Score keyword-only, meaning-only, and hybrid on the same labeled set.
   - **Best answer.** A shared labeled set supports a fair comparison of the candidate mixes.
   - Evidence: Comparison: Three retrieval settings evaluated on the same 200 queries.
   - Outcome: The results show which setting meets retrieval goals across both query types.
2. Ship the vendor default because its 50/50 weights are widely used across production systems.
   - Wrong answer. A vendor default is a starting point, not target-corpus evidence.
   - Misconception: `hybrid-equal-weights-generalize`
   - Evidence: Current setting: 50/50 default loses on codes and paraphrases.
   - Outcome: Popularity does not resolve the measured misses in this corpus.
3. Evaluate only generated queries copied from document titles.
   - Wrong answer. Evaluation should reflect actual query phrasing and the target workload.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Evaluation inputs: Synthetic queries repeat wording from indexed records.
   - Outcome: Matching evaluation wording can overstate performance on real queries.

**Explanation:** Compare keyword-only, meaning-only, and hybrid candidates on the same labeled workload.

### hybrid-rrf.d5.s2 — scenario

**Prompt:** One static mix struggles with exact product codes and support paraphrases.

**Situation:** Catalog queries depend on exact SKU matches, while support users describe policies in varied language. Product asks for a single production setting and a reason for the chosen weights.

**Input artifact:** Query workload: Labeled SKUs and paraphrased support requests.

1. Evaluate weight candidates across both query types, then freeze the winner.
   - **Best answer.** A shared evaluation shows whether one mix serves both query types.
   - Evidence: Selected mix: The same labeled set covers SKUs and support paraphrases.
   - Outcome: The selected setting balances the measured workload and stays stable.
2. Use equal weights because two retrieval methods should vote equally across this mixed workload.
   - Wrong answer. Weights should reflect measured performance on the target workload.
   - Misconception: `hybrid-equal-weights-generalize`
   - Evidence: Default mix: Both lists receive half the weight without evaluation.
   - Outcome: Equal weighting can underperform when query types favor different signals.
3. Use only semantic retrieval because it handles both query types.
   - Wrong answer. Exact identifiers still need keyword matching in the hybrid system.
   - Misconception: `dense-matches-exact-codes`
   - Evidence: Semantic-only results: Similar products rank, but exact identifiers remain uncertain.
   - Outcome: Semantic similarity cannot guarantee exact SKU retrieval.

**Explanation:** Compare candidate weights across both query types and freeze a measured mix that meets the target.

### hybrid-rrf.d5.s3 — scenario

**Prompt:** A new product line changes query traffic and last quarter’s weights lose recall.

**Situation:** New SKUs and help documents have entered the corpus. Recall@k declines while wait and cost stay stable. Operations proposes freezing the old mix to keep the dashboard unchanged.

**Input artifact:** Current evaluation: New catalog line; lower Recall@k; unchanged wait and cost.

1. Label fresh queries and re-evaluate the mix before changing weights.
   - **Best answer.** Current labels should represent the changed corpus and query traffic.
   - Evidence: Updated evaluation: New SKUs and support queries are represented.
   - Outcome: The new workload is measured before the production mix changes.
2. Retain the previous equal-weight mix because it worked last quarter.
   - Wrong answer. Weight performance can change when query types and documents change.
   - Misconception: `hybrid-equal-weights-generalize`
   - Evidence: Retained mix: Previous weights remain after the corpus changes.
   - Outcome: A prior result does not establish performance on the expanded workload.
3. Evaluate only queries copied from the new document titles.
   - Wrong answer. Evaluation queries should represent production phrasing, not copy document text.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Evaluation inputs: Test wording matches the new indexed text exactly.
   - Outcome: Exact wording can hide failures on real customer queries.

**Explanation:** Label representative queries for the expanded corpus and measure candidate mixes before changing weights.

### hybrid-rrf.d5.q1 — mcq

**Prompt:** How should you treat a vendor’s default hybrid weights?

1. Use them as a starting point, then evaluate labeled target queries.
   - This is correct because the target corpus must decide the production mix.
2. Ship them as proof that the corpus is already optimized for every query type.
   - A default does not establish quality on a different workload.
   - Misconception: `hybrid-equal-weights-generalize`
3. Keep them because two retrieval methods require equal weights.
   - Complementary methods do not require an equal weighting.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: Use them as a starting point, then evaluate labeled target queries.

**Explanation:** Defaults can start an experiment, but target queries determine the choice.

### hybrid-rrf.d5.q2 — mcq

**Prompt:** What should you compare before changing hybrid weights?

1. Keyword-only, meaning-only, and fused retrieval on one labeled set.
   - This is correct because every setting is evaluated against the same targets.
2. Use the vendor 50/50 default without comparing labeled target queries.
   - A vendor setting does not establish quality on the target workload.
   - Misconception: `hybrid-equal-weights-generalize`
3. A fused mix against synthetic queries copied from documents.
   - Copied document wording can overstate performance on real requests.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: Keyword-only, meaning-only, and fused retrieval on one labeled set.

**Explanation:** A shared labeled workload makes the three retrieval settings comparable.

### hybrid-rrf.d5.q3 — mcq

**Prompt:** Labeled product-code queries show BM25 outperforming semantic retrieval. What weight change fits?

1. Increase BM25 weight while retaining meaning-based candidates.
   - This is correct because the evaluation favors keyword matches for codes.
2. Increase semantic weight because embeddings guarantee exact code matches.
   - Semantic similarity does not guarantee exact identifier retrieval.
   - Misconception: `dense-matches-exact-codes`
3. Set equal weights because both methods need identical influence.
   - Equal influence ignores the measured difference on this query type.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: Increase BM25 weight while retaining meaning-based candidates.

**Explanation:** More BM25 influence supports exact codes without removing useful semantic results.

### hybrid-rrf.d5.q4 — mcq

**Prompt:** Labeled support queries show meaning retrieval outperforming BM25 on paraphrases. What fits?

1. Increase meaning weight while preserving keyword coverage.
   - This is correct because the labeled paraphrases favor semantic matches.
2. Increase BM25 weight because paraphrases must repeat source terms.
   - Paraphrases can express the same intent with different terms.
   - Misconception: `embedding-needs-shared-words`
3. Set equal weights because query-specific differences average out.
   - Averages can hide the measured difference between query types.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: Increase meaning weight while preserving keyword coverage.

**Explanation:** Meaning weight can rise on paraphrases while keyword retrieval remains useful for codes.

### hybrid-rrf.d5.q5 — multi

**Prompt:** Pick TWO sound operating habits for a production retrieval mix.

1. Freeze weights until a measured change justifies retuning.
   - This is correct because measured changes should guide retuning.
2. Refresh labels when the corpus or query distribution changes.
   - This is correct because changed traffic may alter retrieval performance.
3. Tune weights on queries copied verbatim from indexed documents.
   - Copied wording can overstate performance on real user queries.
   - Misconception: `eval-queries-match-docs`
4. Keep the vendor 50/50 mix after labeled results decline.
   - A default should not override evidence from the target workload.
   - Misconception: `hybrid-equal-weights-generalize`

**Answer:** 1: Freeze weights until a measured change justifies retuning.; 2: Refresh labels when the corpus or query distribution changes.

**Explanation:** Measure changes on representative labels, then keep the selected mix stable.

### hybrid-rrf.d5.q6 — ordering

**Prompt:** Order a measured production weight change.

1. Deploy the selected mix and freeze its version.
2. Label representative queries from the target workload.
3. Score keyword-only, meaning-only, and candidate fused settings.
4. Compare retrieval quality, first-word wait, and serving cost.

**Answer:** Label representative queries from the target workload. → Score keyword-only, meaning-only, and candidate fused settings. → Compare retrieval quality, first-word wait, and serving cost. → Deploy the selected mix and freeze its version.

**Explanation:** Label the workload, compare candidates, assess tradeoffs, then freeze.

### hybrid-rrf.d5.q7 — matching

**Prompt:** Match each production decision to its role.

1. Vendor default ↔ Starting hypothesis for local evaluation
2. Labeled target queries ↔ Evidence about this workload’s retrieval quality
3. Weight freeze ↔ Stable behavior until measured retuning

**Answer:** Vendor default ↔ Starting hypothesis for local evaluation; Labeled target queries ↔ Evidence about this workload’s retrieval quality; Weight freeze ↔ Stable behavior until measured retuning

**Explanation:** Defaults suggest candidates; local evidence supports a deployment choice.

### hybrid-rrf.d5.q8 — mcq

**Prompt:** The corpus and query mix change. What should happen before retuning weights?

1. Label fresh representative queries and evaluate the candidate mixes.
   - This is correct because current labels must cover the changed workload.
2. Keep the prior equal-weight mix because last quarter was stable.
   - Prior performance does not establish quality on new traffic.
   - Misconception: `hybrid-equal-weights-generalize`
3. Test only queries copied from the new document titles, then keep the current mix.
   - Copied titles do not represent the wording of actual user queries.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: Label fresh representative queries and evaluate the candidate mixes.

**Explanation:** New content and traffic require evidence from queries that represent the change.

### hybrid-rrf.d5.q9 — mcq

**Prompt:** Why include wait and cost when evaluating a hybrid mix?

1. Two retrieval calls can improve coverage while increasing resource use.
   - This is correct because every retrieval path has a latency and cost.
2. A high fused score proves the answer is supported without checking its cited text.
   - RRF scores do not prove that answer claims are supported.
   - Misconception: `hybrid-means-score-average`
3. Only the slower retrieval call contributes to serving cost.
   - Both retrieval calls consume resources even when run in parallel.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Two retrieval calls can improve coverage while increasing resource use.

**Explanation:** A quality gain can still exceed the response-time or operating budget.

### hybrid-rrf.d5.q10 — mcq

**Prompt:** Why measure a hybrid mix even when both retrieval methods are complementary?

1. Poor weights or fusion settings can still hide relevant documents.
   - This is correct because weighting and data shifts can alter retrieval quality.
2. Combining two methods guarantees higher recall on every workload without evaluation.
   - A combination can still underperform on a particular corpus or query set.
   - Misconception: `hybrid-equal-weights-generalize`
3. The highest RRF score certifies relevance and answer support.
   - RRF scores are not calibrated proofs of relevance or answer support.
   - Misconception: `hybrid-means-score-average`

**Answer:** 1: Poor weights or fusion settings can still hide relevant documents.

**Explanation:** Complementary methods help only when the fusion fits the target workload.

## Blind-solver result

Fresh blind review: **65/65 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
