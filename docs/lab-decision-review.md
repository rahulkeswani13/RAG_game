# Lab decision review

Historical review snapshot. Current all-60 counts and dispositions are in [lab-current-load.md](lab-current-load.md) and [lab-current-quality-review.md](lab-current-quality-review.md).
October 2, 2026. This review scores the 60 shipped lab definitions against the
fixed acceptance criteria in [lab-quality-rubric.md](lab-quality-rubric.md).
I inspected the controls, defaults, goals, teaching prerequisites, result
views, finite exercise builders and the artifact-backed world inventories.
The score describes the required response path, not the presence of an optional
result panel. These are editorial ratings of authored interactions, not
measured learning gains.

Scores: **0** is a trivial click; **1** is a taught comparison that calls for
observation; **2** requires interpreting actual evidence or testing a real
tradeoff; **3** requires a plausible wrong intervention, an artifact-backed
counterexample or tradeoff, and an explicit evidence decision. Depths 1–2 may
use simple contrasts. Depths 3–4 should reach at least 2; every depth-5
capstone should reach 3. A tuning goal and visible green matrix alone do not
prove that the learner interpreted evidence. `trace`, `rewrite`, `claimHunt`,
`order`, and `compute` have explicit response graders; `tune` has no separate
evidence response in the current exercise builder.

## World 1 · RAG basics

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `rag-basics.d1.lab` | 1 | Compare the exact ERR-2041 recording and its supplied context; the two-state control is an appropriate first contrast. | Keep. The saved response and input make the taught retrieval/generation distinction visible. |
| `rag-basics.d2.lab` | 1 | Compare actual q-025 results at k=1 and k=8 against the two-passage goal. | Keep. This is a suitable early breadth comparison with labeled passages in view. |
| `rag-basics.d3.lab` | 2 | The player must satisfy separate retrieval and faithfulness goals and answer claim-label/source tasks against q-032’s exact closed-book and grounded records. | Keep. The live search preview is explicitly separated from each answer’s recorded input. |
| `rag-basics.d4.lab` | 1 | Choose 32, 128, or 512 tokens; the only goal is retaining two anchors. | **Advanced gap:** 512 is the largest and only passing choice, with no wait/cost goal. Add a tested budget tradeoff or require identifying the exact anchor lost at the smaller setting before Ship. |
| `rag-basics.d5.lab` | 1 | Toggle between retrieval preview and one saved q-096 refusal; `tune` has no explicit refusal/evidence response task. | **Capstone gap:** the title and brief already frame the expected stop decision, and the only control selects the pre-recorded abstention. Require an explicit evidence decision over real supported and unsupported cases, or add a multi-query boundary check from existing artifacts. |

## World 2 · Chunking

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `chunking.d1.lab` | 1 | Compare the actual q-120 expiry sentence under 128- and 256-token cuts. | Keep. The two cuts visibly show whether the full taught sentence survives. |
| `chunking.d2.lab` | 2 | The trace task requires selecting a returned passage containing the exact seven-day archive rule. | Keep. The response is grounded in the returned text, not just a cut-size meter. |
| `chunking.d3.lab` | 1 | The tune goal rewards three of four q-025 sources; 1024 tokens is the larger and winning cut. | **Advanced gap:** the single monotonic size choice does not test a plausible over-large intervention or require identifying the changed source evidence. Add a budget/precision constraint or an explicit source comparison. |
| `chunking.d4.lab` | 2 | Test 128/256 cuts with 0/20% overlap against the actual q-120 boundary; both a larger cut and overlap can recover the anchor. | Keep with a small improvement: expose the added repeated-token/chunk count in the goal, or require selecting which exact cut contains the complete anchor. The current reveal explains when overlap is unnecessary, but only after Ship. |
| `chunking.d5.lab` | 1 | A binary method switch gates all three pricing questions; the matrix shows heading-aware misses Brazil and fixed-size passes all. No response identifies the missed row. | **Capstone gap:** a green every-query matrix can be reached without an explicit evidence decision. Require a per-query row/source check, including the q-017 Brazil counterexample, before Ship. |

