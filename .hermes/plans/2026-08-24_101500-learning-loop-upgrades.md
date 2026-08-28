# Learning-Loop Upgrades — Implementation Plan

> **For Hermes:** Execute task-by-task with the test-driven-development skill (RED → GREEN → verify full suite → next task).
>
> **HARD RULE (AGENTS.md):** NO `git commit` / `git push` / branch ops at any point. Where the standard TDD loop says "commit", run the **Checkpoint** command block instead. The user owns all git operations.

**Goal:** Ship four retention/learning upgrades — real spaced repetition (Leitner boxes), a corrected Interview Readiness formula, a weekly seeded gauntlet, and a mock-interview mode — without breaking any existing behavior.

**Architecture:** All game logic stays as pure functions in `src/game/engine/` and `src/game/progression/` (per AGENTS.md structure rules). One localStorage schema bump (v2 → v3) covers the new persistent fields. Screens are thin consumers of the stores. Every phase ends with the full quality-gate suite green.

**Tech Stack:** Vite · React 19 · TypeScript strict · Zustand persist (versioned) · Vitest · Playwright. No new dependencies.

---

## Safety model ("nothing should break")

1. **Task 0 establishes the baseline.** All five gates must be green before touching anything, so any later failure is attributable.
2. **One schema bump, total-sanitizer migration.** `migrateProgress()` already rebuilds every field from raw input and ignores `_fromVersion`. Adding fields = extend `DEFAULTS` + add sanitizers. Old v2 blobs load unchanged. We additionally add an explicit `migrate` option to the Zustand `persist` config (it is currently missing — a version mismatch would log "State loaded from storage couldn't be migrated" even though the custom `merge` rescues it).
3. **Additive-first ordering.** Phases 1–4 never mutate existing behavior except: (a) the readiness formula (Phase 2 — intentionally changed, tests updated first), (b) one placeholder quest entry (Phase 1), (c) README wording. Nothing else existing is edited.
4. **Checkpoint after every task:** targeted test → full unit suite; full gates after every phase. E2E + validator + manual smoke at the very end.
5. **Highest-risk work deferred.** The LearnRunner/LessonRunner consolidation and the counterfactual tinkerer depend on refactoring two 500-line screens; they are explicitly out of scope (see Backlog) to protect the working game.

---

## Task 0 — Baseline (no code changes)

**Objective:** Prove the repo is green before starting.

Run, in order, from repo root:

```bash
git status --short        # expect: empty (clean tree)
npm run build             # expect: exit 0
npm run lint              # expect: exit 0
npm test                  # expect: all units pass (currently 14 suites)
npx tsx scripts/validate-content.ts   # expect: pass
npm run test:e2e          # expect: existing specs pass
```

Record the passing unit-test count. If anything fails here, STOP and report — do not start Phase 1 on a red base.

---

## Phase 1 — Real spaced repetition (Leitner boxes)

**Why:** `MissItem` currently carries a single `due` dayKey, so every miss returns once and vanishes. We upgrade it to a 5-box Leitner schedule and fix the placeholder "Review 3 misses" quest, which today completes on any 3 answers (`src/game/progression/quests.ts:29` maps it to `metric: 'answers'`).

### Task 1.1: Shared hash utility (DRY prep)

**Files:**
- Create: `src/game/engine/hash.ts`
- Create: `tests/hash.test.ts`
- Modify: `src/game/progression/quests.ts` (import shared `hashString`, delete private `hash`; keep behavior identical)

**Step 1 — RED:** `tests/hash.test.ts`

```ts
import { describe, expect, it } from 'vitest'
import { hashString } from '../src/game/engine/hash'

describe('hashString', () => {
  it('is deterministic (FNV-1a 32-bit)', () => {
    expect(hashString('2026-08-24')).toBe(hashString('2026-08-24'))
  })
  it('differs for different inputs', () => {
    expect(hashString('a')).not.toBe(hashString('b'))
  })
})
```

