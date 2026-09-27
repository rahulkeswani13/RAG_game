# 🦝 RAG Quest

**Learn Retrieval-Augmented Generation by playing — for a working engineer who builds or debugs RAG.**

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
- **Depth towers**: every concept is playable at 5 altitudes. Each level is more precise. They are not age grades.
- **Lesson loop (~3 min)**: one production-failure *scenario challenge* (pick the fix, watch recall/faithfulness/latency/cost meters move) + a quiz burst.
- **Launch surface:** Home, Review, Glossary, Incidents, the streak, and an optional X feed case study. Boss fights, mock interview, Readiness %, weekly gauntlet, daily quests, medals, locker, combo, spellbook, hints, XP chrome, and the mascot stay in the repo behind build-time switches in `src/config/features.ts` (off unless explicitly enabled).
- **Retention on launch:** streaks and spaced review. The hire-bar systems above still record progress so a switch can turn them back on.
- **ParamLab**: live sliders for chunk size, top-k, overlap, hybrid mix, and rerank.
  Run is free; Ship when every goal chip is green.
- **Hints + spellbook** (switch off at launch): optional three-rung ladder (free hint, then 75% XP, then 50% reveal). Screen has no hints. 30 concept cards unlock on world clear or a miss, and auto-open on a second miss.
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
node --import tsx scripts/check-labs.ts # real-data and synthetic feed goal reachability
npm run validate:x-sources            # online HTTP check for pinned X source files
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

Game concept, code, and fictional feed content were authored with an AI pair-programmer.
Sounds are synthesized in WebAudio at runtime.

The optional [X feed case study](https://github.com/xai-org/x-algorithm/tree/4c5cfe8f07f1c76d4f04277e803f20e6039f5191)
explains public architecture and published parameter defaults from
`xai-org/x-algorithm` at commit `4c5cfe8f07f1c76d4f04277e803f20e6039f5191`
(checked 2026-09-26). Source: xai-org/x-algorithm,
[Apache License 2.0](https://github.com/xai-org/x-algorithm/blob/4c5cfe8f07f1c76d4f04277e803f20e6039f5191/LICENSE).
The lesson text, diagrams, and fictional mini-feed are original; no X posts or
source code are included. The browser lab uses precomputed Float32 binary
embeddings from all-MiniLM-L6-v2 for invented posts and viewers. Completion of
each viewer feed is saved in this browser. It does not predict X reach.
Not affiliated with or endorsed by X Corp.
