# Lab pacing and progression review

Historical review snapshot. Current all-60 counts and dispositions are in [lab-current-load.md](lab-current-load.md) and [lab-current-quality-review.md](lab-current-quality-review.md).
Reviewed 2026-10-02 against the evidence-backed-labs plan and the fixed lab-quality rubric. This is an authored-content and browser-path review, not a learner study or a claim about time-to-complete.

## Review method and load measures

I traced all 60 first-clear paths. In buildPlaySteps the authored order is two teach panels, one lab, one scenario, then two quiz questions. LearnRunner opens the lab after the panels; a first exposure has a short lab introduction before its controls. Scenario and quiz options are selected and submitted separately. Thus each first-clear path has two required teach advances, a lab, one scenario submission, and two quiz submissions. Lab control choices, query-tab inspection, and evidence tasks add to that base. The first quiz pair below is the first attempt, not every later quiz rotation.

The copy count is whitespace-delimited words in the two panel titles plus bodies; captions, source names, and URLs are excluded. The range is 60–131 words per level (median 97.5, mean 100.15); 14 levels are at or below 90 words and 17 are above 110. These counts describe authored reading only. They are not a reading-time estimate.

Lab notation: Q is the number of query tabs. C lists each control and its authored choice count. E is the number of additional specialist evidence tasks per query / the greatest total across all query tabs for one setting, from the finite lab exercise. E=0 does not mean “no lab action”: control choices and, for the calculation lab, four computed answers remain. Query tabs and option counts are load indicators, not measured duration.

The stage check asks whether panels teach the idea before controls, the lab exposes its mechanism, the scenario applies a contextual decision, and the first quizzes check that level’s concept. I treated complementary teaching, evidence inspection, and theory assessment as valid when the complete first-clear path covers the idea; I did not require every new term to be a lab control.

## All 60 first-clear rows

### World 1 — RAG basics

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 1.1 / 72 | RAG joins lookup → retrieve before generation | tune; Q1; C queryMode[2]; E0 | S: answer invents a return rule → Q1 retrieve before generation; Q2 why retrieve for changing facts |
| 1.2 / 73 | Select relevant sources → more text can add noise | tune; Q1; C topK[2]; E0 | S: one relevant passage among noise → Q1 why select passages; Q2 noise risk |
| 1.3 / 85 | Two failures → separate retrieval and support measures | claimHunt; Q1; C topK[2], queryMode[3]; E2/2 | S: relevant source is missing → Q1 Recall@k; Q2 Faithfulness |
| 1.4 / 123 | Trim evidence and cite → track wait and cost | tune; Q1; C contextBudget[3]; E0 | S: first-token wait exceeds target → Q1 time-to-first-token; Q2 test long input context |
| 1.5 / 124 | Cite or abstain → choose index, tuning, or long context | tune; Q1; C queryMode[2]; E0 | S: vendor says long context replaces retrieval → Q1 fine-tuning fit; Q2 recurring long-context cost |

### World 2 — Chunking

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 2.1 / 85 | Split sources → a chunk must stand alone | tune; Q1; C chunkPreset[2]; E0 | S: whole policy mixes travel rule → Q1 why split; Q2 whole-handbook risk |
| 2.2 / 82 | Cut on complete thoughts → cold-read each chunk | trace; Q1; C chunkPreset[2]; E1/1 | S: chunk ends before refund window → Q1 main risk; Q2 stronger prose cut |
| 2.3 / 96 | Size trades focus for context → tune on known questions | trace; Q1; C chunkPreset[2]; E2/2 | S: handbook stored as one chunk → Q1 size tradeoff; Q2 fix mixed-policy chunk |
| 2.4 / 108 | Overlap retains a boundary fact → measure overlap | tune; Q1; C chunkPreset[2], overlap[2]; E0 | S: rule and exception split at paragraph cut → Q1 why overlap; Q2 starting point |
| 2.5 / 117 | Keep headings and table labels → start with a baseline | trace; Q3; C chunkPreset[2]; E1/3 | S: “It covers 14 days” lacks policy identity → Q1 metadata for structured chunks; Q2 preserve table rows |

