# AGENTS.md — RAG Quest

A free, addictive browser game teaching Retrieval-Augmented Generation (RAG).
**The full product plan, locked decisions, and ordered TODO live in `PLAN.md` —
read it before doing any work and check off tasks as you complete them.**
Upcoming work is the **10/10 launch** in `PLAN.md` and `docs/rag-quest-10-10.md`.
Hire-bar epics 0–10 and scenario evidence are done. Land this work on the
umbrella branch `cursor/ten-out-of-ten-403b` (GitHub issue creation was blocked
in the implementing session, so there is no issue number yet). Do not commit
to `main` or merge to `main`. Grill locks in `PLAN.md` override older copy in
§§1–4 when they conflict. The 10/10 section overrides those locks where it
says so (feature switches, real terms, all worlds unlocked at launch).

**Learning locks below override older PLAN.md copy when they conflict on copy
or topic introduction** (example: adult voice; real term plus a gloss at first
use; no invented stand-ins). Epic order in PLAN.md is unchanged. Launch
switches live in `src/config/features.ts` and default off. Hidden screens stay
in the repo.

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

These locks apply to **every world**, not only World 1. World 2+ must follow
the same progression and “no untaught junk” rules. World 1 L1–L5 is the
worked example.

- **Adult language only.** No kid register: no kites, dragons, toy-rooms,
  lemonade stands, or acronym jokes (“R is for Roaring”). Same adult voice
  in worlds and on the depth tower.
- **One topic per world, five altitudes.** Depths get more precise; they are
  not five unrelated chapters and not age grades (child / teen / expert).
  Each level adds **one** new idea (or names an idea already felt). Do not
  smuggle the next world’s mechanics into this world’s pictures or chrome.
- **Tower labels:** `Level {n}` plus 2–3 words for that altitude
  (World 1: Look first, Why look, Two scores, Two failures, Cite or stop).
- **Real term plus gloss at first use; no invented stand-ins.** The first
  mention in a world uses the real term with a plain gloss, then the real
  term only. Do not invent stand-ins (“writer”, “meaning point”, “the ask”,
  “first grab”). A slider or a diagram still waits until a teach panel (or an
  earlier level in that world) has explained the idea. A caption does not
  excuse a jargon visual. Reusing `PipelineDiagram`, `ChunksVisual`,
  `RerankBars`, or `MetricsRadar` as decoration on an early level is a bug.
- **Visuals match the altitude.** Build a picture that only uses ideas
  already taught. World 1 pattern to copy: L1 look-up loop / closed vs open
  book; L2 few pages vs whole pile; L3 missed page vs invented claim, then
  name Recall@k / Faithfulness only; L4 trim-and-cite, then wait vs bill;
  L5 cite-or-stop, then index / weights / long window. Do **not** show
  `512t`, “idea-shaped”, hybrid+RRF, cross-encoder, or a six-box ingest
  pipeline until that world has taught those pieces.
- **No silent fallback to junk.** `visual: 'none'` or a missing visual must
  render nothing (or a taught diagram for that world+depth). Never fall
  through to the full pipeline / chunk / rerank widget.
- **Teach before the challenge.** For a new topic, explain panels come first,
  then scenario, then quiz. Do not open on ParamLab or a sandbox if those
  knobs have not been taught.
- **Meters match what was taught.** Early altitudes may show only the two
  page-dials in plain English (found the right pages / stuck to the pages).
  Named metrics appear only after the naming lesson. Hide untaught dials
  until they are taught. Speed / cost appear only after a panel has said
  wait vs bill. Say which way is good: higher for the two % bars; lower
  for wait and cost.
- **Starting numbers need a legend.** Do not say “watch the meters.” Name
  what 55% / 60% (or 0.9s / $1.00) are: the **bot right now**, not the
  player’s grade. A good change moves the bars; a bad one moves them the
  wrong way. Update the bars when the player picks, not only after Ship.
- **Chrome stays quiet until taught.** Do not put INGEST / EMBED / RERANK /
  hybrid strips, “New: term · term · term” glossary dumps, or footer
  slogans (`512t/50 default`) on a level that has not taught those stages.
  Glossary is a **dictionary**, not the course: hover defines a word already
  used in a panel. Spellbook is a pocket card after the idea is met.
- **Quizzes, hints, and reveals follow the same lock.** Do not ask about
  prefill, first-token, bi-encoder, or RAGAS on a level that only taught
  “wait before the first word.” Wrong answers are real mistakes, not
  comedy. Process of elimination is not teaching.

## Conventions
- **No local generative models for project data or evaluation.** Use the
  provided `GEMINI_API_KEY` in `.env.local` for real recorded answers and
  model-assisted annotations. Gemini is limited to **15 requests per minute**;
  cap all recording and annotation runs at that rate, including retries, and
  run those scripts one at a time. Never use Ollama or another local generative
  model as a fallback. The existing offline all-MiniLM embedding model may be
  used for the Phase 5b fictional feed's vectors; it does not write answers or
  annotations. Keep API keys out of tracked files and logs.
- **NEVER run `git commit`, `git push`, or any remote/git-mutating command.
  No commits, no pushes, no branch changes unless the user explicitly asks
  in that session.** Working tree stays uncommitted; user owns all git ops.
- TypeScript strict; no `any`; exports typed.
- Tests colocated as `*.test.ts` next to units or in `tests/`.
- Commit style: imperative mood ("add combo multiplier", not "added").
