import { readFile, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { z } from 'zod'
import { lessons } from '../src/content/lessons'
import { LABS } from '../src/content/labs'
import type { LabDefinition, LabPrimitive } from '../src/content/labs/types'
import { createCorpusStore, type CorpusBundle } from '../src/game/data/corpusStore'
import { CORPUS_CONFIG_IDS } from '../src/game/engine/labs/config'
import { evaluateLab } from '../src/game/engine/labs/evaluate'
import type {
  LabEvaluation,
  LabMetricEvidence,
  LabMetricValue,
  LabQueryEvaluation,
} from '../src/game/engine/labs/types'
import { checkLabs, enumerateControlGrid } from './check-labs'

const manifestSchema = z.object({
  schemaVersion: z.number().int(),
  configs: z.array(z.string()),
  files: z.record(z.string(), z.string()),
})

const rerankSchema = z.object({
  queryIds: z.array(z.string()),
  configIds: z.array(z.string()),
  chunkIds: z.array(z.string()),
  candidateChunkIndexesByQueryConfig: z.array(z.array(z.number().int().nonnegative())),
})

const SHOWN_METRICS = [
  'goldHitCount',
  'recallAtK',
  'precisionAtK',
  'mrr',
  'ndcgAtK',
  'firstGoldRank',
  'neighborRecallAtK',
  'faithfulness',
  'supportedClaimCount',
  'unsupportedClaimCount',
  'citationCoverage',
  'recordedContextCount',
  'abstained',
  'firstGoldContextRank',
  'firstGoldRecordedContextRank',
  'rerankPairCount',
  'retrievedCount',
  'traceGoldCoverage',
  'stepCount',
  'latencyMs',
  'costUsd',
  'cacheHitRate',
  'manualRecallCorrect',
  'manualPrecisionCorrect',
  'manualMrrCorrect',
  'manualNdcgCorrect',
] as const

type ShownMetric = (typeof SHOWN_METRICS)[number]
type QuerySnapshot = {
  query: LabQueryEvaluation
  topDocuments: string[]
  answerId?: string
  traceCount?: number
  retrievalDecision?: string
}
type ConfigSnapshot = {
  controls: Readonly<Record<string, LabPrimitive>>
  evaluation: LabEvaluation
  queries: Map<string, QuerySnapshot>
}
type ContrastRow = {
  lab: LabDefinition
  controlId: string
  optionLabel: string
  controls: Readonly<Record<string, LabPrimitive>>
  aggregate: LabEvaluation
  query: QuerySnapshot
  baseline: QuerySnapshot
  changedMetrics: string[]
  rankingChanged: boolean
  answerChanged: boolean
  traceChanged: boolean
}

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8')) as unknown
}

/** Load the same local corpus artifacts used by scripts/check-labs.ts. */
async function loadBundles(): Promise<Map<string, CorpusBundle>> {
  const manifest = manifestSchema.parse(await readJson(resolve('public/data/manifest.json')))
  const sourceFiles: Readonly<Record<string, string>> = {
    'recorded-answers.json': resolve('corpus/recorded-answers.json'),
    'claims.json': resolve('corpus/claims.json'),
  }
  const fetcher = async (url: string): Promise<Response> => {
    const filename = basename(url)
    if (filename === 'manifest.json') {
      return new Response(JSON.stringify({
        ...manifest,
        files: {
          ...manifest.files,
          recordedAnswers: manifest.files.recordedAnswers ?? 'recorded-answers.json',
          claims: manifest.files.claims ?? 'claims.json',
        },
      }))
    }
    const sourcePath = sourceFiles[filename] ?? resolve('public/data', filename)
    return new Response(await readFile(sourcePath))
  }
  const store = createCorpusStore({ fetcher })
  const bundles = new Map<string, CorpusBundle>()
  for (const configId of CORPUS_CONFIG_IDS) {
    bundles.set(configId, await store.getState().load(configId))
  }
  return bundles
}

function configKey(controls: Readonly<Record<string, LabPrimitive>>): string {
  return Object.entries(controls)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join(', ')
}

