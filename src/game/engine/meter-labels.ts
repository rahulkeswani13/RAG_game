export type MeterKey = 'recall' | 'faithfulness' | 'latency' | 'cost'

export interface MeterLabel {
  key: MeterKey
  label: string
  hint?: string
  better?: 'higher' | 'lower'
}

/** Starting scores shown before a scenario pick. Not the player's grade. */
export const SCENARIO_BASE = {
  recallAtK: 0.55,
  faithfulness: 0.6,
  latencyMs: 900,
  costUsdPer1k: 1,
}

const JARGON: MeterLabel[] = [
  { key: 'recall', label: 'recall@k' },
  { key: 'faithfulness', label: 'faithfulness' },
  { key: 'latency', label: 'latency' },
  { key: 'cost', label: 'cost' },
]

const W1_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right pages',
    hint: 'Did the bot open a page that actually answers the question?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the pages',
    hint: 'Did the written answer stay on those pages?',
    better: 'higher',
  },
]

const W1_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed page make the cut?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside those pages?',
    better: 'higher',
  },
]

const W1_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W1_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid for the pages it read. Lower is better.',
    better: 'lower',
  },
]

const W2_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right piece',
    hint: 'Did lookup fetch a chunk that actually answers the question?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the piece',
    hint: 'Did the written answer stay on that chunk?',
    better: 'higher',
  },
]

const W2_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed chunk make the cut?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside those chunks?',
    better: 'higher',
  },
]

const W2_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W2_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word. Huge overlap and giant chunks raise it. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to store and read the extra copies. Lower is better.',
    better: 'lower',
  },
]

const W3_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did lookup fetch a document whose meaning actually answers the question?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did the written answer stay on those documents?',
    better: 'higher',
  },
]

const W3_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed document make the cut after meaning lookup?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside those documents?',
    better: 'higher',
  },
]

const W3_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W3_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word. Longer vectors raise it. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to store and scan the number lists. Lower is better.',
    better: 'lower',
  },
]

const W4_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did lookup fetch a nearby document that actually answers the question?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did the written answer stay on those documents?',
    better: 'higher',
  },
]

const W4_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed document make the cut after nearest-neighbor search?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside those documents?',
    better: 'higher',
  },
]

const W4_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W4_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word. A full scan or a starved filter raises it. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to compare documents and store the index. Lower is better.',
    better: 'lower',
  },
]

const W5_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did either list fetch a document that actually answers the question?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did the written answer stay on those documents?',
    better: 'higher',
  },
]

const W5_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed document make the cut after the fused ranking?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside those documents?',
    better: 'higher',
  },
]

const W5_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W5_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word. Two lookups raise it. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to query both lists and read the merged documents. Lower is better.',
    better: 'lower',
  },
]

const W6_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did the needed document make the shortlist the second pass can re-order?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did the written answer stay on the re-ordered documents?',
    better: 'higher',
  },
]

const W6_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed document make the first-stage retrieval shortlist?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside the re-ordered documents?',
    better: 'higher',
  },
]

const W7_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did the needed document match the rewritten query?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did the written answer stay on the documents that ask retrieved?',
    better: 'higher',
  },
]

const W7_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed document make any of the merged cuts?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside those merged documents?',
    better: 'higher',
  },
]

const W8_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did the needed document arrive for this labeled query?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did the written answer stay on those documents?',
    better: 'higher',
  },
]

const W8_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed gold document make the cut?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside the documents that arrived?',
    better: 'higher',
  },
]

const W8_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W8_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word on live traffic. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to answer live traffic. Lower is better.',
    better: 'lower',
  },
]

const W9_PLAIN: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Found the right documents',
    hint: 'Did the needed document arrive for this ask?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Stuck to the documents',
    hint: 'Did every claim stay on those documents?',
    better: 'higher',
  },
]

