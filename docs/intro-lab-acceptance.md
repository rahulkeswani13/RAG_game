# Ten introductory labs — acceptance evidence

Status: implementation and acceptance complete on 2026-10-02. This audit follows
[the agreed contract](intro-lab-implementation.md). It does not inherit the
earlier all-60 editorial scores or claim measured learning gains.

| Requirement | Authoritative evidence | Status |
| --- | --- | --- |
| Exactly two guided demos and eight evidence practices | Lab definitions; intro-activity-checker tests assert the fixed assignment and 50 legacy labs | Verified |
| Actual q-001 recording/context connection | intro-demo tests; browser baseline/changed artifacts and exact shared sentence highlighting | Verified |
| Actual q-010 same-candidate rank displacement | intro-demo tests; rendered POST candidate moves from rank 2 to 1 within the same retrieved set | Verified |
| Eight evidence practices require source decisions and interpretations | intro-practice / intro-record-practice tests against shipped corpus and saved inputs | Verified |
| Two required sources in W1 D2/W10 D1 | Missing/wrong/correct finite responses and browser correction/retry paths; no absent 55% requirement | Verified |
| W3 D2 failure and counterexample | Shifted/aligned q-026/q-027/q-079 tests; five total responses; global query-suite browser check | Verified |
| Explicit checking allows wrong submissions | practice-submission tests; all eight practice browser paths submit a wrong answer | Verified |
| No stale check after changes | Fingerprint and explicit invalidation; W3 D1 response and W3 D2 query/control browser cases | Verified |
| Correction is optional; retry/recheck required | All-eight wrong/reveal/retry paths; accepted quotes hidden before reveal; Ship remains disabled until correct recheck | Verified |
| Excerpts first; full passage/provenance in disclosures | Batched W1 D1/W6 D1/W3 D1/W10 D1 desktop/mobile visual review and final W10 confirmation | Verified |
| Reading required rather than option-title/position shortcuts | Neutral passage labels, varied positions, authored distractors; titles in provenance disclosures only | Reviewed |
| Fail closed for missing artifacts | Demo/practice engine tests; manifest-503 browser case blocks Continue | Verified |
| Finite completion proofs retain all-60 coverage | check-labs: 60 labs, 9 corpus configurations, 3 feed personas; demo visits and blank/unchecked/wrong/stale/correct practice states | Verified |
| Saved clears/rewards/solutions and fresh replay | All-ten reload/replay paths; replay awards +2 XP without replacing saved solutions; demo answer/correct counters unchanged | Verified |
| All ten desktop/mobile; keyboard/reduced motion | Twenty complete intro paths plus keyboard disclosures, keyboard-only playthrough, reduced motion and global-check regressions | Verified |
| Other 50 labs remain usable | Full unit/browser suites and all-60 checker; six legacy family walkthroughs retain real tuning/result inspection | Verified |
| Content/artifact validation, lint and build | Final gates below | Passed |

Final gates: 957 unit tests across 146 files; 137 browser tests across launch,
all-features and case-study-disabled configurations; 12 worlds / 806 content
items with zero validation errors or warnings; corpus truths and all-60 finite
checker; lint; production typecheck/build; whitespace checks. Lint retains six
existing warnings and Vite retains its large-chunk warning.

Two independent reviews covered specification and repository standards. Repairs
removed a Markdown heading from a short excerpt, made W3 D2 explicitly separate
equal output lengths from compatible coordinates, and separated exact correction
quotes from authored rationales. A finite regression checks every introductory
practice control/query for prompts ≤280 and rationales ≤200 characters, while
verifying quoted artifacts against full source text. The D2 wording uses terms
already taught; the term “dimension” remains at its later altitude.

Browser verification also updated old W1 tuning expectations for its new demo
contract and moved legacy tuning result inspection to reranking D5. Test servers
launch Vite directly so concurrent predev hooks do not republish fixtures. All
file-writing validation and builds are serialized outside browser runs.

No progress-schema migration, attempt telemetry, runtime generation, commits,
pushes or merges were introduced. Work remains on codex/evidence-backed-labs.

The new modes are authored learning activities. A correct checked decision on
one saved case is evidence of completing that practice, not proof of mastery,
retention or transfer to unfamiliar engineering problems.
