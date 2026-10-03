# Evidence-backed engineering labs

Agreed October 2, 2026. This plan supersedes the launch timetable for lab
quality work. It preserves the learning, evidence, accessibility, and Git
permissions in AGENTS.md. Nothing authorizes a push or merge to main.

## Outcome

Redesign the 60 labs around observable mechanisms, investigation, and tested
interventions. Keep early comparisons simple and live experimentation
responsive. Improve tuning, claim checking, tracing, calculation, ordering,
and rewriting without turning them into one universal answer form.

No mandatory fresh cases, arbitrary free-text semantic grading, attempt
telemetry, new progress schema, or fixed quota of tuning labs. Preserve IDs,
earned clears, first/repeat rewards, and replay.

## Evidence before UI

Inventory all 12 worlds before finalizing exercises. For each objective:

1. Inspect corpus/queries.json, gold anchors, recordings, and public/data
   embeddings and cross-encoder coverage.
2. Run the real evaluator over candidate configurations. Capture passing
   configurations, plausible failures, counterexamples, and missing data.
3. Add justified queries or documents only where existing evidence cannot
   support the taught mechanism.
4. Rebuild embeddings through scripts/data/embed.ts, then reranker scores
   through scripts/data/rerank.ts where needed, and matching recorded outputs
   where generation behavior is demonstrated. Refresh dependent artifacts and
   manifests through the existing pipeline.
5. Validate consistency and reachability before wiring scored behavior or UI.

New generation/annotation uses the provided Gemini key, at most 15 requests
per minute including retries, one recording script at a time. Never log keys
or use a local generative fallback. Offline embedding and cross-encoder
models do not generate claims or answers.

Signature failures are hypotheses, not required theatrical outcomes. Show
when an intervention helps, where it fails, and what an artifact cannot
prove. A larger chunk need not preserve a table; pre-filtering is not an
exact ANN guarantee; hybrid need not win; HyDE need not fail; middle placement
need not degrade a particular recorded answer. Never stage false results.

## Interactions

| Family | Learner action |
| --- | --- |
| Tuning | Manipulate taught parameters and inspect demonstrated tradeoffs |
| Claim checking | Mark factual claims and connect support to supplied text |
| Tracing | Inspect calls, find missing evidence, execute the next action |
| Calculation | Calculate taught scores from labeled rankings |
| Ordering | Arrange passages or steps and inspect their consequences |
| Rewriting | Choose/assemble finite transformations and inspect retrieval |

System defaults are labeled Current setup. Learner responses start unselected.
Short choices are visible buttons/radios; longer choices can use native
selects. Keep live feedback and goal-gated Ship. Introductory levels do not
gain advanced mechanics merely to avoid binary choices.

Use incident directives where they fit; do not disclose the winning setting.
Labs manipulate and observe; scenarios judge context; quizzes check concepts.
Review complete-level pacing rather than setting one lab duration.

## Benchmark and causal views

The evaluator returns per-query results alongside aggregates. Goal scope is
aggregate (backward-compatible default) or everyQuery (each query passes).
The benchmark matrix displays taught metrics, pass/fail states, provenance,
and the requirement blocking Ship. A row opens that query's detailed results.
Never label an aggregate pass as all queries passing.

Reusable views show exact data: chunk cuts and retained structure; rank
displacement; candidates/filters/reranking/context inclusion; context positions
and truncation; cache keys/versions/hits; source facts enabling dependent calls.
No invented attention heatmaps. Estimated wait/cost stays labeled Estimated.
Precomputed scores and recorded answers are distinct from browser operations.

Extend lab definitions only for necessary finite interactions and goal scope.
Responses are typed, graders pure, accepted alternatives explicit. Special
responses may be saved inside the existing bestConfig primitive contract;
do not add attempt histories or reset prior completion.

## Gates

Verify one representative prototype per family, then apply reviewed patterns
throughout the catalog. Inspect alignment, causality, ambiguity, accessibility,
and complete-level pacing. Keep the original full scope until all 60 have
been reviewed and accepted; prototypes are not the completion boundary.

Extend check-labs.ts rather than replace it: exhaust finite response/control
spaces, ensure defaults fail and solutions exist, validate per-query and
aggregate requirements with the same evaluator as Ship, reject missing
artifacts/no-op controls, and check substantive plausible wrong interventions.
Bound numeric responses and their tolerance. Keep grids below the existing
1,000-combination limit unless a separately verified bound is introduced.

Logic follows failing-test-first at the agreed public seams: lab evaluator,
reachability checker, and browser interaction. Run artifact/content validation,
reachability, unit tests, browser tests, lint, and build. Browser coverage must
include live updates, benchmarks, specialized actions, causal views, Ship
gating, keyboard/mobile/reduced motion, replay, and saved progress.

## Content scorecard

Editorial judgments, not measured learner gains. Targets require reviewing
the completed catalog. Transfer remains unverified without independent
assessment; no fresh-case requirement is implied.

| Metric | Before /10 | Target /10 | Final editorial review |
| --- | --- | --- | --- |
| Topic coverage | 8 | 9 | 9 |
| Accuracy/evidence honesty | 8 | 9 | 9 |
| Teach before challenge | 8 | 9 | 9 |
| Progression | 7 | 9 | 9 |
| Meaningful decisions | 3 | 9 | 9 |
| Assessment validity | 4 | 8 | 8 |
| Transfer | 4 | Unverified | Unverified |
| Corrective explanations | 7 | 9 | 9 |

Final basis and limits: [lab-final-acceptance.md](lab-final-acceptance.md),
[current all-60 review](lab-current-quality-review.md) and
[current reading/action counts](lab-current-load.md).

## Execution checklist

- [x] All-world baseline evidence inventory and evaluated contrasts/counterexamples (docs/lab-evidence-inventory.md; 60 labs, 246 original grid points). Missing evidence is identified, not assumed repaired.
- [x] Missing artifact repairs, with reproducible builds and honest provenance.
- [x] Per-query evaluation, explicit scopes, live benchmark matrix.
- [x] Six family prototypes with substantive finite interactions.
- [x] Reusable causal views grounded in exact inputs/outputs.
- [x] All 60 labs reviewed/revised with necessary teaching alignment.
- [x] Exhaustive finite reachability and negative-case coverage.
- [x] Browser/keyboard/mobile/reduced-motion/progress verification.
- [x] Final quality acceptance and full verification under docs/lab-quality-rubric.md. docs/lab-final-acceptance.md records the requirement audit, all-60 rescore and refreshed load review. Progression and meaningful decisions meet the 9/10 editorial targets. Verified 933 unit tests, 114 browser tests, all-60 reachability, content/artifacts, lint and build. Transfer remains unverified.

Changes remain uncommitted unless explicitly requested. Tracking issues and
focused PRs require authorization for the corresponding external/Git writes.