### World 3 — Embeddings

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 3.1 / 94 | Meaning can match different wording → paraphrases share meaning | tune; Q1; C retriever[2]; E0 | S: keyword search misses a paraphrase → Q1 related meanings in embeddings; Q2 what embeddings add |
| 3.2 / 124 | Use one embedding model → rebuild after a change | tune; Q3; C embeddingVariant[2]; E0 | S: queries and index use separate models → Q1 handling separate models; Q2 compatible setup |
| 3.3 / 96 | Direction vs magnitude → cosine compares direction | trace; Q1; C retriever[2]; E2/2 | S: Euclidean distance favors magnitude → Q1 what a vector is; Q2 what cosine compares |
| 3.4 / 116 | Dimensions add storage and compute → choose with evidence | tune; Q1; C embeddingVariant[3]; E0 | S: output size costs more after quality plateaus → Q1 dimension; Q2 doubling dimension cost |
| 3.5 / 113 | Keep model versions aligned → evaluate on your workload | trace; Q7; C retriever[2]; E1/7 | S: public benchmark misses corpus fit → Q1 benchmark use; Q2 strongest corpus-fit evidence. **Copy precision:** this path compares the fixed shipped vector route with keyword search; make that baseline explicit and keep the paragraph centered on workload evaluation. The current panel also names domain adaptation and pairwise training, while this lab neither changes nor compares embedding models. Clarifying the scope does not require collecting a new model set. |

### World 4 — Vector search

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 4.1 / 98 | Find nearby chunks → name nearest neighbors | tune; Q1; C topK[2]; E0 | S: different wording, same evidence → Q1 nearest-neighbor ranking; Q2 why vector distance |
| 4.2 / 84 | Full scan checks every vector → organize candidate search | trace; Q1; C topK[2]; E1/1 | S: millions of vectors are all scored → Q1 index purpose; Q2 scan scaling. The added task and causal view ask which vectors were compared; they make the flat-scan work visible even when topK changes. |
| 4.3 / 95 | Shortcuts can miss neighbors → measure approximate search | tune; Q1; C ivfProbes[3]; E0 | S: exact search exceeds wait budget → Q1 approximate-search tradeoff; Q2 exact-scan scaling |
| 4.4 / 91 | Filter by metadata → post-topK filtering can starve results | tune; Q1; C docType[2], filterTiming[2], topK[2]; E0 | S: wrong product line returned → Q1 hard metadata rules; Q2 post-filter effects |
| 4.5 / 103 | Name HNSW and IVF → choose from measured constraints | tune; Q1; C ivfProbes[5]; E0 | S: 20 million vectors, RAM and wait constraints → Q1 HNSW structure; Q2 IVF grouping |

### World 5 — Hybrid search and RRF

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 5.1 / 85 | Two searches find different evidence → combine lists | tune; Q2; C retriever[3]; E0 | S: exact part code is missed → Q1 code signal; Q2 paraphrase retrieval |
| 5.2 / 112 | Raw scores have different scales → reciprocal rank fusion | tune; Q1; C rrfK[3]; E0 | S: raw score scale dominates → Q1 why not add raw scores; Q2 what RRF combines |
| 5.3 / 93 | Weight lists for your queries → name the keyword ranker | tune; Q2; C alpha[3]; E0 | S: equal weights bury paraphrase evidence → Q1 BM25 contribution; Q2 weighted RRF |
| 5.4 / 103 | Diagnose faulty fusion → measure extra search work | tune; Q1; C rrfK[3]; E0 | S: timeout list gets artificial first-place ranks → Q1 empty-list contribution; Q2 k=0 effect. **Progression defect:** D4 reuses the D2 rrfK control and rank-list comparison on a single query, so the lab does not expose a new D4 mechanism or the stated extra-work tradeoff. The first scenario and quizzes teach empty-list handling and k=0, but the lab remains D2’s rank-constant experiment. Replace the repeat with an evidence task grounded in behavior the engine actually supports; do not fabricate a missing-list result, since the current fusion path ranks the full candidate corpus in both component lists. |
| 5.5 / 85 | Compare methods on your data → tune observed failures | tune; Q3; C retriever[3], alpha[3]; E0 | S: vendor weights underperform → Q1 treat defaults; Q2 comparison before changing weights |

