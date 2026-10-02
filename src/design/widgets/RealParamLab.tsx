import { useEffect, useMemo, useState } from 'react'
import { useStore } from 'zustand'
import type { LabDefinition, LabPrimitive } from '../../content/labs/types'
import type { LabStoredValue } from '../../game/progression/migrations'
import { corpusStore, type CorpusState, type RecordedVariant } from '../../game/data/corpusStore'
import { selectUsableVariantOutputs } from '../../game/data/recordedVariants'
import { evaluateLab, getCorpusConfigId } from '../../game/engine/labs'
import type { LabControlValues, LabEvaluation } from '../../game/engine/labs/types'
import { directionCopy, formatLabMetric, formatLabTarget } from './lab-format'

const MAX_INITIAL_RESULTS = 5

export interface LabShipDraft {
  canShip: boolean
  bestConfig: Record<string, LabStoredValue>
  metrics: Record<string, LabStoredValue>
}

function originLabel(origin: string | undefined): string {
  if (origin === 'measured') return 'Measured on the corpus'
  if (origin === 'recorded') return 'From a matching recorded result'
  if (origin === 'estimated') return 'Estimated (cost model)'
  if (origin === 'derived') return 'Derived value'
  return 'Unavailable'
}

function goalProgress(
  metric: string,
  op: string,
  actual: number | string | boolean | undefined,
  expected: number | string | boolean,
): number | null {
  const progressMetrics = new Set([
    'recallAtK', 'precisionAtK', 'mrr', 'ndcgAtK', 'faithfulness', 'citationCoverage', 'neighborRecallAtK', 'latencyMs', 'costUsd',
  ])
  if (!progressMetrics.has(metric)) return null
  if (typeof actual !== 'number' || typeof expected !== 'number') return null
  if (op === 'gte') return Math.min(1, Math.max(0, expected === 0 ? 1 : actual / expected))
  if (op === 'lte') {
    if (actual <= expected) return 1
    if (actual <= 0 || expected <= 0) return 0
    return Math.min(1, Math.max(0, expected / actual))
  }
  if (op === 'eq') return actual === expected ? 1 : 0
  return null
}

function scoreColumnLabel(column: string): string {
  return column
    .replace(/Score$/, ' score')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase())
}

function scoreFor(
  hit: LabEvaluation['hits'][number],
  column: string,
): number | undefined {
  if (column === 'keywordScore') return hit.keywordScore
  if (column === 'meaningScore') return hit.meaningScore
  if (column === 'mergedScore') return hit.mergedScore
  if (column === 'rerankScore') return hit.rerankScore
  return undefined
}

function rangeIndex(options: readonly { value: LabPrimitive }[], value: LabPrimitive): number {
  const index = options.findIndex((option) => Object.is(option.value, value))
  return Math.max(0, index)
}

function corpusStatusFor(state: CorpusState, configId: string): CorpusState['status'] {
  return state.configId === configId ? state.status : 'loading'
}

