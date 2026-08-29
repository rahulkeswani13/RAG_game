# RAG Quest — Build Plan

> A free, addictive browser game teaching Retrieval-Augmented Generation from
> ELI5 to interview-expert depth. Pure static SPA, no backend, no accounts,
> localStorage progress, all content AI-generated at build time.
> Portfolio piece + personal interview prep tool.
>
> **Next work:** [Hire-bar quarter (epics 0–10)](#hire-bar-quarter-epics-010).
> Agents in a new chat: read that section first. One epic → one branch → one PR
> from latest `main`. Do not implement later epics in the same PR.

## 1. Locked decisions
- Stack: Vite + React 19 + TypeScript + Tailwind v4 + Zustand (persist → localStorage)
- Zero backend, zero signup, everything free; deploy Cloudflare Pages ($0)
- Core loop (~3 min): scenario challenge + 4-question quiz burst per lesson node
- WIRED-style depth towers: every concept playable at 5 depths (child → expert)
- Boss-battle "interviewer" per world → aggregate Interview Readiness %
- Retention: streaks(+freeze), XP/levels, daily quests, combo multipliers,
  medals (~30), unlockable skins/themes, personal bests (no leaderboards),
  mascot "RAGgy the Retrieval Raccoon", heavy juice, dark-first + light theme.
  NO hearts/lives. NO analytics/tracking.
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

## Backlog (deliberately not built)
- counterfactual tinkerer beyond ParamLab ·
  share-as-image cards · speed-streak XP · New Game+ · hermes `kind: 'interactive'` /
  ConceptFigure schema rewrite.
