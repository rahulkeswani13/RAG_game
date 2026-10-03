# Evidence-backed labs: final acceptance

October 2, 2026. Scope: docs/evidence-backed-labs.md and the fixed
lab-quality-rubric.md. Branch: codex/evidence-backed-labs, based on merged
PR 32. Changes remain uncommitted. This audit supersedes the implementation
baseline in lab-completion-audit.md; it does not close other launch phases.

## Requirement-by-requirement evidence

| Accepted requirement | Current evidence and disposition |
| --- | --- |
| Evidence inventory first, across all 12 worlds | lab-evidence-inventory.md preserves the 60-lab, 246-setting baseline, corpus/query/recording coverage and missing evidence. World inventories document exact contrasts and counterexamples. Current contracts and counts are explicitly separated from those historical snapshots. |
| Repair actual evidence gaps before grading | q-032 has a genuine Gemini recording and reviewed expiry claim. Existing vectors support reproducible coordinate/projection experiments; actual corpus searches and exact-ID context constructions demonstrate follow-up and dedup operations. No new trained model, autonomous decision or middle-position degradation is invented. Recording and runtime artifact contract tests cover provenance and exact inputs. |
| Build dependent artifacts only where needed | Existing query/document/embedding and cross-encoder coverage was sufficient for the revised cases. The repaired recording and claims were republished through the runtime artifact pipeline; source/projection fingerprints, actual corpus truths and all nine configurations validate. No unnecessary regeneration or fictional answer was substituted. |
| Distinct finite interaction families, all 60 labs | Current catalog: 22 tuning, 20 tracing, 10 claim-checking, five rewriting, one calculation, two ordering labs. lab-exercise-contracts.md defines the pure builders/graders; lab-current-quality-review.md reviews every required response path. Six prototypes were extended throughout the catalog. |
| Live experimentation and goal-gated Ship | Actual parameter changes update evaluator results immediately. Ship combines system goals with all current finite responses across all query tabs. Browser checks cover changes before Ship, query/artifact response ownership and required response completion. Introductory contrasts remain small. |
| Blank learner responses; readable choices; no answer leakage | Calculation and specialist answers start unselected. Short controls use visible radios; longer finite menus remain bounded. Wrong responses do not auto-reveal an accepted answer; Show correction supplies explicit evidence on request. Evaluation D4's route-naming hint was removed. Defaults are labeled Current setup. |
| Per-query matrix and explicit aggregate/everyQuery semantics | Evaluator returns both sets; LabBenchmark shows scope, provenance, per-query state and Ship blockers. Unit regression proves an average cannot hide an every-query failure; browser regression proves changing the selected tab does not change the whole-suite evaluation. |
| Actual visible causality | Chunk boundaries, rank displacement, exact scan work, selected IVF groups/missed reference neighbors, eligibility/filtering, rerank pairs, context placement/truncation, version/role scoped cache replay and dependent source facts are rendered from actual results. Fusion shows actual 118/1/23 ranks, not an invented absent list. Mobile screenshots of the new IVF/fusion/comparison views were inspected. |
| Honest provenance and limits | Measured, derived, recorded, constructed and estimated evidence are distinguished. Recorded answers retain their own input sources; previews do not regenerate them. Candidate/pair counts are not elapsed time; whitespace counts are not provider tokenizer counts. Controlled projections are not separately trained models. No attention heatmap or universal hybrid/HyDE/injection result is asserted. |
| Typed pure grading and necessary definition extensions | Engine code has no React imports. Accepted finite alternatives and numerical options are explicit; no arbitrary free-text semantic grading, backend or browser generative model is introduced. The final standards review found no unresolved hard violation after shared press feedback was restored. |
| Exhaustive finite reachability and negative cases | check-labs.ts validates all 60 against nine configurations and three shipped feed personas. It exhausts shared controls and independent query response grids with the same evaluator used by Ship; default blank attempts fail, solutions exist, controls affect results, wrong options remain substantive and missing secondary/comparison artifacts block completion. Context permutations go through the actual evaluator. |
| Preserve bounds | 254 shared control settings; maximum control grid 81; maximum independent blank-inclusive response grid 784; maximum per-setting summed query grids 2,352. Component grids retain the 1,000 bound. Independent query maps are factorized rather than replaced with unconstrained inputs. Physical public/data bytes and manifest shipped bytes both equal 2,953,544, below 3,000,000. |
| All-level learning/progression review | lab-pacing-review.md records every first-clear teach/lab/scenario/quiz path and neighboring altitude; lab-current-load.md refreshes all 60 current reading/action counts. lab-current-quality-review.md resolves identified repetition, framing, missing assessment and trivial advanced decisions. All 24 intermediate levels and 12 capstones meet their unchanged altitude criteria. |
| Complete-level desktop/mobile, keyboard/reduced motion | Twelve six-family paths inspect actual results, complete scenarios/quizzes by keyboard, reach reflection at 100% and confirm saved progress. Mobile uses reduced motion and checks overflow. Enter on disclosures no longer advances the lab; fully retained context is no longer printed twice. The existing press primitive suppresses keyboard/reduced-motion animation. |
| Replay, IDs, earned progress and rewards | No progress-store/schema/reward changes appear in the branch diff. Existing lab IDs and bestConfig primitives remain. Browser tests cover cleared-but-unsolved labs, fresh replay after reload, saved solutions, progress and teach-panel skipping only on cleared levels. No attempt history, telemetry, progress reset or migration was added. |
| Git/user review boundaries | All work remains local and uncommitted; no push or merge is required for acceptance. User review is optional, not an invented completion gate. Transfer and learner-time calibration remain explicitly unverified future validation limits, as agreed. |

## Editorial content scores

| Metric | Plan target | Current review |
| --- | ---: | ---: |
| Topic coverage | 9 | 9 |
| Accuracy/evidence honesty | 9 | 9 |
| Teach before challenge | 9 | 9 |
| Progression | 9 | 9 |
| Meaningful decisions | 9 | 9 |
| Assessment validity | 8 | 8 |
| Corrective explanations | 9 | 9 |
| Transfer | Unverified | Unverified |

These are editorial judgments against the accepted rubric, not measured learner
gains. The current all-60 review provides the basis for the two previously open
9/10 targets. Ten is reserved for evidence beyond the authored-catalog review.

## Final verification

- npm test: 933 passed, 141 test files, including missing comparison artifacts.
- npm run test:e2e -- --workers=2: 114 passed across launch, all-features and
  disabled-case-study projects. Includes all twelve complete-level paths.
- node --import tsx scripts/validate-content.ts: 12 worlds, 806 items, zero
  errors and warnings.
- node --import tsx scripts/check-labs.ts: all 60 labs, nine corpus
  configurations and three shipped-feed personas pass.
- node --import tsx scripts/check-corpus.ts: all required corpus truths pass.
- npm run lint: zero errors; six existing warnings remain.
- npm run build: typecheck and production build pass; existing large JavaScript
  chunk warning remains part of separate launch performance work.
- git diff --check: passes.

The code-review skill's independent Standards and Spec checks found no unresolved
required finding. Standards identified missing press feedback on five buttons;
the shared primitive was added and independently rechecked. Two optional
maintainability observations—shared source-task construction and splitting the
family dispatcher—were considered; neither demonstrates incorrect behavior or
violates a required standard, so they do not create an unrequested rewrite.

The evidence-backed lab plan is accepted within this scope. Cloudflare tester
handoff, other launch phases, learner retention, difficulty calibration and
unfamiliar-problem transfer are not certified by this acceptance.
