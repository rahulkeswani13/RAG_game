# RAG Quest

RAG Quest teaches Retrieval-Augmented Generation through a free static browser
game. Learners range from first-time adults to engineers improving their RAG
systems knowledge. Learning mechanisms and making supported interventions are
the priority; interview theater and a launch date are not quality constraints.

## The lab task

Read the taught idea, manipulate an actual finite configuration or supplied
evidence, and inspect the resulting passages, rankings, recorded answers, or
executed operations. Ship when the authored requirements pass. Scenarios and
quizzes remain separate conceptual/contextual checks. Preserve existing earned
progress and replay.

The agreed redesign is docs/evidence-backed-labs.md. Verify artifacts before
scored behavior and UI. Each world adds one taught idea per depth. Early labs
stay simple; advanced interactions earn complexity through evidence.

## Truth and constraints

- Vite/React/TypeScript static SPA, no backend or accounts.
- Recorded generation is offline Gemini with provenance. Browser retrieval
  uses exact corpus data; precomputed cross-encoder scores are not live model
  execution. Cost and wait estimates are labeled as estimates.
- No fabricated failures, attention heatmaps, arbitrary free-text semantic
  grading, mandatory fresh cases, or attempt telemetry.
- Existing dark/light system theme, tokens, fonts, and surface identity remain.
- Keyboard play, 44px controls, 360px layout, and reduced motion are required.
- Finite goals must be reachable and controls observable. The same pure
  evaluator drives the browser and exhaustive build-time checks.

The human settled these decisions in this chat before implementation. This
document records that brief; it does not introduce a new visual direction.