### World 6 — Reranking

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 6.1 / 88 | Reorder retrieved shortlist → cannot recover absent chunk | tune; Q1; C rerank[2]; E0 | S: needed exception ranks 12/40 → Q1 second-pass effect; Q2 what if absent |
| 6.2 / 91 | Separate vectors can miss a distinction → bi-encoder and cross-encoder | tune; Q1; C rerank[2]; E0 | S: causes vs treatment language → Q1 bi-encoder; Q2 cross-encoder |
| 6.3 / 95 | Every candidate needs a score → separate retrieval and generation checks | tune; Q1; C rerank[2], rerankDepth[3]; E0 | S: needed passage ranks 14th → Q1 why retrieve broadly; Q2 Recall@k after reranking |
| 6.4 / 78 | Use the second pass where it helps → count pairs and estimate impact | trace; Q2; C rerank[2]; E2/4 | S: exact ticket lookup gains nothing → Q1 when skip; Q2 where cross-encoder helps |
| 6.5 / 60 | Apply depth across queries → check quality against work limit | tune; Q2; C rerank[2], rerankDepth[4]; E0 | S: 400 candidates exceed scorer budget → Q1 cascade; Q2 why not score all |

### World 7 — Query rewriting

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 7.1 / 106 | Restate query for retrieval → rewrite does not answer | rewrite; Q1; C queryMode[2]; E2/2 | S: punctuation and shorthand bury policy query → Q1 what index searches; Q2 useful rewrite |
| 7.2 / 95 | Search with a hypothetical document → keep probes out of citations | rewrite; Q1; C queryMode[2]; E2/2 | S: “heat pump” vs “vapor-compression” → Q1 what HyDE encodes; Q2 why probe helps |
| 7.3 / 97 | Try multiple query views → measure coverage and support | rewrite; Q1; C queryMode[2]; E1/1 | S: “cheap” rewrite misses “light” laptop → Q1 multi-query; Q2 Recall@k |
| 7.4 / 131 | Resolve follow-ups from history → budget extra work | rewrite; Q1; C historyRewrite[3]; E2/2 | S: dangling “that” needs prior topic → Q1 why follow-up fails; Q2 conversational rewrite |
| 7.5 / 117 | Evaluate retrieval, not prose style → keep identifiers and use held-out cases | rewrite; Q3; C queryMode[2]; E2/5 | S: fluent rewrite loses relevant documents → Q1 ship only after retrieval improves; Q2 what a rewrite adds if no new chunks |

### World 8 — Evaluation metrics

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 8.1 / 105 | Check retrieval and answer support → one score hides failure | claimHunt; Q1; C queryMode[2]; E4/4 | S: one score hides a miss and unsupported claim → Q1 why separate; Q2 fixed expected results |
| 8.2 / 95 | Label questions and evidence → keep a reviewed gold set | trace; Q1; C retriever[3]; E2/2 | S: engineers cannot replay same questions → Q1 gold set; Q2 why fixed |
| 8.3 / 116 | Count relevant results → account for rank position | compute; Q1; C recallGuess[3], precisionGuess[3], mrrGuess[3], ndcgGuess[3]; E0 | S: retrieval changed without replay → Q1 offline evaluation; Q2 Recall@k. **Load peak:** this is four calculations on one ranked list in one lab screen, followed by the normal scenario and quiz pair. The formulas are taught and two hints provide calculation cues, so this is an altitude-appropriate but unusually dense D3 path; make the hint/working sequence visible before the four answer controls. |
| 8.4 / 99 | Watch unfamiliar live requests → track production time and cost | trace; Q1; C retriever[2]; E1/1 | S: gold set green, reports rise on a new product → Q1 online signals; Q2 same green-set/new-product action. **Repeat:** first-attempt q2 restates s1’s case and review action; replace one with the next step of verifying and labeling a sampled trace. |
| 8.5 / 105 | Set separate release gates → canary and keep rollback | tune; Q2; C retriever[2], queryMode[2]; E0 | S: Recall@k gate fails before release → Q1 release gate; Q2 why separate thresholds |