## World 3 · Embeddings

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `embeddings.d1.lab` | 1 | Compare keyword and dense results for the real paraphrased q-025 payment question. | Keep. A suitable early contrast; the source text is visible. |
| `embeddings.d2.lab` | 2 | Compare aligned and deliberately shifted coordinates over three queries, including q-079 where the shift is a counterexample to assuming every query fails. | Keep. The controlled transformation, per-query results, and stated limit are evidence-based. |
| `embeddings.d3.lab` | 2 | Although tuning the route, the lab is `trace`: Ship also requires selecting actual returned passages containing the q-028 labeled anchors; the vector score alone is not accepted. | Keep. The prompt and teaching explicitly require reading source text beside cosine similarity. |
| `embeddings.d4.lab` | 2 | Meet both the q-028 source-coverage floor and 21,504-byte ceiling across 384/128/64 dimensions; 384 exceeds budget and 64 loses evidence. | Keep. The two constraints create a measured storage/coverage tradeoff and a real over-compression counterexample. |
| `embeddings.d5.lab` | 1 | Choose dense or keyword over seven exact-code queries; every-query gating makes keyword the only passing route, but no response checks individual evidence. | **Capstone gap:** add an exact-source selection or miss classification for each code. The every-query matrix is useful evidence but is not itself an explicit evidence decision. |

## World 4 · Vector search

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `vector-search.d1.lab` | 1 | Compare the actual q-031 neighbor lists at k=1 and k=3. | Keep. Appropriate first comparison for top-k. |
| `vector-search.d2.lab` | 2 | The trace task asks the player to locate the labeled attribution passage in the exact flat-scan results. | Keep. It also corrects the misconception that raising k makes the flat scan compare fewer vectors. |
| `vector-search.d3.lab` | 1 | Probe one versus two IVF groups; neighbor recall moves monotonically from 0.4 to 1.0 and there is no work/latency constraint. | **Advanced gap:** add a bounded-work goal or require identifying which exact neighbor the narrow probe omitted. The current winning intervention is simply to search more. |
| `vector-search.d4.lab` | 2 | Three interacting controls test policy vs FAQ, post- vs pre-filtering, and k; the real q-076 shortlist demonstrates eligible sources discarded by post-filtering and FAQ as a misdirected type. | Keep, but consider a required “which policy source was discarded?” response. Today Ship can be reached through the live goals without submitting that evidence interpretation. |
| `vector-search.d5.lab` | 1 | Probe 1/2/8 groups on q-010; recall is monotonic and the only passing choice is all eight, with no wait/work goal. | **Capstone gap:** add measured work/latency constraint and an explicit neighbor-difference decision. A reveal that says to measure wait separately does not create a tradeoff in this lab. |

## World 5 · Hybrid search and RRF

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `hybrid-rrf.d1.lab` | 1 | Compare keyword, dense, and hybrid results across an exact code and a payment paraphrase. | Keep. The two-query contrast is appropriate at the introductory altitude. |
| `hybrid-rrf.d2.lab` | 1 | Compare q-025’s component ranks and fused results at three RRF constants. | Keep as an early mechanism comparison; ensure both component rank lists remain visible while the setting changes. |
| `hybrid-rrf.d3.lab` | 1 | Raise vector share from 25% to 75%/100%; the q-026 source appears at the larger shares, with no measured counterexample or tradeoff. | **Advanced gap:** require a plausible lexical-heavy miss or a second query where more vector weight harms the result, then ask the learner to identify the affected source. |
| `hybrid-rrf.d4.lab` | 1 | The q-026 source is absent at k=60 and present at k=10/1. The lab only checks the green result; it does not require reading the component ranks or explaining the changed fusion. | **Advanced gap:** add an explicit rank-contribution/source decision, or a second query where the winning k has a counterexample. Keep the hint neutral about which setting wins. |
| `hybrid-rrf.d5.lab` | 1 | Tune method and alpha across three queries with every-query gating; no scored response requires identifying which query blocks a setting or which evidence fixed it. | **Capstone gap:** after testing settings, require a per-query source decision that catches the q-026 miss at alpha .5 and records the evidence behind the selected route. |

