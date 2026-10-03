# RAG Quest — Build Plan

> A free, addictive browser game teaching Retrieval-Augmented Generation from
> ELI5 to interview-expert depth. Pure static SPA, no backend, no accounts,
> localStorage progress, all content AI-generated at build time.
> Portfolio piece + personal interview prep tool.
>
> **Next work:** [Evidence-backed labs](#evidence-backed-labs). Hire-bar epics 0–10 and scenario
> evidence are done. Spec: `docs/rag-quest-10-10.md`. PR 32 was merged by the
> user. The evidence-backed lab redesign is on `codex/evidence-backed-labs`,
> created from that merged main revision; its changes remain uncommitted.

## 1. Locked decisions
- Stack: Vite + React 19 + TypeScript + Tailwind v4 + Zustand (persist → localStorage)
- Zero backend, zero signup, everything free; deploy Cloudflare Pages ($0)
- Core loop (~3 min): scenario challenge + 4-question quiz burst per lesson node
- WIRED-style depth towers: every concept playable at 5 depths (child → expert)
- Boss-battle "interviewer" per world → aggregate Interview Readiness %
- Retention: streaks(+freeze), XP/levels, daily quests, combo multipliers,
  medals (~30), unlockable skins/themes, personal bests (no leaderboards),
  mascot "RAGgy the Retrieval Raccoon", heavy juice, dark-first + light theme.
  NO hearts/lives. No personal tracking; cookieless aggregate page-view counts
  only, behind the `analytics` switch.
- Content: entirely AI-generated at build time, baked as typed JSON (~780 items lean launch)

## 2. Architecture
```
src/
  app/            routes, shell, theme provider
  design/         tokens.css, fonts, UI primitives (Button, Card, Meter…)
  game/
    engine/       pure simulation: metrics deltas, scoring, combos, readiness
    progression/  xp, levels, streaks, quests, medals, unlocks
    state/        zustand stores (progress, session, settings)
  screens/        Map, NodeDetail, LearnRunner, Boss, Profile, Medals,
                  Locker, QuestsDrawer
  content/
    worlds/*.json 12 world files (zod-validated)
    schema.ts
  data/           medals.ts, quest-pool.ts, skins.ts, raggy-lines.ts
scripts/          validate-content.ts (schema lint + evals)
tests/            vitest unit · playwright e2e
```
- Motion: CSS transitions + WAAPI only (no Framer). transform/opacity only.
- Map: hand-rolled SVG ("Vector Field"). Audio: WebAudio synth blips.
- localStorage schema versioned with migration function.

## 3. Content model
```ts
Item { id, worldId, depth: 1..5, kind: "scenario"|"quiz",
       format: "mcq"|"multi"|"ordering"|"matching",
       prompt ≤280 chars, choices/pairs/steps, answer, explanation ≤200 chars,
       scenario?: { situation, options[]: {label, metrics{recallAtK,
         faithfulness, latencyMs, cost}} }, xpBase } // 10/18/26/36/50 by depth
```
Worlds (order): RAG basics · chunking · embeddings · vector search & ANN ·
hybrid+RRF · reranking · query rewriting/HyDE · eval metrics · faithfulness &
hallucination · context engineering/citations · agentic RAG · production
(caching/cost/security). Worlds 1–3 gate all others.

## 4. Game systems
- Lesson node = 1 scenario (pick pipeline fix → metric meters animate) + quiz
  burst (4 Qs) → staggered results recap. ≥70% clears depth ring, unlocks next.
- Combo ×1→×2@3→×3@6 consecutive-correct cap; juice tiers ×2 pop / ×5 confetti /
  boss-kill screen shake. Keyboard answers (1–4+Enter): zero animation.
- Daily quests: 3/day deterministic from date-seed; any play keeps streak; quests accumulate for the day.
- Streak: timezone-safe day keys; freeze earned every 7-day milestone, auto-used.
- Boss: timed 10-Q gauntlet w/ interviewer taunts, in-fight lives only.
- Readiness % = 60% weighted depth mastery + 40% boss scores.
- Medals: world clears, depth sweeps, combo/streak milestones, perfect boss…
- Skins/themes: token-swap palettes earnable via play (Cluster Default,
  Terminal Green, Paper Light, Sunset).

## 5. Visual system
- Ink #0B0E14 base; cluster hues: blue #4C8DFF, amber #FFB454, mint #3ECFA3,
  magenta #E86AA6, gold #FFD84D. No purple gradients, no glassmorphism, no Inter.
- Type: Bricolage Grotesque (display) · Instrument Sans (UI) · JetBrains Mono (code).
- Signature: map = projected embedding space (clustered nodes, similarity edges,
  avatar-vector drifts toward mastered clusters); cards = torn document chunks
  with highlighter (correct) / strikethrough (wrong).
- Motion: press scale(0.97)@140ms ease-out; entries cubic-bezier(0.23,1,0.32,1);
  exits faster than enters; nothing from scale(0) (use 0.95+fade);
  prefers-reduced-motion → static badges, keep opacity fades;
  hover gated behind (hover:hover) and (pointer:fine).
- Quality floor: 360px min, ≥44px targets, keyboard-playable, visible focus rings.

## 6. Testing & evals
- Unit (Vitest, TDD red-green-refactor): engine math, scoring/XP/combo,
  streak day-keys (DST/timezone/freeze), quest determinism, readiness formula,
  storage migrations.
- Content evals (scripts/validate-content.ts): answer oracle (exactly one valid
  correct choice), near-dup detection (Jaccard shingles), depth register
  (d1–2 jargon blocklist: ANN/RRF/cross-encoder…), length caps, choice counts,
  golden set of ~30 approved items diffed every batch.
- E2E (Playwright, 4 tests): lesson→reload persistence · boss scores ·
  keyboard-only playthrough · reduced-motion strips confetti/shake.
- Process gates: verification-before-completion at every phase end;
  code-review skill per phase diff; impeccable polish/critique + avoid-ai-design
  audit before launch.

## 7. Pre-flight skill installs (global, `-g -a opencode`)
webapp-testing · verification-before-completion · playwright-best-practices

---

# ✅ TODO — execute in order, validate before checking off

> ⛔ HARD RULE: no `git commit` / `git push` / any git-mutating commands at
> any phase. The user owns all git operations.

## Phase 0 — Scaffold
- [x] 0.1 Install pre-flight skills (§7) via `npx skills add … -g -a opencode -y`
- [x] 0.2 Scaffold Vite react-ts app in repo root; Tailwind v4; Vitest; Playwright
      config; React Router; Zustand. Validate: `npm run dev` boots, `tsc` clean.
- [x] 0.3 Write tokens.css (§5 palette/type), load 3 fonts, AGENTS.md.
      Validate: fonts render, dark/light token swap works.

## Phase 1 — Vertical tracer (World 1, Depths 1–2)
- [x] 1.1 zod content schema (§3) + validate-content.ts skeleton.
- [x] 1.2 Engine as pure functions (TDD): score answer, apply metrics delta,
      combo state machine. Validate: unit tests green.
- [x] 1.3 Progress store w/ versioned localStorage persist + migration hook (TDD).
- [x] 1.4 Screens: Map (static cluster w/ 1 node), NodeDetail, LessonRunner
      (scenario + 4-Q burst + results recap), using §5 motion rules.
      Validate: full lesson playable start→finish.
- [x] 1.5 Generate World-1 d1–d2 content (3 scenarios + 10 quiz × 2 depths),
      validator passes.

## Phase 2 — Meta systems
- [x] 2.1 XP/levels, streak day-key logic incl. DST + freeze (TDD).
- [x] 2.2 Daily quests (date-seeded, TDD) + QuestsDrawer.
- [x] 2.3 Medals engine + Medal cabinet; skins unlock + Locker/settings.
- [x] 2.4 Wire juice: combo meter, XP bar, confetti tiers, WebAudio blips,
      RAGgy mood states, reduced-motion fallbacks.
      Validate: reload persists everything; e2e test #1 green.

## Phase 3 — Boss battles & Readiness
- [x] 3.1 Boss gauntlet screen (timer, in-fight lives, taunt copy).
- [x] 3.2 World-1 boss fight fully playable; readiness % computed + shown.
      Validate: e2e test #2 green.

## Phase 4 — Full content (the big lift)
- [x] 4.1 Remaining depths d3–d5 for World 1; validator + golden-set pass.
- [x] 4.2 Worlds 2–6 generated batch-by-batch (each: JSON → validator → fix).
- [x] 4.3 Worlds 7–12 same. Validate: all ~780 items pass; spot-read 10%.

## Phase 5 — Hardening & polish
- [x] 5.1 impeccable critique/polish pass per screen; avoid-ai-design audit.
- [x] 5.2 a11y + responsive sweep (360px, focus rings, 44px targets,
      keyboard-only e2e #3, reduced-motion e2e #4).
- [x] 5.3 PWA manifest + icons. Validate: Lighthouse sane, install prompt works.

## Phase 6 — Launch
- [x] 6.1 Cloudflare Pages deploy wired; production build smoke-tested on phone.
- [x] 6.2 README with screenshots + architecture notes (portfolio polish).
- [x] 6.3 Final full-suite run: tsc · vitest · playwright · validate-content all green.

---

# ✅ Post-launch — Learning-loop upgrades (2026-08-24)

> Plan: `.hermes/plans/2026-08-24_101500-learning-loop-upgrades.md`.
> All work TDD'd; storage schema v2→v3 (additive, old blobs auto-migrate).

## Phase 1 — Real spaced repetition
- [x] 1.1 Shared `hashString` util (`engine/hash.ts`); quests.ts refactored onto it.
- [x] 1.2 Leitner scheduler `engine/srs.ts` — boxes 1..5, intervals 1/2/5/12/30d,
      graduated sentinel; wrong answer → box 1.
- [x] 1.3 Schema v3: `MissItem.box`, `ProgressShape.gauntletBest`; zustand persist
      gained an explicit `migrate` hook + hydration test.
- [x] 1.4 `recordReview` store action; fake "Review 3 misses" quest replaced by a real
      `reviews` metric quest.
- [x] 1.5 `/review` drill screen (keyboard-playable), entries from Profile +
      QuestsDrawer; shared `design/widgets/QuizEditors.tsx` extracted from LearnRunner.

## Phase 2 — Readiness formula
- [x] 2.1 Interview Readiness = 45% depth mastery + 35% bosses + 20% lesson coverage
      (learn-first players were stuck at 0%). README updated.

## Phase 3 — Weekly gauntlet
- [x] 3.1 ISO `weekKey` (`engine/weeks.ts`).
- [x] 3.2 Seeded selector `engine/gauntlet.ts`: 10 unique quiz items d2–5 across ≥6 worlds.
- [x] 3.3 `/weekly` screen w/ personal best per week (`recordGauntlet`); Map CTA.

## Phase 4 — Mock interview
- [x] 4.1 `engine/mock-interview.ts`: day-seeded 15-Q plan, depth ladder 2→5,
      weakness-weighted worlds, no immediate repeats.
- [x] 4.2 `/interview` screen w/ weakest-world verdict + drill link; Map CTA.

## Phase 6 — Brilliant-grade interactions
- [x] 6.1 `engine/params.ts`: deterministic retrieval param model + goal checker
      (monotone truths unit-tested: recall↑topK, chunk sweet spot, rerank cost).
- [x] 6.2 `design/widgets/ParamLab.tsx`: live sliders (chunk/top-k/rerank) wired to
      meters + constraint chips.
- [x] 6.3 LearnRunner gains a `paramlab` step between demo and do for worlds 1–3 at
      d1–2 (goal-constrained: "recall ≥70% under $4/1k").
- [x] 6.4 Matching upgraded dropdowns → tap-to-pair cards everywhere (shared editor).

## Extra formats + incident (now in product)
- [x] Quiz formats `numeric | buckets | cloze | stages | hunt | judge | querylab | scatter`
      play in LearnRunner, review, weekly, and mock interview via shared `QuizPrompt`.
- [x] Incident simulator `/incident` (Map CTA).

## Epic 1 — Loop integrity (2026-08-28)
- [x] Quest day counters persist and merge (maxDepth is max, not sum). Drawer shows n/target.
      Clear due removed. Streak copy: any play keeps the streak.
- [x] Drill/Play calls `recordLessonSeen` and `addMiss`. Clear gate stays 70% && seen.
- [x] Review plays scenarios as well as quizzes. Leitner copy is 1 / 2 / 5 / 12 / 30.
- [x] `applyCombo` advances first (3rd hit ×2). `boss-all` at every world boss ≥70.
      Rubric does not count toward readiness.

## Epic 2 — One runner + widgets (2026-08-28)
- [x] One play path: LearnRunner on `/play/:depth`; `/learn/:depth` redirects there.
      NodeDetail is a single Play / Re-play CTA. Glossary links go to `/play`.
- [x] Step builder keeps explain → sandbox → paramlab → scenario → quizzes.
      Param lab still appears when `paramLabFor` has goals (chunking/embeddings d1).
      3 quiz if any teach step, else 4.
- [x] Shared `ScenarioPrompt`. `grade()` 0..1 + `passed` (≥0.8; querylab uses minCoverage).
- [x] Live-until-green on structured editors. Ship (not Submit) on quiz/scenario. Start over
      clears the draft on structured formats. MCQ/multi/hunt/judge stay unspoiled until Ship.

---

# Hire-bar quarter (epics 0–10)

North star: a player who follows the designed path can survive a **45-min RAG
systems screen** — delayed-feedback mock interview ≥70%, diagnose **3+** of **8**
incident classes, and **Ship** a ParamLab config that hits goal chips with a
reason (chunk / k / rerank; later hybrid + overlap).

Content stays **targeted**. Do **not** author 54 missing Explain panels this
quarter. Pedagogy catch-up (if any) is d1 teach for worlds 4–12 **after**
Epic 3, as a later content pass — not a substitute for these epics.

How to run each epic: `git checkout main && git pull` → new branch
`cursor/epic-N-short-name-6309` → implement that epic only → new PR into `main`
→ merge → delete the feature branch. Grill that epic if product forks appear.
Do not reuse a merged branch.

## Locked decisions (grill)

These override older copy in §§1–4 when they conflict.

- No hearts, no accounts, no analytics, no real leaderboards, localStorage only.
  Ghost leagues (if ever) are personal simulations, not other humans.
- One Play path (Epic 2). Optional explain / sandbox / paramlab; always scenario
  + quiz burst.
- **Done when:** Screen (delayed feedback) ≥70%, 3+ of 8 incident classes,
  ParamLab Ship in-goal with a reason.
- Readiness: 30% depths + 20% bosses + 15% coverage + 20%
  Screen best + 15% incidents (best 3 grades; A=100, B=75, C=40; missing=0).
  Rubric stays honor-system and does **not** count.
- ParamLab: Run is free; Ship commits (combo/XP). Depths that have `PARAM_LABS`
  cannot continue until chips are green. d1 never gates the whole world.
- Interview: **Practice** (instant, today) vs **Screen** (delayed until the end).
  Readiness uses Screen only. Screen pool: 15 items, mcq/multi/ordering/matching,
  one commit per item.
- Habit is thin and feeds the hire bar: quest day-totals (done), due-review
  badge, 3-card ~2 min streak-save (no lesson XP), no Clear due (done). No
  embers, ghost leagues, or gacha this quarter.
- Incidents (8): stale index (exists), bad chunk/overlap, embedding mismatch,
  k too small/large, hybrid/RRF wreck, ACL leak at retrieve, faithfulness with
  junk context, cost/latency SLO. Park: eval vs online, prompt stuffing,
  poisoned docs, rerank vs bi-encoder.
- Teaching order after Epic 3: sandbox/ParamLab first when present; explain
  panels after first Ship/green; then scenario + quiz. No lab → scenario-first.
- Hints (Epic 8): optional per-item. Author for 8 incidents, ParamLab goals,
  and d4–d5 in W1–3 + eval/query/faithfulness. Else generic format nudges.
  Screen has **no** hints. hint1 free; hint2 −25% XP; reveal −50%.
- Spellbook: 24–30 concept cards (glossary-keyed), unlock on world clear or
  first miss; auto-open on second miss of that concept.
- Widgets: live-until-green + Start over (done); XP/combo on Ship; `grade()`
  with combo only if passed (done).
- Discovery (Epic 4): Map **Today** strip. Chrome = due-review badge only.
  Until first depth clear: **one door** (Lab 01).

## Out of scope this quarter

Embers, ghost league of 30, loot cosmetics, LLM tutor, 54 lessons, 4 parked
incidents, New Game+, share-as-image, speed-streak XP, weekly timer, certificates.

## Epic 0 — Write the locks (this section)

- [x] Hire-bar quarter, readiness weights, one runner, thin habit, targeted
      content, and out-of-scope live in this file so new chats can read them.

## Epic 1 — Loop integrity

- [x] See Post-launch → Epic 1 above. Quests accumulate, Drill feeds SRS,
      review includes scenarios, combo ×2@3, boss-all, no Clear due.

## Epic 2 — One runner + widgets

- [x] See Post-launch → Epic 2 above. One Play path, `grade()` / Ship /
      ScenarioPrompt / live-until-green.

## Epic 3 — Action-first + ParamLab Ship

### Grill locks (Epic 3)

- Explain unlock is **per world+depth**. First green aha on that depth unlocks
  explain for that depth only.
- Same-visit aha: sandbox or ParamLab Ship/green this visit unlocks explain
  before the scenario. Replay still opens on sandbox/ParamLab; Continue enabled
  because that depth is already shipped; optional re-Ship = 20% XP.
- Run is not a button — sliders + live meters are Run (free). Ship commits when
  chips are green. First Ship = 10 XP via `applyCombo`; repeat = 2 XP. Award with
  `recordActivity`; do not fold lab XP into `recordLesson`.
- Sandbox Continue = green (no chips, no XP). Sandbox then ParamLab when both
  exist; explain unlocks after ParamLab Ship. Sandbox-only: Continue unlocks.
- No lab, no sandbox: scenario-first; first scenario Ship persists unlock; later
  visits prepend one-panel explain, then scenario + quiz.
- One panel at a time from `src/content/lessons.ts`. RAGgy: one noticing line on
  the opening do step; quiet after 3 greens of that mechanic. d1 does not
  world-gate.

- [x] When a sandbox or ParamLab exists, open on that (goal chip + one RAGgy
      line). Explain panels unlock after first Ship/green. Then scenario + quiz.
      Depths with no lab stay scenario-first.
- [x] ParamLab: **Run** = sliders, meters live, no XP. **Ship** = `checkSliderGoals`.
      If `PARAM_LABS` exist for that depth, Continue/next is disabled until green
      (gate already exists; add explicit Run vs Ship + combo on Ship).
- [x] Do not dump three explain panels as one wall; one panel at a time after
      the aha. Keep lesson data in `src/content/lessons.ts`.
- [x] RAGgy: one scripted noticing line on the do step; quiet after 3 successes
      on that mechanic. No LLM.

## Epic 4 — Today strip, first-run, thin habit UX

### Grill locks (Epic 4)

- First-run (no `depthsCleared` anywhere): Map hero is **one** CTA, Lab 01 →
  `/world/rag-basics/play/1`. Keep the vector field and W1–3 list. Hide Weekly /
  Interview / Incident on Map. Do not redirect typed `/weekly`, `/interview`,
  `/incident`. Profile’s Mock interview link may stay.
- After first depth clear: drop Lab 01 / Weekly / Interview / Incident / Profile
  from the Map hero. **Today replaces that row.**
- Today rows: (1) due reviews, (2) 3 cards · ~2 min, (3) next recommended depth
  (omit if none), (4) one hire CTA, (5) three quest titles + `n/target`.
- Due vs 3-card: two habit paths. Due → full `/review` (keep current review XP).
  3-card → `/review?save=1` (0 lesson XP streak-save). Never `recordLesson`.
  Never world-unlock from the pack.
- Due empty: row stays, “Nothing due.” 3-card and hire CTA always show after
  first clear.
- Due badge: AppShell streak pill shows count only when due > 0; pill links to
  `/review`. Local `dayKey` + `isDue`. Profile uses the same helper (not UTC
  `toISOString().slice(0, 10)`). Profile due line stays.
- 3-card fill (up to 3): due misses, then other queued misses, then filler quizzes
  from the latest cleared world (else `rag-basics`). Misses: `recordReview` with
  `xpEach: 0`. Filler: `recordActivity` with `xpEarned: 0`; wrong filler →
  `addMiss`. Label stays “3 cards · ~2 min” even if the pack is 1–3.
- Next depth: curriculum world order, depths 1–5. Skip locked worlds (W1–3 gate)
  and locked depths (need previous depth cleared). First not in `depthsCleared`.
  World 5/5 skip (boss is not a Today row). If every reachable depth is clear:
  “Replay weakest” → lowest `bestScore` Play link. If none, omit the row.
- Hire CTA (`Date.getDay()`): Sun–Mon `/weekly`, Tue–Thu `/incident`, Fri–Sat
  `/interview?mode=screen` labeled **Screen**.
- Quests: inline three titles + running totals on Today. Tap opens existing
  `QuestsDrawer` from Map. No new AppShell items.
- Chrome: Map / Glossary / Profile / Medals / Locker unchanged aside from the
  due badge.

- [x] First-run: if no depth cleared, hide Weekly / Interview / Incident extra
      CTAs. One button: Lab 01 → Play (action-first). After first clear, show Today.
- [x] Today strip: due reviews + “3 cards · ~2 min” (streak only, zero lesson XP,
      no world unlock); next recommended depth; **one** hire CTA by weekday
      (Sun–Mon weekly, Tue–Thu incident, Fri–Sat Screen). Do not add
      those routes to AppShell.
- [x] Due badge on streak pill or Profile nav. Completing due reviews still
      advances streak via `recordReview`.
- [x] Show 3 quest titles + running totals on Today (drawer already has n/target).

## Epic 5 — Screen vs Practice interview

### Grill locks (Epic 5)

- `/interview` with no `mode` is a chooser (Practice | Screen). `?mode=practice` and
  `?mode=screen` skip it. Today Fri–Sat hire CTA → `/interview?mode=screen`, label
  **Screen**. Profile: Screen primary, Practice secondary.
- Both modes use `buildInterview` filtered to mcq | multi | ordering | matching.
  Separate seeds (`practice:` vs `screen:`) so Practice does not spoil Screen.
- Screen: one Ship per item, no Start over, no live-until-green, no per-item
  explain/RAGgy/combo. Recap after 15 lists ✓/✗ + explanation, accuracy, weakest
  world + drill to `/world/:id`. No hints this epic.
- Schema v6 `interviewBest` (0–100). `recordScreen` takes max. Practice never
  writes it. Leave before 15 does not write.
- Practice keeps per-item combo XP. Screen awards once at recap (sum of correct
  `xpBase`, no combo); 20% if `interviewBest` was already > 0. Readiness formula
  unchanged this epic (Epic 7); Profile may show Screen best as copy only.

- [x] `/interview`: Practice (instant, current) vs Screen (no per-item explain
      until item 15; no hints; no live-until-green). Persist `interviewBest` (Screen only).
- [x] `buildInterview` pool: mcq | multi | ordering | matching only.
- [x] Recap: accuracy + weakest world + drill link. Practice does not write
      `interviewBest`.

## Epic 6 — Incident catalog (8)

### Grill locks (Epic 6)

- Catalog of 8 graphs, not one mega-tree. `applyChoice(graph, state, idx)` is pure and graph-scoped. Data in `src/content/incidents.ts`.
- `/incident` is the picker. `/incident/:id` plays that graph. Today Tue–Thu CTA stays `/incident`. Typed unknown id → catalog link. All 8 unlocked (no world gate).
- Schema v7 `incidentBest: Record<id, S|A|B|C>`. Keep the better letter (S>A>B>C). Leave mid-graph writes nothing.
- Grade map for readiness (wired in Epic 7): A=100, B=75, C=40, S=100. Export `GRADE_SCORE`. No new S terminals this epic. Readiness formula unchanged.
- XP modest: A/S=24, B=16, C=8 via `incidentXp`. `recordIncident` awards full first time per id, 20% on replay (like Screen). Do not use `recordActivity`.
- Each graph: 3–5 decisions, ≥1 A path and ≥1 C path from start, B optional. Copy caps: node ≤280, takeaway/note/label ≤200.
- Play: 1–4 keys choose immediately (ignore key repeat). Picker cards show best grade or “untried.” Replay stays on that graph.
- Profile copy-only: `Incidents n/8` (not in the dial). No hints.

- [x] Split the singleton in `src/game/engine/incident.ts` into a catalog
      (data + pure `applyChoice`). Picker on `/incident`. Persist best grade per id.
- [x] Ship 8 graphs: stale index (exists) + the seven listed in Locked decisions.
- [x] Grade map for readiness: A=100, B=75, C=40. XP modest; 20% on replay like
      lessons (or best-grade only). Each graph has ≥1 path to A and ≥1 to C.

## Epic 7 — Readiness v4 + Profile honesty

Depends on Epic 5 + 6 persist fields.

### Grill locks (Epic 7)

- No schema bump. Use existing v6 `interviewBest` and v7 `incidentBest`. Rubric stays out.
- `readiness(input)` takes a named object (`nodes`, `bosses`, `lessonsSeen`, `interviewBest`, `incidentBest`) so Profile cannot drop hire terms. Export `READINESS_WEIGHTS`, `incidentTerm`, `readinessParts`, `readinessExplainer`.
- `incidentTerm` = mean of the best 3 grade scores, missing slots 0. A/S=100, B=75, C=40. Three A's fill the 15%. Extra grades beyond 3 are ignored.
- Screen term is `interviewBest` (0–100, 0 if never finished). Practice does not write it. `meanBoss` still averages 12 worlds with missing=0.
- `R = round(0.30*depthMastery + 0.20*meanBoss + 0.15*coverage + 0.20*interviewBest + 0.15*incidentTerm)`. Coverage still `lessonsSeen` / 60.
- Profile copy **is** `readinessExplainer` (weights + current lever scores). Drop “not in this dial yet.” Dial uses `R`. README matches.

- [x] Schema v4+ fields as needed: `interviewBest`, `incidentBest`.
- [x] `R = round(0.30*depthMastery + 0.20*meanBoss + 0.15*coverage + 0.20*interviewBest + 0.15*incidentTerm)`.
      incidentTerm = best 3 incident grades (missing slots 0). Three A's fill the 15%.
- [x] Profile copy **equals** this formula. Coverage still `lessonsSeen` / 60.

## Epic 8 — Hint ladder + spellbook

### Grill locks (Epic 8)

- Hints are a sequential ladder: hint1 before hint2 before reveal. No skipping. Highest rung used is the haircut. Start over does not reset the rung.
- Haircut applies to `xpBase` **before** `applyCombo`. hint1 ×1.0; hint2 ×0.75; reveal ×0.50; `Math.round`. Wrong answer still 0 XP.
- Optional `hint1` / `hint2` / `reveal` (8–160 chars) on quiz **and** scenario items. Generic fallbacks live in `src/content/format-hints.ts`. Author the hire set: 8 incident graphs, 6 ParamLab goal sets, W1–3 d4–d5, and all of eval / query-rewrite / faithfulness.
- Incidents: one ladder per graph (not per node). Max rung used haircuts `incidentXp` at close. ParamLab: authored per world+depth; haircut the 10 / 2 Ship XP.
- Show hints on Learn, Review (including 3-card; XP already 0), Weekly, Practice, incidents, ParamLab. **Hide on Screen.** Hide on boss. Practice still haircuts; Screen never writes hint XP.
- Spellbook is 30 glossary-keyed cards (`id`, `glossaryTerm`, `worldId`, `definition`, `example`, `antiPattern`). Schema v8: `spellbookUnlocked`, `conceptMisses`. Unlock on world 5/5 clear or first miss of that concept (item tag, else world primary). Second miss auto-opens a peek overlay. No new AppShell nav (Epic 4 chrome). `/spellbook` from Profile + Glossary. Screen does not unlock or auto-open.
- Untagged misses map via `WORLD_PRIMARY_CONCEPT`. Same item missed twice still increments concept counts (`noteSpellbookMiss` is independent of `addMiss` dedupe).

- [x] Optional `hint1` / `hint2` / `reveal` on quiz schema. Generic fallbacks in
      `src/content/format-hints.ts`. Author only the hire set (see Locked).
- [x] hint1 free; hint2 ×0.75 XP; reveal ×0.50. Haircut before combo. Screen: hide hints.
- [x] Spellbook ~24–30 cards: id, glossaryTerm, worldId, definition, example,
      antiPattern. Unlock on world clear or first miss; auto-open on second miss.

## Epic 9 — ParamLab knobs + more goals

### Grill locks (Epic 9)

- `overlap` is 0–50% sliding-window overlap (default 0). Recall and faithfulness rise weakly with overlap (boundary recovery). Cost and latency rise (more chunks). No inverted-U inside the range; budget chips teach “don’t max it.”
- `hybrid` is 0–1 lexical mix-in on top of dense (never drops dense). Recall rises weakly. Cost/latency rise weakly. Faithfulness unchanged — hybrid is coverage, not a reranker.
- Signature stays additive: `overlap` / `hybrid` optional, default 0. W1–3 d1–d2 first-hits stay the old triples at overlap 0 / hybrid 0.
- UI always shows five knobs (chunk, k, overlap, hybrid, rerank). Run = live sliders. Ship / Continue / XP / combo unchanged from Epic 3. No schema bump.
- Catalog: keep W1–3 d1–d2. Add W1–3 d3 (unreachable at overlap 0 and hybrid 0). `hybrid-rrf` d1 requires hybrid. `reranking` d1 requires rerank. `eval-metrics` d1 is quality under a cost cap. Extra-world labs are d1 (action-first) and do **not** open the W1–3 map gate.
- `findPassingParams` searches overlap 0–50 step 5 and hybrid 0–1 step 0.1, zeros first. Authored `PARAM_LAB_HINTS` for every catalog slot.

- [x] Extend `simulateRetrieval`: `overlap` 0–50% and `hybrid` 0–1 with unit-tested
      monotone truths.
- [x] More reachable goal sets (W1–3 d1–d3, plus hybrid-rrf / reranking / eval one
      each). Still no world-level d1 gate. Run vs Ship unchanged from Epic 3.

## Epic 10 — Variant packs

### Grill locks (Epic 10)

- Clone twice means **two new items per format** (16). Keep the existing
  numeric trio (precision, recall, P@k slice) and add two more formulas.
  Do not add formats. Progress schema unchanged.
- Append clones on the world that owns the decision, at a neighboring depth.
  Never insert ahead of existing quizzes — attempt-0 bursts and e2e first-N
  MCQs stay put. Variants show up on replay rotation, Review, and Weekly.
- Screen / Practice / boss pools stay mcq | multi | ordering | matching (Epic 5)
  and boss mcq/multi. Variants play in Learn, Review, Weekly only.
- Stages keeps one format. Optional `steps` (3–6 unique labels) is the clone
  payload; omitted `steps` still grades the canonical six. Clones: query-time
  (no ingest) and an agentic retrieve→check→retrieve loop.
- One-leap lives in `tests/variant-packs.test.ts`: ≥3 items per format (numeric
  ≥5), unique decision slugs per format, unique payload fingerprints, prompt
  Jaccard < 0.5 inside a format. Noun-swaps fail the fingerprint/Jaccard gates.
- Hire-set worlds still need authored hint1/hint2/reveal. Everyone else uses
  generic `format-hints`. No Screen hints. Copy caps unchanged.
- Run vs Ship / live-until-green / grade() unchanged. Only stages scoring/editor
  read optional `steps`.

- [x] Do not add formats. Clone the eight one-off widgets (numeric, scatter,
      buckets, hunt, judge, querylab, stages, cloze) **twice** each with a
      **different decision**. `npx tsx scripts/validate-content.ts`.
- [x] One-leap check: clones must change the decision, not just the nouns.

## Scenario evidence

Shipped for worlds 1–3. After Ship, show a labeled illustrative example of the
chosen outcome. A wrong choice adds the best option’s label and consequence,
then the existing explanation. v2 withdraws the rule that worlds 4–12 may omit
the fields.

- [x] Optional scenario evidence (`kind`, input label, input text) and option
      evidence (1–3 artifact lines plus a consequence). Validator requires both
      on every world 1–3 scenario. Empty artifacts fail. One best option stays
      required.
- [x] Post-Ship renderer on the shared scenario prompt. Nothing before Ship.
      Illustrative example after Ship. Best-option line only when the choice
      is wrong. Lessons and spaced review share it. No new animation, no focus
      move.
- [x] Author all 45 scenarios in worlds 1–3, matched to the option, the meter
      direction, and that depth’s vocabulary.
- [x] `npx tsx scripts/validate-content.ts`, unit tests, lint, build, and
      Playwright are green.

## Scenario evidence v2

After Ship, every scenario shows what that decision produced. A wrong Ship
shows the chosen artifact and the best option’s artifact under one shared
input. A correct Ship shows only the chosen artifact. The existing explanation
stays underneath. Help the player see the changed result. Do not claim a
measured learning gain.

Targets below are one implementer, weekdays, about one world a day after the
renderer. If a review runs long, slip the date. Do not reorder the finished
slices. The remaining worlds are one slice, authored in order from world 7
through world 12. Add each world to the validator only after its 15 scenarios
exist.

| Slice | Branch | Target | Player-visible when the slice is green |
| --- | --- | --- | --- |
| comparison | `issue-26/comparison` | Wed Sep 23 – Thu Sep 24 | Worlds 1–3 comparison upgrade |
| vector-search | `issue-26/vector-search` | Fri Sep 25 – Mon Sep 28 | Vector search |
| hybrid-rerank | `issue-26/hybrid-rerank` | Tue Sep 29 – Wed Sep 30 | Hybrid search, reranking |
| rewrite-through-production | `issue-26/rewrite-through-production` | Wed Sep 23 – Thu Oct 8 | Query rewriting through production RAG |

Done Thu Oct 8, 2026: 180 scenarios, 540 option outcomes, validator requires
all 12 worlds.

### Branches and pull requests

`main` stays at `origin/main`. Scenario evidence is not committed there, and
no pull request uses `main` as its base or merges into it.

The hold branch is `issue-26-scenario-evidence`, cut from `origin/main`. It is
the only branch that accumulates this work. The current uncommitted files
(worlds 1–3 evidence, the plan, and the tests) are its first commit, not a
commit on `main`. That commit message ends with `Refs #26`. Push the hold
branch. Do not open a pull request from it into `main`.

Each slice is a short-lived branch cut from the tip of the hold branch,
named in the table above (`issue-26/comparison`, then `issue-26/vector-search`,
and so on). The pull request base is
`issue-26-scenario-evidence`, so the diff is only that slice. The body
contains `Refs #26` and the sidebar links issue 26. Do not use `Fixes` or
`Closes`. When the user accepts a slice, merge that pull request into the
hold branch only, then delete the slice branch. The next slice is cut from
the updated tip.

Do not commit, push, or create these branches until the user asks in that
session.

### Locks

- Keep the current fields. Scenario `evidence`: `kind`, `inputLabel`,
  `inputText`. Each option: 1–3 `{ label, text }` lines and a `consequence`.
  Same text caps. No storage fields, no runtime generator, no backend.
- Extend `EVIDENCE_KINDS` with exactly four kinds: `claim-support` (world 9;
  selected cases in 10 and 12), `scorecard` (world 8; selected cases in 5, 6,
  and 12), `context-pack` (world 10), `step-trace` (worlds 7, 11, and selected
  cases in 12). Keep `source-answer`, `chunk-split`, `ranked-matches`,
  `tradeoff`. One kind per scenario, so its three outcomes share that grammar.
- `scenarioEvidenceView` returns `chosen` and `better`, each
  `{ optionLabel, lines, consequence }`. `better` is the unique best option
  only when the shipped choice is not best, and it includes that option’s
  artifact lines. Return `null` before Ship, for a missing selection, or for
  incomplete evidence. Pure function, no React.
- Layouts are structural, not eight widgets. Line labels stay authored
  (“Page”, “Reply”). Source and reply, tradeoffs, and scorecards are labeled
  rows. Chunks are separate pieces. Matches are an ordered list. A claim and
  its span are paired rows. Context-pack entries stay in reading order. Steps
  are numbered. A one-line outcome still reads cleanly.
- The scenario column is `max-w-2xl`. Stack the two outcomes through `md`.
  Side by side only at `lg` and up. If the pair overflows inside `max-w-2xl`,
  keep it stacked. Check 360px and 1024px. Next stays on screen. Wrap text.
  Headings and boundaries distinguish outcomes. Color does not.
- One short polite status after Ship (“Illustrative example available below
  the choices”). The evidence card is not an `aria-live` region. The choice
  grid does not also announce the card. No focus move. No new animation.
  Existing `--rq-*` tokens and fonts.
- Evidence stays hidden until Ship. Lessons and spaced review share the
  renderer. Meters still update when the player picks, before Ship. Scoring,
  XP, lesson order, review queue, and keyboard flow stay as they are.
- Validator takes an explicit set of worlds that require evidence: 1–3 now,
  then add each world as its slice lands. At the end, all 12. Check scenario
  evidence, every option, nonblank lines, one best option, and that the
  shipped option’s line texts differ from the best option’s. That check does
  not judge two wrong options that share an artifact.
- Term scan covers untagged teach-moment words only (ANN, HNSW, IVF, RRF,
  BM25, HyDE, RAGAS, tenant), keyed to the depth `lessons.ts` first teaches
  them in that world. Glossary `firstIntroduced` still covers tagged terms.
  Do not scan ordinary words (“page”, “cost”).
- `lessons.ts` is the vocabulary authority. An artifact may use a term only
  after a panel at that depth, or an earlier depth in the same world, has
  taught it. The altitude table below is a reminder. When it and a panel
  disagree, the panel wins.
- Rewrite a worlds 1–3 scenario only when it repeats the prompt, hides why
  the best action changes the result, disagrees with the meters, or repeats
  the explanation. `rag-basics.d1.s1` is required: a wrong return-policy
  outcome shows the missing source as well as the invented reply. Trim the
  explanation in the same edit as the artifact.
- Each option’s lines are an observable result under the same input. Wrong
  and best differ in the lines, not only in adjectives. A wrong choice stays
  plausible. An empty result is an artifact (“No permitted page returned”),
  not an invented document.
- Branch rules are in [Branches and pull requests](#branches-and-pull-requests).
  Issue 26 stays open until the user closes it.

### Altitude reminder

| World | Levels 1–5 |
| --- | --- |
| 4 · Vector search | Nearby pages → organized search set → Recall@k / wait from approximate search → filter-first (tenant, region, date, permission) → index choice at scale |
| 5 · Hybrid search | Keyword and meaning lists → place-votes fused into one ranking → weighted lists → a bad fuse hides the page → measured mix on labeled asks |
| 6 · Reranking | Initial versus reordered shortlist → question/page pair → top-five result → skip the second pass for an exact lookup → cheap shrink, then expensive order |
| 7 · Query rewriting | Original and standalone ask → fake passage and real retrieved page → several asks, merged pages → resolved follow-up → judge the rewrite by pages found |
| 8 · Eval metrics | The two jobs scored apart → labeled case → offline replay → live signal beside gold results → a drop blocks the ship |
| 9 · Faithfulness | Source versus added claim → cited span versus claim → arrived versus stayed on the page → support rubric → cite or stop |
| 10 · Context engineering | Few-page pack → needed page buried in the middle → budget cutoff → placement by the ask → repeatable pack policy |
| 11 · Agentic RAG | Look / write / check → purposeful next lookup → dependent hops → stop when the page is absent → trace quality |
| 12 · Production RAG | Pre-ship gate → stale source → permission filter before writing → wait / cost limits → incident ownership and rollback trace |

### Editorial check (every scenario id)

1. The changed artifact is visible without reading the consequence.
2. Each outcome follows from its option under the same input.
3. Best versus wrong explains the decision, including wait or cost when the meters move that way.
4. Artifact, consequence, explanation, and meter direction agree.
5. Every term is already taught at this world and depth. No repeated copy. No kid register.

### Slices

- [x] **comparison (Sep 23–24).** Branch `issue-26/comparison`. Add the four
      kinds and the `chosen` / `better` view. Structural layouts. Short status,
      card not live. `claim-support` fixture in tests only — do not author
      world 9. Rewrite the worlds 1–3 scenarios that fail the editorial check,
      including `rag-basics.d1.s1`, and trim those explanations in the same
      edit. Validator set stays 1–3. Unit tests and `npm run validate` green.
      Then lint, build, and Playwright, because this slice changes the shared
      UI.
- [x] **vector-search (Sep 25–28).** Branch `issue-26/vector-search`. Author
      all 15 vector-search scenarios. Add world 4 to the validator set. Unit
      tests and the validator green. Editorial check done for those 15 before
      hybrid-rerank.
- [x] **hybrid-rerank (Sep 29–30).** Branch `issue-26/hybrid-rerank`. Author
      hybrid search and reranking (30 scenarios). Validator set adds 5 and 6.
      Unit tests and the validator after each world. Editorial check done.
      Then lint, build, and Playwright.
- [x] **rewrite-through-production (through Oct 8).** Branch
      `issue-26/rewrite-through-production`. Author query rewriting, eval
      metrics, faithfulness, context engineering, agentic RAG, and production
      RAG (90 scenarios). First real `step-trace` in world 7, `scorecard` in
      world 8, `claim-support` in world 9, and `context-pack` in world 10.
      Reuse those kinds in worlds 11–12 as the kind lock specifies. Validator
      set adds worlds 7 through 12 one world at a time. Unit tests and the
      validator after each world. Editorial check of all 90. Then
      `npm run validate`, `npm test`, `npm run lint`, `npm run build`, and
      `npm run test:e2e`. Check this box only then.

## 10/10 launch

Spec: `docs/rag-quest-10-10.md`. This section overrides older copy in §§1–4
where they conflict. Umbrella branch: `cursor/ten-out-of-ten-403b`. Do not
merge it to `main`.

### Locked decisions

- Launch learner: a working software engineer who builds or debugs RAG.
- Switches in `src/config/features.ts`, fixed at build time. `VITE_FEATURES=all`
  or a comma list. Dev-only `?flags=` preview. Nothing is deleted.
- Visible at launch: Learn path, Review, Glossary, Incidents, Streak.
- Hidden: boss, interview, readiness, weekly, quests, medals, locker, combo,
  spellbook, hints, XP UI, mascot, profile, world gate, pipeline strip,
  simulated ParamLab, live mode, analytics, problems, daily, X case study.
  `problems` and `daily` turn on in Phase 6. `xCaseStudy` turns on in Phase 5b.
- No personal tracking. Cookieless aggregate counts only, behind `analytics`.
- Real term plus a gloss at first use. No invented stand-ins.
- Saved progress only adds fields. Item ids stay stable.

### Scorecard

See section 2 of `docs/rag-quest-10-10.md` (quiz bias ≤42%, real-data labs,
launch nav of 4 destinations or fewer, initial JS ≤200 KB gzip, both Playwright
projects green).

### Phases

- [x] 0 Feature switches, lazy hidden routes, launch vs all-features Playwright, docs
- [x] 1 Seeded answer shuffle and quality rules
- [ ] 2 Content rewrite and soft-launch checkpoint
  - [x] Content rewrite (rationales, misconceptions, sources, ReportLink, and passing blind reviews for all 12 worlds)
  - [ ] Cloudflare Pages preview and handoff for 5–10 engineer testers
- [x] 3 Home, system theme, real globe
- [x] 4 Corpus and retrieval engine
- [x] 5 Sixty real-data labs and measured scenario meters
  - [x] Fix lab replay: fresh editable attempts with answers hidden until Ship, optional Skip beside Ship, saved completion preserved, and a Go to lab shortcut on cleared depths. Cover cleared-but-unsolved labs and replay after reload in Playwright. Validated: 812 unit tests, 85 Playwright tests, content validator, lint, and build.
  - [x] Highlight the correct scenario choice after Ship even when the learner selected a wrong option, and label it "Correct answer". Keep the evidence comparison below. Validated: failing-then-passing Level 4 regression at 360px, all 8 feedback/review/replay browser tests, lint, and build.
  - [x] Add explicit post-Ship solutions for every quiz format while preserving submitted answers. Label correct choices, show corrected pairs/placements/blanks/numbers/orders, and provide grader-accepted rewrite and map examples. Keep new reveals hidden before Ship and in delayed-feedback Screen mode; add regression coverage for every format. Validated: 842 unit tests, full 87-test browser suite plus the added mobile map check (6 targeted feedback/review tests), content validator, lint, and build; mobile map layout visually checked.
  - [x] Record the three q-075 context-order answers with the provided Gemini API key at no more than 15 RPM; review claims against each exact answer and context. Describe only observed differences. No local generative models or Ollama fallback for project data or evaluation. Offline all-MiniLM embeddings for the corpus and Phase 5b feed are allowed.
  - [x] Replace World 11's model-written step list with evidence of retrieval calls that actually ran; make the retrieve-again and stop decisions observable.
  - [x] Complete World 12's stale-index, injected-document, and cache-hit exercises with exact corpus operations or recorded evidence. Keep ACL and cost checks tied to their real inputs.
  - [x] Add nDCG, MRR, precision@k, and MMR to the glossary at their actual teaching levels; make World 8's MRR and nDCG calculations learner-computed from real ranked results.
- [x] 5b X algorithm case study, including a source-pinned exercise using published scoring weights
- [ ] 6 Problems page and daily challenge
- [ ] 7 Sharing
- [ ] 8 Feedback and cookieless analytics
- [ ] 9 Polish and launch QA

## Evidence-backed labs

Agreed October 2, 2026: [full plan](docs/evidence-backed-labs.md). This work
prioritizes learning quality over the old launch timetable. Preserve live
experimentation, teaching altitudes, saved progress, and evidence honesty.
Verify corpus artifacts before scored UI. No fresh-case assessment, arbitrary
free-text semantic grader, attempt telemetry, or new progress schema.

- [x] Inventory all 12 worlds on actual artifacts: 60 labs, 246 original grid points, verified contrasts/counterexamples and explicit gaps in docs/lab-evidence-inventory.md.
- [x] Repair missing evidence and verify dependent artifacts before UI.
- [x] Add per-query goals/scopes and a live benchmark matrix.
- [x] Upgrade and review all six finite interaction families.
- [x] Add causal views of actual boundaries, ranks, filters, context, traces, cache.
- [x] Review all 60 labs and align affected teaching content.
- [x] Complete quality acceptance under docs/lab-quality-rubric.md. docs/lab-final-acceptance.md records the current requirement audit, all-60 rescore and load review. Progression and meaningful decisions meet the 9/10 editorial targets; assessment validity meets 8/10. Final gates pass: 933 unit tests, 114 browser tests, all-60 finite reachability, content/artifacts, lint and build. Transfer remains unverified. Changes remain uncommitted on codex/evidence-backed-labs.
  - Second pass: all-60 decision review recorded in docs/lab-decision-review.md. Repairs add required chunk/code source checks, hybrid weight and context-size tradeoffs, measured IVF work, exact-scan work interpretation, and uneven rerank-benefit checks. The current unit suite passes 924 tests and all 60 labs remain reachable. Final rescoring and progression acceptance remain open.
  - Subsequent verification: 932 unit tests and the full 114-test browser suite passed. Twelve added complete-level paths cover all six families at desktop/mobile, keyboard result inspection, reduced motion and persistence. They exposed and fixed Enter on a disclosure advancing the lab. Visual review then removed duplicated fully retained context text; all twelve paths passed again. Content validation (806 items), all-60 finite checker, corpus truths, lint (six existing warnings), build and whitespace checks passed. Current all-level load refresh, final rescoring and final acceptance remain open.

## Ten introductory labs — completed implementation

The binary-lab follow-up and grilling are complete. Implement all ten together
under [the agreed implementation contract](docs/intro-lab-implementation.md).
The earlier all-60 acceptance does not close this new scope.

- [x] Two guided demonstrations: W1 D1 and W6 D1.
- [x] Eight evidence practices: W1 D2, W2 D1, W3 D1/D2, W4 D1,
      W6 D2, W10 D1 and W12 D2.
- [x] Explicit Check decision, wrong-answer correction/retry, current-case
      gating and fresh replay without a progress-schema change.
- [x] Finite completion proofs and all-ten desktop/mobile walkthroughs.
- [x] Full regression gates and requirement-by-requirement acceptance.
  - Acceptance: [intro-lab-acceptance](docs/intro-lab-acceptance.md). Final gates
    pass: 957 unit tests, 137 browser tests across all feature configurations,
    all-60 finite checker, content/corpus validation, lint and production build.
    Guided demos award participation XP without assessed-answer counters;
    practices require a current correct check. No inherited learning score or
    measured-transfer claim. All changes remain uncommitted.

## Backlog (deliberately not built)
- counterfactual tinkerer beyond ParamLab ·
  share-as-image cards · speed-streak XP · New Game+ · hermes `kind: 'interactive'` /
  ConceptFigure schema rewrite.