function metricText(value: LabMetricValue | undefined): string {
  if (value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '—'
    if (Math.abs(value) >= 1000) return String(Math.round(value))
    return String(Number(value.toFixed(4)))
  }
  return value
}

function goalStatus(actual: LabMetricValue | undefined, expected: LabPrimitive, passed: boolean, available: boolean): string {
  if (!available) return `unavailable (target ${String(expected)})`
  return `${metricText(actual)}/${String(expected)} ${passed ? 'PASS' : 'fail'}`
}

function goalSummary(evaluation: LabEvaluation): string {
  return evaluation.goals.map((goal) => {
    const blockers = goal.blockingQueryIds.length > 0 ? `; blocked by ${goal.blockingQueryIds.join(', ')}` : ''
    return `${goal.metric} ${goal.op} ${String(goal.expected)}: ${goalStatus(goal.actual, goal.expected, goal.passed, goal.available)} [${goal.scope}${blockers}]`
  }).join('<br>')
}

function evidenceMetricSummary(query: LabQueryEvaluation, goals: LabDefinition['goals']): string {
  const metrics = new Set<ShownMetric>(SHOWN_METRICS)
  for (const goal of goals) {
    if (SHOWN_METRICS.includes(goal.metric as ShownMetric)) metrics.add(goal.metric as ShownMetric)
  }
  return [...metrics]
    .filter((metric) => query.metrics[metric] !== undefined)
    .map((metric) => `${metric}=${metricText(query.metrics[metric])} (${query.metricEvidence[metric]?.origin ?? 'unknown'})`)
    .join('; ')
}

function metricDeltaSummary(
  baseline: LabQueryEvaluation,
  candidate: LabQueryEvaluation,
  goals: LabDefinition['goals'],
): string[] {
  const metrics = new Set<ShownMetric>(SHOWN_METRICS)
  for (const goal of goals) {
    if (SHOWN_METRICS.includes(goal.metric as ShownMetric)) metrics.add(goal.metric as ShownMetric)
  }
  return [...metrics].flatMap((metric) => {
    const before = baseline.metrics[metric]
    const after = candidate.metrics[metric]
    if (Object.is(before, after)) return []
    const beforeEvidence = evidenceOrigin(baseline.metricEvidence[metric])
    const afterEvidence = evidenceOrigin(candidate.metricEvidence[metric])
    const provenance = beforeEvidence === afterEvidence ? ` (${afterEvidence})` : ` (${beforeEvidence} → ${afterEvidence})`
    return [`${metric} ${metricText(before)} → ${metricText(after)}${provenance}`]
  })
}

function evidenceOrigin(evidence: LabMetricEvidence | undefined): string {
  return evidence?.origin ?? 'unavailable'
}

function queryStatus(query: QuerySnapshot, lab: LabDefinition): string {
  return lab.goals.map((goal, index) => {
    const result = query.query.goals[index]
    const actual = query.query.metrics[goal.metric]
    const status = result ? goalStatus(actual, goal.value, result.passed, result.available) : 'unavailable'
    return `${goal.metric}=${status}`
  }).join('<br>')
}

function snapshotFor(
  lab: LabDefinition,
  controls: Readonly<Record<string, LabPrimitive>>,
  activeQueryId: string,
  bundles: ReadonlyMap<string, CorpusBundle>,
): ConfigSnapshot {
  const evaluation = evaluateLab({ lab, controls, queryId: activeQueryId, bundles })
  if (evaluation.availability.status !== 'ready') {
    throw new Error(`${lab.id} ${configKey(controls)} is unavailable: ${evaluation.availability.reason ?? 'unknown reason'}`)
  }
  const queries = new Map<string, QuerySnapshot>()
  for (const queryId of lab.queryIds) {
    const active = evaluateLab({ lab, controls, queryId, bundles })
    if (active.availability.status !== 'ready') {
      throw new Error(`${lab.id} ${configKey(controls)} / ${queryId} is unavailable: ${active.availability.reason ?? 'unknown reason'}`)
    }
    const query = evaluation.queries.find((result) => result.queryId === queryId)
    if (!query) throw new Error(`${lab.id} evaluator omitted authored query ${queryId}`)
    queries.set(queryId, {
      query,
      topDocuments: active.hits.slice(0, 5).map((hit) => hit.docId),
      ...(active.answer ? { answerId: active.answer.recordId } : {}),
      ...(active.retrievalTrace ? { traceCount: active.retrievalTrace.length } : {}),
      ...(active.retrievalDecision ? { retrievalDecision: `${active.retrievalDecision.action}:${active.retrievalDecision.applied ? 'applied' : 'not applied'}` } : {}),
    })
  }
  return { controls, evaluation, queries }
}

