# Worlds 1–6 lab evidence and objectives

Historical review snapshot. Current all-60 counts and dispositions are in [lab-current-load.md](lab-current-load.md) and [lab-current-quality-review.md](lab-current-quality-review.md).
This inventory records the source-backed objective for each authored lab, the
finite interaction, and the result supported by the shipped corpus. It uses
the existing query set and recorded artifacts; it adds no cases and makes no
claims about learner gains or a production workload.

| Lab | Objective | Interaction | Existing query and evidence | Feasibility / counterexample |
| --- | --- | --- | --- | --- |
| `rag-basics.d1.lab` | Trace one answer to the source supplied for an exact error-code question. | Choose closed-book or grounded recorded answer. | `q-001`, ERR-2041; the closed-book record has no context and the grounded record has one source. | `recordedContextCount` changes 0 → 1. |
| `rag-basics.d2.lab` | Return enough labeled passages for a broad creator-payment question. | Choose top-k 1 or 8. | `q-025`, four labeled creator-payment documents. | Included relevant passages rise from 1 at top-k 1 to 3 at top-k 8; the lab asks for two. |
| `rag-basics.d3.lab` | Find the labeled reset source and compare claim support in two saved answers. | Choose top-k 1 or 10 and inspect search preview, closed-book answer, or grounded-good answer. | `q-032`: closed-book has no supplied context and four unsupported annotations, including a factual instruction to request another reset email. Grounded-good receives `help-password-reset` and its one claim cites the verified 20-minute expiry anchor. | Recall@k changes 0 → 1 from top-k 1 to 10; faithfulness is 0 for the closed-book record and 1 for grounded-good. A live search preview remains separate from either saved answer. |
| `rag-basics.d4.lab` | Keep relevant source text inside a limited context budget. | Choose 32, 128, or 512 tokens. | `q-025`, four labeled passages with answer anchors in the returned text. | Included gold passages rise from 1 at 32 tokens to 2 at 512. This preview does not rerun the recorded answer or measure provider latency or cost. |
| `rag-basics.d5.lab` | Check whether the recorded public response stops at the available evidence boundary. | Inspect raw retrieval or the closed-book recording. | `q-096`, a public question about an unreleased roadmap; it is labeled `acl`, has no public gold document, and has one recorded closed-book abstention. | The recorded output abstains. This is a restricted-roadmap example, not evidence that every empty result is unanswerable. |
| `chunking.d1.lab` | Keep the complete short expiry answer in one returned text unit. | Choose a 128- or 256-token cut. | `q-120`, the confirmation-link expiry sentence. | The 128-token no-overlap cut misses the gold anchor; 256 tokens returns it. |
| `chunking.d2.lab` | Inspect whether a returned passage includes the complete archive-download rule. | Choose a 256- or 512-token cut. | `q-034`, the seven-day archive availability rule. | The 256-token configuration misses the anchor; 512 returns it. |
| `chunking.d3.lab` | Compare labeled passage coverage across two fixed chunk sizes. | Choose 512 or 1024 tokens. | `q-025`, four creator-payment gold documents. | Recall@k is .50 at 512 and .75 at 1024; the goal is three of four. |
| `chunking.d4.lab` | Recover an answer whose key sentence crosses a short-chunk boundary. | Combine 128/256-token cuts with 0/20% overlap. | `q-120`, confirmation-link expiry; its gold sentence crosses the 128-token cut. | At 128 tokens, no overlap returns 0 gold hits and 20% overlap returns 1. A 256-token cut also returns the anchor without overlap, so the effect is specific to the short cut. |
| `chunking.d5.lab` | Verify that every requested table row survives the selected chunking method. | Compare heading-aware chunks with fixed 512-token chunks across three queries. | `q-015`, `q-016`, `q-017`, three exact tier/country price lookups in `ads-tier-pricing-table`. | Heading-aware misses the Brazil row for `q-017`; fixed 512-token chunks return all three labeled rows. This is a real counterexample to assuming structural chunking always wins. |
| `embeddings.d1.lab` | Find payment evidence when the question uses different words from the source. | Choose keyword or dense retrieval. | `q-025`, “get paid” versus source wording such as revenue share and attribution. | Keyword returns 0 included gold passages; dense returns 2. |
| `embeddings.d2.lab` | Check coordinate compatibility for each of two earnings questions while inspecting a counterexample. | Choose aligned or deliberately shifted query coordinates across `q-026`, `q-027`, and `q-079`. | `q-026`: aligned 1 gold hit, shifted 0. `q-027`: aligned 1, shifted 0. `q-079`: aligned and shifted each find 2. | Every-query evidence passes only with aligned coordinates. The index vectors are held fixed; each query vector is shifted by 73 coordinates. This is a constructed mismatch, not a second trained model; `docs/embedding-experiments.md` records the transform and full report. |
| `embeddings.d3.lab` | Read actual vector scores beside the passages on an earnings-estimate question. | Compare keyword and dense routes; inspect the `meaningScore` column. | `q-028`, with labeled estimate, threshold, and analytics explanations. | Keyword includes 1 labeled passage and dense includes 2. The stored dense score approximates cosine similarity; text remains the relevance check. |
| `embeddings.d4.lab` | Keep two labeled explanation passages while reducing indexed vector-coordinate storage. | Choose the original 384-D vectors or a shared seeded 128-D or 64-D projection. | `q-028`: aligned 384-D and projected 128-D each find 2 labeled passages; projected 64-D finds 1. Indexed-coordinate payloads are 64,512, 21,504, and 10,752 bytes respectively. | The 128-D projection meets the 21,504-byte cap and preserves both passages. Projections transform the existing vectors on both sides; they are not trained smaller models. Full seed, transform, fingerprints, and results are in `docs/embedding-experiments.md`. |
| `embeddings.d5.lab` | Require labeled evidence for each query in an exact-code workload. | Choose dense or keyword retrieval across seven error-code queries. | `q-001`–`q-007`, each with its own exact error-code source. | Dense returns gold context for 2 of 7; keyword returns all 7. The goal uses `everyQuery`, so the total cannot hide an individual miss. |
| `vector-search.d1.lab` | Return enough nearest neighbors to include the account-recovery source. | Choose top-k 1 or 3. | `q-031`, recovery instructions in a semantic query. | Top-k 1 has 0 gold hits; top-k 3 has 1. |
| `vector-search.d2.lab` | Inspect how the exact flat ranking changes when more results are retained. | Choose top-k 1 or 5. | `q-044`, the subscription-attribution window. | Top-k 1 misses the labeled source; top-k 5 returns it. The scan itself remains exact and unchanged. |
| `vector-search.d3.lab` | Measure whether broader IVF search recovers the exact top-five neighbors. | Probe one or two groups in the real index. | `q-002`, ERR-4017, compared against exact dense search. | Neighbor recall rises from .4 with one group to 1 with two. This is neighbor recall, not answer-source recall. |
| `vector-search.d4.lab` | Return eligible policy evidence before the global shortlist removes it. | Choose policy/FAQ, pre/post filter, and top-k 3/5. | `q-076`, whose gold documents are creator policies. | Policy pre-filtering at top-k 3 returns three eligible chunks and both gold documents; post-filtering at top-k 3 returns one chunk and one gold document. FAQ results are a substantive wrong document type. |
| `vector-search.d5.lab` | Compare approximate neighbors with exact search as more IVF groups are probed. | Probe 1, 2, or all 8 groups. | `q-010`, exact post API field lookup. | Neighbor recall is .2, .6, and 1 respectively. Searching every group matches the exact neighbors on this small corpus. |
| `hybrid-rrf.d1.lab` | Cover both an exact identifier query and a payment paraphrase. | Choose keyword, dense, or hybrid retrieval across both queries. | `q-001` ERR-2041 and `q-025` creator payment. | The each-query goal requires at least one relevant passage on both. Keyword misses `q-025`; hybrid covers both. |
| `hybrid-rrf.d2.lab` | Inspect how the RRF rank constant changes the fused payment results. | Choose k = 1, 10, or 60; inspect component and merged scores. | `q-025`, four labeled payment sources. | The top context has 1 gold passage at k=1 and 2 at k=10 or 60. Fused scores are rank contributions, not relevance probabilities. |
| `hybrid-rrf.d3.lab` | Adjust vector contribution for a differently worded eligibility query. | Choose alpha .25, .75, or 1. | `q-026`, a profile-eligibility paraphrase. | At alpha .25, no gold source remains in the included context; .75 and 1 return the labeled source. |
| `hybrid-rrf.d4.lab` | Diagnose the eligibility source lost by the default rank fusion. | Choose RRF k = 60, 10, or 1. | `q-026`, the same eligibility wording used for the alpha comparison. | k=60 returns 0 gold passages; k=10 and k=1 return 1. This holds the query fixed while varying the rank constant. |
| `hybrid-rrf.d5.lab` | Require relevant evidence for every query in a small mixed set. | Choose retrieval method and vector share across an exact code and two paraphrases. | `q-001`, `q-025`, `q-026`. | Hybrid at alpha .5 misses the eligibility source; hybrid at .75 returns at least one labeled passage for each query. `everyQuery` prevents a larger result on one query from masking that miss. |
| `reranking.d1.lab` | Move a needed API passage from second place to first. | Toggle the recorded second ranking pass. | `q-010`, post API fields. | First gold rank changes from 2 to 1. The source is already in the candidate list. |
| `reranking.d2.lab` | Compare the original shortlist with recorded query–passage scores. | Toggle the recorded second pass. | `q-009`, webhook retry rule. | First gold rank changes from 3 to 1. The score comes from the stored rerank artifact; no model runs in the browser. |
| `reranking.d3.lab` | Score enough candidates to move the eligibility rule to first place. | Toggle reranking and choose depth 1, 3, or 5. | `q-117`, exact recent-post eligibility query. | First gold rank is 3, 2, and 1 across depths 1, 3, and 5. The browser applies recorded scores. |
| `reranking.d4.lab` | Remove a second pass that does not improve an already-first exact-code result. | Toggle the recorded second pass. | `q-002`, ERR-4017. | The correct source remains first; recorded pair count falls from 5 to 0 when reranking is off. This count is not provider latency or billing. |
| `reranking.d5.lab` | Put the needed source first for each query, not just on average. | Toggle reranking and choose depth 1, 3, 5, or 10. | `q-010` post API fields and `q-117` eligibility. | At depth 1 both first-gold ranks miss the target; depth 5 puts both first. The goal is `everyQuery`. Depth 10 remains authored for the keyboard-end browser test. |

