# AGENTS.md — RAG Quest

A free, addictive browser game teaching Retrieval-Augmented Generation (RAG).
**The full product plan, locked decisions, and ordered TODO live in `PLAN.md` —
read it before doing any work and check off tasks as you complete them.**
Upcoming work is the **Hire-bar quarter (epics 0–10)** section in `PLAN.md`.
Do not skip ahead: finish the next unchecked epic on a new branch + PR from
latest `main`. Grill locks in that section override older copy in §§1–4 when
they conflict (example: readiness weights, one play path, no 54-lesson studio).

**Learning locks below override PLAN.md when they conflict on copy or topic
introduction** (example: adult voice, not ELI5 kites; teach before ParamLab
sliders). Epic order in PLAN.md is unchanged.

## Stack
Vite + React 19 + TypeScript + Tailwind v4 · Zustand (persist → localStorage,
versioned schema) · React Router · zod · Vitest · Playwright. No backend.

## Commands
- `npm run dev` — dev server
- `npm run build` — typecheck (`tsc -b`) + production build; must stay green
- `npm run lint` — oxlint
- `npm test` — vitest unit tests (logic must be TDD'd: failing test first)
- `npm run test:e2e` — Playwright (4 smoke tests in `tests/e2e/`)
- `npx tsx scripts/validate-content.ts` — content validator (must pass on all JSON)

## Structure rules
- Game logic = pure functions in `src/game/engine/` & `src/game/progression/`.
  No React imports there — everything unit-testable.
- Content lives in `src/content/worlds/*.json`, validated by zod schema in
  `src/content/schema.ts`. Never hand-edit generated JSON without re-running
  the validator.
- Design tokens only from `src/index.css` (`--rq-*` vars / Tailwind theme
  colors: retrieval, generation, evalmint, agentic, medal, danger). No hex
  literals in components.
- Motion: CSS transitions + WAAPI only. transform/opacity only. Entries ease-out
  `var(--rq-ease-out)`, exits faster than enters, nothing enters from scale(0),
  press feedback `scale(0.97)` ~140ms. Keyboard interactions: no animation.
- Copy: ≤280-char prompts, ≤200-char explanations, active voice, sentence case.
  Adult language only. UI chrome never starts lowercase (`Cleared`, `← Map`).
- a11y floor: ≥44px touch targets, visible focus rings, keyboard-playable,
  `prefers-reduced-motion` respected.

## Learning and content

Primary job is **learning RAG**, from a first-time adult to an engineer
upskilling. Interview prep and L7 theater come later; do not design new
content around a hire-bar score.

- **Adult language only.** No kid register: no kites, dragons, toy-rooms,
  lemonade stands, or acronym jokes (“R is for Roaring”). Same adult voice
  in worlds and on the depth tower.
- **One topic per world, five altitudes.** Depths get more precise; they are
  not five unrelated chapters and not age grades (child / teen / expert).
- **Tower labels:** `Level {n}` plus 2–3 words for that altitude
  (World 1: Look first, Why look, Two scores, Two failures, Cite or stop).
- **Teach, then use.** Never show a term (recall, faithfulness, latency, cost,
  chunk, top-k, overlap, hybrid, rerank, …) or a slider until a teach panel
  (or an earlier level in that world) has already explained it.
- **Teach before the challenge.** For a new topic, explain panels come first,
  then scenario, then quiz. Do not open on ParamLab or a sandbox if those
  knobs have not been taught.
- **Meters match what was taught.** Early altitudes may show only the two
  page-dials in plain English (found the right pages / stuck to the pages).
  Named metrics appear only after the naming lesson. Hide untaught dials
  until they are taught.
- **Glossary is a dictionary**, not the course. Hover defines a word already
  used in a panel. Spellbook is a pocket card after the idea is met.
- **Wrong answers are real mistakes**, not comedy. Process of elimination
  is not teaching.

## Conventions
- **NEVER run `git commit`, `git push`, or any remote/git-mutating command.
  No commits, no pushes, no branch changes unless the user explicitly asks
  in that session.** Working tree stays uncommitted; user owns all git ops.
- TypeScript strict; no `any`; exports typed.
- Tests colocated as `*.test.ts` next to units or in `tests/`.
- Commit style: imperative mood ("add combo multiplier", not "added").