### World 9 — Faithfulness

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 9.1 / 92 | Check every factual claim → support differs from relevance | claimHunt; Q1; C queryMode[2]; E4/4 | S: answer invents 14-day courtesy credit → Q1 allowed details; Q2 what if no rule |
| 9.2 / 97 | Citation must support claim → match each claim to evidence | claimHunt; Q1; C queryMode[2]; E4/4 | S: 14-day claim cites 30-day passage → Q1 useful citation; Q2 what conflicting citation shows |
| 9.3 / 130 | Two unsupported-output forms → separate retrieval from claim support | claimHunt; Q1; C queryMode[2]; E4/4 | S: source says 30, answer says 14 → Q1 contradiction; Q2 unsupported claim |
| 9.4 / 115 | Use a judge with source text → budget and check the judge | claimHunt; Q1; C queryMode[2]; E4/4 | S: evaluator approves unsupported details → Q1 judge definition; Q2 required judge-prompt input. The lab audits stored claim labels rather than running a judge; this is a complementary artifact audit, while the first scenario and quizzes apply the judge concept. |
| 9.5 / 86 | Stop when evidence is missing → layer answer-time checks | claimHunt; Q1; C queryMode[2]; E1/1 | S: judge score high but citations absent → Q1 answer-time guard; Q2 missing source response |

### World 10 — Context engineering

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 10.1 / 88 | Select context for the answer → choose what enters prompt | tune; Q1; C queryMode[2]; E0 | S: retrieved exception not in answer input → Q1 needed prompt context; Q2 unrelated chunks |
| 10.2 / 97 | Position changes use → name lost in the middle | order; Q1; C contextOrder[2]; E1/1 | S: exception present but answer misses it → Q1 lost-in-middle; Q2 first inspect position |
| 10.3 / 101 | Fit evidence within budget → measure failure points | tune; Q1; C contextBudget[3]; E0 | S: prompt assembly drops exception → Q1 token budget; Q2 assembly vs retrieval |
| 10.4 / 89 | Order evidence deliberately → measure time and token cost | order; Q1; C contextOrder[3], queryMode[2]; E1/1 | S: exception position yields unsupported answer → Q1 why order matters; Q2 low-cost first test |
| 10.5 / 98 | Write a context policy → protect evidence during trimming | tune; Q1; C contextAssembly[2], dedupPolicy[2]; E0 | S: inconsistent policy can remove evidence → Q1 context policy; Q2 trim priority. **Small coverage gap:** the second panel introduces MMR as a distinction from exact deduplication, but no first-attempt scenario or quiz asks about novelty; the lab and reveal explicitly do not measure MMR. Either keep MMR as optional context or use one existing assessment prompt to check novelty vs duplicate IDs; no new lab control is required. |

### World 11 — Agentic RAG

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 11.1 / 109 | Retrieve, check, retrieve again → give each call a purpose | trace; Q1; C queryMode[2]; E2/2 | S: fee answer ships after a retrieval miss → Q1 evidence-check sequence; Q2 next step after a miss |
| 11.2 / 121 | Specify next search → plan then act | trace; Q1; C queryMode[2]; E2/2 | S: broad refund search is repeated → Q1 plan-then-act; Q2 why repeat is weak |
| 11.3 / 98 | Some questions need dependent searches → check both hops and answer | trace; Q1; C traceAction[2]; E1/1 | S: need studio name, then studio owner → Q1 multi-hop; Q2 next search after studio name |
| 11.4 / 95 | Define when loop stops → count call cost | trace; Q1; C traceAction[2]; E1/1 | S: six-call cap, owner remains unknown → Q1 stop rule; Q2 same cap/no-owner decision. **Repeat:** first-attempt q2 restates s1’s decision; replace it with a distinct stopping condition or evidence-gap report. |
| 11.5 / 91 | Evaluate path and answer → compare traces on same task | trace; Q3; C queryMode[2]; E4/12 | S: grounded answer follows four useless calls → Q1 what agent evaluation reviews; Q2 how to score wasted calls. This is the largest evidence-action load: up to 12 task choices across three query tabs, plus the standard scenario and quiz pair. It fits the level-5 multi-query objective, but is the clearest high-altitude load ceiling. |

