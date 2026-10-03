# Current catalog quality review

October 2, 2026. This review applies the unchanged lab-quality-rubric.md to the current definitions, finite graders, exact artifacts, complete-level content and browser results. It supersedes the historical score rows in lab-decision-review.md; that baseline remains available to show why repairs were needed.

Scores 1/2/3 describe the altitude criterion: taught introductory contrast; actual evidence interpretation or a tested tradeoff; capstone tested tradeoff, multi-query investigation, or an artifact-backed counterexample with explicit evidence decisions. A finite tuning choice can itself be the engineering decision when both under- and over-interventions demonstrably fail independent constraints; the rubric does not require every tuning lab to become a quiz. A green matrix alone is insufficient for an otherwise binary capstone.

## All 60 decisions

| Lab | Current criterion score | Required decision and observed evidence |
| --- | ---: | --- |
| `rag-basics.d1.lab` | 1 | Compare the exact ERR-2041 recording and its supplied context; the two-state control is an appropriate first contrast. |
| `rag-basics.d2.lab` | 1 | Compare actual q-025 results at k=1 and k=8 against the two-passage goal. |
| `rag-basics.d3.lab` | 2 | The player must satisfy separate retrieval and faithfulness goals and answer claim-label/source tasks against q-032’s exact closed-book and grounded records. |
| `rag-basics.d4.lab` | 2 | Keep two anchors under 600 included whitespace tokens: 128 loses coverage, 512 passes, 1024 exceeds the allowance. The parameter choice expresses a real coverage/work constraint. |
| `rag-basics.d5.lab` | 3 | Classify the actual roadmap refusal and the separate q-032 supported password-reset claim, then select its supplied source. Primary refusal alone fails; unsupported versus supported cases require different evidence decisions. |
| `chunking.d1.lab` | 1 | Compare the actual q-120 expiry sentence under 128- and 256-token cuts. |
| `chunking.d2.lab` | 2 | The trace task requires selecting a returned passage containing the exact seven-day archive rule. |
| `chunking.d3.lab` | 2 | Identify exact returned payment-rule sources after changing the real cuts. Missing labeled evidence must be acknowledged rather than inferred from a coverage meter. |
| `chunking.d4.lab` | 2 | Test 128/256 cuts with 0/20% overlap against the actual q-120 boundary; both a larger cut and overlap can recover the anchor. |
| `chunking.d5.lab` | 3 | Select the exact returned product-and-country row on all three queries. The Brazil miss is a counterexample to assuming heading-aware cuts always preserve a table. |
| `embeddings.d1.lab` | 1 | Compare keyword and dense results for the real paraphrased q-025 payment question. |
| `embeddings.d2.lab` | 2 | Compare aligned and deliberately shifted coordinates over three queries, including q-079 where the shift is a counterexample to assuming every query fails. |
| `embeddings.d3.lab` | 2 | Although tuning the route, the lab is `trace`: Ship also requires selecting actual returned passages containing the q-028 labeled anchors; the vector score alone is not accepted. |
| `embeddings.d4.lab` | 2 | Meet both the q-028 source-coverage floor and 21,504-byte ceiling across 384/128/64 dimensions; 384 exceeds budget and 64 loses evidence. |
| `embeddings.d5.lab` | 3 | Inspect and select returned code evidence for all seven queries after testing the fixed embedding model against keyword search. One successful code cannot satisfy the set; this is not a trained-model comparison. |
| `vector-search.d1.lab` | 1 | Compare the actual q-031 neighbor lists at k=1 and k=3. |
| `vector-search.d2.lab` | 2 | The trace task asks the player to locate the labeled attribution passage in the exact flat-scan results. |
| `vector-search.d3.lab` | 2 | Meet exact-neighbor recovery and actual candidate-work limits together. One group misses neighbors; two score 64 and recover all; eight score 155 and exceed the limit. |
| `vector-search.d4.lab` | 2 | Three interacting controls test policy vs FAQ, post- vs pre-filtering, and k; the real q-076 shortlist demonstrates eligible sources discarded by post-filtering and FAQ as a misdirected type. |
| `vector-search.d5.lab` | 3 | Choose a probe count satisfying recovery and a 60-candidate limit: three groups recover four at 55, four add work without recovery, all eight recover five at 155. This is a tested bounded engineering decision, not monotonic maximization. |
| `hybrid-rrf.d1.lab` | 1 | Compare keyword, dense, and hybrid results across an exact code and a payment paraphrase. |
| `hybrid-rrf.d2.lab` | 1 | Compare q-025’s component ranks and fused results at three RRF constants. |
| `hybrid-rrf.d3.lab` | 2 | Test one shared alpha on exact code q-001 and eligibility q-026. At 25% eligibility misses; at 100% code misses; 75% preserves both, with per-query blockers visible. |
| `hybrid-rrf.d4.lab` | 2 | Read actual keyword/vector/fused ranks 118/1/23 and classify component absence versus a fused-cut miss; select actual source evidence. Changing k to 1 moves the fused rank to 2 without inventing an empty list. |
| `hybrid-rrf.d5.lab` | 3 | Require actual returned-source choices across the exact-code and two paraphrase queries under one shared configuration. Each evidence decision and every-query goal must pass. |
| `reranking.d1.lab` | 1 | Compare the stored q-010 candidate order with the second pass on and off. |
| `reranking.d2.lab` | 1 | Compare q-009’s stored pair scores and order with the second pass on and off. |
| `reranking.d3.lab` | 2 | After testing which candidates receive stored scores, identify the actual eligibility source. The source task is required; later pair-budget mechanics are not introduced prematurely. |
| `reranking.d4.lab` | 2 | The trace compares q-002 (already first) with q-010 (rank 2→1), while the every-query rank goal and ten-pair cap make the intervention’s benefit and work visible. |
| `reranking.d5.lab` | 3 | Across q-010 and q-117, depth 3 misses one first-rank goal, depth 5 meets both at ten pairs, and depth 10 keeps the ranks but spends twenty pairs over budget. |
| `query-rewrite.d1.lab` | 2 | The rewrite exercise requires choosing returned passages containing both q-027 labeled anchors after testing raw vs recorded wording. |
| `query-rewrite.d2.lab` | 2 | The rewrite exercise checks actual q-025 source passages; the saved HyDE probe misses one needed passage. |
| `query-rewrite.d3.lab` | 2 | The player tests one rewrite vs the multi-query set and must identify the returned passage containing the q-003 source anchor. |
| `query-rewrite.d4.lab` | 2 | Three history rewrites run through real BM25; the rewrite grader requires identifying the actual q-027 source. The wrong-topic and unresolved inputs are concrete counterexamples. |
| `query-rewrite.d5.lab` | 3 | The rewrite grader requires source decisions across q-001/q-025/q-027; the set shows q-001 unchanged, q-027 improved, and q-025 still incomplete. |
| `eval-metrics.d1.lab` | 2 | Claim/refusal task checks the exact recorded q-001 answer; result view keeps its input separate from live search. |
| `eval-metrics.d2.lab` | 2 | The trace grader asks which returned passage contains the labeled q-025 evidence after comparing keyword/dense/hybrid. |
| `eval-metrics.d3.lab` | 2 | Four finite answers must calculate Recall@5, Precision@5, reciprocal rank, and binary nDCG@5 from q-076’s actual labeled ranking. |
| `eval-metrics.d4.lab` | 2 | Select the exact returned eligibility source after replaying the reported miss. The hint no longer names vector-only as the winning route; q2 separates answer support from retrieval. |
| `eval-metrics.d5.lab` | 3 | Grade actual recorded claims and source anchors for both questions while separate retrieval and faithfulness gates remain active. A passing average cannot waive a query or its evidence response. |
| `faithfulness.d1.lab` | 2 | Claim tasks compare actual supplied context, verified claim labels, and source anchors for q-025. |
| `faithfulness.d2.lab` | 2 | Claim-label and citation-source tasks compare both q-027 answers against their exact supplied text. |
| `faithfulness.d3.lab` | 2 | Claim tasks check that a stale q-031 source supports its recorded claim without claiming that the claim is current. |
| `faithfulness.d4.lab` | 2 | Claim-label/source tasks require auditing q-027’s verified annotations; no judge call is implied. |
| `faithfulness.d5.lab` | 3 | Contrast the no-source roadmap refusal with the supported payout recording. Five required stance/claim/source responses use each recording’s own context, not the live preview. |
| `context-eng.d1.lab` | 1 | Compare the exact q-075 inputs of two saved answers; the live preview is visibly separate. |
| `context-eng.d2.lab` | 2 | The order exercise requires choosing an actual permutation that puts the q-080 labeled passage in the required position. |
| `context-eng.d3.lab` | 2 | Meet the complete-anchor goal under 40 actual whitespace tokens. Eight cut it, 32 retain it, 128 exceed the allowance; provider tokenization is explicitly outside this measurement. |
| `context-eng.d4.lab` | 2 | The order exercise requires selecting among three exact q-075 recorded inputs by source rank; claim evidence is inspectable. |
| `context-eng.d5.lab` | 3 | Select the full retained anchor and classify dedup effect across both real-chunk arrangements. Repeat-first needs collapse; needed-source-first retains it under either policy. Different arrangements cannot reuse an answer silently. |
| `agentic-rag.d1.lab` | 2 | Replay the saved plan and inspect the actual executed result sets/citations; this is explicitly a replay, not autonomous planning. |
| `agentic-rag.d2.lab` | 2 | Trace response checks whether the two executed searches returned the labeled sources for q-075. |
| `agentic-rag.d3.lab` | 2 | Choose stop/retrieve-again, then identify the exact “next payout cycle” source returned by the first call and the cited second result. |
| `agentic-rag.d4.lab` | 2 | Compare a fixed second search with stop; the trace exercise checks the actual returned text and explicitly labeled-source inventory. |
| `agentic-rag.d5.lab` | 3 | For three queries, every-query gates check call count, citations, and faithfulness; explicit trace and claim-source tasks require inspecting each query’s actual results. |
| `production.d1.lab` | 2 | The release-review task compares exact baseline/candidate claim failures and requires roll back or keep the small trial; it rejects unsupported expansion. |
| `production.d2.lab` | 1 | Compare the actual q-021 results for before/after version-3 source subsets. |
| `production.d3.lab` | 2 | Use document access metadata to decide both simulated callers’ boundaries, then report actual returned-source presence. Role selection is not an authorization workaround. |
| `production.d4.lab` | 2 | Meet three goals together: preserve the q-021 anchor, stay under an estimated cost cap, and reuse an exact scoped cache key; 256-token trimming can lose needed evidence. |
| `production.d5.lab` | 3 | Claim-label and source-anchor tasks inspect the exact q-095 injected-ticket answer; the selected answer is a real recorded example that quotes untrusted text as data. |

