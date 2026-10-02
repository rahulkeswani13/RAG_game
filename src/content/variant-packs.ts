import { pipelineOrder, type QuizItem } from './schema'

/** The eight one-off widgets Epic 10 clones. No new formats. */
export const ONE_OFF_FORMATS = [
  'numeric',
  'scatter',
  'buckets',
  'hunt',
  'judge',
  'querylab',
  'stages',
  'cloze',
] as const

export type OneOffFormat = (typeof ONE_OFF_FORMATS)[number]

export interface VariantDecision {
  id: string
  format: OneOffFormat
  /** Pedagogical leap. Must be unique per format. */
  decision: string
}

/**
 * Originals plus two clones each. Numeric already had three distinct formulas;
 * two more formulas still count as "clone twice."
 */
export const VARIANT_DECISIONS: VariantDecision[] = [
  { id: 'eval-metrics.d3.q11', format: 'numeric', decision: 'precision-at-k' },
  { id: 'eval-metrics.d3.q12', format: 'numeric', decision: 'recall-at-k' },
  { id: 'eval-metrics.d3.q13', format: 'numeric', decision: 'slice-from-two-precisions' },
  { id: 'eval-metrics.d4.q11', format: 'numeric', decision: 'reciprocal-rank' },
  { id: 'production.d3.q11', format: 'numeric', decision: 'remaining-latency-budget' },

  { id: 'embeddings.d2.q11', format: 'scatter', decision: 'topic-clusters' },
  { id: 'embeddings.d3.q11', format: 'scatter', decision: 'paraphrase-clusters' },
  { id: 'vector-search.d2.q11', format: 'scatter', decision: 'query-neighborhood' },

  { id: 'faithfulness.d2.q11', format: 'buckets', decision: 'retrieval-vs-generation' },
  { id: 'eval-metrics.d2.q11', format: 'buckets', decision: 'gold-vs-anecdote' },
  { id: 'production.d2.q11', format: 'buckets', decision: 'spend-vs-quality' },

  { id: 'faithfulness.d3.q12', format: 'hunt', decision: 'unsupported-absence' },
  { id: 'faithfulness.d4.q11', format: 'hunt', decision: 'numeric-contradiction' },
  { id: 'context-eng.d3.q11', format: 'hunt', decision: 'attribute-transfer' },

  { id: 'faithfulness.d3.q13', format: 'judge', decision: 'refuse-unstated-detail' },
  { id: 'faithfulness.d4.q12', format: 'judge', decision: 'abstain-vs-fabricate' },
  { id: 'context-eng.d3.q12', format: 'judge', decision: 'refuse-plan-stitch' },

  { id: 'query-rewrite.d2.q11', format: 'querylab', decision: 'expand-artifact-attribute' },
  { id: 'query-rewrite.d3.q11', format: 'querylab', decision: 'fan-out-paraphrases' },
  { id: 'query-rewrite.d4.q11', format: 'querylab', decision: 'resolve-anaphora' },

  { id: 'rag-basics.d1.q11', format: 'stages', decision: 'look-up-then-write' },
  { id: 'rag-basics.d2.q12', format: 'stages', decision: 'query-time-no-ingest' },
  { id: 'agentic-rag.d2.q11', format: 'stages', decision: 'agentic-loop' },

  { id: 'rag-basics.d2.q11', format: 'cloze', decision: 'retrieval-vs-generation-blank' },
  { id: 'chunking.d2.q11', format: 'cloze', decision: 'chunk-size-extremes' },
  { id: 'context-eng.d2.q11', format: 'cloze', decision: 'cite-vs-stuff' },
]

/** Payload fingerprint with nouns stripped so a noun-swap collides. */
export function decisionFingerprint(item: QuizItem): string {
  switch (item.format) {
    case 'numeric':
      return `numeric:${item.answer}|${item.tolerance ?? 0}|${item.unit ?? ''}`
    case 'scatter':
      return `scatter:${item.chips.map((c) => `${c.gx},${c.gy}`).sort().join(';')}`
    case 'buckets':
      return `buckets:${item.buckets.map((b) => b.label.toLowerCase()).join('|')}:${item.chips.map((c) => c.to).join(',')}`
    case 'hunt':
      return `hunt:${item.badIndex}:${item.context.map((c) => c.length).join(',')}:${item.claims.map((c) => c.length).join(',')}`
    case 'judge':
      return `judge:${item.better}:${item.answerA.length}:${item.answerB.length}:${item.context.length}`
    case 'querylab':
      return `querylab:${[...item.goldTerms].map((t) => t.toLowerCase()).sort().join(',')}:${JSON.stringify(item.goldAlternates ?? {})}:${item.minCoverage}:${(item.antiTerms ?? []).map((t) => t.toLowerCase()).sort().join(',')}`
    case 'stages':
      return `stages:${pipelineOrder(item).join('>')}`
    case 'cloze':
      return `cloze:${item.answers.join(',')}:${[...item.options].map((o) => o.toLowerCase()).sort().join('|')}`
    default:
      return item.format
  }
}

export function shingles(text: string, k = 3): Set<string> {
  const words = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  const out = new Set<string>()
  for (let i = 0; i <= words.length - k; i++) out.add(words.slice(i, i + k).join(' '))
  return out
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const s of a) if (b.has(s)) inter++
  return inter / (a.size + b.size - inter)
}