## Evidence and alignment gaps

- `q-120` and `q-017` deliberately show per-configuration misses. The checker
  verifies each anchor exists in its source and that the source is indexed;
  it allows an individual cut to split the anchor. The content tests assert
  the measured recovery for `q-120` and the fixed-size table counterexample
  for `q-017`.
- The source index is `Xenova/all-MiniLM-L6-v2` at width 384. World 2 uses a
  reproducible query-coordinate mismatch and shared seeded projections of
  those existing vectors. The method and complete per-query results are in
  `docs/embedding-experiments.md`; neither lab compares trained models.
- `q-032` now has both closed-book and grounded-good records with reviewed
  annotations. The closed-book annotations include self-reports as well as
  unsupported factual statements; the exercise calls out the concrete
  unsupported instruction to request another email. The grounded-good answer
  cites the source’s verified 20-minute expiry claim. Retrieval remains a
  separate live preview and is not treated as the supplied answer context.
- The d4 context-budget lab measures which anchors remain in the included
  retrieval preview. Although its lesson introduces wait and cost, this lab
  does not present those values as goals and does not re-run a recorded answer.
- The d5 public-roadmap example (`q-096`) is typed as an ACL query and has no
  public gold source. Its abstention should not be generalized to ordinary
  questions whose evidence may be missing because of retrieval failure.

No answer or claim record is fabricated in this inventory. The coordinate
mismatch and dimensionality-reduction variants are constructed transformations
of the shipped vectors; their methods, seeds, source fingerprints, and measured
results are published in `docs/embedding-experiments.md`. Other source labels
and results come from `public/data/queries.json`, shipped corpus configurations,
recorded answers and reviewed claims, and the finite evaluator.