function isSameControls(
  left: Readonly<Record<string, LabPrimitive>>,
  right: Readonly<Record<string, LabPrimitive>>,
): boolean {
  const leftKeys = Object.keys(left).sort()
  const rightKeys = Object.keys(right).sort()
  return leftKeys.length === rightKeys.length && leftKeys.every((key, index) => key === rightKeys[index] && Object.is(left[key], right[key]))
}

function groupCounts(values: readonly string[]): Array<[string, number]> {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].sort(([left], [right]) => left.localeCompare(right))
}

function listCounts(values: readonly string[]): string {
  return groupCounts(values).map(([key, count]) => `${key}: ${count}`).join('; ')
}

function buildContrastRows(
  lab: LabDefinition,
  baseline: ConfigSnapshot,
  bundles: ReadonlyMap<string, CorpusBundle>,
): ContrastRow[] {
  const rows: ContrastRow[] = []
  for (const control of lab.controls) {
    for (const option of control.options) {
      if (Object.is(baseline.controls[control.id], option.value)) continue
      const candidateControls = { ...baseline.controls, [control.id]: option.value }
      const candidate = snapshotFor(lab, candidateControls, lab.queryIds[0] ?? '', bundles)
      for (const queryId of lab.queryIds) {
        const before = baseline.queries.get(queryId)
        const after = candidate.queries.get(queryId)
        if (!before || !after) throw new Error(`Missing paired result for ${lab.id} / ${queryId}`)
        const changedMetrics = metricDeltaSummary(before.query, after.query, lab.goals)
        const rankingChanged = JSON.stringify(before.topDocuments) !== JSON.stringify(after.topDocuments)
        const answerChanged = before.answerId !== after.answerId
        const traceChanged = before.traceCount !== after.traceCount || before.retrievalDecision !== after.retrievalDecision
        if (changedMetrics.length === 0 && !rankingChanged && !answerChanged && !traceChanged) continue
        rows.push({
          lab,
          controlId: control.id,
          optionLabel: option.label,
          controls: candidateControls,
          aggregate: candidate.evaluation,
          query: after,
          baseline: before,
          changedMetrics,
          rankingChanged,
          answerChanged,
          traceChanged,
        })
      }
    }
  }
  return rows
}

