# RAG Quest — Build Plan

> A free, addictive browser game teaching Retrieval-Augmented Generation from
> ELI5 to interview-expert depth. Pure static SPA, no backend, no accounts,
> localStorage progress, all content AI-generated at build time.
> Portfolio piece + personal interview prep tool.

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

## Epic 2 — One runner + widgets (2026-08-28)
- [x] One play path: LearnRunner on `/play/:depth`; `/learn/:depth` redirects there.
      NodeDetail is a single Play / Re-play CTA. Glossary links go to `/play`.
- [x] Step builder keeps explain → sandbox → paramlab → scenario → quizzes.
      Param lab still appears when `paramLabFor` has goals (chunking/embeddings d1).
      3 quiz if any teach step, else 4.
- [x] Shared `ScenarioPrompt`. `grade()` 0..1 + `passed` (≥0.8; querylab uses minCoverage).
- [x] Live-until-green on structured editors. Ship (not Submit) on quiz/scenario. Start over
      clears the draft on structured formats. MCQ/multi/hunt/judge stay unspoiled until Ship.

## Backlog (deliberately not built)
- counterfactual tinkerer beyond ParamLab ·
  share-as-image cards · speed-streak XP · New Game+ · hermes `kind: 'interactive'` /
  ConceptFigure schema rewrite.