const W9_NAMED: MeterLabel[] = [
  {
    key: 'recall',
    label: 'Recall@k',
    hint: 'Did the needed document make the cut?',
    better: 'higher',
  },
  {
    key: 'faithfulness',
    label: 'Faithfulness',
    hint: 'Did the answer stay inside the retrieved pile?',
    better: 'higher',
  },
]

const W9_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W9_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word, including the judge. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to write and score support. Lower is better.',
    better: 'lower',
  },
]

const W7_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W7_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word, including the rewrite. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to rewrite and search. Lower is better.',
    better: 'lower',
  },
]

const W6_NAMED_WITH_BUDGET: MeterLabel[] = [
  ...W6_NAMED,
  {
    key: 'latency',
    label: 'Speed',
    hint: 'Wait before the first word. Pair scoring raises it. Lower is better.',
    better: 'lower',
  },
  {
    key: 'cost',
    label: 'Cost',
    hint: 'What you paid to score those pairs. Lower is better.',
    better: 'lower',
  },
]

function teachFirstWorld(worldId: string): boolean {
  return (
    worldId === 'rag-basics' ||
    worldId === 'chunking' ||
    worldId === 'embeddings' ||
    worldId === 'vector-search' ||
    worldId === 'hybrid-rrf' ||
    worldId === 'reranking' ||
    worldId === 'query-rewrite' ||
    worldId === 'eval-metrics' ||
    worldId === 'faithfulness' ||
    worldId === 'context-eng' ||
    worldId === 'agentic-rag' ||
    worldId === 'production'
  )
}

/**
 * Labels (and which dials exist) for scenario meters.
 * Worlds 1–12 hide untaught dials; other worlds keep current jargon.
 */
export function meterCopy(worldId: string, depth: number): MeterLabel[] {
  if (worldId === 'production') {
    if (depth <= 2) return W9_PLAIN
    if (depth === 3) return W9_NAMED
    return W9_NAMED_WITH_BUDGET
  }
  if (worldId === 'agentic-rag') {
    if (depth <= 2) return W9_PLAIN
    if (depth === 3) return W9_NAMED
    return W9_NAMED_WITH_BUDGET
  }
  if (worldId === 'context-eng') {
    if (depth <= 2) return W9_PLAIN
    if (depth === 3) return W9_NAMED
    return W9_NAMED_WITH_BUDGET
  }
  if (worldId === 'faithfulness') {
    if (depth <= 2) return W9_PLAIN
    if (depth === 3) return W9_NAMED
    return W9_NAMED_WITH_BUDGET
  }
  if (worldId === 'eval-metrics') {
    if (depth <= 2) return W8_PLAIN
    if (depth === 3) return W8_NAMED
    return W8_NAMED_WITH_BUDGET
  }
  if (worldId === 'query-rewrite') {
    if (depth <= 2) return W7_PLAIN
    if (depth === 3) return W7_NAMED
    return W7_NAMED_WITH_BUDGET
  }
  if (worldId === 'reranking') {
    if (depth <= 2) return W6_PLAIN
    if (depth === 3) return W6_NAMED
    return W6_NAMED_WITH_BUDGET
  }
  if (worldId === 'hybrid-rrf') {
    if (depth <= 2) return W5_PLAIN
    if (depth === 3) return W5_NAMED
    return W5_NAMED_WITH_BUDGET
  }
  if (worldId === 'vector-search') {
    if (depth <= 2) return W4_PLAIN
    if (depth === 3) return W4_NAMED
    return W4_NAMED_WITH_BUDGET
  }
  if (worldId === 'embeddings') {
    if (depth <= 2) return W3_PLAIN
    if (depth === 3) return W3_NAMED
    return W3_NAMED_WITH_BUDGET
  }
  if (worldId === 'chunking') {
    if (depth <= 2) return W2_PLAIN
    if (depth === 3) return W2_NAMED
    return W2_NAMED_WITH_BUDGET
  }
  if (worldId !== 'rag-basics') return JARGON
  if (depth <= 2) return W1_PLAIN
  if (depth === 3) return W1_NAMED
  return W1_NAMED_WITH_BUDGET
}

