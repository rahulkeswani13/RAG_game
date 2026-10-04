# 🦝 RAG Quest

**Learn Retrieval-Augmented Generation by playing — for a working engineer who builds or debugs RAG.**

A free, fully static browser game. No backend, no accounts, no tracking — your
progress lives in your own browser.

## Status

On `main` as of October 4, 2026 (merge of PR #33). Phases 0, 1, 3, 4, 5, and 5b of the [10/10 plan](docs/rag-quest-10-10.md) are in. Phase 2's content rewrite is in; the Cloudflare preview for a small tester group is not. The [evidence-backed labs](docs/evidence-backed-labs.md) pass is in: 60 real-data labs over the shipped corpus.

Still open: Phase 6 (problems and daily challenge), Phase 7 (sharing), Phase 8 (feedback and cookieless analytics), and Phase 9 (polish and launch QA).

The default header is Home, Review, Glossary, the day streak, and a system / light / dark theme control. The X feed case study is on. Boss fights, mock interview, readiness, the weekly gauntlet, quests, medals, the locker, combo, spellbook, hints, XP chrome, the mascot, profile, the world gate, the pipeline strip, the simulated ParamLab, live mode, analytics, the problems nav, and the daily challenge stay in the repo behind `src/config/features.ts`.

## Screenshots

Light mode, except the medal cabinet.

| Home · globe | Home · learning path |
|---|---|
| ![Home globe](docs/home-globe.png) | ![Learning path](docs/home-journey.png) |
| Lesson and glossary terms placed by all-MiniLM-L6-v2. | Twelve worlds, five levels each. |

| Production RAG · depth tower | Reranking lab |
|---|---|
| ![Production RAG depths](docs/production-depths.png) | ![Reranking lab](docs/lab-rerank.png) |
| Last world. Levels 1–4 are cleared here so level 5 is open. | World 6, level 5. One setup, two queries, a second-pass control and a candidate-depth slider. |

![Medal cabinet](docs/medals.png)

*Medal cabinet, level, and streak. Hidden at launch. This shot uses the dev preview `?flags=medals,xpUi` and sample progress (level 3, a 7-day streak, 6 of 22 medals).*

## The game

- **12 worlds** — RAG basics → chunking → embeddings → vector search → hybrid/RRF →
  reranking → query rewriting/HyDE → evaluation → faithfulness → context engineering →
  agentic RAG → production RAG.
- **Five altitudes per world.** Each level adds one idea. They are not age grades.
- **Level loop:** two teach panels, then a real-data lab, then one scenario and two quiz questions. Labs use the shipped corpus and, where a lab needs an answer, a recorded one. Ship waits until the measured goals and the lab's own checks are met.
- **Home:** a globe of the course's own lesson and glossary embeddings, then a vertical learning path. All worlds are open. Inside a world, level *n* opens after level *n − 1* is cleared (World 1 opens all five).
- **Review:** misses return on a spaced schedule. The streak is the retention chrome that is on.
- **Hints, spellbook, XP, medals, and the simulated ParamLab** stay behind switches. The simulated bench (chunk size, top-k, overlap, hybrid mix, rerank) is not what a level opens on.

## Stack

Vite · React 19 · TypeScript strict · Tailwind v4 · Zustand (persisted, versioned,
migrating) · zod · Vitest · Playwright. Pure static output — no server.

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

- **Signature element:** the home globe is a real embedding of this course's
  lessons and glossary terms (all-MiniLM-L6-v2, then PCA). The path under it is
  the twelve worlds.
- Tokens only (`--rq-*`). Theme follows the system, or an explicit light or dark
  choice. Bricolage Grotesque / Instrument Sans / JetBrains Mono. Motion is
  transform/opacity-only, exits faster than entries, nothing enters from
  scale(0). `prefers-reduced-motion` is respected.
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