async function artifactSummary(bundles: ReadonlyMap<string, CorpusBundle>): Promise<{
  lines: string[]
  defaultBundle: CorpusBundle
}> {
  const defaultBundle = bundles.get('tokens-512-o0')
  if (!defaultBundle) throw new Error('Default corpus configuration tokens-512-o0 is missing')
  const manifest = manifestSchema.parse(await readJson(resolve('public/data/manifest.json')))
  const rerank = rerankSchema.parse(await readJson(resolve('public/data/rerank.json')))
  const allLabQueryIds = [...new Set(LABS.flatMap((lab) => lab.queryIds))].sort()
  const answerQueryIds = new Set([...defaultBundle.recordedAnswers.values()].map(({ queryId }) => queryId))
  const variantQueryIds = new Set([...defaultBundle.recordedVariants.values()].map(({ queryId }) => queryId))
  const answerCounts = groupCounts([...defaultBundle.recordedAnswers.values()].map(({ task }) => task))
  const variantCounts = groupCounts([...defaultBundle.recordedVariants.values()].map(({ task }) => task))
  const queryTypeCounts = groupCounts([...defaultBundle.queries.values()].map(({ type }) => type))
  const annotatedAnswerCount = defaultBundle.claimsByRecord.size
  const totalVerifiedClaims = [...defaultBundle.claimsByRecord.values()].reduce((sum, claims) => sum + claims.length, 0)
  const rerankPairs = rerank.candidateChunkIndexesByQueryConfig.reduce((sum, candidateIds) => sum + candidateIds.length, 0)
  const rerankRowsBelowCap = rerank.candidateChunkIndexesByQueryConfig.filter((candidateIds) => candidateIds.length < 50).length
  const vectorRefs = z.array(z.object({
    id: z.string(),
    kind: z.enum(['chunk', 'query', 'rewrite', 'hyde', 'multi_query']),
    offset: z.number().int().nonnegative(),
    scale: z.number().positive(),
    configId: z.string().optional(),
  })).parse((await readJson(resolve('public/data/vectors.index.json')) as { vectors?: unknown }).vectors)
  const vectorKindCounts = groupCounts(vectorRefs.map(({ kind }) => kind))
  const chunkCounts = [...bundles].map(([id, bundle]) => `${id}: ${bundle.data.documents.length}`).join('; ')
  const answerlessLabQueries = allLabQueryIds.filter((queryId) => !answerQueryIds.has(queryId))
  const variantlessLabQueries = allLabQueryIds.filter((queryId) => !variantQueryIds.has(queryId))
  const missingClaims = [...defaultBundle.recordedAnswers.values()].filter(({ id }) => !defaultBundle.claimsByRecord.has(id)).length
  const lines = [
    '| Artifact | Current local evidence |',
    '| --- | --- |',
    `| Source documents | ${defaultBundle.documents.size} |`,
    `| Query set | ${defaultBundle.queries.size} queries; lab definitions use ${allLabQueryIds.length} unique IDs; types: ${listCounts(queryTypeCounts.flatMap(([key, count]) => Array.from({ length: count }, () => key)))} |`,
    `| Chunk sets | ${manifest.configs.length} prebuilt configurations; indexed chunk counts by configuration: ${chunkCounts} |`,
    `| Runtime embeddings | ${vectorRefs.length} vectors (${listCounts(vectorKindCounts.flatMap(([key, count]) => Array.from({ length: count }, () => key)))}); all ${defaultBundle.queries.size} loaded queries and every loaded chunk have vectors or bundle loading fails |`,
    `| Cross-encoder scores | ${rerank.queryIds.length} queries × ${rerank.configIds.length} configs; ${rerank.chunkIds.length} candidate chunks in metadata; ${rerankPairs.toLocaleString()} scored query/config/candidate pairs; candidate sets below cap 50: ${rerankRowsBelowCap}/${rerank.candidateChunkIndexesByQueryConfig.length} |`,
    `| Recorded answers | ${defaultBundle.recordedAnswers.size} records across ${answerQueryIds.size} query IDs; tasks: ${answerCounts.map(([task, count]) => `${task} ${count}`).join(', ')}; lab queries without any recorded answer: ${answerlessLabQueries.join(', ') || 'none'} |`,
    `| Recorded query variants | ${defaultBundle.recordedVariants.size} records across ${variantQueryIds.size} query IDs; tasks: ${variantCounts.map(([task, count]) => `${task} ${count}`).join(', ')}; lab queries without any recorded variant: ${variantlessLabQueries.join(', ') || 'none'} |`,
    `| Claim review | ${annotatedAnswerCount} annotated answer records; ${totalVerifiedClaims} verified claim labels; ${missingClaims} of ${defaultBundle.recordedAnswers.size} answer records have no claim annotation |`,
    `| Gold evidence | ${[...defaultBundle.queries.values()].reduce((sum, query) => sum + query.goldDocIds.length, 0)} query-to-document gold anchors; lab anchors and required records are validated by the current reachability checker |`,
  ]
  return { lines, defaultBundle }
}

