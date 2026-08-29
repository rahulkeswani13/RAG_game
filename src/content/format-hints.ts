import type { HintSet } from '../game/engine/hints'

type FormatKey =
  | 'mcq'
  | 'multi'
  | 'ordering'
  | 'matching'
  | 'numeric'
  | 'buckets'
  | 'cloze'
  | 'stages'
  | 'hunt'
  | 'judge'
  | 'querylab'
  | 'scatter'
  | 'scenario'

const FORMAT_HINTS: Record<FormatKey, HintSet> = {
  mcq: {
    hint1: 'Eliminate the option that only changes tone or cosmetics.',
    hint2: 'Keep the option that changes retrieval or grounding, not speed for its own sake.',
    reveal: 'The right pick names the broken pipeline job and how to fix that job.',
  },
  multi: {
    hint1: 'More than one lever is in play — do not stop at the first true chip.',
    hint2: 'Select every option that actually moves the metric this prompt names.',
    reveal: 'Ship the full set of real fixes; leave the decorative extras off.',
  },
  ordering: {
    hint1: 'Dependencies first: you cannot generate from chunks you never retrieved.',
    hint2: 'Ingest and embed live before retrieve; cite and eval live after generate.',
    reveal: 'Canonical order: ingest, embed, retrieve, rerank, generate, eval.',
  },
  matching: {
    hint1: 'Each left side owns one job. Do not give two jobs to the same stage.',
    hint2: 'Match the stage to the failure it would actually cause if it broke.',
    reveal: 'Pair each term with the job it uniquely owns in the pipeline.',
  },
  numeric: {
    hint1: 'Think production ranges, not a demo on a laptop.',
    hint2: 'Recall the sweet spot or budget this world already taught, then type that ballpark.',
    reveal: 'Enter the production number the explanation is pointing at, within tolerance.',
  },
  buckets: {
    hint1: 'Sort by failure class: retrieval vs generation vs eval, not by how it feels.',
    hint2: 'A missing passage is retrieval; a fluent lie from junk context is generation.',
    reveal: 'Drop each chip in the bucket that names the broken stage.',
  },
  cloze: {
    hint1: 'The blank is a term of art, not a vibe word.',
    hint2: 'Read the sentence with each bank word and keep the one that still means RAG.',
    reveal: 'Fill each blank with the glossary term the sentence is defining.',
  },
  stages: {
    hint1: 'You cannot retrieve what you never ingested, or cite what you never generated.',
    hint2: 'Embed after ingest, rerank after retrieve, eval after generate.',
    reveal: 'Line up ingest → embed → retrieve → rerank → generate → eval.',
  },
  hunt: {
    hint1: 'Find the claim the shown context never actually said.',
    hint2: 'Supported claims paraphrase a line above; the plant adds a fact from nowhere.',
    reveal: 'Tap the one claim that cannot be inferred from the retrieved lines.',
  },
  judge: {
    hint1: 'Prefer the answer that stays inside the context even if it is shorter.',
    hint2: 'The fluent extra sentence is usually the hallucination.',
    reveal: 'Pick the grounded answer; withhold or cite rather than invent.',
  },
  querylab: {
    hint1: 'Put the artifact and the attribute in the query so retrieval can match them.',
    hint2: 'Rewrite follow-ups into a standalone question; skip filler and anti-terms.',
    reveal: 'Cover the gold terms without using the banned words.',
  },
  scatter: {
    hint1: 'Place chips by meaning, not by the first letter of the label.',
    hint2: 'Near neighbors share a concept; opposites sit far apart on the grid.',
    reveal: 'Pin each chip on its concept cell within the allowed tolerance.',
  },
  scenario: {
    hint1: 'Pick the option that looks something up or fixes the index, not the louder voice.',
    hint2: 'Watch which meters move: recall and faithfulness beat empty speed.',
    reveal: 'Ship the pipeline fix that raises grounding without pretending the corpus is fine.',
  },
}

export function formatHints(format: FormatKey): HintSet {
  return FORMAT_HINTS[format]
}

export const INCIDENT_FALLBACK: HintSet = {
  hint1: 'Name the failure class before you twist an unrelated knob.',
  hint2: 'If the fact never entered the index or the chunk, no prompt recovers it.',
  reveal: 'Fix the broken stage, verify with a probe, then add a detector so it stays fixed.',
}