### World 12 — Production

| Level / panel words | Teach panels | Lab load | Scenario → first quiz pair |
|---|---|---|---|
| 12.1 / 116 | Release with evidence and rollback → name canary | trace; Q1; C queryMode[2]; E1/1 | S: passing replay, proposed full rollout → Q1 canary purpose; Q2 why one demo is weak |
| 12.2 / 115 | Supported answers can be stale → set freshness target | tune; Q1; C indexSnapshot[2]; E0 | S: yesterday’s price after catalog change → Q1 freshness SLA; Q2 grounded but stale |
| 12.3 / 105 | Apply access during retrieval → measure inside allowed set | tune; Q1; C aclRole[2]; E0 | S: finance document reaches unauthorized caller → Q1 ACL filter; Q2 why prompt cannot undo access |
| 12.4 / 117 | Control cost without dropping safeguards → cache valid matches | tune; Q1; C contextBudget[3], cachePolicy[2]; E0 | S: cost doubled after duplicate calls and judging → Q1 cost budget; Q2 why not drop ACL |
| 12.5 / 114 | Treat retrieved instructions as data → incident playbook | claimHunt; Q1; C queryMode[2]; E2/2 | S: freshness incident has no owner → Q1 playbook contents; Q2 same owner/restore response. The lab separately inspects the saved injected-ticket answer, integrating the new injection concept with incident response. **Repeat:** replace q2’s repeated freshness decision with a different playbook step. |

## Findings and disposition

**Fix before acceptance — hybrid-rrf D4 lab repetition.** D2 and D4 both use the same three rrfK choices and one-query rank-list comparison; D2’s target is payment evidence and D4’s target is creator eligibility. D4’s panels add missing-list handling and extra search work, but the lab still retunes k and does not expose that new idea or a measured work tradeoff. The D4 scenario and quizzes do cover empty-list behavior, k=0, and production impact. Change the lab/lesson framing so the required mechanism is new at D4 and supported by the actual engine. Do not create a fake empty component list: the current RRF implementation ranks the full corpus in both component lists.

**Clarify scope — embeddings D5.** The stage is coherent as “evaluate a retrieval route on your workload,” but the current “evaluate candidates” copy can imply a model-candidate comparison. The actual lab keeps the shipped vector model fixed and compares its dense route with keyword search on seven exact-code queries. Say so in the panel/brief, and remove or move domain-adaptation and pairwise-training details that this lab and its first scenario/quizzes do not use. This calls for precise framing, not a new embedding-model collection.

**Close one unassessed aside — context-eng D5.** The context-policy idea is well covered across the lab, scenarios, and quizzes. The separate MMR novelty idea appears in the second teach panel but not in any scenario or quiz; the lab explicitly says it does not measure MMR. Make the MMR sentence optional/reference copy, or replace one assessment prompt with a novelty-vs-exact-duplicate distinction. The rubric does not require a new MMR lab control.

**Remove exact first-visit repeats.** Three q2 items repeat the same scenario decision with nearly identical facts and intended action: eval-metrics D4 s1/q2, agentic-rag D4 s1/q2, and production D5 s1/q2. Retain the scenario application and use q2 to test the next reasoning step or a distinct incident.