There are 11 introductory contrasts, 37 evidence/tradeoff interactions and 12 capstone interactions. All 24 levels 3–4 meet criterion 2; all 12 capstones meet criterion 3. The introductory rows retain the rationale for their small finite contrasts. These are authored-catalog judgments, not measured learner gains.

## Progression and load disposition

The all-level teaching/stage walkthrough remains in lab-pacing-review.md. lab-current-load.md refreshes every row from all finite control settings, including specialist responses and comparison cases. Reading counts distinguish required authored copy from optional full source inspection; the longest two-panel copy is 136 words. Four calculated scores appear after the exact labeled ranking and nDCG working formula. Seven code-source checks and twelve multi-query trace responses are deliberate workload capstones with visible investigation completion, rather than introductory obligations. No stopwatch or three-minute claim is inferred.

The identified repeated first-visit decisions in Evaluation D4, Agentic D4 and Production D5 now assess answer-support diagnosis, bounded evidence conclusions and recovery verification respectively. Hybrid D4 adds component-presence versus fused-cut diagnosis beyond D2's simple fusion comparison. Embeddings D5 names the fixed-model versus keyword experiment; training concepts remain theory, not falsely demonstrated model changes. Context D5 now assesses MMR novelty separately from the exact-ID operation demonstrated by the lab. Faithfulness D4's stored-annotation audit complements the new judge concept applied by its scenario/quizzes; it does not claim to execute a judge or invent a new recording.

World 1 D4/D5 follow the explicit learning locks for trim/cite and wait/bill, then cite-or-stop and system choices. None panels render nothing. Existing teaching capability checks and the teach-before-lab browser paths cover all worlds. The six-family desktop/mobile complete-level checks inspect actual results, use keyboard scenario/quiz actions, reach 100% reflection and verify saved progress. Mobile paths use reduced motion. The discovered Enter/disclosure bug and duplicate fully retained context display were repaired and verified before accepting those paths.

## Acceptance scope

This review supports editorial 9/10 for meaningful decisions and progression under the fixed rubric. It does not rate the whole product 10/10. Transfer, retention and learner-time calibration remain unmeasured. The requirement-by-requirement evidence audit and verification gates are recorded in [lab-final-acceptance.md](lab-final-acceptance.md); this editorial review alone does not establish implementation correctness.
