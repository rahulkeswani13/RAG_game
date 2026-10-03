import type { LabDefinition } from '../../../content/labs/types'
import type { CorpusBundle } from '../../data/corpusStore'
import { hashString } from '../hash'
import { evaluateLab } from './evaluate'
import type { LabEvaluation } from './types'
import type { LabExercise, LabExerciseOption, LabExerciseTask } from './exercises'

interface PracticeSource {
  id: string
  title: string
  fullText: string
  documentText?: string
  preferredExcerpt?: string
  provenance: string
}

const NO_RETURNED_EVIDENCE = '__practice_no_returned_evidence__'

function firstSentence(text: string, documentText?: string): string {
  const sourceSentences = documentText
    ?.split(/\r?\n/)
    .filter((line) => line.trim() !== '' && !line.trim().startsWith('#'))
    .flatMap((line) => line.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) ?? [])
    .map((sentence) => sentence.trim()) ?? []
  const sentenceFromSource = sourceSentences.find((sentence) => sentence.length > 25 && text.includes(sentence))
  if (sentenceFromSource) return sentenceFromSource

  const content = text
    .replace(/^#{1,6}\s+.*?(?=\s+#{1,6}\s+)/, '')
    .replace(/^#{1,6}\s+(?:Read the dashboard|Apply the instruction|Handle the response|Compare like with like|Diagnostics|Evidence for support)\s+/, '')
    .trim()
  const sentences = content.match(/[^.!?]+[.!?]+/g) ?? []
  const sentence = sentences.find((candidate) => candidate.trim().length > 25)
  return (sentence ?? content.slice(0, 180)).trim()
}

function currentSources(evaluation: LabEvaluation, bundle: CorpusBundle): PracticeSource[] {
  const query = bundle.queries.get(evaluation.queryId)
  return evaluation.hits.map((hit) => {
    const anchor = query?.goldAnchors.find((candidate) => hit.text.includes(candidate))
    const docId = bundle.chunkRefs.get(hit.id)?.docId ?? hit.docId
    const document = bundle.documents.get(docId)
    const controls = Object.entries(evaluation.controls).sort(([left], [right]) => left.localeCompare(right))
      .map(([id, value]) => `${id}=${String(value)}`).join(', ')
    return {
      id: hit.id,
      title: hit.title,
      fullText: hit.text,
      ...(document?.text === undefined ? {} : { documentText: document.text }),
      ...(anchor === undefined ? {} : { preferredExcerpt: anchor }),
      provenance: `Returned result ${hit.retrievalRank} for ${evaluation.queryId}; ${docId}; version ${String(document?.version ?? 'unknown')}; updated ${document?.updatedAt ?? 'unknown'}; ${bundle.configId}; ${controls}.`,
    }
  })
}

function collectControlSources(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
  controlId: string,
): PracticeSource[] {
  const control = lab.controls.find(({ id }) => id === controlId)
  if (!control) return currentSources(evaluation, bundle)
  const byId = new Map<string, PracticeSource>()
  const add = (result: LabEvaluation): void => {
    for (const source of currentSources(result, bundle)) {
      const previous = byId.get(source.id)
      if (!previous) byId.set(source.id, source)
      else if (!previous.provenance.includes(source.provenance)) {
        byId.set(source.id, { ...previous, provenance: `${previous.provenance} Also returned under ${source.provenance}` })
      }
    }
  }
  add(evaluation)
  for (const option of control.options) {
    const result = evaluateLab({
      lab,
      controls: { ...evaluation.controls, [controlId]: option.value },
      queryId: evaluation.queryId,
      bundle,
    })
    if (result.availability.status === 'ready') add(result)
  }
  return [...byId.values()]
}

function buildOptions(
  sources: readonly PracticeSource[],
  anchor: string,
  maximum = 3,
): { options: LabExerciseOption[]; acceptedValues: string[]; usedSources: PracticeSource[] } {
  const matches = sources.filter(({ fullText }) => fullText.includes(anchor))
  const distractors = sources.filter(({ fullText }) => !fullText.includes(anchor))
  const selectedMatches = matches.slice(0, maximum)
  const distractorLimit = matches.length === 0 ? maximum - 1 : maximum - selectedMatches.length
  const optionSources = [...selectedMatches, ...distractors.slice(0, distractorLimit)]
  const usedSources = [...optionSources]
  const options: LabExerciseOption[] = optionSources.map(({ id }) => ({ value: id, label: '' }))
  const acceptedValues = selectedMatches.map(({ id }) => id)
  if (options.length < maximum) options.push({ value: NO_RETURNED_EVIDENCE, label: 'No returned passage contains this rule' })
  if (acceptedValues.length === 0) acceptedValues.push(NO_RETURNED_EVIDENCE)
  return { options: options.slice(0, maximum), acceptedValues, usedSources }
}

function withExcerpts(sources: readonly PracticeSource[]): NonNullable<LabExercise['excerptSources']> {
  return sources.map((source) => ({
    id: source.id,
    title: source.title,
    text: source.preferredExcerpt && source.fullText.includes(source.preferredExcerpt)
      ? source.preferredExcerpt
      : firstSentence(source.fullText, source.documentText),
    fullText: source.fullText,
    provenance: source.provenance,
  }))
}

function sourceTask(
  id: string,
  prompt: string,
  sources: readonly PracticeSource[],
  anchor: string,
  correctionReason: string,
  wrongFeedback: string,
): { task: LabExerciseTask; usedSources: PracticeSource[] } {
  const built = buildOptions(sources, anchor)
  return {
    task: {
      id,
      prompt,
      options: built.options,
      acceptedValues: built.acceptedValues,
      evidence: built.acceptedValues[0] === NO_RETURNED_EVIDENCE
        ? `No returned passage states the complete rule. ${correctionReason}`
        : correctionReason,
      evidenceQuotes: built.acceptedValues[0] === NO_RETURNED_EVIDENCE ? [] : [anchor],
      wrongFeedback,
    },
    usedSources: built.usedSources,
  }
}

function interpretationTask(
  prompt: string,
  choices: readonly [string, string, string],
  correct: string,
  wrongFeedback: string,
  evidence: string,
): LabExerciseTask {
  return {
    id: 'practice-interpretation',
    prompt,
    options: choices.map((label, index) => ({ value: `interpretation-${index + 1}`, label })),
    acceptedValues: [correct],
    wrongFeedback,
    evidence,
  }
}

function passageLabel(index: number): string {
  return `Passage ${String.fromCharCode(65 + index)}`
}

function stableShuffle<T extends { value: string | number | boolean }>(values: readonly T[], seed: string): T[] {
  return values.map((value, index) => ({
    value,
    index,
    order: hashString(`${seed}:${String(value.value)}`),
  })).sort((left, right) => left.order - right.order || left.index - right.index).map(({ value }) => value)
}

function completeExercise(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  tasks: readonly LabExerciseTask[],
  pool: readonly PracticeSource[],
  extraSourceIds: readonly string[] = [],
): LabExercise {
  if (tasks.length === 0 || tasks.some(({ options, acceptedValues }) => options.length !== 3 || acceptedValues.length === 0)) {
    return { kind: lab.kind, ready: false, tasks: [] }
  }
  const referenced = new Set<string>(extraSourceIds)
  for (const task of tasks) {
    for (const option of task.options) {
      if (typeof option.value === 'string' && pool.some(({ id }) => id === option.value)) referenced.add(option.value)
    }
  }
  const sourcesById = new Map<string, PracticeSource>()
  for (const source of pool) {
    if (!referenced.has(source.id)) continue
    const previous = sourcesById.get(source.id)
    if (!previous) sourcesById.set(source.id, source)
    else if (!previous.provenance.includes(source.provenance)) {
      sourcesById.set(source.id, { ...previous, provenance: `${previous.provenance} Also returned under ${source.provenance}` })
    }
  }
  const sources = [...sourcesById.values()]
  const labels = new Map(sources.map((source, index) => [source.id, passageLabel(index)]))
  const completedTasks = tasks.map((task) => {
    const labeled = task.options.map((option) => ({
      ...option,
      label: typeof option.value === 'string' ? labels.get(option.value) ?? option.label : option.label,
    }))
    return {
      ...task,
      options: stableShuffle(labeled, `${lab.id}:${evaluation.queryId}:${task.id}`),
    }
  })
  return { kind: lab.kind, ready: true, tasks: completedTasks, excerptSources: withExcerpts(sources) }
}

function ragBasicsDepthTwo(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise {
  const query = bundle.queries.get('q-025')
  if (!query || evaluation.queryId !== query.id) return { kind: lab.kind, ready: false, tasks: [] }
  const eligibilityAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('Only paid subscriptions attributed'))
  const attributionAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('A subscription is attributed'))
  if (!eligibilityAnchor || !attributionAnchor) return { kind: lab.kind, ready: false, tasks: [] }
  const sources = collectControlSources(lab, evaluation, bundle, 'topK')
  const eligibilitySource = sources.find(({ fullText }) => fullText.includes(eligibilityAnchor))
  const attributionSource = sources.find(({ fullText }) => fullText.includes(attributionAnchor))
  if (!eligibilitySource || !attributionSource) return { kind: lab.kind, ready: false, tasks: [] }
  const distractor = sources.find(({ id, fullText }) =>
    id !== eligibilitySource.id && id !== attributionSource.id &&
    query.goldDocIds.some((docId) => bundle.chunkRefs.get(id)?.docId === docId) &&
    !fullText.includes(eligibilityAnchor) && !fullText.includes(attributionAnchor))
  if (!distractor) return { kind: lab.kind, ready: false, tasks: [] }
  const practiceSources = [eligibilitySource, attributionSource, distractor]

  const eligibility = sourceTask(
    'practice-evidence-1',
    'Across the one-page and eight-page results, which passage explains which subscriptions enter the monthly revenue-share calculation?',
    practiceSources,
    eligibilityAnchor,
    'It limits the calculation to subscriptions attributed to eligible posts.',
    'Check whether the passage limits the calculation to eligible-post subscriptions instead of describing another payout detail.',
  )
  const attribution = sourceTask(
    'practice-evidence-2',
    'Across the one-page and eight-page results, which passage explains when a subscription is attributed to an eligible post?',
    practiceSources,
    attributionAnchor,
    'It states the condition for linking a paid subscription to an eligible post.',
    'Look for the passage that connects the subscription to an eligible post and describes when that connection counts.',
  )
  const tasks = [
      eligibility.task,
      attribution.task,
      interpretationTask(
        'What do these two passages establish together?',
        [
          'Eligibility and attribution are separate requirements for counting subscription revenue.',
          'Any paid subscription counts, even when it is unrelated to an eligible post.',
          'The eligibility passage alone defines the full attribution window.',
        ],
        'interpretation-1',
        'Separate the rule about which subscriptions qualify from the rule about when a post receives attribution.',
        'Eligibility identifies which subscriptions count. Attribution establishes when a subscription belongs to a post; both rules are needed.',
      ),
    ]
  return completeExercise(lab, evaluation, tasks, practiceSources)
}