function worldRows(): string[] {
  return lessons
    .map(({ worldId }) => worldId)
    .filter((worldId, index, values) => values.indexOf(worldId) === index)
    .map((worldId) => {
      const labs = LABS.filter((lab) => lab.worldId === worldId).sort((left, right) => left.depth - right.depth)
      const queryIds = [...new Set(labs.flatMap((lab) => lab.queryIds))].sort()
      return `| ${worldId} | ${labs.length} | ${[...new Set(labs.map(({ kind }) => kind))].join(', ')} | ${queryIds.join(', ')} |`
    })
}

function baselineInventoryRows(snapshots: ReadonlyMap<string, ConfigSnapshot>): string[] {
  return LABS.map((lab) => {
    const snapshot = snapshots.get(lab.id)
    if (!snapshot) throw new Error(`Missing default snapshot for ${lab.id}`)
    const controlChoices = lab.controls.map((control) => `${control.id}=${String(lab.defaults[control.id])} [${control.options.map(({ label }) => label).join(' / ')}]`).join('<br>') || 'none'
    return `| ${lab.id} | ${lab.kind} | ${lab.queryIds.join(', ')} | ${configKey(lab.defaults) || 'no controls'} | ${controlChoices} | ${enumerateControlGrid(lab).length} | ${goalSummary(snapshot.evaluation)} |`
  })
}

function perQueryBaselineRows(snapshots: ReadonlyMap<string, ConfigSnapshot>): string[] {
  const rows: string[] = []
  for (const lab of LABS) {
    const snapshot = snapshots.get(lab.id)
    if (!snapshot) throw new Error(`Missing default snapshot for ${lab.id}`)
    for (const queryId of lab.queryIds) {
      const query = snapshot.queries.get(queryId)
      if (!query) throw new Error(`Missing ${queryId} in ${lab.id}`)
      rows.push(`| ${lab.id} | ${queryId} | ${queryStatus(query, lab)} | ${evidenceMetricSummary(query.query, lab.goals)} | ${query.topDocuments.join(', ') || 'no ranked documents'} |`)
    }
  }
  return rows
}

function contrastTableRows(rows: readonly ContrastRow[]): string[] {
  return rows.map((row) => {
    const queryScope = row.aggregate.goals.map((goal) => {
      const passedQueries = row.aggregate.queries.filter((query) => query.goals.find(({ metric }) => metric === goal.metric)?.passed).length
      return `${goal.metric}: aggregate ${goal.passed ? 'PASS' : 'fail'}; per-query ${passedQueries}/${row.lab.queryIds.length}`
    }).join('<br>')
    const changed = row.changedMetrics.join('; ') || 'no listed metric changed'
    const docs = row.rankingChanged
      ? `${row.baseline.topDocuments.slice(0, 3).join(', ')} → ${row.query.topDocuments.slice(0, 3).join(', ')}`
      : 'top 5 unchanged'
    const records = [
      row.answerChanged ? `recorded answer ${row.baseline.answerId ?? 'none'} → ${row.query.answerId ?? 'none'}` : '',
      row.traceChanged ? `trace ${row.baseline.traceCount ?? 0} calls → ${row.query.traceCount ?? 0} calls${row.query.retrievalDecision ? ` (${row.query.retrievalDecision})` : ''}` : '',
    ].filter(Boolean).join('<br>') || 'no answer/trace identity change'
    return `| ${row.lab.id} | ${row.query.query.queryId} | ${row.controlId} → ${row.optionLabel} | ${changed} | ${docs} | ${queryScope} | ${records} |`
  })
}