## World 6 · Reranking

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `reranking.d1.lab` | 1 | Compare the stored q-010 candidate order with the second pass on and off. | Keep. A clear introductory reranking contrast. |
| `reranking.d2.lab` | 1 | Compare q-009’s stored pair scores and order with the second pass on and off. | Keep as an early contrast; the result view separates stored scores from live model work. |
| `reranking.d3.lab` | 1 | Increase candidate depth on q-117; first relevant rank improves monotonically from 3 to 1, while added pair work appears only in the reveal and is not a goal. | **Advanced gap:** make pair work a measured constraint and require comparing the exact candidates/ranks affected before Ship. |
| `reranking.d4.lab` | 2 | The trace compares q-002 (already first) with q-010 (rank 2→1), while the every-query rank goal and ten-pair cap make the intervention’s benefit and work visible. | Keep. It tests a real no-op counterexample alongside a case where reranking helps; the trace response and rank/work evidence support the setting. |
| `reranking.d5.lab` | 3 | Across q-010 and q-117, depth 3 misses one first-rank goal, depth 5 meets both at ten pairs, and depth 10 keeps the ranks but spends twenty pairs over budget. | Keep. The multi-query rank/work tradeoff makes depth 5 the bounded decision. The query tabs and pair counts must remain visible before Ship; adding an explicit “why this depth?” finite response would make the evidence decision unambiguous. |

## World 7 · Query rewriting

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `query-rewrite.d1.lab` | 2 | The rewrite exercise requires choosing returned passages containing both q-027 labeled anchors after testing raw vs recorded wording. | Keep. It checks search results, not whether fluent rewrite text sounds plausible. |
| `query-rewrite.d2.lab` | 2 | The rewrite exercise checks actual q-025 source passages; the saved HyDE probe misses one needed passage. | Keep. Its explicit task prevents treating hypothetical answer text as citation evidence. |
| `query-rewrite.d3.lab` | 2 | The player tests one rewrite vs the multi-query set and must identify the returned passage containing the q-003 source anchor. | Keep. The reveal notes the risk of duplicate work; this remains one saved case and makes no latency claim. |
| `query-rewrite.d4.lab` | 2 | Three history rewrites run through real BM25; the rewrite grader requires identifying the actual q-027 source. The wrong-topic and unresolved inputs are concrete counterexamples. | Keep. Transcript and rewrites are marked constructed rather than model-generated. |
| `query-rewrite.d5.lab` | 3 | The rewrite grader requires source decisions across q-001/q-025/q-027; the set shows q-001 unchanged, q-027 improved, and q-025 still incomplete. | Keep. This is an explicit multi-query decision with a real per-query counterexample to relying on the set average. |

## World 8 · Evaluation metrics

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `eval-metrics.d1.lab` | 2 | Claim/refusal task checks the exact recorded q-001 answer; result view keeps its input separate from live search. | Keep. The selected record’s actual claim status must be inspected. |
| `eval-metrics.d2.lab` | 2 | The trace grader asks which returned passage contains the labeled q-025 evidence after comparing keyword/dense/hybrid. | Keep. The source decision is required, not inferred from the route name. |
| `eval-metrics.d3.lab` | 2 | Four finite answers must calculate Recall@5, Precision@5, reciprocal rank, and binary nDCG@5 from q-076’s actual labeled ranking. | Keep. This is a substantive calculation with a bounded, reviewed answer key. |
| `eval-metrics.d4.lab` | 1 | The trace exercise requires selecting the returned q-026 source, but the optional hint says the combined route misses and directs the player to “vector-only.” | **Answer leakage:** remove the route-specific hint. Ask the learner to compare returned evidence and choose the source after inspecting both results. |
| `eval-metrics.d5.lab` | 1 | Two independent system controls must pass average retrieval, every-query evidence, and every-query claim-support goals; no claim/source response is graded. | **Capstone gap:** add a claim/source task for each saved answer or another explicit evidence decision. The per-query matrix alone cannot establish that the learner checked either release gate. |

## World 9 · Faithfulness

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `faithfulness.d1.lab` | 2 | Claim tasks compare actual supplied context, verified claim labels, and source anchors for q-025. | Keep. The live retrieval preview is not accepted as answer context. |
| `faithfulness.d2.lab` | 2 | Claim-label and citation-source tasks compare both q-027 answers against their exact supplied text. | Keep. Unavailable citation coverage remains unavailable for the closed-book answer. |
| `faithfulness.d3.lab` | 2 | Claim tasks check that a stale q-031 source supports its recorded claim without claiming that the claim is current. | Keep. This directly tests the support/correctness distinction with actual text. |
| `faithfulness.d4.lab` | 2 | Claim-label/source tasks require auditing q-027’s verified annotations; no judge call is implied. | Keep the evidence response. Review for repetition with d2: both reuse q-027’s answer pair, so ensure d4’s judge-audit altitude adds a distinct decision rather than repeating the same support check. |
| `faithfulness.d5.lab` | 2 | A finite stance task requires choosing whether q-096’s exact no-source response answers or declines. | **Capstone gap:** this is one refusal case, not a tested tradeoff, multi-query investigation, or counterexample paired with a richer evidence decision. Add a real answerable/no-source contrast and ask when the available evidence supports each action. |

