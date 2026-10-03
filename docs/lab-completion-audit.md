# Evidence-backed labs: implementation baseline audit

Historical baseline. Current acceptance and scores are in
[lab-final-acceptance.md](lab-final-acceptance.md).

October 2, 2026. Work is on `codex/evidence-backed-labs`, based on merged
PR 32. Changes remain uncommitted. This audit covers the lab redesign in
`docs/evidence-backed-labs.md`; unfinished launch work remains separate.

This is the first implementation audit, not final acceptance. The later
`lab-quality-rubric.md` and `lab-decision-review.md` identify unresolved quality
requirements. The goal and final plan checkbox remain open until those
requirements are resolved and the current catalog is rescored.

## Requirement evidence

| Requirement | Implementation and review evidence |
| --- | --- |
| Inventory before UI | `lab-evidence-inventory.md` records all 60 original labs, 246 control configurations, actual contrasts and counterexamples across all 12 worlds. |
| Repair evidence gaps | A genuine q-032 grounded recording and reviewed claim repair; reproducible coordinate compatibility/projection experiments; real follow-up searches and exact-ID deduplication cases. See `embedding-experiments.md` and `lab-context-operations.md`. |
| Per-query benchmarks | `evaluate.ts` returns per-query and aggregate results. `LabBenchmark.tsx` labels scope, provenance and blockers. `benchmark.test.ts` covers an average hiding an individual failure. |
| Six distinct families | Live tuning; claim label/source inspection; actual-call tracing; empty calculation responses; finite passage arrangements; finite rewrite interventions with retrieved source inspection. `lab-exercise-contracts.md` defines grading and its limits. |
| Actual causality | `LabCausality.tsx` shows neighboring chunks, original/returned ranks, eligible/returned counts, exact retained text and omitted suffixes, context placement and recorded release samples. `LabContextOperations.tsx` exposes the actual follow-up input and constructed duplicate context. |
| All 60 reviewed | `lab-worlds-one-six.md` and `lab-worlds-seven-twelve.md` record every objective, interaction, demonstrated contrast and limitation. Teaching panels and capability declarations were aligned with revised cases. |
| Multi-query investigations | Responses belong to each exact query/artifact case. Every current investigation must be complete and correct before Ship. A tab switch retains choices; a different record begins blank; returning to an identical case restores its current-attempt choices. |
| Corrective feedback | Incorrect investigations provide a check message and an explicit Show correction action. Corrections identify an accepted choice and exact evidence. System defaults are separated from initially blank learner responses. |
| Replay/progress | IDs and the existing primitive bestConfig contract remain stable. No schema migration, attempt telemetry or completion reset. Browser tests exercise fresh replay and persisted clears. |
| Static runtime | No browser generation, backend or arbitrary free-text semantic grading. Recorded outputs, precomputed scores, measured operations and estimated cost/wait are distinguished. |

## Finite verification

The checker exhausts each shared control configuration and every finite response
state for every selectable query. Cross-query responses are independent maps:
a common control configuration must admit a passing response for each query.
This factorization proves simultaneous reachability without multiplying
independent response maps into a redundant Cartesian product. Manual context
arrangements are sent through the actual evaluator before accepting a solution.

Control grids and each query's response grid retain a 1,000-state bound. See
`lab-exercise-contracts.md` for the verified combined work bound and checker
regressions, including an unready secondary query and tasks whose every option
is accepted. Defaults must fail the combined requirements; every visible
control must change an observable result under otherwise identical controls.

## Artifact budget and scope

All physical files under `public/data`, including the fictional-feed artifacts,
are counted. Compact JSON alone still totaled 3,263,460 bytes, above the
unchanged 3,000,000-byte gate. Publishing feed coordinates as Float16 lowered
the total to **2,953,544 bytes**. The manifest agrees with the physical count.
This supporting change was necessary to ship the repaired lab artifacts
within the existing budget rather than omit the feed from accounting.

The original feed source remains Float32. Publishing verifies all three feed
personas against the actual shipped Float16 vectors; the decoder also supports
legacy Float32. The maximum observed coordinate error is 0.00006103515625.
Deterministic compatibility, rounding and finite-input tests cover the format.

## Product limits

The evidence is a small authored corpus, finite cases and individual recorded
outputs. It demonstrates mechanisms and counterexamples; it cannot establish
production reliability, broad injection resistance, an autonomous agent's
reasoning, a universal hybrid advantage or model attention. The context-order
recordings did not show a quality regression in the middle, and the UI says so.