function chunkingDepthOne(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise {
  const query = bundle.queries.get('q-120')
  if (!query || evaluation.queryId !== query.id) return { kind: lab.kind, ready: false, tasks: [] }
  const expiryAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('The confirmation link stays valid'))
  if (!expiryAnchor) return { kind: lab.kind, ready: false, tasks: [] }
  const sources = currentSources(evaluation, bundle)
  const sameDocumentSources = sources.filter(({ id }) => bundle.chunkRefs.get(id)?.docId === 'help-export-confirmation')
  if (sameDocumentSources.length < 2) return { kind: lab.kind, ready: false, tasks: [] }

  const hasCompleteExpiry = sources.some(({ fullText }) => fullText.includes(expiryAnchor))
  const evidence = sourceTask(
    'practice-evidence-1',
    'Which returned passage, if any, states both what expires and the 30-minute limit?',
    sameDocumentSources,
    expiryAnchor,
    'A complete answer names the confirmation link and gives its 30-minute validity period.',
    'Check whether the same returned passage identifies the confirmation link and says how long it remains valid.',
  )
  const tasks = [evidence.task, interpretationTask(
    'Can the current returned passages support the complete confirmation-link expiry rule?',
    [
      'Yes. One returned passage contains both the confirmation-link subject and the 30-minute condition.',
      'No. The returned text gives a duration but leaves out which link it describes.',
      'The seven-day archive-download window can be used as the confirmation-link expiry rule.',
    ],
    hasCompleteExpiry ? 'interpretation-1' : 'interpretation-2',
    'Keep the confirmation-link clock separate from the later archive-download window, and check that the passage keeps the subject with the duration.',
    hasCompleteExpiry
      ? 'The returned passage keeps the confirmation-link subject with its 30-minute limit. This case does not establish that larger chunks always work better.'
      : 'The fragment keeps the duration but loses the confirmation-link subject. The separate seven-day archive window does not repair the missing expiry rule.',
  )]
  return completeExercise(lab, evaluation, tasks, sameDocumentSources)
}