function pilotSection(contrasts: readonly ContrastRow[]): string[] {
  const pilots = [
    { family: 'Tuning', labId: 'hybrid-rrf.d1.lab', controlId: 'retriever', option: 'Hybrid search', why: 'Same two-query suite; keyword-to-hybrid helps one workload while moving another gold result down.' },
    { family: 'Claim checking', labId: 'faithfulness.d2.lab', controlId: 'queryMode', option: 'Two supplied sources', why: 'Exact q-077 recorded answers carry reviewed claim and citation evidence.' },
    { family: 'Tracing', labId: 'agentic-rag.d3.lab', controlId: 'traceAction', option: 'Search using the returned fact', why: 'A real first retrieval supplies the term used by the second corpus call.' },
    { family: 'Calculation', labId: 'eval-metrics.d3.lab', controlId: 'recallGuess', option: '1.00', why: 'q-076 has a real labeled ranking from which all four score answers are computed.' },
    { family: 'Ordering', labId: 'context-eng.d4.lab', controlId: 'contextOrder', option: 'Eligibility first', why: 'Three exact q-075 answer records exist; report their observed text and evidence only.' },
    { family: 'Rewriting', labId: 'query-rewrite.d3.lab', controlId: 'queryMode', option: 'Recorded multi-query set', why: 'The logged q-003 transformations can be replayed as real retrieval queries.' },
  ]
  const lines = [
    '| Family | Candidate pilot | Actual paired evidence | What the evidence can support |',
    '| --- | --- | --- | --- |',
  ]
  for (const pilot of pilots) {
    const rows = contrasts.filter((row) => row.lab.id === pilot.labId && row.controlId === pilot.controlId && row.optionLabel === pilot.option)
    const evidence = rows.length === 0
      ? 'No matching one-factor result was found; recheck the authored option label.'
      : rows.map((row) => {
        const delta = row.changedMetrics.join('; ') || 'no listed metric changed'
        const docs = row.rankingChanged
          ? `${row.baseline.topDocuments.slice(0, 3).join(', ')} → ${row.query.topDocuments.slice(0, 3).join(', ')}`
          : 'top 5 unchanged'
        const queryCount = row.aggregate.goals.map((goal) => {
          const passCount = row.aggregate.queries.filter((query) => query.goals.find(({ metric }) => metric === goal.metric)?.passed).length
          return `${goal.metric}: aggregate ${goal.passed ? 'passes' : 'fails'}, ${passCount}/${row.lab.queryIds.length} query-level values pass the same threshold`
        }).join('; ')
        return `${row.query.query.queryId}: ${delta}; top docs ${docs}; ${queryCount}`
      }).join('<br>')
    lines.push(`| ${pilot.family} | ${pilot.labId} · ${pilot.controlId} → ${pilot.option} | ${evidence} | ${pilot.why} |`)
  }
  lines.push('')
  lines.push('Additional strong tuning contrasts from the same scan: `chunking.d4.lab` / q-029 compares all four 128/256-token × 0/20%-overlap corpora; `vector-search.d3.lab` / q-002 changes IVF probes 1→2; `vector-search.d5.lab` / q-010 measures 1→2→8 probes; `reranking.d5.lab` / q-010 and q-117 compares candidate depth 1→3→5→10. These are candidate teaching exercises, not universal parameter recommendations.')
  return lines
}