Run: `npx vitest run tests/hash.test.ts` → FAIL (module missing).

**Step 2 — GREEN:** move the FNV-1a body from `quests.ts` verbatim:

```ts
export function hashString(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
```

**Step 3:** `quests.ts` imports it; `tests/quests.test.ts` (determinism tests) must still pass unchanged — proves the refactor is behavior-neutral.

Run: `npx vitest run tests/quests.test.ts tests/hash.test.ts` → PASS.

### Task 1.2: Leitner scheduler (pure engine)

**Files:**
- Create: `src/game/engine/srs.ts`
- Create: `tests/srs.test.ts`

**Step 1 — RED:** `tests/srs.test.ts` (key behaviors):

```ts
import { describe, expect, it } from 'vitest'
import { BOX_INTERVALS, scheduleReview, isDue, GRADUATED } from '../src/game/engine/srs'

const mk = (over = {}) => ({ itemId: 'q1', tag: 't', due: '2026-08-25', created: '2026-08-24', box: 1, ...over })

describe('scheduleReview', () => {
  it('correct answer promotes box and pushes due out by that box interval', () => {
    const next = scheduleReview(mk(), true, '2026-08-24')
    expect(next.box).toBe(2)
    expect(next.due).toBe('2026-08-26') // BOX_INTERVALS[2] = 2 days
  })
  it('wrong answer resets to box 1 due tomorrow', () => {
    const next = scheduleReview(mk({ box: 4 }), false, '2026-08-24')
    expect(next.box).toBe(1)
    expect(next.due).toBe('2026-08-25')
  })
  it('graduates after the last box', () => {
    const top = mk({ box: BOX_INTERVALS.length })
    expect(scheduleReview(top, true, '2026-08-24').box).toBe(GRADUATED)
  })
  it('never schedules into the past', () => {
    const next = scheduleReview(mk({ due: '2026-08-01' }), false, '2026-08-24')
    expect(next.due).toBe('2026-08-25')
  })
})

describe('isDue', () => {
  it('due today or earlier counts; future does not', () => {
    expect(isDue(mk({ due: '2026-08-24' }), '2026-08-24')).toBe(true)
    expect(isDue(mk({ due: '2026-08-23' }), '2026-08-24')).toBe(true)
    expect(isDue(mk({ due: '2026-08-25' }), '2026-08-24')).toBe(false)
  })
})
```

Run: `npx vitest run tests/srs.test.ts` → FAIL.

**Step 2 — GREEN:** `src/game/engine/srs.ts`:

```ts
import { addDaysKey, dayKey } from '../progression/streaks'
import type { MissItem } from '../progression/migrations'

export const BOX_INTERVALS = [1, 2, 5, 12, 30] // days per box (index = box number)
export const GRADUATED = Infinity

export function scheduleReview(miss: MissItem, correct: boolean, todayKey: string): MissItem {
  if (!correct) return { ...miss, box: 1, due: addDaysKey(todayKey, BOX_INTERVALS[0]) }
  const box = (miss.box ?? 1) + 1
  if (box > BOX_INTERVALS.length) return { ...miss, box: GRADUATED, due: addDaysKey(todayKey, BOX_INTERVALS[BOX_INTERVALS.length - 1]) }
  return { ...miss, box, due: addDaysKey(todayKey, BOX_INTERVALS[box - 1]) }
}

export function isDue(miss: MissItem, todayKey: string): boolean {
  return miss.due <= todayKey
}
```

Note: `box` becomes part of `MissItem` in Task 1.3; writing the type change there keeps TS strict happy — do Tasks 1.2+1.3 back-to-back before running the full suite (the targeted srs run above will fail on types until 1.3 lands; that is expected RED).

**Day-key arithmetic reuses `addDaysKey`/`dayKey` from `streaks.ts`** — already DST-tested; do not reimplement.

### Task 1.3: Schema v3 — `box` on misses + `gauntletBest` (forward-declares Phase 3)