export const PARAM_LAB_HINTS: Record<string, HintSet> = {
  'rag-basics:1': {
    hint1: 'Recall rises when more good chunks make the cut.',
    hint2: 'Raise top-k and park chunk size near the middle, not the extremes.',
    reveal: 'Slide chunk toward ~400 and increase k until the recall chip turns green.',
  },
  'rag-basics:2': {
    hint1: 'You need coverage without paying for a junk drawer.',
    hint2: 'k and chunk size drive spend; rerank is the expensive faithfulness lever.',
    reveal: 'Hit ~400 chars and a moderate k. Leave rerank off if the cost chip is the blocker.',
  },
  'chunking:1': {
    hint1: 'Tiny slices lose the idea; giant slices bury it.',
    hint2: 'Faithfulness wants coherent chunks, not max tokens.',
    reveal: 'Park near the 400-char sweet spot until both chips go green.',
  },
  'chunking:2': {
    hint1: 'Recall still wants the sweet spot; latency hates huge k.',
    hint2: 'Rerank adds a cross-encoder pass — skip it if the latency chip is red.',
    reveal: 'Sweet-spot chunks, modest k, rerank off to stay under 0.9s.',
  },
  'embeddings:1': {
    hint1: 'Coverage is still a k and chunk-size problem.',
    hint2: 'Push k up without fragmenting the chunks.',
    reveal: 'Sweet-spot chunk plus a higher k until recall hits 75%.',
  },
  'embeddings:2': {
    hint1: 'Faithfulness at 72% almost always needs the reranker.',
    hint2: 'Turn rerank on, then back k off so you do not blow the other chip.',
    reveal: 'Enable rerank and keep chunk size near 400 with a moderate k.',
  },
  'rag-basics:3': {
    hint1: 'Eighty percent recall needs more than max k. Overlap or hybrid has to move.',
    hint2: 'Rerank is a cost bomb. Lift coverage with overlap or a lexical mix instead.',
    reveal: 'Park near 400 chars, add overlap or hybrid, and keep rerank off to stay under $4.',
  },
  'chunking:3': {
    hint1: 'The latency cap forbids the reranker. Overlap has to save the cut sentences.',
    hint2: 'Ten to twenty percent overlap restores boundary tokens without a second pass.',
    reveal: 'Sweet-spot chunks, modest k, overlap around 10–20%, rerank off.',
  },
  'embeddings:3': {
    hint1: 'Faithfulness at 76% still wants the reranker. Recall at 82% wants a mix-in.',
    hint2: 'Turn rerank on, then raise hybrid or overlap until recall clears.',
    reveal: 'Rerank on, chunk near 400, hybrid above 0.4 or overlap above 25%.',
  },
  'hybrid-rrf:1': {
    hint1: 'Dense-only cannot hit 88%. The lexical mix-in is the point of this lab.',
    hint2: 'Slide hybrid up. Overlap helps a little; hybrid is the lever that clears 88%.',
    reveal: 'Set hybrid near 1.0, keep chunk near 400, and leave rerank off if cost is tight.',
  },
  'reranking:1': {
    hint1: 'Faithfulness at 75% is a reranker job, not a bigger k.',
    hint2: 'Turn rerank on, then drop k so latency stays under 1.6s.',
    reveal: 'Enable rerank, park chunk near 400, and keep k modest so the latency chip stays green.',
  },
  'eval-metrics:1': {
    hint1: 'The cost cap is tight. Max k plus rerank will miss the budget chip.',
    hint2: 'Use overlap or a little hybrid for recall, and skip the reranker.',
    reveal: 'Sweet-spot chunks, moderate k, overlap for the last recall points, rerank off.',
  },
}

export function paramLabHints(worldId: string, depth: number): HintSet {
  return PARAM_LAB_HINTS[`${worldId}:${depth}`] ?? {
    hint1: 'Watch the live meters while you drag. Run is free.',
    hint2: 'Every chip must go green before Ship. Extremes usually fail a constraint.',
    reveal: 'Find the reachable band: mid-size chunks, enough k, overlap or hybrid if recall is short, rerank only if a chip demands it.',
  }
}
