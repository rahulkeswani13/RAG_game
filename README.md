# 🦝 RAG Quest

**Learn Retrieval-Augmented Generation by playing — from explain-like-I'm-five to interview expert.**

A free, fully static browser game. No backend, no accounts, no tracking — your
progress lives in your own browser.

| | | |
|---|---|---|
| ![Vector Field map](docs/shot-map.png) | ![Depth tower](docs/shot-tower.png) | ![Scenario challenge](docs/shot-lesson.png) |
| *The Vector Field* | *5-depth tower* | *Fix the pipeline, watch the meters* |

## The game

- **12 worlds** — RAG basics → chunking → embeddings → vector search → hybrid/RRF →
  reranking → query rewriting/HyDE → evaluation → faithfulness → context engineering →
  agentic RAG → production concerns.
- **WIRED-style depth towers**: every concept is playable at 5 altitudes, from ELI5 to grad-student-cruel.
- **Lesson loop (~3 min)**: one production-failure *scenario challenge* (pick the fix, watch recall/faithfulness/latency/cost meters move) + a rapid 4-question quiz burst.
- **Boss battles**: face a snarky interviewer — 10 timed questions, 3 lives — and grow your
  **Interview Readiness %** (30% depth mastery + 20% boss scores + 15% lesson coverage + 20% Screen best + 15% best 3 incident grades).
- **Retention stack**: streaks with freezes, daily quests, combo multipliers, XP/levels,
  22 medals, unlockable themes, and RAGgy the Retrieval Raccoon judging your answers.
- **ParamLab**: live sliders for chunk size, top-k, overlap, hybrid mix, and rerank.
  Run is free; Ship when every goal chip is green.
- **Hints + spellbook**: optional three-rung ladder (free hint, then 75% XP, then 50% reveal). Screen has no hints. 30 concept cards unlock on world clear or a miss, and auto-open on a second miss.
- **Variant packs**: each of the eight interactive widgets (numeric, scatter, buckets, hunt, judge, querylab, stages, cloze) ships three or more different decisions — not noun-swaps.

## Stack

Vite · React 19 · TypeScript strict · Tailwind v4 · Zustand (persisted, versioned,
migrating) · zod · Vitest (40 unit tests) · Playwright (4 e2e). Pure static output —
no server, ever.

## Run it

```bash
npm install
npm run dev          # play locally
```

### Quality gates

```bash
npm run build        # typecheck + production build
npm run lint         # oxlint
npm test             # vitest units (engine math, streaks, quests, medals, readiness)
npm run test:e2e     # playwright smoke suite
npx tsx scripts/validate-content.ts  # content validator over all world JSON
```

## Deploy (Cloudflare Pages)

Build command `npm run build`, output dir `dist`. Or:

```bash
npx wrangler login
npx wrangler pages deploy dist --project-name rag-quest
```

SPA fallback ships via `public/_redirects`.

## Design notes

- **Signature element**: the world map is a projected embedding space — clustered
  nodes, similarity edges, your avatar-vector drifting toward mastered clusters.
  The map itself teaches embeddings.
- Tokens only (`--rq-*`), dark-first with earnable light theme; Bricolage Grotesque /
  Instrument Sans / JetBrains Mono; motion is transform/opacity-only with custom
  easing curves, exits faster than entries, nothing enters from scale(0);
  `prefers-reduced-motion` swaps confetti/shake for static feedback.
- Full keyboard playability (1–9 to answer, ⏎ to submit), ≥44px touch targets,
  visible focus rings.

## License / attribution

Game concept, code, and all generated content authored with an AI pair-programmer.
No third-party assets; sounds are synthesized in WebAudio at runtime.
