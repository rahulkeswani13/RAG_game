import type { ScenarioItem } from '../../content/schema'
import { meterCopy, type MeterKey } from './meter-labels'
import { recallAtK, runPipeline } from './retrieval'
import type { PipelineData } from './retrieval/types'

export interface ScenarioCorpus {
  configId: string
  data: PipelineData
  goldChunks: ReadonlyMap<string, ReadonlySet<string>>
}

export type ScenarioMeterRow =
  | { key: MeterKey; label: string; kind: 'measured'; before: number; after: number; provenance: 'Measured on the corpus'; better: 'higher' | 'lower' }
  | { key: MeterKey; label: string; kind: 'direction'; direction: 'up' | 'down' | 'flat' | null; provenance: 'Illustrative direction'; better: 'higher' | 'lower' }
  | { key: MeterKey; label: string; kind: 'unavailable'; provenance: 'Corpus result unavailable'; better: 'higher' | 'lower' }

function direction(delta: number | undefined): 'up' | 'down' | 'flat' {
  if (delta === undefined || !Number.isFinite(delta) || delta === 0) return 'flat'
  return delta > 0 ? 'up' : 'down'
}

function measuredRecall(item: ScenarioItem, selectedIndex: number | null, corpus: ScenarioCorpus | undefined): { before: number; after: number } | null {
  const measurement = item.measured
  if (!measurement || !corpus || corpus.configId !== measurement.configId) return null
  const gold = corpus.goldChunks.get(measurement.queryId)
  if (!gold || gold.size === 0) return null
  const selected = selectedIndex === null ? measurement.before : measurement.perOption[selectedIndex]
  if (!selected) return null
  try {
    const before = runPipeline(measurement.before, measurement.queryId, corpus.data)
    const after = runPipeline(selected, measurement.queryId, corpus.data)
    if ((measurement.before.rerank && !before.reranked) || (selected.rerank && !after.reranked)) return null
    const beforeK = measurement.metricK ?? measurement.before.topK
    const afterK = measurement.metricK ?? selected.topK
    return {
      before: recallAtK(before.hits.map((hit) => hit.id), gold, beforeK),
      after: recallAtK(after.hits.map((hit) => hit.id), gold, afterK),
    }
  } catch {
    return null
  }
}

/** Numeric values require the exact authored corpus run; all other effects are directions only. */
export function scenarioMeterRows(item: ScenarioItem, selectedIndex: number | null, corpus?: ScenarioCorpus): ScenarioMeterRow[] {
  const measured = measuredRecall(item, selectedIndex, corpus)
  const selected = selectedIndex === null ? undefined : item.options[selectedIndex]
  return meterCopy(item.worldId, item.depth).map((label): ScenarioMeterRow => {
    const common = { key: label.key, label: label.label, better: label.better ?? (label.key === 'latency' || label.key === 'cost' ? 'lower' : 'higher') }
    if (label.key === 'recall' && item.measured) {
      return measured
        ? { ...common, kind: 'measured', before: measured.before, after: measured.after, provenance: 'Measured on the corpus' }
        : { ...common, kind: 'unavailable', provenance: 'Corpus result unavailable' }
    }
    const metric = label.key === 'recall' ? 'recallAtK'
      : label.key === 'faithfulness' ? 'faithfulness'
        : label.key === 'latency' ? 'latencyMs' : 'costUsdPer1k'
    return {
      ...common,
      kind: 'direction',
      direction: selected ? direction(selected.metrics[metric]) : null,
      provenance: 'Illustrative direction',
    }
  })
}