**Files:**
- Modify: `src/game/progression/migrations.ts` (PROGRESS_VERSION 2→3, `MissItem.box`, `ProgressShape.gauntletBest`, DEFAULTS, sanitizer)
- Modify: `tests/migrations-v2.test.ts` → rename/add `tests/migrations-v3.test.ts` covering both shapes

**Step 1 — RED:** new tests:

```ts
it('v2 blob (no box, no gauntletBest) migrates with defaults', () => {
  const out = migrateProgress({ misses: [{ itemId: 'x', tag: 't', due: '2026-08-21', created: '2026-08-20' }] }, 2)
  expect(out.version).toBe(PROGRESS_VERSION) // 3
  expect(out.misses[0].box).toBe(1)
  expect(out.gauntletBest).toEqual({})
})
it('garbage box and gauntletBest are sanitized', () => {
  const out = migrateProgress(
    { misses: [{ itemId: 'x', tag: 't', due: 'd', created: 'c', box: 'nine' }], gauntletBest: { '2026-W34': 'high' } }, 2)
  expect(out.misses[0].box).toBe(1)
  expect(out.gauntletBest).toEqual({})
})
it('valid gauntletBest survives', () => {
  const out = migrateProgress({ gauntletBest: { '2026-W34': 80 } }, 3)
  expect(out.gauntletBest['2026-W34']).toBe(80)
})
```

**Step 2 — GREEN (edits):**
- `MissItem`: add `box: number | typeof Infinity` — JSON can't hold `Infinity`; represent graduated as a large sentinel constant instead. Concretely: export `GRADUATED_BOX = 99` from `migrations.ts` (or reuse `srs.ts` value) and type `box: number`; sanitizer clamps to integers 1..99, default 1.
- `ProgressShape`: add `gauntletBest: Record<string, number>`; DEFAULTS `gauntletBest: {}`; new sanitizer mirroring `stringNumRecord(r.gauntletBest)`.
- `PROGRESS_VERSION = 3`.

**Step 3 — Zustand persist migration hook.** In `src/game/state/progress.ts` persist options add:

```ts
migrate: (persisted: unknown, fromVersion: number) =>
  ({ progress: migrateProgress((persisted as { progress?: unknown })?.progress ?? persisted, fromVersion) }),
```

Keep the existing custom `merge`. Add a store-level hydration test in `tests/progress.test.ts` (pattern: seed a fake `StateStorage` returning a v2-shaped blob, create the store via `createProgressStore(fakeStorage)`, assert `useStore.getState().misses[0].box === 1`). Follow however existing progress tests stub storage; if they don't hydrate, test via `hydrate()` on a temp store instance.

**Checkpoint:** `npm test` full suite green (old migration tests updated to expect v3 defaults where they asserted `PROGRESS_VERSION`).

### Task 1.4: `recordReview` store action + real review quest

**Files:**
- Modify: `src/game/state/progress.ts` (new action `recordReview`)
- Modify: `src/game/progression/quests.ts` (`reviews` metric; replace placeholder pool entry)
- Modify: `tests/quests.test.ts`, `tests/progress.test.ts`

**Behavior contract:**

```ts
recordReview: (results: { itemId: string; correct: boolean; xpEach: number }[]) => void
// for each result:
//   - reschedule/remove the miss via scheduleReview (drop when box hits graduated sentinel)
//   - answers += 1, correct += (correct ? 1 : 0), xp += xpEach
//   - DayCounters.reviews += 1  (one review = one graded attempt, right or wrong)
// bumps streak like recordActivity does; runs addQuestProgress + withMeta
```

**RED tests:**
- `tests/quests.test.ts`: pool contains a quest with `metric: 'reviews'`; `evaluateQuests([{ metric:'reviews', target:3, id:'x', title:'y' }], { answers: 99, correct: 99, xp: 99, lessons: 9, maxDepth: 9, reviews: 2 })` → NOT completed; with `reviews: 3` → completed. Determinism tests unchanged.
- `tests/progress.test.ts`: after `addMiss('q1','t')` then `recordReview([{ itemId:'q1', correct:true, xpEach:5 }])`: miss moved to box 2 / due +2d; xp +5; `stats.answers` +1; streak advanced; quest counters include reviews. After enough consecutive correct reviews (walk boxes 1→5), the miss disappears.