No independent learner study or unfamiliar-problem assessment was conducted.
Editorial ratings are judgments of the authored content, not measured learning
gains. Representative complete-level keyboard/browser flows pass; actual
learning time and retention remain unmeasured.

The production build still reports large JavaScript chunks. The separate
launch performance/QA work and Cloudflare tester handoff remain open in PLAN.md.
This audit does not certify the whole product as launch-ready or 10/10.

## First-pass content scorecard (historical)

The catalog has 33 tuning, 8 claim-checking, 11 tracing, 5 rewriting,
1 calculation and 2 ordering labs, with 250 system-control configurations.
49 labs still have one system control, and 39 have a binary system control;
specialist investigations add separate explicit response spaces. Of the tuning
labs, 17 retain one binary control. This work does not claim that adding more
knobs alone establishes deeper learning, or that all binary comparisons were
removed.

Scores are an editorial review of the implemented catalog against the same
metrics used in the plan. The targets remain aspirations, not automatic marks
for completing code.

| Content metric | Before | Plan target | After review | Basis and remaining limit |
| --- | ---: | ---: | ---: | --- |
| Topic coverage | 8 | 9 | 9 | All 12 worlds and 60 objectives now have documented, artifact-backed interactions. |
| Accuracy/evidence honesty | 8 | 9 | 9 | Measured, constructed, recorded and estimated evidence are separated; real counterexamples remain visible. Small corpus and reviewed annotations limit generality. |
| Teach before challenge | 8 | 9 | 9 | Capability gates check taught controls/metrics/views; affected panels explain new interventions before use. Human comprehension still needs learner observation. |
| Progression | 7 | 9 | 8 | Early comparisons remain simple and advanced cases add multi-query checks and distinct operations. Difficulty and pacing have not been calibrated with learners. |
| Meaningful decisions | 3 | 9 | 8 | Blank evidence responses, paired constraints, genuine interventions and all-query investigation replace passive completion in specialist families. Some introductory comparisons deliberately remain binary; a fixed corpus can still reward memorization. |
| Assessment validity | 4 | 8 | 8 | Finite graders require explicit evidence and cannot bypass failed system goals. This checks demonstrated actions and source inspection, rather than independently proving engineering mastery. |
| Transfer | 4 | Unverified | Unverified | No independent unfamiliar-problem assessment has been run. |
| Corrective explanations | 7 | 9 | 9 | Wrong choices have explicit corrections with accepted examples and exact evidence; scenario/quiz post-submit solutions and lab replay remain covered. |

The implementation improves the weak interactions substantially. Calling the
whole content catalog 10/10, or promising the two remaining 9/10 editorial
targets without learner evidence, would overstate what this work establishes.

## Independent review

Standards and spec reviews ran separately. Corrections addressed automatic
answer disclosure, single-tab-only investigation gating, loss of exact context
cut boundaries, reduced-motion press feedback, and custom arrangements
silently overriding a changed visible context-order setting. A focused spec
re-review found no unresolved issue in those repairs. Regression checks cover
the corrected interactions; review alone is not treated as test evidence.

## First-pass verification (historical)

- `npm test`: **912/912**, 137 test files.
- `npm run test:e2e`: **98/98**, including launch, hidden feature routes and disabled case study. OG rendering now saves a test artifact rather than mutating the app's public directory during parallel tests.
- `node --import tsx scripts/check-labs.ts`: **60 labs**, 60 teaching levels, **9 corpus configurations**, **3 shipped-feed personas**.
- `node --import tsx scripts/validate-content.ts`: **806 items**, 12 worlds, no errors or warnings.
- `node --import tsx scripts/check-corpus.ts`: all required corpus truths pass, including code/paraphrase retrieval, the overlap contrast, actual reranker improvements/regressions and public-role exclusions.
- Production build passes; lint exits successfully with six existing React warnings. The build's large-chunk warning remains recorded above.
- Desktop and 360px review of the representative claim, reranking, context and dependent-trace views found no horizontal overflow, browser errors or undersized inspected buttons. Keyboard, mobile and reduced-motion interactions are also covered by browser tests.
- `git diff --check`: no whitespace errors.

Measured checker bounds: at most **784 responses per query/configuration**,
**2,352 independent responses under one setting**, and **2,364 across the
largest full lab scan**. The largest control grid has 81 settings and the
largest authored query set has seven questions. These are actual enumeration
counts, alongside the enforced 1,000-control and 1,000-response component caps.