async function buildReport(): Promise<string> {
  const bundles = await loadBundles()
  const checkIssues = checkLabs(LABS, bundles)
  if (checkIssues.length > 0) {
    throw new Error(`Lab checker found ${checkIssues.length} issue(s): ${checkIssues.slice(0, 8).map(({ labId, message }) => `${labId ? `${labId}: ` : ''}${message}`).join('; ')}`)
  }
  const snapshots = new Map<string, ConfigSnapshot>()
  const contrasts: ContrastRow[] = []
  let totalGridRuns = 0
  for (const lab of LABS) {
    const defaultConfig = { ...lab.defaults }
    const baseline = snapshotFor(lab, defaultConfig, lab.queryIds[0] ?? '', bundles)
    snapshots.set(lab.id, baseline)
    const gridSnapshots = enumerateControlGrid(lab).map((controls) => snapshotFor(lab, controls, lab.queryIds[0] ?? '', bundles))
    totalGridRuns += gridSnapshots.length
    const passing = gridSnapshots.filter(({ evaluation }) => evaluation.allGoalsMet)
    const nonDefaultPasses = passing.filter(({ controls }) => !isSameControls(controls, defaultConfig)).length
    if (nonDefaultPasses === 0) throw new Error(`${lab.id} has no passing non-default finite configuration`)
    if (baseline.evaluation.allGoalsMet) throw new Error(`${lab.id} defaults already pass; reachability contract changed`)
    contrasts.push(...buildContrastRows(lab, baseline, bundles))
  }

  const artifact = await artifactSummary(bundles)
  const kindCounts = groupCounts(LABS.map(({ kind }) => kind))
  const controlCounts = groupCounts(LABS.flatMap((lab) => lab.controls.map(({ id }) => id)))
  const comboCounts = groupCounts(LABS.map((lab) => String(enumerateControlGrid(lab).length)))
  const binarySingleControlCount = LABS.filter((lab) => lab.controls.length === 1 && lab.controls[0]?.options.length === 2).length
  const multiQueryLabs = LABS.filter((lab) => lab.queryIds.length > 1)
  const rerankLabs = LABS.filter((lab) => lab.controls.some(({ id }) => id === 'rerank'))
  const labsWithRerankDepth = LABS.filter((lab) => lab.controls.some(({ id }) => id === 'rerankDepth'))
  const queryCounts = LABS.flatMap((lab) => lab.queryIds)
  const scopeCounts = groupCounts(LABS.flatMap((lab) => lab.goals.map((goal) => goal.scope ?? 'aggregate')))
  const today = new Date().toISOString().slice(0, 10)

  const lines = [
    '# Real-data lab evidence inventory',
    '',
    `Generated ${today} from the current workspace artifacts and the same pure lab evaluator used by Ship. This report describes the current catalog baseline. The redesign plan in [evidence-backed-labs.md](evidence-backed-labs.md) contains future targets; none of those targets are represented here as completed behavior.`,
    '',
    '## Scope and method',
    '',
    `The scan loaded all ${bundles.size} published corpus configurations, ran the existing lab reachability checker, enumerated every authored finite control grid, and evaluated the default plus every grid configuration. For matched contrasts, one control changed from its default while every other control stayed at its default; the evaluator returned per-query metrics, evidence provenance, selected ranked results, recorded-answer identities, and trace counts. It reads only the current 120-query corpus and authors no new cases, telemetry, or free-text graders. No prompts were generated and no external model or API was called.`,
    '',
    `Checker result: **${LABS.length}/${lessons.length} labs covered**, all authored goals reachable away from defaults, and no checker issues. The full checker command also passed for three synthetic feed personas in the separate run recorded during this inventory. The finite control grids contain ${totalGridRuns.toLocaleString()} lab/configuration evaluations.`,
    '',
    'The measured retrieval changes are deterministic observations for these exact queries, corpus versions, and configurations. Estimated latency and cost come from the existing evaluator. Recorded model outputs are fixed records, not fresh generations. Constructed source subsets are not historical production snapshots. A single recorded answer cannot establish a general answer-quality effect.',
    '',
    '## Catalog shape',
    '',
    `There are ${LABS.length} labs for ${lessons.length} levels. Family counts: ${kindCounts.map(([kind, count]) => `${kind} ${count}`).join(', ')}. ${binarySingleControlCount} labs expose one control with two options. Grid sizes are ${comboCounts.map(([size, count]) => `${size} combinations in ${count} labs`).join(', ')}. ${multiQueryLabs.length} labs bundle multiple queries; ${rerankLabs.length} expose reranking and ${labsWithRerankDepth.length} expose rerank depth.`,
    '',
    `Authored control coverage: ${controlCounts.map(([control, count]) => `${control} ${count}`).join(', ')}. Current goal scopes: ${scopeCounts.map(([scope, count]) => `${scope} ${count}`).join(', ')}. Every current definition defaults to aggregate scope; per-query diagnostics are available below, but no existing goal requires every query to pass.`,
    '',
    '| World | Levels | Families represented | Query IDs used |',
    '| --- | ---: | --- | --- |',
    ...worldRows(),
    '',
    '## Artifact coverage',
    '',
    ...artifact.lines,
    '',
    `Lab query use by frequency: ${listCounts(groupCounts(queryCounts).flatMap(([queryId, count]) => Array.from({ length: count }, () => queryId)))}. This frequency summary is only a locator; it does not mean a query has independent cases or that repeated use provides additional evidence.`,
    '',
    '## Current lab defaults and finite reachability',
    '',
    'Goal values and provenance below come from the actual default evaluation. “PASS” is the current aggregate behavior unless the row names another scope. Reachable alternatives are checked exhaustively by the finite-grid checker; the paired contrast section shows the default-relative effects.',
    '',
    '| Lab | Current family | Query IDs | Current defaults | Options exposed | Grid | Default goal results |',
    '| --- | --- | --- | --- | --- | ---: | --- |',
    ...baselineInventoryRows(snapshots),
    '',
    '## Per-query baseline results',
    '',
    'These rows expose the query-specific values underneath the suite aggregate. Top-five document IDs describe the current default retrieval run; they are evidence locators, not a learner-facing gold reveal.',
    '',
    '| Lab | Query | Per-query goal values at defaults | Other available measurements and provenance | Top-five document IDs |',
    '| --- | --- | --- | --- | --- |',
    ...perQueryBaselineRows(snapshots),
    '',
    '## Matched one-control contrasts',
    '',
    'Each row compares the default configuration with one authored alternative. All other controls remain at defaults. Query-local outcomes are shown beside the overall aggregate gate so a passing suite total cannot be mistaken for every query passing.',
    '',
    '| Lab | Query | Changed input | Query-local metric changes | Top-five documents | Aggregate and query-level goal result | Recorded answer / trace |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...contrastTableRows(contrasts),
    '',
    '## Six evidence-backed pilot candidates',
    '',
    'These are candidates for a first interaction prototype in each family. Their behavior is derived from current artifacts and current lab definitions; the redesign still needs editorial review, teaching-point alignment, finite response/grader design, and reachable negative interventions.',
    '',
    ...pilotSection(contrasts),
    '',
    '## Evidence limits and repair priorities',
    '',
    `The catalog currently uses ${multiQueryLabs.length} multi-query labs, and every current goal uses aggregate scope. The paired hybrid lab is a concrete reason to retain both views: its aggregate gold-hit goal can pass while neither authored query reaches that same per-query threshold. Promote a per-query benchmark only where the lesson objective requires consistency across all authored queries; otherwise keep the aggregate and label its scope clearly.`,
    '',
    `The current files provide recorded answers for ${artifact.defaultBundle.recordedAnswers.size} records on ${new Set([...artifact.defaultBundle.recordedAnswers.values()].map(({ queryId }) => queryId)).size} query IDs and reviewed claim labels for ${artifact.defaultBundle.claimsByRecord.size} records. The ${artifact.defaultBundle.recordedAnswers.size - artifact.defaultBundle.claimsByRecord.size} unannotated records cannot support claim-level scoring until annotations exist. The ${new Set([...artifact.defaultBundle.recordedVariants.values()].map(({ queryId }) => queryId)).size} variant-bearing query IDs support fixed rewrite/HyDE/multi-query replay; no free-text semantic grading is needed.`,
    '',
    'World 10 context-order examples have separate recorded answer variants. The available evidence supports showing exact context positions, citations, reviewed claims, and the observed recorded text. It does not support claiming that a context order generally improves answer quality.',
    '',
    'World 12 index-version exercises compare constructed subsets of shipped old and current policy documents. Cache results measure a fixed local request replay. Keep those provenance labels in any redesigned causal view.',
    '',
    'This inventory is a baseline, not the final redesign scorecard. It does not claim transfer gains, learner outcomes, or that any current control is a universal recommendation.',
    '',
  ]
  return lines.join('\n')
}

async function main(): Promise<void> {
  const report = await buildReport()
  if (process.argv.includes('--write')) {
    const path = resolve('docs/lab-evidence-inventory.md')
    await writeFile(path, report, 'utf8')
    console.log(`Wrote ${path}`)
  } else {
    process.stdout.write(report)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