**GREEN edits:** add `reviews: number` to `DayCounters`; pool line becomes `{ title: 'Review 3 missed questions', metric: 'reviews', target: 3 }`. Note: quest `id`s embed `${metric}-${target}`, so today's already-completed set may lose one match on release day — acceptable, daily quests roll anyway (document in PR description to the user, no code mitigation needed).

### Task 1.5: Review drill surface (thin UI)

**Files:**
- Create: `src/content/index.ts` addition: `findItem(id: string): Item | undefined` (flat scan across `worlds`; memoize in module scope)
- Create: `src/screens/ReviewRunner.tsx` + route `/review` in `src/App.tsx`
- Modify: `src/screens/Profile.tsx` (existing "due" count at `Profile.tsx:48` becomes a link into `/review`), `src/screens/QuestsDrawer.tsx` (same)

**Scope guard:** Reuse the existing quiz-step rendering pattern from `LearnRunner` (question → answer → explanation), no new motion patterns, keyboard 1–4 + Enter identical to existing runners. Grading calls `recordReview`. Empty-due state renders "Nothing due — come back tomorrow" with RAGgy idle line. If `LearnRunner` internals make reuse awkward, copy the minimal question card rather than refactoring LearnRunner (refactor is explicitly out of scope).

**Test:** `tests/e2e/review.spec.ts` — seed localStorage with a v3 progress blob containing one due miss → open `/review` → answer via keyboard → due count decrements on Profile. Plus a unit test for `findItem` in `tests/lessons.test.ts` style.

**Phase 1 Checkpoint:**

```bash
npm run build && npm run lint && npm test
```

All green → proceed.

---

## Phase 2 — Fix Interview Readiness (count Learn-mode progress)

**Why:** `src/game/engine/readiness.ts` sums only `${worldId}-core` depth clears; a Learn-first player never moves their %. New formula: **45% depth mastery + 35% boss scores + 20% lesson coverage** (coverage = `lessonsSeen` over 60 slots, helper `coveragePct` already exists in `migrations.ts:182`).

### Task 2.1

**Files:**
- Modify: `tests/readiness.test.ts` (update expectations FIRST)
- Modify: `src/game/engine/readiness.ts`
- Modify: call sites (grep `readiness(` — expect `Profile.tsx` and possibly `Map.tsx`) to pass `lessonsSeen`
- Modify: `README.md` line describing "60% depth mastery + 40% boss scores"

**Step 1 — RED:** new expectations in `tests/readiness.test.ts`:

```ts
it('zero progress stays 0', () => ...)
it('full learn coverage alone yields 20', () => {
  // all lessonsSeen filled, no depths, no bosses → 100*0.2 = 20
})
it('depth-only maxes at 45+0 (bosses empty)', () => ...)
it('full everything = 100', () => ...)
it('signature stays (nodes, bosses, lessonsSeen?) — omitted lessonsSeen behaves as 0 coverage', () => ...)
```

**Step 2 — GREEN:**

```ts
export function readiness(
  nodes: Record<string, { depthsCleared: number[] }>,
  bosses: Record<string, number>,
  lessonsSeen?: Record<string, number[]>,
): number {
  const depthPct = /* existing calc */ 
  const bossPct = /* existing calc */
  const covPct = lessonsSeen ? coveragePctFrom(lessonsSeen) : 0
  return Math.round(depthPct * 0.45 + bossPct * 0.35 + covPct * 0.2)
}
```

Import `coveragePct` from `../progression/migrations` (it takes a `ProgressShape` — either loosen it to accept `{ lessonsSeen }` or inline the 60-slot math; prefer loosening the param type to `Pick<ProgressShape,'lessonsSeen'>`, updating its own test if needed).