export function meterHint(worldId: string, depth: number, key: MeterKey): string | undefined {
  return meterCopy(worldId, depth).find((m) => m.key === key)?.hint
}

export function scenarioCoach(worldId: string, depth: number): string {
  if (worldId === 'rag-basics' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'rag-basics' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed page arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'rag-basics' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'chunking' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'chunking' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed chunk arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'chunking' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'embeddings' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'embeddings' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'embeddings' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'vector-search' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'vector-search' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'vector-search' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'hybrid-rrf' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'hybrid-rrf' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'hybrid-rrf' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'reranking' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'reranking' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'reranking' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'query-rewrite' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'query-rewrite' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'query-rewrite' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'eval-metrics' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'eval-metrics' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'eval-metrics' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'faithfulness' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'faithfulness' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'faithfulness' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'context-eng' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'context-eng' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'context-eng' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'agentic-rag' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'agentic-rag' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'agentic-rag' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  if (worldId === 'production' && depth <= 2) {
    return 'Choose a change. The two bars start at 55% and 60% — that is the bot right now, not your grade. Higher is better.'
  }
  if (worldId === 'production' && depth === 3) {
    return 'Choose a change. Recall@k starts at 55% — did the needed document arrive? Faithfulness starts at 60% — did the answer stay on it? These are the bot, not your grade. Higher is better.'
  }
  if (worldId === 'production' && depth >= 4) {
    return 'Choose a change. The two percent bars start at 55% and 60% — higher is better. Speed starts at 0.9s and cost at $1.00 — lower is better. These are the bot, not your grade.'
  }
  return 'Choose a change. Watch how the scores move.'
}

export function meterStartNote(worldId: string, depth: number): string | undefined {
  if (worldId === 'rag-basics' && depth <= 2) {
    return '55% is the starting score for finding a useful page. 60% is the starting score for staying on those pages. A system change can move them.'
  }
  if (worldId === 'rag-basics' && depth === 3) {
    return '55% is the starting score for the needed page making the cut. 60% is the starting score for the answer staying on those pages. A system change can move them.'
  }
  if (worldId === 'rag-basics' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid for the pages it read. A system change can move them.'
  }
  if (worldId === 'chunking' && depth <= 2) {
    return '55% is the starting score for finding a useful chunk. 60% is the starting score for staying on that chunk. A system change can move them.'
  }
  if (worldId === 'chunking' && depth === 3) {
    return '55% is the starting score for the needed chunk making the cut. 60% is the starting score for the answer staying on those chunks. A system change can move them.'
  }
  if (worldId === 'chunking' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to store and read the extra copies. A system change can move them.'
  }
  if (worldId === 'embeddings' && depth <= 2) {
    return '55% is the starting score for finding a useful document by meaning. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'embeddings' && depth === 3) {
    return '55% is the starting score for the needed document making the cut. 60% is the starting score for the answer staying on those documents. A system change can move them.'
  }
  if (worldId === 'embeddings' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to store and scan the number lists. A system change can move them.'
  }
  if (worldId === 'vector-search' && depth <= 2) {
    return '55% is the starting score for finding a useful nearby document. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'vector-search' && depth === 3) {
    return '55% is the starting score for the needed document making the cut. 60% is the starting score for the answer staying on those documents. A system change can move them.'
  }
  if (worldId === 'vector-search' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to compare documents and store the index. A system change can move them.'
  }
  if (worldId === 'hybrid-rrf' && depth <= 2) {
    return '55% is the starting score for finding a useful document on either list. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'hybrid-rrf' && depth === 3) {
    return '55% is the starting score for the needed document making the cut. 60% is the starting score for the answer staying on those documents. A system change can move them.'
  }
  if (worldId === 'hybrid-rrf' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to query both lookups and read the merged documents. A system change can move them.'
  }
  if (worldId === 'reranking' && depth <= 2) {
    return '55% is the starting score for the needed document making the shortlist. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'reranking' && depth === 3) {
    return '55% is the starting score for the needed document making the first-stage retrieval shortlist. 60% is the starting score for the answer staying on the re-ordered documents. A system change can move them.'
  }
  if (worldId === 'reranking' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to score those pairs. A system change can move them.'
  }
  if (worldId === 'query-rewrite' && depth <= 2) {
    return '55% is the starting score for the needed document matching the rewritten query. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'query-rewrite' && depth === 3) {
    return '55% is the starting score for the needed document making a merged cut. 60% is the starting score for the answer staying on those documents. A system change can move them.'
  }
  if (worldId === 'query-rewrite' && depth >= 4) {
    return 'Speed is the wait before the first word, including the rewrite. Cost is what you paid to rewrite and search. A system change can move them.'
  }
  if (worldId === 'eval-metrics' && depth <= 2) {
    return '55% is the starting score for the needed document arriving on this labeled query. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'eval-metrics' && depth === 3) {
    return '55% is the starting score for the needed gold document making the cut. 60% is the starting score for the answer staying on those documents. A system change can move them.'
  }
  if (worldId === 'eval-metrics' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to answer live traffic. A system change can move them.'
  }
  if (worldId === 'faithfulness' && depth <= 2) {
    return '55% is the starting score for the needed document arriving. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'faithfulness' && depth === 3) {
    return '55% is the starting score for the needed document making the cut. 60% is the starting score for the answer staying on the retrieved pile. A system change can move them.'
  }
  if (worldId === 'faithfulness' && depth >= 4) {
    return 'Speed is the wait before the first word, including the judge. Cost is what you paid to write and score support. A system change can move them.'
  }
  if (worldId === 'context-eng' && depth <= 2) {
    return '55% is the starting score for the needed document arriving. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'context-eng' && depth === 3) {
    return '55% is the starting score for the needed document making the cut. 60% is the starting score for the answer staying on the documents generation actually received. A system change can move them.'
  }
  if (worldId === 'context-eng' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to assemble and position those documents. A system change can move them.'
  }
  if (worldId === 'agentic-rag' && depth <= 2) {
    return '55% is the starting score for the needed document arriving. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'agentic-rag' && depth === 3) {
    return '55% is the starting score for the needed document making the cut. 60% is the starting score for the answer staying on those hops. A system change can move them.'
  }
  if (worldId === 'agentic-rag' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid for those retrieval calls. A system change can move them.'
  }
  if (worldId === 'production' && depth <= 2) {
    return '55% is the starting score for the needed document arriving. 60% is the starting score for staying on those documents. A system change can move them.'
  }
  if (worldId === 'production' && depth === 3) {
    return '55% is the starting score for the needed authorized document making the cut. 60% is the starting score for the answer staying on those documents. A system change can move them.'
  }
  if (worldId === 'production' && depth >= 4) {
    return 'Speed is the wait before the first word. Cost is what you paid to answer and watch the live slice. A system change can move them.'
  }
  return undefined
}

export function formatMeterValue(
  key: MeterKey,
  m: { recallAtK: number; faithfulness: number; latencyMs: number; costUsdPer1k: number },
  worldId: string,
): { text: string; fill?: number; bar: 'retrieval' | 'evalmint' | null } {
  if (key === 'recall') return { text: `${(m.recallAtK * 100).toFixed(0)}%`, fill: m.recallAtK, bar: 'retrieval' }
  if (key === 'faithfulness') return { text: `${(m.faithfulness * 100).toFixed(0)}%`, fill: m.faithfulness, bar: 'evalmint' }
  if (key === 'latency') return { text: `${(m.latencyMs / 1000).toFixed(1)}s`, bar: null }
  if (teachFirstWorld(worldId)) return { text: `$${m.costUsdPer1k.toFixed(2)}`, bar: null }
  return { text: `$${m.costUsdPer1k.toFixed(2)}/1k`, bar: null }
}