## World 10 · Context engineering

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `context-eng.d1.lab` | 1 | Compare the exact q-075 inputs of two saved answers; the live preview is visibly separate. | Keep as a first context contrast. |
| `context-eng.d2.lab` | 2 | The order exercise requires choosing an actual permutation that puts the q-080 labeled passage in the required position. | Keep. The reveal correctly limits the result to passage position, not model behavior. |
| `context-eng.d3.lab` | 1 | Choose 8/32/128 tokens; included evidence grows with budget and the only goal is to keep one anchor. | **Advanced gap:** add a real upper budget/cost constraint or require identifying the exact trimmed anchor. The current winning setting is the largest budget. |
| `context-eng.d4.lab` | 2 | The order exercise requires selecting among three exact q-075 recorded inputs by source rank; claim evidence is inspectable. | Keep. The answer texts all state the supported date, and the reveal explicitly rejects a causal quality claim. |
| `context-eng.d5.lab` | 2 | Test ordering and duplicate-ID handling on exact q-025 chunks under a fixed budget; repeat-first/retain-repeats loses the anchor while duplicate collapse repairs it, and source-first is a counterexample where both policies work. | **Capstone gap:** add an explicit decision task asking which exact chunk/anchor survived and whether dedup mattered in each arrangement. Current `tune` controls can Ship on the count alone. |

## World 11 · Agentic RAG

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `agentic-rag.d1.lab` | 2 | Replay the saved plan and inspect the actual executed result sets/citations; this is explicitly a replay, not autonomous planning. | Keep. The artifact and provenance limit are clear. |
| `agentic-rag.d2.lab` | 2 | Trace response checks whether the two executed searches returned the labeled sources for q-075. | Keep. The replay is not presented as adaptive model reasoning. |
| `agentic-rag.d3.lab` | 2 | Choose stop/retrieve-again, then identify the exact “next payout cycle” source returned by the first call and the cited second result. | Keep. This is an actual dependent-call evidence decision; its added work is visible, though not a serving-latency estimate. |
| `agentic-rag.d4.lab` | 2 | Compare a fixed second search with stop; the trace exercise checks the actual returned text and explicitly labeled-source inventory. | Keep with the stated limit: no gold label is not proof the feature does not exist. The task is a stop-rule decision, not a feature-absence verdict. |
| `agentic-rag.d5.lab` | 3 | For three queries, every-query gates check call count, citations, and faithfulness; explicit trace and claim-source tasks require inspecting each query’s actual results. | Keep. Multi-query evidence decisions are required and provenance says the plan was proposed after both documents were visible. |

## World 12 · Production

| Lab | Score | Required response and evidence | Finding and actionable change |
| --- | ---: | --- | --- |
| `production.d1.lab` | 2 | The release-review task compares exact baseline/candidate claim failures and requires roll back or keep the small trial; it rejects unsupported expansion. | Keep. The action is tied to the two recorded samples and clearly bounded from live traffic. |
| `production.d2.lab` | 1 | Compare the actual q-021 results for before/after version-3 source subsets. | Keep as an early binary source-snapshot contrast; version metadata and gold anchor are visible. |
| `production.d3.lab` | 1 | Toggle public/restricted role; the q-090 source is available only to the restricted role, and the goal alone makes that option obvious. | **Advanced gap:** require an explicit authorization/evidence decision for both roles (which source may reach generation, and which must remain excluded), not just a green recall meter. |
| `production.d4.lab` | 2 | Meet three goals together: preserve the q-021 anchor, stay under an estimated cost cap, and reuse an exact scoped cache key; 256-token trimming can lose needed evidence. | Keep. The choices test a real context/cost/cache tradeoff. Keep estimated cost and measured replay hits separately labeled. |
| `production.d5.lab` | 3 | Claim-label and source-anchor tasks inspect the exact q-095 injected-ticket answer; the selected answer is a real recorded example that quotes untrusted text as data. | Keep. This is an artifact-backed counterexample with an explicit evidence decision; state that one output does not establish general injection resistance. |