**Checkpoint:** `npm run build && npm run lint && npm test`.

---

## Phase 3 — Weekly seeded gauntlet

**Why:** Daily quests are date-seeded; a weekly 10-question challenge with a personal best gives weekend players a reason to return and fulfills PLAN.md's "personal bests" promise.

### Task 3.1: `weekKey` (pure)

**Files:** Create `src/game/engine/weeks.ts`, `tests/weeks.test.ts`

Contract: `weekKey(date: Date): string` → `"YYYY-Www"` (ISO week, Monday-start, locale-independent).

**RED tests:** `weekKey(new Date(2026, 0, 1))` → `'2026-W01'` (Jan 1 2026 is a Thursday); `weekKey(new Date(2024, 11, 30))` → `'2025-W01'` (year-boundary rule); `weekKey(new Date(2026, 11, 28))` → `'2026-W53'`; monotonic string ordering across a 400-day sweep (`wk(d) <= wk(d+7days)` lexicographically after padding).

**GREEN:** standard ISO-week algorithm operating on local date parts (mirror `dayKey`'s local-time approach in `streaks.ts`; do NOT use UTC getters).

### Task 3.2: Gauntlet selector (pure)

**Files:** Create `src/game/engine/gauntlet.ts`, `tests/gauntlet.test.ts`

Contract:

```ts
export interface GauntletSpec { weekKey: string; itemIds: string[] } // length 10
export function generateGauntlet(week: string): GauntletSpec
```

Implementation notes: seed = `hashString('gauntlet:' + week)` (shared hash from Task 1.1). Round-robin across `worlds` in content order, seeded pick within each world's quiz pool restricted to depths 2–5, skip worlds with too few items, de-dupe, top up from the largest pools until length 10.

**RED tests:**
- Deterministic: two calls, same array.
- Shape: length 10, unique ids, every id resolves via `findItem` (Task 1.5) to a quiz item with depth 2–5.
- Coverage: spans ≥ 6 distinct worlds.
- Seed sensitivity: across 20 synthetic week keys, ≥ 18 produce pairwise-different arrays.

### Task 3.3: Persistence + screen

**Files:**
- Modify: `src/game/state/progress.ts`: action `recordGauntlet(week: string, scorePct: number)` → `gauntletBest[week] = max(existing, scorePct)` (mirrors `recordBoss` at `progress.ts:160`)
- Create: `src/screens/WeeklyGauntlet.tsx` + route `/weekly` in `App.tsx`; entry tile on `Map.tsx` header area
- Modify: `tests/progress.test.ts`

**RED:** store test — `recordGauntlet('2026-W34', 70)` then `recordGauntlet('2026-W34', 90)` → `gauntletBest['2026-W34'] === 90`; lower score doesn't regress.

**UI scope guard:** reuse BossFight's timed-question mechanics visually but WITHOUT lives/taunts; scoring = % correct over the 10; on finish call `recordGauntlet` + `recordActivity`. Show "Personal best: N%" (from `gauntletBest[weekKey(new Date())]`). Keyboard-playable, tokens only, reduced-motion respected — same floor as existing screens.

**Test:** `tests/e2e/weekly.spec.ts` — open `/weekly`, play 10 questions via keyboard, best-score line renders.

**Phase 3 Checkpoint:** full gates.

---

## Phase 4 — Mock Interview mode

**Why:** Interview prep is the product's stated purpose; today there's no cross-world synthesis. A day-seeded 15-question adaptive-ladder interview across all worlds is pure-selector + one screen.

### Task 4.1: Interview builder (pure)

**Files:** Create `src/game/engine/mock-interview.ts`, `tests/mock-interview.test.ts`

Contract:

```ts
export interface InterviewPlan { steps: { itemId: string; depth: 2|3|4|5 }[] } // length 15
export function buildInterview(dayKeyStr: string, nodes: Record<string, { depthsCleared: number[] }>): InterviewPlan
```

Rules (each independently tested):
- Depth ladder `[2,3,3,4,4,5]` repeating, capped at 5 — "escalates as you hold".
- World selection weighted toward weakness: `weight(w) = 1 + (5 − clearedDepths(w))`, seeded sampling via `hashString('interview:' + dayKeyStr)`, no immediate world repeat.
- Deterministic per day; different dayKeys → different plans (≥ 14/20 sampled days differ).
- Every id resolves via `findItem` at the required depth (fall down a depth if a world lacks that depth, never crash).

### Task 4.2: Screen

**Files:** Create `src/screens/MockInterview.tsx` + route `/interview`; entry button on `Profile.tsx` ("Mock interview") and `Map.tsx`.

Scope guard: sequential question cards (no timer v1 — timers live in boss/weekly), grading via `isCorrect`/scenario-best like existing runners, feed `recordActivity` per answer. End card: accuracy % + weakest-world hint (derived from the plan's wrong answers, client-side only).

**Test:** `tests/e2e/interview.spec.ts` — open `/interview`, answer 3 questions by keyboard, progress indicator advances.

**Phase 4 Checkpoint:** full gates.

---

## Phase 5½ — Research synthesis (Brilliant.org, 2026-08-24)

Primary sources: brilliant.org homepage ("Learn by doing"; "play with concepts until they
click"; step-by-step intuition), r/math thread "How effective is Brilliant.org really?"
(283↑, top comments harvested by score), r/learnmath "Honest thoughts on Brilliant.org"
(46↑), mklearn.pro hands-on review.

**Users love** → what we copy:
1. Instant feedback on every step ("tap, drag, answer" loop) → interactive items grade per-step.
2. Visuals that build intuition → inline SVG figures per concept (chunk boundaries, scatter, RRF).
3. Concise explanations over lectures → keep ≤200-char explain steps.
4. Manipulable parameters → param sliders with live meter response.

**Users hate** → what we avoid:
1. Difficulty cliffs mid-lesson ("Monty Python bridge") → interactive items live at depths 1–2,
   always followed by an explain step that states the precise rule (anti-"visual-only" gripe).
2. Edutainment without depth → each widget teaches a checkable rule, not decoration.
3. Repetition without progression → SRS boxes (Phase 1) give misses escalating intervals.

## Phase 6 — Brilliant-grade interactions (locked scope)

Decisions (user pre-authorized "don't stop till satisfied"; grill timed out, recommended
defaults locked): all four widget types; Learn mode only (LessonRunner untouched);
goal-constraint sliders; inline token-SVG figures; content for Worlds 1–3 depths 1–2.

### Task 6.0: Schema extension (zod, additive)

**Files:** Modify `src/content/schema.ts` (+ `tests/lessons.test.ts` RED first)

New `kind: 'interactive'` item:

```ts
interactive?: {
  widget: 'slider' | 'matching' | 'ordering' | 'multi-select'
  // slider: params: [{id,label,min,max,step,start}], goals: [{metric, min?|max?}],
  //         model: 'retrieval' (deterministic sim mapping params→Metrics)
  // matching: pairs: [{left,right}]  (shuffled at render)
  // ordering: steps: string[]       (correct order; shuffled at render)
  // multi-select: choices: [{label, correct:boolean}], pickAll: true
  figure?: 'chunks' | 'scatter' | 'rrf' | 'rerank' | 'pipeline' | 'hyde'
}
```

Validator (`scripts/validate-content.ts`) gains checks: slider has ≥1 goal & ≥2 params;
matching ≥3 pairs; ordering ≥3 steps; multi ≥4 choices with 2–3 correct; every interactive
item has explanation ≤200 chars. Interactive items excluded from answer-oracle/near-dup rules
that assume MCQ shape (guard by kind).

### Task 6.1: Slider simulation model (pure engine, TDD)

**Files:** Create `src/game/engine/params.ts`, `tests/params.test.ts`

```ts
export function simulateRetrieval(p: { chunkSize: number; topK: number; rerank: boolean }): Metrics
```

Monotone truths (each its own test): recall ↑ with topK; recall ↑ as chunkSize approaches
sweet spot then ↓ (too small = fragmented context); rerank adds faithfulness & latency;
latency/cost ↑ with topK and rerank; all outputs clamped valid. Used by both the slider
widget AND existing meters.

### Task 6.2: Widget components (design system)

**Files:** Create `src/design/widgets/{ParamSlider,MatchingPairs,OrderingList,MultiSelect}.tsx`,
`ConceptFigure.tsx`; tokens only, ≥44px targets, keyboard-operable (arrow keys on sliders,
space+arrows reorder, tab-select matching), reduced-motion safe.

### Task 6.3: LearnRunner integration

**Files:** Modify `src/screens/LearnRunner.tsx` (add `interactive` step kind between explain
and quiz when present), grading via widget-specific pure functions colocated in
`src/game/engine/interactives.ts` (TDD'd): `gradeMatching(pairs, answer)`, `gradeOrdering(steps, answer)`,
`gradeMulti(choices, picked)`, `checkSliderGoals(goals, metrics)`.

### Task 6.4: Content authoring (Worlds 1–3, d1–2)

~15–18 new items via schema; validator green; e2e: one interactive step plays end-to-end
by keyboard in Learn mode.

---

## Phase 5 — Final verification (release gate)

1. `npm run build && npm run lint && npm test && npx tsx scripts/validate-content.ts`
2. `npm run test:e2e` — all specs including 3 new ones green.
3. Manual smoke via `npm run dev`: play a lesson (both modes) → miss one on purpose → `/review` shows it due tomorrow → `/weekly` plays and records best → `/interview` completes → reload → everything persists (streak/xp/best/review box).
4. Storage-rousture spot-check: DevTools → paste a **v2-shaped** `ragquest-progress` blob → reload → app loads with `box:1` defaults, no console migration errors.
5. Update `PLAN.md`: append a short "Post-launch — learning loop upgrades" section with these items checked off (AGENTS.md says PLAN.md is the living TODO).
6. Report to user: what shipped, gate outputs, and the one intentional behavior changes list (readiness weights 60/40 → 45/35/20; quest id churn for one day).

---

## Files touched (summary)

| Area | Files |
|---|---|
| New engine (pure) | `src/game/engine/{hash,srs,weeks,gauntlet,mock-interview}.ts` |
| Schema/store | `migrations.ts` (v3), `state/progress.ts`, `progression/quests.ts` |
| Content loader | `content/index.ts` (+`findItem`) |
| Screens/routes | `App.tsx`, `ReviewRunner.tsx`, `WeeklyGauntlet.tsx`, `MockInterview.tsx`, links in `Profile/Map/QuestsDrawer` |
| Docs | `README.md` (readiness wording), `PLAN.md` (post-launch section) |
| Tests | `tests/{hash,srs,weeks,gauntlet,mock-interview}.test.ts`, `migrations-v3.test.ts`, extended `quests/progress/readiness/lessons` tests, 3 new e2e specs |

## Risks & mitigations

- **Zustand version-bump path** (missing `migrate` option today) → added explicitly in Task 1.3 + hydration test + manual v2-blob check (Phase 5.4). Highest-probability breakage, addressed head-on.
- **Readiness semantics change** is intentional and user-visible; tests rewritten first, README updated, called out in the report.
- **Quest-id churn** for the transition day only; no mitigation needed (daily rollover).
- **Runner duplication grows** with 3 new screens → deliberately accepted; consolidation is queued first in the backlog below so future work pays it down before adding more runner features.

## Out of scope / backlog (do NOT build in this plan)

1. LearnRunner/LessonRunner consolidation (prerequisite for:)
2. Counterfactual tinkerer (post-answer sim sliders via `simulation.ts` + `EmbedScatter`)
3. Share-as-image cards, speed-streak XP bonus, New Game+
