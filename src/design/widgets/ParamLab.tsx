import { useEffect, useMemo, useState } from 'react'
import {
  simulateRetrieval,
  checkSliderGoals,
  CHUNK_MIN,
  CHUNK_MAX,
  TOPK_MIN,
  TOPK_MAX,
  OVERLAP_MIN,
  OVERLAP_MAX,
  HYBRID_MIN,
  HYBRID_MAX,
  type SliderGoal,
} from '../../game/engine/params'

/**
 * Brilliant-style parameter lab: drag chunk-size / top-k / overlap / hybrid / rerank,
 * watch the four meters respond live, and try to satisfy the stated constraints.
 * Pure client-side model (engine/params). Tokens only; ≥44px targets;
 * keyboard operable via native range inputs + checkbox.
 */

const fmt = {
  recallAtK: (v: number) => `${Math.round(v * 100)}%`,
  faithfulness: (v: number) => `${Math.round(v * 100)}%`,
  latencyMs: (v: number) => `${(v / 1000).toFixed(2)}s`,
  costUsdPer1k: (v: number) => `$${v.toFixed(2)}/1k`,
}

const BAR_COLOR = {
  recallAtK: 'var(--rq-retrieval)',
  faithfulness: 'var(--rq-evalmint)',
  latencyMs: 'var(--rq-generation)',
  costUsdPer1k: 'var(--rq-medal)',
}

export default function ParamLab({
  goals,
  onGoalsMet,
}: {
  goals: SliderGoal[]
  onGoalsMet?: (ok: boolean) => void
}) {
  const [chunkSize, setChunkSize] = useState(600)
  const [topK, setTopK] = useState(4)
  const [rerank, setRerank] = useState(false)
  const [overlap, setOverlap] = useState(0)
  const [hybrid, setHybrid] = useState(0)

  const metrics = useMemo(
    () => simulateRetrieval({ chunkSize, topK, rerank, overlap, hybrid }),
    [chunkSize, topK, rerank, overlap, hybrid],
  )

  const met = checkSliderGoals(goals, metrics)
  useEffect(() => {
    onGoalsMet?.(met)
  }, [met, onGoalsMet])

  const meter = (metric: keyof typeof fmt, label: string, value: number, pct: number) => (
    <div className="rounded-sm border border-line bg-base px-3 py-2">
      <div className="flex items-baseline justify-between font-code text-xs">
        <span className="text-mid">{label}</span>
        <b className="text-hi tabular-nums">{fmt[metric](value)}</b>
      </div>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded bg-line" aria-hidden>
        <span
          className="rq-meter-fill rounded"
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, pct))})`, background: BAR_COLOR[metric] }}
        />
      </span>
    </div>
  )

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 rounded-sm border border-line bg-base p-3">
          <span className="flex justify-between font-code text-xs text-mid">Chunk size <b className="text-hi">{chunkSize} chars</b></span>
          <input
            type="range"
            aria-label="chunk size in characters"
            min={CHUNK_MIN}
            max={CHUNK_MAX}
            step={50}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            className="min-h-11 accent-[var(--rq-retrieval)]"
          />
        </label>
        <label className="grid gap-1 rounded-sm border border-line bg-base p-3">
          <span className="flex justify-between font-code text-xs text-mid">Top-k <b className="text-hi">{topK}</b></span>
          <input
            type="range"
            aria-label="top k passages retrieved"
            min={TOPK_MIN}
            max={TOPK_MAX}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            className="min-h-11 accent-[var(--rq-retrieval)]"
          />
        </label>
        <label className="grid gap-1 rounded-sm border border-line bg-base p-3">
          <span className="flex justify-between font-code text-xs text-mid">Overlap <b className="text-hi">{overlap}%</b></span>
          <input
            type="range"
            aria-label="chunk overlap percent"
            min={OVERLAP_MIN}
            max={OVERLAP_MAX}
            step={5}
            value={overlap}
            onChange={(e) => setOverlap(Number(e.target.value))}
            className="min-h-11 accent-[var(--rq-retrieval)]"
          />
        </label>
        <label className="grid gap-1 rounded-sm border border-line bg-base p-3">
          <span className="flex justify-between font-code text-xs text-mid">Hybrid <b className="text-hi">{hybrid.toFixed(1)}</b></span>
          <input
            type="range"
            aria-label="hybrid lexical mix"
            min={HYBRID_MIN}
            max={HYBRID_MAX}
            step={0.1}
            value={hybrid}
            onChange={(e) => setHybrid(Math.round(Number(e.target.value) * 10) / 10)}
            className="min-h-11 accent-[var(--rq-retrieval)]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-2 rounded-sm border border-line bg-base p-3">
          <span className="font-code text-xs text-mid">Reranker</span>
          <input
            type="checkbox"
            aria-label="toggle reranker"
            checked={rerank}
            onChange={(e) => setRerank(e.target.checked)}
            className="h-6 w-6 accent-[var(--rq-evalmint)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {meter('recallAtK', 'Recall@k', metrics.recallAtK, metrics.recallAtK)}
        {meter('faithfulness', 'Faithfulness', metrics.faithfulness, metrics.faithfulness)}
        {meter('latencyMs', 'Latency', metrics.latencyMs, Math.min(1, metrics.latencyMs / 10_000))}
        {meter('costUsdPer1k', 'Cost', metrics.costUsdPer1k, Math.min(1, metrics.costUsdPer1k / 20))}
      </div>

      <ul className="grid gap-1.5" aria-label="constraints for this challenge">
        {goals.map((g) => {
          const ok = checkSliderGoals([g], metrics)
          return (
            <li key={`${g.metric}${g.min ?? ''}${g.max ?? ''}`} className={`flex items-center justify-between rounded-sm border px-3 py-2 font-code text-xs ${ok ? 'border-evalmint/50 bg-evalmint/5 text-evalmint' : 'border-line bg-base text-mid'}`}>
              <span>{ok ? '✓' : '○'} {g.label}</span>
              <span className="tabular-nums">{fmt[g.metric](metrics[g.metric])}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
