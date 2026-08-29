# World 1 teach-first (PRs 17–19) → clone checklist for World 2

World 1 (`rag-basics`) is the worked example. World 2 (`chunking`) copies the **mechanics**, not the **topic copy**.

PRs: [#17](https://github.com/rahulkeswani13/RAG_game/pull/17) teach-first path + meters + tower; [#18](https://github.com/rahulkeswani13/RAG_game/pull/18) altitude visuals + score legend + chrome hide; [#19](https://github.com/rahulkeswani13/RAG_game/pull/19) AGENTS.md locks for every world.

`CreateGoal` is not available in this environment, so no goal record was armed. Work continues against the repo.

## Grill locks (8 questions, answered)

1. **Play path?** Teach-first like World 1. `isTeachFirstWorld` in `buildPlaySteps` includes `chunking`: explain ×2 → scenario → quiz ×3. No ParamLab, no `chunkSlicer` on play.
2. **ParamLab?** `PARAM_LABS.chunking` stays in the catalog. Playwright labs open on `embeddings` / `hybrid-rrf`.
3. **When is “chunk” named?** Level 1 panel 2, after the whole-file picture.
4. **When do tokens / overlap / 512 appear?** Overlap + tokens on L4. `512` only on L5. L1–3 never show them.
5. **69% vs 54%?** Do not teach a house score. L5: start near 512, then measure on your questions.
6. **Meters?** L1–2 piece-dials. L3 named Recall@k / Faithfulness. L4–5 add Speed / Cost after overlap teaches wait vs bill.
7. **Unlock all depths?** No. `unlockAllDepths` stays rag-basics only.
8. **Sandbox?** `sandbox: 'none'` on every World 2 lesson.

## 1. `src/content/lessons.ts` — World 1 pattern

Each rag-basics depth is **exactly two panels**, `sandbox: 'none'`.

World 1: L1 `look-first` + `closed-open`; L2 `look-first` + `few-pages`; L3 `two-jobs` + `two-scores`; L4 `trim-cite` + `speed-cost`; L5 `cite-or-stop` + `three-levers`.

**World 2 (do not copy W1 titles):**

| Depth | Tower | Visuals |
|------|-------|---------|
| 1 | Why cut | `why-cut`, `name-chunk` |
| 2 | Clean cuts | `clean-cut`, `cold-read` |
| 3 | Size tradeoff | `too-big-small`, `idea-size` |
| 4 | Shared border | `overlap-border`, `overlap-waste` |
| 5 | Structure first | `header-path`, `start-default` |

Helpers: `getLesson`, `hasLesson`.

## 2. Visuals

World 1: `LookFirstVisual`, `ClosedOpenVisual`, `FewPagesVisual`, `TwoJobsVisual`, `TwoScoresVisual`, `TrimCiteVisual`, `SpeedCostVisual`, `CiteOrStopVisual`, `ThreeLeversVisual`.

World 2 analogues in `src/design/visuals/World2Visuals.tsx`: `WhyCutVisual`, `NameChunkVisual`, `CleanCutVisual`, `ColdReadVisual`, `TooBigSmallVisual`, `IdeaSizeVisual`, `OverlapBorderVisual`, `OverlapWasteVisual`, `HeaderPathVisual`, `StartDefaultVisual` (plus unused `TableIntactVisual`, `WhenToDeviateVisual`).

**Do not mount on W2 L1–4:** `ChunksVisual` (`512t CHUNK`), `PipelineDiagram` (hybrid + RRF), `RerankBars` (bi-encoder), `MetricsRadar` (RAGAS).

## 3. `meter-labels.ts`

`meterCopy('rag-basics', d)`: L1–2 `W1_PLAIN` (Found the right pages / Stuck to the pages); L3 `W1_NAMED`; L4–5 `W1_NAMED_WITH_BUDGET`.

World 2: `W2_PLAIN` (Found the right piece / Stuck to the piece) L1–2; `W2_NAMED` L3; `W2_NAMED_WITH_BUDGET` L4–5.

`scenarioCoach` / `meterStartNote` name 55% / 60%, bot not grade, never “watch the meters.”
`formatMeterValue` cost is `$1.00` for teach-first worlds.
`SCENARIO_BASE` = 0.55 / 0.60 / 900ms / $1.

## 4. `ScenarioPrompt.tsx`

Already world-agnostic:

- meters = `SCENARIO_BASE` until pick, else `applyMetricsDelta`
- coach when `!locked`; `meterStartNote` when `!locked && value === null`
- `Meters` uses `meterCopy(worldId, depth)`, `showDelta={value !== null}`

## 5. `LearnRunner.tsx`

- `VisualFor`: `visual === 'none'` → `null`. `worldId === 'rag-basics'` maps ids then depth fallbacks. `worldId === 'chunking'` maps World 2 ids then L1–2 `WhyCutVisual`, L3 `TooBigSmallVisual`, L4 `OverlapBorderVisual`, else `HeaderPathVisual`. Never falls through to pipeline/chunks/rerank.
- `hideTeachChrome(id)` true for rag-basics and chunking: hides `PipelineMini` and the glossary `New: term · term` dump.
- Play is `isPlayFocusPath` so AppShell’s footer is already hidden.

## 6. `schema.ts` visual enum

Keep World 1 ids. World 2 adds `why-cut`, `name-chunk`, `clean-cut`, `cold-read`, `too-big-small`, `idea-size`, `overlap-border`, `overlap-waste`, `header-path`, `start-default`. Update both zod and `LessonPanel['visual']`.

## 7–8. Tests

`tests/lessons.test.ts`: 2 panels, no sandbox, no kid register, L1–2 beginner visual set, L3–5 exact sets, banned pipeline/chunks/rerank.

`tests/world2-content.test.ts`: adult items; L1–2 no overlap/512/token; L3 no overlap/512; L4 introduces overlap+tokens; L5 introduces 512+heading.

`tests/e2e/lesson.spec.ts`: World 2 L1 teach + live `55% → 80%`; L3–5 panel walk; banned `512t|idea-shaped|ragas|bi-encoder|watch the meters`.

`tests/play-steps.test.ts`: chunking always explain×2, scenario, quiz×3.

`tests/e2e/param-lab.spec.ts`: embeddings / hybrid-rrf, not chunking play.

## 9. Tower / NodeDetail

`levelTitle('chunking', n)` → `Level {n} Why cut|Clean cuts|Size tradeoff|Shared border|Structure first`.

`NodeDetail` already shows `Teach, then scenario + quiz.` when `hasLesson`.

Do **not** copy `unlockAllDepths`.

## 10. AGENTS.md locks → files

| Lock | Files |
|------|--------|
| Adult language | `lessons.ts`, `chunking.json`, `world2-content.test.ts` |
| One topic, five altitudes | `lessons.ts` 2-panel depths, `tower.ts` |
| Tower labels | `levelTitle` |
| Teach then use | `buildPlaySteps`, `VisualFor`, no ParamLab on play |
| Visuals match altitude | `World2Visuals.tsx`, `lessons.test.ts` |
| No junk fallback | `VisualFor` chunking branch |
| Teach before challenge | `buildPlaySteps` |
| Meters + legend | `meterCopy`, `scenarioCoach`, `ScenarioPrompt` |
| Chrome quiet | `hideTeachChrome`, Map tip, AppShell footer |
| Quizzes follow lock | `world2-content.test.ts`, e2e banned strings |

## What must NOT be copied

- World 1 topic sentences (closed book, cite or stop, three levers)
- `unlockAllDepths('rag-basics')`
- `LookFirstVisual` as a World 2 fallback
- `ChunksVisual` / `PipelineDiagram` / `RerankBars` as “the chunking picture”
- Kid register (fox, sandwich, story robot)
- Fake certainty: “69% on our docs”
- Opening ParamLab sliders (hybrid / rerank) on World 2 L1
