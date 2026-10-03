# Ten introductory labs — implementation contract

This records the agreed implementation scope after the binary-lab discussion
and completed grilling. All ten ship together. The previous all-60 acceptance
is historical evidence for that earlier scope, not acceptance of this revision.

| Lab | Activity | Required change |
| --- | --- | --- |
| W1 D1 · `rag-basics.d1.lab` | Guided demonstration | Inspect actual q-001 no-context and source-supplied recordings in two steps. Connect the exact source sentence to the recorded answer. Completion means participation, not a correct configuration or mastery. |
| W1 D2 · `rag-basics.d2.lab` | Evidence practice | Compare q-025 one/eight results. Identify eligible paid-subscription and attribution evidence, then distinguish useful coverage from unrelated volume. Do not require the absent 55% passage. |
| W2 D1 · `chunking.d1.lab` | Evidence practice | Compare actual q-120 128/256 cuts. Identify the complete confirmation-link expiry sentence and interpret the missing subject in the shorter fragment. Avoid teaching that larger always wins. |
| W3 D1 · `embeddings.d1.lab` | Evidence practice | Compare q-025 keyword/dense results, select the eligible paid-subscriptions passage and interpret how different wording can match. Similarity is not proof of answer support. |
| W3 D2 · `embeddings.d2.lab` | Evidence practice | Diagnose the q-026/q-027 coordinate-shift misses and inspect q-079 as the still-retrieved counterexample. Interpret shared coordinates rather than equal dimensions. This is not a second trained model. |
| W4 D1 · `vector-search.d1.lab` | Evidence practice | Find actual q-031 account-recovery instructions among phone-change results. Interpret why the closest result alone does not establish an answer. |
| W6 D1 · `reranking.d1.lab` | Guided demonstration | Track the same q-010 POST-endpoint passage before and after reranking. Show actual rank displacement within the existing candidate set; do not imply recovery of absent sources. |
| W6 D2 · `reranking.d2.lab` | Evidence practice | Identify q-009 eight-retry/24-hour evidence among acknowledgement, signature and payload passages. Interpret query-passage matching using clearly labeled precomputed scores. |
| W10 D1 · `context-eng.d1.lab` | Evidence practice | Identify eligibility and schedule sources in q-075's saved answer input. Distinguish that input from the live search preview. Selections do not regenerate answers. |
| W12 D2 · `production.d2.lab` | Evidence practice | Compare q-021 version-3 $25 with version-2 $50. Interpret that source support can coexist with stale policy. These are constructed source subsets, not observed ingestion delays. |

## Interaction contract

- Demonstrations have baseline and changed steps. Continue requires both actual
  artifacts to render successfully. Show “Demonstration complete”; keep the
  original control as optional exploration. Scenario/quizzes check understanding.
- Practices lead with short exact excerpts; full text and provenance stay in
  disclosures. Each decision offers three plausible options, with explicit
  absence where the current setup genuinely lacks the needed passage.
- Practices require an evidence decision plus interpretation; where two sources
  are needed, both are required. W3 D2 also requires its counterexample.
- Choices start empty. Check decision becomes available when all required
  responses across all queries are selected, including wrong responses. One
  final check grades the complete query suite.
- Live system results remain immediate. Ship requires system goals plus a
  correct explicit check. Any control, query, record or response change
  invalidates the checked snapshot. A stale check cannot unlock Ship.
- Wrong checks explain the evidence mismatch without naming the accepted
  option. Show correction explicitly reveals accepted excerpts and reasoning.
  Retry is unlimited; correction still requires a new correct check.
- Before checking, do not label accepted sources or expose source titles in
  answer options or excerpt headings. Reading the excerpt must be necessary.
  Full titles and metadata remain available inside provenance disclosures.
  Live system pass/fail goals remain visible with an explicit distinction from
  learner decisions; they cannot identify an accepted practice option or
  unlock Ship without a correct check.
- Optional activityMode preserves existing behavior for the other 50 labs.
  Keep IDs, clears, rewards and saved solutions; replay is fresh and editable.
  No new progress schema, attempt telemetry, NLP grader or runtime generation.

## Acceptance

- [x] Verify every selected artifact and distractor before authored tasks/UI.
- [x] Add the two demonstration and eight practice modes.
- [x] Verify empty/wrong/correct/stale checks through pure grading seams.
- [x] Extend finite reachability with demonstration steps and checked practice
  states, retaining the 1,000-state component bounds and all-60 coverage.
- [x] Walk all ten on desktop/mobile, including wrong answers, correction,
  retry, disclosures, keyboard, reduced motion, reload and replay.
- [x] Regress other 50 labs; run unit/browser suites, content and corpus
  validation, finite checker, lint and build.
- [x] Review answer leakage, teaching altitude, exact provenance and reading
  load. Update acceptance against this scope; do not inherit a 9/10 score.

These authored tasks can improve evidence interpretation requirements. They do
not establish learning transfer or mastery; those need learner assessment.
