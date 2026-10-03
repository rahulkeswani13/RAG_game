# Finite lab exercise contracts

`src/game/engine/labs/exercises.ts` provides the pure seams
`getLabExercise(lab, evaluation, bundle)`, `evaluateLabExercise(exercise,
responses)`, and `enumerateExerciseResponses(exercise)`. The exercise builder
uses only the selected evaluation and its exact corpus artifacts. `tune` and
`compute` return `null` because their existing controls already provide those
finite responses. A specialized family with missing or unsuitable evidence
returns `{ ready: false, tasks: [] }`; it does not synthesize a passable task.

An exercise is artifact-ready only when it has at least one substantive task.
An answer is ready only when every task has an authored option selected.
`allCorrect` is false for blank, invalid, partial, or not-ready responses.
The response enumerator includes the blank state for every task and every
authored option combination, and throws if that finite grid exceeds 1,000
states. Responses are primitive values suitable for the existing best-config
contract; there is no attempt history or free-text grading.

The lab checker bounds the authored control grid at 1,000 combinations. For
each control configuration, it evaluates every selectable query and checks
that query’s response grid independently, including blank, with a 1,000-state
maximum per query. It does not enumerate the Cartesian product of answers
across query tabs because each tab stores its own response map. A control
configuration counts as Ship-reachable only when every query is ready and has
a finite correct response that also passes all evaluator goals. Some control
choices can intentionally produce no exercise, such as stopping an agentic run
before its second search; those choices cannot Ship. The checker still
requires a single shared control configuration that works for all queries.
Control-effect signatures include every query’s visible results and task
choices, so changing tabs cannot manufacture a no-op control effect.

Measured across the current 60 labs and 9 real corpus configurations, the
largest authored control grid has 81 settings, the largest query set has 7
queries, and the largest blank-inclusive exercise grid for one query under
one setting has 784 responses (`agentic-rag.d5.lab`, q-075, `multi_hop`). The
largest single-setting factorized check sums to 2,352 responses across its
three query tabs; the largest complete lab scan sums to 2,364. These counts
add the independent per-query grids; they do not multiply answer choices
across query tabs.

## Claim checks

Claim tasks inspect the exact selected recorded answer and its stored verified
claim annotations. They ask the learner to select the stored label
(`supported`, `unsupported`, or `contradicted`) and, when the answer has a
recorded input context, the supplied passage containing the claim’s exact
support anchor. The passage choices are drawn from that input context; at most
three are offered, with anchor-containing passages kept first. A separate
“no supplied passage contains this anchor” option covers a null or absent
anchor. At most two factual claims are selected so the response grid remains
bounded.

Claims that only describe what a supplied document does not say, and claims
about the assistant’s own access or knowledge, are not treated as factual
claim checks. For an exact saved response with no substantive factual claim,
an explicit refusal can instead be classified as a refusal. For example, the
q-096 saved response supports an abstention task from its recorded output and
derived refusal flag. No judge model runs here. A record with only document
metaclaims, such as the current q-077 answer, has no claim exercise and remains
not-ready until its authored case is replaced or its artifacts support a
substantive task.

The q-030 grounded answer contains one verified unsupported claim that says
US creators can download the 1099 form from the dashboard. Its supplied tax
form passage does not contain a support anchor for that detail, so the source
task’s correct choice is the explicit no-anchor option. This is the stored
annotation for that one output, not a general claim about every tax answer.

## Trace checks

The RAG and Faithfulness capstones add a fixed second recording to the primary
refusal case. Comparison tasks have `comparison:` IDs and their own exact
recorded input sources; primary refusal alone cannot pass. Missing comparison
records, context or reviewed claims make the exercise unready. The comparison
is a recorded evidence case, not output attributed to the live search preview.

Specialized trace contracts also include:

- Flat scan: compare vectors scored with results kept; raising top-k does not
  change the 155-vector exact scan.
- Fusion: recompute the actual keyword, dense and weighted-RRF lists, then
  distinguish a missing component candidate from an existing candidate below
  the fused cutoff. The current corpus case contains the needed candidate in
  both lists.
- Reranking: classify the first needed passage's before/after rank as improved,
  unchanged or worsened; pair-count goals still use the evaluator.
- Access: derive both simulated callers' permissions from the source metadata,
  then check actual returned-source presence. No restricted source fact is
  needed to answer the public permission task.
- Context deduplication: check the full anchor in actual retained text and
  compare both constructed arrangements at the identical budget. Arrangement
  and dedup policy are part of the response cache key.

When the evaluator exposes actual executed searches, tasks connect each
recorded citation to that call’s returned document IDs. A dependent-call task
connects its recorded follow-up fact to a source returned by the preceding
call. In q-081, `trace-followup-source` uses the exact “next payout cycle” basis
and the first call’s returned documents; stopping before the follow-up leaves
no such task.

Trace-family labs that have retrieved passages but no executed-call artifact
fall back to checking whether an actual returned passage contains one of the
query’s exact labeled source anchors. The wording describes a passage and its
source text, without requiring an untaught gold-set term. q-105 uses a distinct
`trace-labeled-source` task because its authored query has no answer-source
document in the corpus labels. That task checks the label inventory only; it
does not establish that the product has no such feature.

The three-query agentic-rag d5 replay also checks the first substantive claim
from each query’s selected recorded answer: one verified claim label and its
source passage appear after that query’s real executed-call citation tasks.
Only that pair is inspected so each independent blank-plus-choice response
grid stays below the 1,000-state bound. If the exact recorded answer or its
reviewed substantive claim pair is missing, that query’s trace exercise is
unready and cannot Ship.

## Rewrite checks

Rewrite tasks are rebuilt from the current run’s actual hit list and the exact
anchor chunks in `bundle.goldChunks`. Each option identifies a returned chunk,
and a no-result option is correct only when no hit contains that anchor. Up to
two anchors are checked per selected query. Other query-level retrieval goals
remain in the lab evaluator; this cap keeps multi-anchor cases such as q-025
inside the finite response bound. No query text is typed, generated, or graded
semantically by this module.

## Order checks

For live context ordering, `context-order` options are permutations of the
actual returned chunks. Their JSON primitive values encode the complete chunk
ID sequence, and each option exposes that exact sequence in `contextOrderIds`.
Options are generated from retrieval-rank order, so their values stay stable
when a control changes the currently displayed order. The task’s own
`contextOrderIds` records the current preview order. Accepted permutations are
computed from the query’s actual labeled chunks and the authored placement
goal; the evaluator receives the chosen sequence and recalculates context
position and included text.

For q-075, the three `context-order` choices instead point to the exact recorded
answer inputs `policy_first`, `eligibility_first`, and `schedule_first`. Their
metadata is each record’s actual input document order. The accepted choices
follow the recorded first-relevant-source position goal. The saved outputs
remain fixed; these single recorded examples do not show that order caused a
change in answer quality.

The evaluator’s existing goals and exercise responses gate Ship together.
Passing a source-label task cannot bypass a failed retrieval, budget, or
per-query goal, and a passing metric cannot bypass a blank or incorrect
exercise response.
