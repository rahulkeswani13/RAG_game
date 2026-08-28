# AGENTS.md — RAG Quest

A free, addictive browser game teaching Retrieval-Augmented Generation (RAG).
**The full product plan, locked decisions, and ordered TODO live in `PLAN.md` —
read it before doing any work and check off tasks as you complete them.**
Upcoming work is the **Hire-bar quarter (epics 0–10)** section in `PLAN.md`.
Do not skip ahead: finish the next unchecked epic on a new branch + PR from
latest `main`. Grill locks in that section override older copy in §§1–4 when
they conflict (example: readiness weights, one play path, no 54-lesson studio).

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
- a11y floor: ≥44px touch targets, visible focus rings, keyboard-playable,
  `prefers-reduced-motion` respected.

## Conventions
- **NEVER run `git commit`, `git push`, or any remote/git-mutating command.
  No commits, no pushes, no branch changes unless the user explicitly asks
  in that session.** Working tree stays uncommitted; user owns all git ops.
- TypeScript strict; no `any`; exports typed.
- Tests colocated as `*.test.ts` next to units or in `tests/`.
- Commit style: imperative mood ("add combo multiplier", not "added").