function embeddingsDepthOne(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise {
  const query = bundle.queries.get('q-025')
  if (!query || evaluation.queryId !== query.id) return { kind: lab.kind, ready: false, tasks: [] }
  const eligibilityAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('Only paid subscriptions attributed'))
  const attributionAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('A subscription is attributed'))
  if (!eligibilityAnchor || !attributionAnchor) return { kind: lab.kind, ready: false, tasks: [] }

  const sources = collectControlSources(lab, evaluation, bundle, 'retriever')
  const eligibilitySource = sources.find(({ id, fullText }) => id === 'c_8593abffce42' && fullText.includes(eligibilityAnchor))
  const attributionSource = sources.find(({ id, fullText }) => id === 'c_e1d6f75286de' && fullText.includes(attributionAnchor))
  const sharedPostSource = sources.find(({ id, fullText }) => id === 'c_d0b06f2ba162' && fullText.includes('A repost does not transfer creator revenue attribution'))
  if (!eligibilitySource || !attributionSource || !sharedPostSource) return { kind: lab.kind, ready: false, tasks: [] }

  const keywordEvaluation = evaluateLab({
    lab,
    controls: { ...evaluation.controls, retriever: 'keyword' },
    queryId: query.id,
    bundle,
  })
  const denseEvaluation = evaluateLab({
    lab,
    controls: { ...evaluation.controls, retriever: 'dense' },
    queryId: query.id,
    bundle,
  })
  const keywordHasEligibility = keywordEvaluation.hits.some(({ text }) => text.includes(eligibilityAnchor))
  const denseHasEligibility = denseEvaluation.hits.some(({ text }) => text.includes(eligibilityAnchor))
  if (keywordHasEligibility || !denseHasEligibility) return { kind: lab.kind, ready: false, tasks: [] }

  const practiceSources = [eligibilitySource, sharedPostSource, attributionSource]
  const eligibility = sourceTask(
    'practice-evidence-1',
    'In the dense results for “how do people get paid for posts?”, which passage states which subscriptions enter the revenue-share calculation?',
    practiceSources,
    eligibilityAnchor,
    'It limits the calculation to subscriptions attributed to eligible posts.',
    'Read for the rule about which subscriptions enter the calculation; attribution details and repost ownership are related but different claims.',
  )
  const attribution = sourceTask(
    'practice-evidence-2',
    'Which returned passage states when a paid subscription is attributed to an eligible post?',
    practiceSources,
    attributionAnchor,
    'It gives the seven-day window from opening the creator’s eligible post to subscribing.',
    'Look for the condition that links a subscription to a creator’s eligible post, including the stated timing.',
  )
  const tasks = [
    eligibility.task,
    attribution.task,
    interpretationTask(
      'What does this recorded comparison support?',
      [
        'For this wording, the keyword results miss the eligible-post passage and dense results return it; one query does not show that dense search always wins.',
        'Dense search always returns every needed payment passage for any query wording.',
        'A close vector match proves a generated answer will follow the source accurately.',
      ],
      'interpretation-1',
      'Limit the conclusion to these recorded results, and read the returned text before treating a close match as answer evidence.',
      `On ${query.id}, keyword search misses the eligibility rule and dense search returns it. This supports a conclusion about this query, not every search or generated answer.`,
    ),
  ]
  return completeExercise(lab, evaluation, tasks, practiceSources)
}