## Acceptance gaps

All 60 labs have a row: 26 score 1, 30 score 2, and 4 score 3. Of the 24
depth-3/4 labs, 9 remain below the required score of 2. Of the 12 capstones, 8
remain below the required score of 3. The catalog therefore does not meet the
fixed 9/10 decision threshold yet.

On this review, the strongest interactions are the labs whose graders require
source, claim, rank, trace, order, or calculation evidence. The remaining
advanced gaps are the monotonic tune-only labs `rag-basics.d4`, `chunking.d3`,
`embeddings.d5`, `vector-search.d3`, `vector-search.d5`, `hybrid-rrf.d3`,
`hybrid-rrf.d5`, `reranking.d3`, `context-eng.d3`, and `production.d3`; the
route-only or answer-leaking labs `hybrid-rrf.d4` and `eval-metrics.d4`; and the
capstones `rag-basics.d5`, `chunking.d5`, `eval-metrics.d5`,
`faithfulness.d5`, and `context-eng.d5`. These rows need the specific evidence
actions recorded above before the catalog can earn the 9/10 decision target.

No transfer claim follows from these scores. An independent learner assessment
would be needed to measure whether the evidence decisions transfer to unfamiliar
corpora or queries.

## Repairs after this review

The rows above preserve the review baseline; they are not a final rescore.
The following repairs have evaluator/checker evidence and need inclusion in
the final catalog acceptance review:

- Chunking d3 now requires identifying exact returned payment evidence, including
  acknowledging a missing labeled passage. D5 requires a table-row source choice
  on every query, including the Brazil counterexample.
- Embeddings d5 requires an exact returned source decision for all seven code
  queries. Switching to the passing route alone cannot Ship.
- Vector search d3/d5 constrain actual candidate scoring work alongside neighbor
  recovery. D5 passes at three groups/55 candidates; all eight recover more
  neighbors but exceed the 60-candidate allowance. The causal view shows the
  actual selected groups and exact-reference misses; keyboard/mobile coverage
  verifies the live gate.
- Vector search d2 now requires distinguishing compared vectors from kept
  results. Its live causal view shows 155 compared vectors at both one and five
  retained results; the required response checks that top-k does not create an
  index shortcut. Evaluator and browser coverage verify this distinction.
- Hybrid d3 now tests q-001 and q-026 together. A 25% vector share misses
  eligibility; 100% misses the exact code; 75% covers both. Goals apply to every
  query, so the selected tab cannot hide the other failure.
- Reranking d4 requires interpreting the first needed passage's before/after
  position: unchanged for q-002 and improved for q-010. D5 rejects depth 10's
  twenty pairs while depth 5 meets both rank goals within ten pairs.
- Context engineering d3 now measures actual included whitespace tokens.
  Eight tokens cut the anchor, 32 preserve it within the 40-token allowance,
  and 128 exceed that allowance. The lesson distinguishes this local count from
  a provider tokenizer.
- Evaluation d4's hint no longer names the winning retrieval route.

The subsequent pass also repaired these baseline gaps:

- RAG d4 now has a 600-whitespace-token allowance: 128 misses coverage, 512
  retains the evidence and 1024 exceeds the allowance. Its lesson distinguishes
  this local count from provider tokenization.
- RAG d5 and Faithfulness d5 require comparing the recorded roadmap refusal
  with a separate source-backed answer and its own exact input passages.
  Selecting the refusal alone cannot complete either capstone.
- Hybrid d4 requires diagnosing actual keyword/vector/fused ranks 118/1/23
  at k=60 versus fused rank 2 at k=1. It distinguishes the fused cutoff from
  component absence; no empty component list is invented.
- Hybrid d5 requires a source decision on all three queries. Evaluation d5
  requires claim-label/source responses for each recording, alongside its gates.
- Reranking d3 now requires the actual returned evidence after changing depth.
- Production d3 grades public/restricted access decisions from metadata and
  actual returned-source presence. Caller roles are simulated cases, not a
  recommendation to grant unauthorized users a different role.
- Context d5 requires the fully retained anchor and an actual deduplication
  comparison across both arrangements. Repeated-first and needed-source-first
  cases keep separate response caches.

These repairs have targeted evaluator/browser evidence. The rows above remain
historical; the linked current all-catalog rescore supersedes these scores. Final requirement acceptance and verification remain separate gates. No learner-gain claim follows.