**Pacing peaks, not stopwatch claims.** No D1–D2 level showed a required-action count that clearly exceeds its taught altitude: most have one query and one control; the more involved D2 chunking path has one evidence source task. The strongest D3 load peak is eval-metrics D3: four metric calculations from one ranking, with four simultaneous 3-option answer controls. Its two panels define all four, and hints describe the calculations; show those hints or worked steps before the answer controls. The strongest D5 peaks are seven source checks in embeddings D5 and up to 12 trace tasks in agentic-rag D5. Both are tied directly to the required held-out/workload and multi-query objectives. Keep the counts visible in product QA; no learner-time estimate follows from them.

**World 1 locks respected.** D4’s trim/cite panel and wait/cost panel intentionally span the locked pattern; its lab checks included evidence while scenario/quizzes assess wait. D5’s cite-or-abstain then index/tuning/long-context sequence is likewise the accepted pattern. Neither is flagged solely for naming several related terms.

**Teach-first and visual path.** All 60 levels have two authored panels and an authored lab; buildPlaySteps places those panels before the lab, then the scenario and quiz pair. LearnRunner returns no visual for explicit visual: none; there is no fallback to the full pipeline widget. Explicit none panels in chunking and embeddings therefore remain blank as intended.

**Browser walkthrough evidence.** A complete-level Playwright walkthrough sampled all six lab families (tune, trace, claimHunt, rewrite, compute, order) at 390px with reduced motion, inspected result feedback, and used keyboard selection for scenario and the first quiz; all six reached reflection at 100%. It exposed a reflection-only width overflow after required actions had completed: the quiz-summary flex rows forced a 556px min-content width. The root repair changed those rows to a one-column grid with min-width handling. Root reports the keyboard-only World 1 path now passes at 390px with reduced motion. Existing browser regression coverage includes tests/e2e/lab-benchmark.spec.ts, tests/e2e/multi-query-investigation.spec.ts, tests/e2e/param-lab.spec.ts, and tests/e2e/a11y.spec.ts; this authored review does not claim a full 60-level browser run.

## Subsequent repairs awaiting final acceptance

The table above preserves the original walkthrough snapshot. Current panel
titles/bodies total 60–136 words per level (median 97.5; mean 100.5). Current
families are 22 tuning, 20 tracing, 10 claim-checking, five rewriting, one
calculation and two ordering labs. Added evidence tasks require a refreshed
all-level action-load table before acceptance.

Hybrid D4 now teaches and grades component presence versus the fused cutoff
using real ranks. Embeddings D5 explicitly compares the fixed embedding model
with keyword search. Context D5's second quiz checks MMR novelty versus exact-ID
deduplication. Evaluation D4, Agentic D4 and Production D5 second quizzes check
different reasoning steps instead of repeating their first scenarios.

The calculation ranking, relevance labels and nDCG working formula already
appear before the four answer controls; no relocation is necessary. The seven
embedding source checks and up to twelve agent trace responses remain deliberate
capstone loads, not evidence of a three-minute completion time.

tests/e2e/lab-complete-level.spec.ts checks each family at desktop and mobile
with result inspection and keyboard actions. Its first run exposed Enter on a
result disclosure advancing the lesson after Ship. LearnRunner now excludes
native summary/link activation from that lab shortcut. All twelve paths passed
in the stable full 114-test browser run. Mobile result screenshots were inspected
for readable text, focus rings and overflow. The context screenshot exposed a
fully retained passage printed twice; the view now shows a short retention
confirmation instead, preserving exact included text for trimmed passages.
The new assertion failed on both desktop/mobile before the repair; all twelve
paths passed afterward and the mobile screenshot confirmed the shorter layout.
The all-level load refresh and current catalog rescore are now recorded in the linked current reviews. Final requirement acceptance and verification remain separate gates.

## Evidence files

The level sequence is in src/game/engine/play-steps.ts; lesson panels are in src/content/lessons.ts; scenarios and quizzes are in src/content/worlds/*.json; lab controls and goals are in src/content/labs/worlds/*.ts; lab task construction is in src/game/engine/labs/exercises.ts; visual and reflection rendering is in src/screens/LearnRunner.tsx and src/design/widgets/RealParamLab.tsx.