function embeddingsDepthTwo(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise {
  const query = bundle.queries.get(evaluation.queryId)
  if (!query || !['q-026', 'q-027', 'q-079'].includes(query.id)) return { kind: lab.kind, ready: false, tasks: [] }
  const targetAnchor = query.id === 'q-079'
    ? query.goldAnchors.find((anchor) => anchor.startsWith('Brackenpost sends approved balances'))
    : query.goldAnchors[0]
  if (!targetAnchor) return { kind: lab.kind, ready: false, tasks: [] }
  const resultSources = currentSources(evaluation, bundle)
  let selectedResultSources = resultSources
  if (query.id !== 'q-079' && !resultSources.some(({ fullText }) => fullText.includes(targetAnchor))) {
    const preferredMissIds: Readonly<Record<string, readonly string[]>> = {
      'q-026': ['c_f21ea173b7b9', 'c_63d27b6f781c'],
      'q-027': ['c_733ef7bddbbb', 'c_7e296ad7298d'],
    }
    selectedResultSources = (preferredMissIds[query.id] ?? [])
      .map((id) => resultSources.find((source) => source.id === id))
      .filter((source): source is PracticeSource => source !== undefined)
  }
  if (selectedResultSources.length < 2) return { kind: lab.kind, ready: false, tasks: [] }

  const variantControl = lab.controls.find(({ id }) => id === 'embeddingVariant')
  const setupLabel = variantControl?.options.find(({ value }) => Object.is(value, evaluation.controls.embeddingVariant))?.label ?? 'the current setup'
  const activeEvidence = sourceTask(
    'practice-evidence-1',
    `With ${setupLabel.toLocaleLowerCase()} for “${query.text}”, which returned passage states the requested rule?`,
    selectedResultSources,
    targetAnchor,
    'The required passage must state the requested rule, rather than only discussing the same topic.',
    'Read the returned text against the query’s specific requirement; related subject matter does not establish the requested rule.',
  )
  if (query.id !== 'q-079') return completeExercise(lab, evaluation, [activeEvidence.task], selectedResultSources)

  const monthlyCloseAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('The earnings month closes'))
  if (!monthlyCloseAnchor) return { kind: lab.kind, ready: false, tasks: [] }
  const shiftedControls = { ...evaluation.controls, embeddingVariant: 'query-permuted-384' }
  const shiftedQ079 = evaluateLab({ lab, controls: shiftedControls, queryId: 'q-079', bundle })
  const shiftedSources = currentSources(shiftedQ079, bundle)
  const closeSource = shiftedSources.find(({ fullText }) => fullText.includes(monthlyCloseAnchor))
  const payoutSource = shiftedSources.find(({ fullText }) => fullText.includes(targetAnchor))
  const withholdingSource = shiftedSources.find(({ fullText }) => fullText.includes('tax withholding'))
  if (!closeSource || !payoutSource || !withholdingSource) return { kind: lab.kind, ready: false, tasks: [] }
  const counterexampleSources = [closeSource, payoutSource, withholdingSource]
  const pairTask: LabExerciseTask = {
    id: 'practice-counterexample',
    prompt: 'In the coordinate-shifted results for q-079, which pair of passages answers both parts of the query?',
    options: [
      { value: 'pair-close-payout', label: 'Passages A and B' },
      { value: 'pair-close-tax', label: 'Passages A and C' },
      { value: 'pair-payout-tax', label: 'Passages B and C' },
    ],
    acceptedValues: ['pair-close-payout'],
    evidence: 'Passage A establishes month close and Passage B establishes transfer start. Together they answer both parts of this query despite the coordinate shift.',
    evidenceQuotes: [monthlyCloseAnchor, targetAnchor],
    wrongFeedback: 'Compare each passage with the two parts of q-079: the month-close time and the transfer-start date.',
  }
  const shiftedMissRuns = ['q-026', 'q-027'].map((queryId) => evaluateLab({
    lab,
    controls: shiftedControls,
    queryId,
    bundle,
  }))
  const missedQueries = shiftedMissRuns
    .filter((run) => {
      const related = bundle.queries.get(run.queryId)
      return related !== undefined && !related.goldAnchors.some((anchor) => run.hits.some(({ text }) => text.includes(anchor)))
    })
    .map(({ queryId }) => queryId)
  const interpretation = interpretationTask(
    'What do the coordinate-shifted results establish about query and index coordinates?',
    [
      `Equal output lengths do not guarantee compatible coordinates: this query-only shift misses ${missedQueries.join(' and ')}, while q-079 still returns both needed passages.`,
      'Every query loses its needed passages whenever query coordinates shift.',
      'Equal output lengths make query and index coordinates compatible, so these misses cannot come from the shift.',
    ],
    'interpretation-1',
    'Compare the actual q-026, q-027, and q-079 passages; a finite set supports a limited conclusion about this recorded setup.',
    `Equal output lengths do not ensure compatible coordinates. The query-only shift misses ${missedQueries.join(' and ')}, while q-079 retains both needed passages; this does not prove every query fails.`,
  )
  const pool = [...counterexampleSources, ...selectedResultSources]
  return completeExercise(lab, evaluation, [activeEvidence.task, pairTask, interpretation], pool, counterexampleSources.map(({ id }) => id))
}

