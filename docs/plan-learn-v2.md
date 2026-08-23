# RAG Quest Learn-First v2 — Plan & Implementation

This doc is the executed plan from the grilling sessions Q1-18 + RAG 2026 research + anti-AI-slop redesign.

## Decisions locked (grilling)

- **Q1:C** side-by-side Learn vs Drill, keep interview reps working
- **Q2:B** engineer pivot primary, D1 on-ramp for beginners
- **Q3** static SPA + optional BYOK judge, no backend required
- **Q4:B** MDX-avoided, TS `src/content/lessons.ts` + `schema.lessons` for tracer (lazy MDX would bloat)
- **Q5:A** tracer W1-3 only for v2
- **Q6:B** soft gate (`lessonSeen` required to clear), replay skippable
- **Q7:B** 3 panels + micro-demo per depth, 800-1200 chars, 1 visual/panel
- **Q8:A** sandboxes ChunkSlicer + EmbedScatter
- **Q9** `lessonSeen && (scenarioBest || quiz 2/4)` + XP retune 20% repeats
- **Q10:B** PipelineStrip in AppShell/Map, not full map rewrite yet
- **Q11:C** two-stage boss (10 MCQ gate → 5-point rubric)
- **Q12:A** miss queue `misses: {itemId,tag,due,created}` + QuestsDrawer due list
- **Q13:A** blueprint map + gate, glossary later
- **Q14:A** TS lessons, no Vite MDX plugin for tracer
- **Q15:A+B** local dials `Readiness%` + `Coverage%` + export JSON
- **Q16:A** XP retune, learning quests
- **Q17:C→B** reuse primitives, then polish
- **Q18:B** 3 pilots hand-shaped then batch

## Research synthesis (6 sources)

- Databricks 5-stage, weakest link
- Convly 512t/50 overlap 69% vs 54%, retrieve 20-50 → rerank → keep 5
- Jain two pipelines + contextual chunking + RRF + cite+fallback
- LikeOne parent-child + query expansion
- Miraflow Self-RAG/CRAG
- RAGAS 0.4.3 faithfulness / context precision/recall
Consensus -> boring 512 wins, same model both sides, hybrid+RRF+rerank, cite.

## What shipped (files)

**Schema & progress**
- `src/content/schema.ts` + `lessons`, `tags`, `objective`
- `src/content/lessons.ts` 6 pilots (rag-basics d1-3, chunking d2-3, embeddings d2) — each 2-3 panels, body ≤400, caption ≤120, not wall
- `src/game/progression/migrations.ts` v1→2, `lessonsSeen`, `misses`, `bossesRubric`, `coveragePct`, `stringNumRecord` fix
- `src/game/state/progress.ts` `recordLessonSeen`, `addMiss`, `clearMisses`, `recordBossRubric`, XP 20% repeats, soft gate
- `src/game/progression/quests.ts` +2 learning quests
- `src/game/engine/chunking.ts` pure helpers

**Visual / interactive (less wall)**
- `src/design/visuals/PipelineDiagram.tsx` PipelineDiagram / RerankBars / ChunksVisual / MetricsRadar — pure SVG/CSS, no chart lib
- `src/design/sandboxes/ChunkSlicer.tsx` textarea + 256/512/1024 + 0/50/100 + histogram + torn slips
- `src/design/sandboxes/EmbedScatter.tsx` 2D scatter, draggable query, same vs mixed model toggle, deterministic noise

**Layout & flow**
- `src/components/PipelineStrip.tsx` 6-stage ruler, uses `nodes` to mark active/done
- `src/screens/Map.tsx` de-slopped: left thesis, blueprint grid, gate line, hue left rule not ribbon, curriculum list asymmetric, L2/L6/C4 fixes
- `src/screens/NodeDetail.tsx` lab shelf, Learn/Drill split, uses `hasLesson` + `lessonsSeen`
- `src/screens/LearnRunner.tsx` new `/learn/:depth` flow Explain→Demo→Do→Check→Reflect, 3 quiz in learn mode, miss queue, progress bar, PipelineMini
- `src/screens/BossRubric.tsx` new `/rubric` 5-point + note +5
- `src/components/AppShell.tsx` mono nav MAP/PROFILE, lab ruler XP, footer, focusMode includes learn/rubric
- `src/screens/Profile.tsx` dual dials Readiness + Coverage, export JSON, due count
- `src/screens/QuestsDrawer.tsx` review queue
- `src/design/primitives.tsx` rounded-sm, mono Button, LabNote/Kicker
- `src/index.css` kill global stagger (M1), keep single card-in

**Routes**
- `src/App.tsx` + `/learn/:depth` + `/rubric`

**Tests (67)**
- `tests/chunking.test.ts` 10
- `tests/lessons.test.ts` 5 (zod, caps, visuals)
- `tests/migrations-v2.test.ts` 7
- `tests/learn-progress.test.ts` 5 (store actions, gate, XP, misses, rubric)
- existing 40 still green

**Quality gates**
- `npm run build` green (811k, warn only)
- `npm test` 11 files 67 passed
- `npm run lint` 0 errors
- `npm run validate` 12 worlds 780 items 0 errors