export default function RealParamLab({
  lab,
  introPending = false,
  onIntroComplete,
  onStateChange,
  solved = false,
  locked = false,
  hintTier = 0,
  onHintTier,
  showHints = true,
}: {
  lab: LabDefinition
  introPending?: boolean
  onIntroComplete?: () => void
  onStateChange: (draft: LabShipDraft | null) => void
  solved?: boolean
  locked?: boolean
  hintTier?: 0 | 1 | 2 | 3
  onHintTier?: (tier: 0 | 1 | 2 | 3) => void
  showHints?: boolean
}) {
  const [controls, setControls] = useState<LabControlValues>(() => ({ ...lab.defaults }))
  const [activeQueryId, setActiveQueryId] = useState(lab.queryIds[0] ?? '')
  const [retry, setRetry] = useState(0)
  const configId = getCorpusConfigId(controls)
  const corpusStatus = useStore(corpusStore, (state) => configId == null ? 'idle' : corpusStatusFor(state, configId))
  const corpus = useStore(corpusStore, (state) => configId != null && state.configId === configId ? state.bundle : null)
  const corpusError = useStore(corpusStore, (state) => configId != null && state.configId === configId ? state.error : null)

  useEffect(() => {
    if (configId == null) return
    void corpusStore.getState().load(configId).catch(() => {})
  }, [configId, retry])

  const evaluation = useMemo(() => {
    if (!corpus || !lab.queryIds.includes(activeQueryId)) return null
    return evaluateLab({
      lab,
      controls,
      queryId: activeQueryId,
      bundle: corpus,
      options: { revealGold: solved },
    })
  }, [activeQueryId, controls, corpus, lab, solved])

  const draft = useMemo<LabShipDraft | null>(() => {
    if (!evaluation) return null
    const canShip =
      evaluation.availability.status === 'ready' &&
      evaluation.goals.length === lab.goals.length &&
      evaluation.goals.every((goal) => goal.available && goal.passed) &&
      evaluation.allGoalsMet
    return {
      canShip,
      bestConfig: { ...controls } as Record<string, LabStoredValue>,
      metrics: { ...evaluation.metrics } as Record<string, LabStoredValue>,
    }
  }, [controls, evaluation, lab.goals.length])

  useEffect(() => {
    onStateChange(draft)
  }, [draft, onStateChange])

  const activeQuery = corpus?.queries.get(activeQueryId)
  const recordedAnswer = evaluation?.answer ? corpus?.recordedAnswers.get(evaluation.answer.recordId) : undefined
  const isClosedBookAnswer = controls.queryMode === 'closed_book' && evaluation?.answer != null
  const queryMode = typeof controls.queryMode === 'string' ? controls.queryMode : ''
  const variantTask: RecordedVariant['task'] | undefined =
    queryMode === 'rewrite' || queryMode === 'hyde' || queryMode === 'multi_query' ? queryMode : undefined
  const variantModeIsTaught = variantTask != null && lab.controls.some((control) =>
    control.id === 'queryMode' && control.options.some((option) => option.value === variantTask),
  )
  const recordedVariants = variantModeIsTaught && corpus
    ? [...corpus.recordedVariants.values()]
        .filter((variant) => variant.queryId === activeQueryId && variant.task === variantTask)
        .sort((left, right) => left.recordId.localeCompare(right.recordId))
    : []
  const setControl = (id: string, value: LabPrimitive) => {
    onStateChange(null)
    setControls((current) => ({ ...current, [id]: value }))
  }
  const visibleHitIndexes = evaluation
    ? evaluation.hits.flatMap((hit, index) => index < MAX_INITIAL_RESULTS || (solved && hit.isGold) ? [index] : [])
    : []
  const visibleHitIndexSet = new Set(visibleHitIndexes)
  const hiddenHitIndexes = evaluation
    ? evaluation.hits.map((_, index) => index).filter((index) => !visibleHitIndexSet.has(index))
    : []
  const renderHit = (index: number) => {
    const hit = evaluation?.hits[index]
    if (!hit) return null
    return (
      <article
        key={hit.id}
        className={`rounded-sm border bg-base p-3 ${solved && hit.isGold ? 'border-medal/60 bg-medal/5' : 'border-line'}`}
      >
        <div className="flex flex-wrap items-start gap-2">
          <span className="font-code text-[11px] tabular-nums text-mid">{index + 1}.</span>
          <h4 className="min-w-0 flex-1 font-ui text-sm font-semibold text-hi">{hit.title || corpus?.documents.get(hit.docId)?.title || 'Title unavailable'}</h4>
          <span className="rounded-sm border border-line px-2 py-1 font-code text-[10px] text-mid">{corpus?.documents.get(hit.docId)?.type ?? hit.type ?? 'Type unavailable'}</span>
          {solved && hit.isGold && <span className="rounded-sm border border-medal/50 px-2 py-1 font-code text-[10px] font-bold text-medal">Labeled relevant passage</span>}
        </div>
        {lab.scoreColumns.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {lab.scoreColumns.map((column) => {
              const score = scoreFor(hit, column)
              if (score === undefined) return null
              return <span key={column} className="rounded-sm border border-line px-2 py-1 font-code text-[10px] text-mid">{scoreColumnLabel(column)} {score.toFixed(3)}</span>
            })}
          </div>
        )}
        <p className="mt-2 font-ui text-xs leading-relaxed text-mid">{hit.text}</p>
        {lab.resultViews.includes('contextOrder') && hit.includedText && (
          <p className="mt-2 border-t border-line pt-2 font-code text-xs leading-relaxed text-hi">Within this search context: {hit.includedText}</p>
        )}
      </article>
    )
  }

  if (introPending) {
    return (
      <section className="mx-auto max-w-2xl rounded-sm border border-line bg-raised p-5 sm:p-6">
        <p className="font-code text-xs text-mid">Meet the company</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold text-hi">Welcome to Brackenpost support</h2>
        <p className="mt-3 font-ui text-sm leading-relaxed text-mid">
          You help the Brackenpost support team answer questions from its help center. Labs use real documents and, when available, recorded answers. Adjust the choices and inspect the evidence before you ship.
        </p>
        <button
          type="button"
          onClick={onIntroComplete}
          className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-code text-xs font-bold text-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval focus-visible:ring-offset-2"
        >
          Start the lab
        </button>
      </section>
    )
  }

  const kindLabel = {
    tune: 'Tune a real setup',
    claimHunt: 'Inspect answer claims',
    trace: 'Inspect real results',
    compute: 'Compute from the results',
    rewrite: 'Compare recorded rewrites',
    order: 'Inspect context order',
  }[lab.kind]

  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <header className="rounded-sm border border-line bg-raised p-4 sm:p-5">
        <p className="font-code text-[11px] text-mid">Real-data lab · {kindLabel}</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-hi">{lab.title}</h2>
        <p className="mt-2 font-ui text-sm leading-relaxed text-mid">{lab.brief}</p>
        <p className="mt-3 rounded-sm border border-line bg-base p-3 font-code text-xs leading-relaxed text-mid">
          {lab.kind === 'compute'
            ? 'The ranking and relevance judgments come from one real corpus search. Calculate the scores from them; the choices below are your answers.'
            : 'These are the bot’s results right now with this setup, not your grade. Results update when you change a choice.'}
        </p>
      </header>

      {lab.queryIds.length > 1 && (
        <nav className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Lab queries">
          {lab.queryIds.map((queryId, index) => (
            <button
              key={queryId}
              type="button"
              aria-pressed={activeQueryId === queryId}
              onClick={() => setActiveQueryId(queryId)}
              className={`press min-h-11 rounded-sm border px-3 text-left font-code text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval focus-visible:ring-offset-2 ${
                activeQueryId === queryId ? 'border-retrieval bg-retrieval/10 text-hi' : 'border-line bg-base text-mid hover:border-mid'
              }`}
            >
              Query {index + 1}
            </button>
          ))}
        </nav>
      )}

      {activeQuery && (
        <p className="rounded-sm border border-line bg-base p-3 font-ui text-sm leading-relaxed text-hi">
          {activeQuery.text}
        </p>
      )}

      {lab.resultViews.includes('manualScorecard') && evaluation && corpus && (
        <section className="grid gap-2 rounded-sm border border-line bg-base p-3" aria-label="Labeled ranking for calculation">
          <h3 className="font-display text-base font-bold text-hi">Actual top five with given relevance labels</h3>
          <p className="font-code text-xs leading-relaxed text-mid">
            This query has {corpus.goldChunks.get(activeQueryId)?.size ?? 0} labeled relevant passages in the corpus. Use k = 5. These labels are provided as the calculation exercise, not inferred from scores.
          </p>
          <ol className="grid gap-1">
            {evaluation.hits.slice(0, 5).map((hit, index) => (
              <li key={hit.id} className="flex flex-wrap justify-between gap-2 border-t border-line py-2 font-code text-xs text-hi">
                <span>{index + 1}. {hit.title}</span>
                <b>{corpus.goldChunks.get(activeQueryId)?.has(hit.id) ? 'Relevant' : 'Not relevant'}</b>
              </li>
            ))}
          </ol>
          <p className="font-code text-xs leading-relaxed text-mid">
            For binary nDCG@5, a relevant result at rank r contributes 1/log₂(r + 1). Discounts for ranks 1–5: 1.000, 0.631, 0.500, 0.431, 0.387. Divide the sum by the best possible sum for the same number of relevant passages; round the final ratio to two decimals.
          </p>
          {solved && (
            <p className="font-code text-xs leading-relaxed text-evalmint">
              Measured on this list: Recall@5 {formatLabMetric('recallAtK', evaluation.activeMetrics.recallAtK)} · Precision@5 {formatLabMetric('precisionAtK', evaluation.activeMetrics.precisionAtK)} · reciprocal rank {formatLabMetric('mrr', evaluation.activeMetrics.mrr)} · nDCG@5 {formatLabMetric('ndcgAtK', evaluation.activeMetrics.ndcgAtK)}.
            </p>
          )}
        </section>
      )}

      {lab.controls.length > 0 ? (
        <section className="grid gap-2 sm:grid-cols-2" aria-label="Lab controls">
          {lab.controls.map((control) => {
            const selected = controls[control.id] ?? lab.defaults[control.id]
            const selectedIndex = rangeIndex(control.options, selected)
            const canRange = lab.kind === 'tune' && control.options.length >= 3 && control.options.every((option) => typeof option.value === 'number')
            const selectedOption = control.options[selectedIndex]
            return (
              <label key={control.id} className="grid gap-2 rounded-sm border border-line bg-raised p-3">
                <span className="flex min-h-11 items-center justify-between gap-2 font-code text-xs text-mid">
                  {control.label}
                  <b className="text-right text-hi">{selectedOption?.label ?? 'Unavailable'}</b>
                </span>
                {canRange ? (
                  <input
                    type="range"
                    aria-label={control.label}
                    min={0}
                    max={control.options.length - 1}
                    step={1}
                    value={selectedIndex}
                    disabled={locked}
                    onChange={(event) => {
                      const option = control.options[Number(event.currentTarget.value)]
                      if (option) setControl(control.id, option.value)
                    }}
                    className="min-h-11 w-full accent-[var(--rq-retrieval)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval"
                  />
                ) : (
                  <select
                    aria-label={control.label}
                    value={selectedIndex}
                    disabled={locked}
                    onChange={(event) => {
                      const option = control.options[Number(event.currentTarget.value)]
                      if (option) setControl(control.id, option.value)
                    }}
                    className="min-h-11 rounded-sm border border-line bg-base px-3 font-code text-xs text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval"
                  >
                    {control.options.map((option, index) => (
                      <option key={`${typeof option.value}:${String(option.value)}`} value={index}>{option.label}</option>
                    ))}
                  </select>
                )}
              </label>
            )
          })}
        </section>
      ) : (
        <p className="rounded-sm border border-line bg-base p-3 font-code text-xs leading-relaxed text-mid">
          This exercise uses the corpus results and evidence below rather than tuning controls.
        </p>
      )}

      {variantModeIsTaught && corpus && (
        <section className="grid gap-2 rounded-sm border border-line bg-base p-3" aria-label="Recorded query variants">
          <div>
            <h3 className="font-display text-base font-bold text-hi">Recorded search input</h3>
            <p className="mt-1 font-code text-[11px] leading-relaxed text-mid">
              This recorded variant changes the text sent to search. It is search input, not answer evidence.
            </p>
          </div>
          {recordedVariants.length === 0 ? (
            <p className="font-code text-xs text-mid" role="status">
              No recorded {variantTask} variant is available for this query and corpus.
            </p>
          ) : recordedVariants.map((variant) => (
            <div key={variant.recordId} className="grid gap-2 border-t border-line pt-2">
              <p className="font-code text-[11px] text-mid">
                Recorded by {variant.provenance.provider} · {variant.provenance.model} · {variant.provenance.date}
              </p>
              {selectUsableVariantOutputs(variant).map((output) => (
                <article key={`${variant.recordId}-${output.itemIndex}`} className="rounded-sm border border-line bg-raised p-3">
                  <h4 className="font-code text-xs font-bold text-hi">
                    {variant.task === 'rewrite'
                      ? `Rewritten query ${output.itemIndex + 1}`
                      : variant.task === 'hyde'
                        ? `Hypothetical search document ${output.itemIndex + 1}`
                        : `Query variant ${output.itemIndex + 1}`}
                  </h4>
                  <p className="mt-1 whitespace-pre-wrap font-ui text-sm leading-relaxed text-mid">{output.text}</p>
                </article>
              ))}
            </div>
          ))}
        </section>
      )}

      {configId == null && (
        <p className="rounded-sm border border-danger/40 bg-danger/5 p-3 font-code text-xs leading-relaxed text-danger" role="alert">
          Real corpus result unavailable. This setup has no matching corpus data.
        </p>
      )}
      {corpusStatus === 'loading' && (
        <p className="rounded-sm border border-line bg-base p-3 font-code text-xs text-mid" role="status">
          Loading the matching corpus result…
        </p>
      )}
      {corpusStatus === 'error' && (
        <div className="rounded-sm border border-danger/40 bg-danger/5 p-3" role="alert">
          <p className="font-code text-xs font-bold text-danger">Real corpus result unavailable.</p>
          <p className="mt-1 font-code text-xs leading-relaxed text-mid">{corpusError ?? 'The corpus could not be loaded.'}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="press mt-2 inline-flex min-h-11 items-center rounded-sm border border-line bg-base px-3 font-code text-xs font-bold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval"
          >
            Try again
          </button>
        </div>
      )}

      {evaluation?.availability.status === 'unavailable' && (
        <p className="rounded-sm border border-danger/40 bg-danger/5 p-3 font-code text-xs leading-relaxed text-danger" role="alert">
          Real result unavailable. {evaluation.availability.reason ?? 'This setup has no supported result.'}
        </p>
      )}
      {!!evaluation?.warnings.length && (
        <ul className="grid gap-1 rounded-sm border border-line bg-base p-3 font-code text-xs leading-relaxed text-mid" aria-label="Result notes">
          {evaluation.warnings.map((warning, index) => <li key={`${index}-${warning}`}>{warning}</li>)}
        </ul>
      )}

      {evaluation && (
        <section className="grid gap-2" aria-label="Real result metrics" aria-live="polite">
          {lab.queryIds.length > 1 && (
            <p className="font-code text-[11px] leading-relaxed text-mid">
              Goal chips summarize all lab queries. Metric values show the selected query.
            </p>
          )}
          {lab.goals.map((goal, index) => {
            const result = evaluation.goals[index]
            const metricValue = evaluation.activeMetrics[goal.metric]
            const aggregateValue = result?.actual ?? evaluation.metrics[goal.metric]
            const evidence = evaluation.activeMetricEvidence[goal.metric] ?? result?.evidence
            const available = result?.available === true && metricValue !== undefined && evidence?.origin !== 'unavailable'
            const progress = available ? goalProgress(goal.metric, goal.op, metricValue, goal.value) : null
            return (
              <div
                key={`${goal.metric}-${goal.op}-${String(goal.value)}`}
                className={`rounded-sm border px-3 py-3 ${result?.passed ? 'border-evalmint/50 bg-evalmint/5' : 'border-line bg-base'}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-code text-xs text-mid">{goal.label}</span>
                  <span className={`rounded-sm border px-2 py-1 font-code text-[11px] font-bold ${result?.passed ? 'border-evalmint/50 text-evalmint' : 'border-line text-mid'}`}>
                    {result?.passed ? lab.queryIds.length > 1 ? 'Goal met across queries' : 'Goal met' : 'Goal to meet'}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  {lab.queryIds.length > 1 && <span className="font-code text-[10px] uppercase tracking-wide text-mid">Selected query</span>}
                  <b className="font-display text-lg tabular-nums text-hi">{formatLabMetric(goal.metric, available ? metricValue : undefined)}</b>
                  <span className="font-code text-[11px] text-mid">{originLabel(evidence?.origin)}</span>
                </div>
                <p className="mt-1 font-code text-[11px] text-mid">
                  Target: {goal.op === 'gte' ? 'at least' : goal.op === 'lte' ? 'at most' : goal.op === 'eq' ? 'exactly' : goal.op} {formatLabTarget(goal.metric, goal.value)}
                </p>
                {lab.queryIds.length > 1 && (
                  <p className="mt-1 font-code text-[11px] text-mid">Across all queries: {formatLabMetric(goal.metric, aggregateValue)}</p>
                )}
                {progress !== null && (
                  <div
                    className="mt-2 h-2 overflow-hidden rounded bg-line"
                    role="progressbar"
                    aria-label={`${goal.label} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}
                  >
                    <div
                      className={`h-full origin-left rounded ${result?.passed ? 'bg-evalmint' : 'bg-retrieval'}`}
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </div>
                )}
                <p className="mt-2 font-code text-[11px] leading-relaxed text-mid">
                  {evidence?.detail ?? evidence?.source ?? (available ? 'Value comes from this selected corpus setup.' : 'No supported number is available for this goal.')}
                  {directionCopy(goal.metric) ? ` ${directionCopy(goal.metric)}` : ''}
                </p>
              </div>
            )
          })}
        </section>
      )}

      {(lab.resultViews.includes('rankedDocuments') || lab.resultViews.includes('contextOrder') || lab.resultViews.includes('goldAnchors')) && evaluation && !isClosedBookAnswer && (
        <section className="grid gap-2" aria-label="Ranked corpus results">
          <h3 className="font-display text-base font-bold text-hi">
            {evaluation.answer ? 'Search preview' : lab.resultViews.includes('rankedDocuments') ? 'Ranked documents' : lab.resultViews.includes('contextOrder') ? 'Context order' : 'Corpus results'}
          </h3>
          {evaluation.hits.length > MAX_INITIAL_RESULTS && (
            <p className="font-code text-[11px] text-mid">
              Showing {visibleHitIndexes.length} of {evaluation.hits.length} results. Needed passages stay visible after Ship.
            </p>
          )}
          {evaluation.answer && (
            <p className="rounded-sm border border-line bg-base p-3 font-code text-xs leading-relaxed text-mid">
              These results show the current search configuration. The recorded answer’s exact input sources are listed separately.
            </p>
          )}
          {evaluation.hits.length === 0 ? (
            <p className="rounded-sm border border-line bg-base p-3 font-code text-xs text-mid">No ranked documents are available for this query.</p>
          ) : (
            <>
              {visibleHitIndexes.map(renderHit)}
              {hiddenHitIndexes.length > 0 && (
                <details className="rounded-sm border border-line bg-base">
                  <summary className="press flex min-h-11 cursor-pointer items-center px-3 font-code text-xs font-bold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">
                    Show {hiddenHitIndexes.length} more results
                  </summary>
                  <div className="grid gap-2 border-t border-line p-2">
                    {hiddenHitIndexes.map(renderHit)}
                  </div>
                </details>
              )}
            </>
          )}
        </section>
      )}

      {lab.resultViews.includes('recordedAnswer') && evaluation?.answer && (
        <section className="rounded-sm border border-line bg-base p-3">
          <h3 className="font-display text-base font-bold text-hi">
            {evaluation.answer.task === 'multi_hop' ? 'Gemini-written plan (not executed calls)' : 'Recorded answer'}
          </h3>
          {evaluation.answer.task === 'multi_hop' && (
            <p className="mt-1 font-code text-[11px] leading-relaxed text-mid">
              This JSON is a generated plan description. Check the executed corpus searches below for calls and returned sources.
            </p>
          )}
          <p className="mt-2 whitespace-pre-wrap font-ui text-sm leading-relaxed text-mid">{evaluation.answer.text}</p>
          <p className="mt-2 font-code text-[11px] text-mid">
            {evaluation.answer.provenance.provider} · {evaluation.answer.provenance.model} · {evaluation.answer.provenance.date}
          </p>
          <div className="mt-3 border-t border-line pt-3">
            <h4 className="font-code text-xs font-bold text-hi">
              Sources supplied to this answer ({evaluation.answer.contextDocIds.length})
            </h4>
            {recordedAnswer?.input.context?.length ? (
              <div className="mt-2 grid gap-2">
                {recordedAnswer.input.context.map((source, index) => (
                  <article key={`${source.docId}-${index}`} className="rounded-sm border border-line bg-raised p-3">
                    <p className="font-code text-[11px] text-mid">{index + 1}. {source.title}</p>
                    <p className="mt-1 whitespace-pre-wrap font-ui text-xs leading-relaxed text-hi">{source.text}</p>
                  </article>
                ))}
              </div>
            ) : evaluation.answer.contextDocIds.length > 0 ? (
              <p className="mt-1 font-code text-xs text-mid">
                Source details are unavailable. This answer used {evaluation.answer.contextDocIds.length} recorded sources.
              </p>
            ) : (
              <p className="mt-1 font-code text-xs text-mid">No retrieved passages were supplied to this answer.</p>
            )}
          </div>
        </section>
      )}

      {lab.resultViews.includes('claimLabels') && evaluation?.answer && (
        <section className="grid gap-2 rounded-sm border border-line bg-base p-3">
          <h3 className="font-display text-base font-bold text-hi">Answer claims</h3>
          {evaluation.answer.claims.map((claim) => (
            <div key={claim.id} className="flex flex-wrap items-start justify-between gap-2 border-t border-line pt-2">
              <p className="flex-1 font-ui text-sm leading-relaxed text-mid">{claim.claim}</p>
              <span className="font-code text-xs text-hi">{solved ? claim.verifiedLabel : 'Label shown after Ship'}</span>
            </div>
          ))}
        </section>
      )}

      {lab.resultViews.includes('retrievalTrace') && evaluation && (
        <section className="grid gap-2 rounded-sm border border-line bg-base p-3">
          <h3 className="font-display text-base font-bold text-hi">Executed corpus searches</h3>
          {evaluation.retrievalDecision && lab.controls.some((control) => control.id === 'traceAction') && (
            <p className="font-code text-xs text-mid">
              After the first search: {evaluation.retrievalDecision.action === 'stop' ? 'stopped' : evaluation.retrievalDecision.applied ? 'searched again' : 'second search unavailable'}.
            </p>
          )}
          {evaluation.retrievalDecision && !lab.controls.some((control) => control.id === 'traceAction') && (
            <p className="font-code text-xs text-mid">The selected plan replay automatically runs its proposed queries. No agent decision was recorded between calls.</p>
          )}
          {!evaluation.retrievalTrace?.length ? (
            <p className="font-code text-xs leading-relaxed text-mid" role="status">
              No corpus searches were executed for this option.
            </p>
          ) : evaluation.retrievalTrace.map((search, index) => (
            <article key={`${index}-${search.query}`} className="grid gap-2 border-t border-line pt-2">
              <div>
                <p className="font-code text-[11px] text-mid">Search {index + 1}</p>
                <p className="mt-1 font-ui text-sm leading-relaxed text-hi">{search.query}</p>
                {search.followUpBasis && (
                  <p className="mt-1 font-code text-[11px] leading-relaxed text-mid">
                    Formed from “{search.followUpBasis.term}” in {search.followUpBasis.sourceDocId}, returned by the first search.
                  </p>
                )}
              </div>
              <div>
                <h4 className="font-code text-xs font-bold text-hi">Returned sources ({search.hits.length})</h4>
                {search.hits.length > 0 ? (
                  <ul className="mt-1 grid gap-1">
                    {search.hits.map((hit, hitIndex) => (
                      <li key={`${hit.docId}-${hitIndex}`} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-sm border border-line bg-raised px-3 py-2">
                        <span className="min-w-0 font-ui text-xs leading-relaxed text-hi">{hit.title}</span>
                        <span className="font-code text-[10px] tabular-nums text-mid">{hit.docId} · score {hit.score.toFixed(3)}</span>
                        <details className="w-full">
                          <summary className="cursor-pointer font-code text-[11px] text-retrieval focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Read returned passage</summary>
                          <p className="mt-2 whitespace-pre-wrap font-ui text-xs leading-relaxed text-mid">{hit.text}</p>
                        </details>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 font-code text-xs text-mid">This executed search returned no sources.</p>
                )}
              </div>
              <p className={`font-code text-[11px] leading-relaxed ${search.citedDocId ? search.citedDocFound ? 'text-evalmint' : 'text-danger' : 'text-mid'}`}>
                {search.citedDocId
                  ? `Cited source ${search.citedDocId} ${search.citedDocFound ? 'appears in these results.' : 'does not appear in these results.'}`
                  : 'No cited source was identified for this search.'}
              </p>
            </article>
          ))}
        </section>
      )}

      {lab.resultViews.includes('cacheReplay') && evaluation && (
        <section className="grid gap-2 rounded-sm border border-line bg-base p-3" aria-label="Cache replay results">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-hi">Cache replay</h3>
            <span className="rounded-sm border border-retrieval/50 px-2 py-1 font-code text-[10px] font-bold text-retrieval">
              {evaluation.cacheReplay ? 'Measured local replay' : 'Local replay unavailable'}
            </span>
          </div>
          {evaluation.cacheReplay ? (
            <>
              <p className="font-code text-[11px] leading-relaxed text-mid">
                Measured replay hit rate from a fixed local request set; this is not live traffic or a production cache rate.
              </p>
              {evaluation.cacheReplay.requests.length > 0 && (
                <p className="font-display text-lg font-bold tabular-nums text-hi" aria-label="Cache hit rate">
                  {(evaluation.cacheReplay.hitRate * 100).toFixed(0)}% hit rate
                  <span className="ml-2 font-code text-[11px] font-normal text-mid">
                    {evaluation.cacheReplay.requests.filter((request) => request.hit).length} of {evaluation.cacheReplay.requests.length} requests
                  </span>
                </p>
              )}
              {evaluation.cacheReplay.requests.length > 0 ? (
                <div className="overflow-x-auto rounded-sm border border-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval" tabIndex={0} aria-label="Per-request cache outcomes">
                  <table className="w-full min-w-[34rem] border-collapse text-left">
                    <caption className="sr-only">Measured local cache replay outcome for each request</caption>
                    <thead className="bg-raised font-code text-[10px] uppercase tracking-wide text-mid">
                      <tr>
                        <th scope="col" className="px-3 py-2">Request</th>
                        <th scope="col" className="px-3 py-2">Caller role</th>
                        <th scope="col" className="px-3 py-2">Source version</th>
                        <th scope="col" className="px-3 py-2">Outcome</th>
                      </tr>
                    </thead>
                    <tbody>
                      {evaluation.cacheReplay.requests.map((request, index) => (
                        <tr key={`${request.queryId}-${request.role}-${request.sourceVersion}-${index}`} className="border-t border-line font-code text-xs text-hi">
                          <th scope="row" className="px-3 py-2 font-medium">{request.queryId}</th>
                          <td className="px-3 py-2">{request.role}</td>
                          <td className="px-3 py-2">{request.sourceVersion}</td>
                          <td className={`px-3 py-2 font-bold ${request.hit ? 'text-evalmint' : 'text-mid'}`}>
                            {request.hit ? 'Hit' : 'Miss'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="font-code text-xs text-mid" role="status">No cache requests are recorded for this replay.</p>
              )}
            </>
          ) : (
            <p className="font-code text-xs text-mid" role="status">
              A measured local cache replay is unavailable for this run.
            </p>
          )}
        </section>
      )}

      {solved && (
        <section className="rounded-sm border border-evalmint/40 bg-evalmint/5 p-3" role="status">
          <p className="font-code text-xs font-bold text-evalmint">{lab.successCopy}</p>
          {lab.reveals.length > 0 && (
            <ul className="mt-2 grid gap-2 font-ui text-sm leading-relaxed text-mid">
              {lab.reveals.map((reveal, index) => <li key={`${index}-${reveal.text}`}>{reveal.text}</li>)}
            </ul>
          )}
        </section>
      )}

      {showHints && lab.hints.length > 0 && (
        <section className="rounded-sm border border-dashed border-line bg-base p-3" aria-label="Lab hints">
          <div className="flex flex-wrap gap-2">
            {lab.hints.map((hint, index) => {
              const tier = (index + 1) as 1 | 2 | 3
              const active = hintTier >= tier
              const available = hintTier === index && !locked
              return (
                <button
                  key={`${index}-${hint.text}`}
                  type="button"
                  disabled={!available && !active}
                  onClick={() => { if (available) onHintTier?.(tier) }}
                  className={`press min-h-11 rounded-sm border px-3 font-code text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ${active ? 'border-generation bg-generation/10 text-hi' : 'border-line text-mid'}`}
                >
                  {index === 0 ? 'Hint' : `Hint ${index + 1}`}
                </button>
              )
            })}
          </div>
          {hintTier > 0 && lab.hints[hintTier - 1] && (
            <p className="mt-2 font-code text-xs leading-relaxed text-mid">{lab.hints[hintTier - 1]?.text}</p>
          )}
        </section>
      )}
    </div>
  )
}