function vectorSearchDepthOne(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise {
  const query = bundle.queries.get('q-031')
  if (!query || evaluation.queryId !== query.id) return { kind: lab.kind, ready: false, tasks: [] }
  const recoveryAnchor = query.goldAnchors.find((anchor) => anchor.startsWith('If you no longer have the phone'))
  if (!recoveryAnchor) return { kind: lab.kind, ready: false, tasks: [] }
  const sources = collectControlSources(lab, evaluation, bundle, 'topK')
  const phoneChange = sources.find(({ id }) => id === 'c_a37eed6d9512')
  const recovery = sources.find(({ id, fullText }) => id === 'c_6281f1380524' && fullText.includes(recoveryAnchor))
  const diagnostic = sources.find(({ id }) => id === 'c_f82bf8873d91')
  if (!phoneChange || !recovery || !diagnostic) return { kind: lab.kind, ready: false, tasks: [] }

  const practiceSources = [phoneChange, recovery, diagnostic]
  const evidence = sourceTask(
    'practice-evidence-1',
    'Across the one-result and three-result runs, which returned passage gives the recovery steps for someone who cannot use the phone on the account?',
    practiceSources,
    recoveryAnchor,
    'It directs the account holder to the unavailable-phone recovery route and recovery email.',
    'Separate replacing a phone while signed in from recovering access when the old phone is unavailable.',
  )
  const interpretation = interpretationTask(
    'Why was the first result not enough to answer this login-recovery question?',
    [
      'It describes changing a saved number while signed in; the distinct recovery passage enters the three-result list.',
      'A nearest neighbor always contains the exact rule, even when its topic is only similar.',
      'A phone-change instruction and an account-recovery instruction are interchangeable.',
    ],
    'interpretation-1',
    'Read the requested situation carefully: being able to sign in and being locked out by an unavailable phone are different cases.',
    'The first result covers changing a number while signed in. The distinct recovery passage appears in the three-result run; the closest topic alone is not enough.',
  )
  return completeExercise(lab, evaluation, [evidence.task, interpretation], practiceSources)
}

export function getEvidencePracticeExercise(
  lab: LabDefinition,
  evaluation: LabEvaluation,
  bundle: CorpusBundle,
): LabExercise {
  if (lab.id === 'rag-basics.d2.lab') return ragBasicsDepthTwo(lab, evaluation, bundle)
  if (lab.id === 'chunking.d1.lab') return chunkingDepthOne(lab, evaluation, bundle)
  if (lab.id === 'embeddings.d1.lab') return embeddingsDepthOne(lab, evaluation, bundle)
  if (lab.id === 'embeddings.d2.lab') return embeddingsDepthTwo(lab, evaluation, bundle)
  if (lab.id === 'vector-search.d1.lab') return vectorSearchDepthOne(lab, evaluation, bundle)
  return { kind: lab.kind, ready: false, tasks: [] }
}
