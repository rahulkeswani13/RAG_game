import type { LabDefinition } from '../../../content/labs/types'
import type { CorpusBundle } from '../../data/corpusStore'
import { hashString, lcgNext } from '../hash'
import type { LabEvaluation, LabRankedResult } from './types'
import type { LabExercise, LabExerciseOption, LabExerciseTask } from './exercises'

type Excerpt = NonNullable<LabExercise['excerptSources']>[number]
const ABSENT = 'practice:no-supplied-evidence'
const RETRY = 'A webhook delivery is retried at most eight times over 24 hours before it moves to the failed-delivery queue.'

function shuffle(options: readonly LabExerciseOption[], seed: string): LabExerciseOption[] {
  const ordered = [...options]
  let state = hashString(seed)
  for (let index = ordered.length - 1; index > 0; index--) {
    state = lcgNext(state)
    const other = state % (index + 1)
    ;[ordered[index], ordered[other]] = [ordered[other]!, ordered[index]!]
  }
  return ordered
}

function fromHit(hit: LabRankedResult, evaluation: LabEvaluation, bundle: CorpusBundle, text: string, suffix = ''): Excerpt | null {
  if (!hit.text.includes(text)) return null
  return { id: `${hit.id}${suffix}`, title: hit.title, text, fullText: hit.text,
    provenance: `${hit.docId} · Version ${hit.version} · Updated ${hit.updatedAt} · ${bundle.configId} · ${evaluation.queryId} · Returned rank ${evaluation.hits.indexOf(hit) + 1} · ${JSON.stringify(evaluation.controls)}` }
}

function sourceTask(lab: LabDefinition, sources: readonly Excerpt[], id: string, prompt: string, accepted: string, explanation: string, wrongFeedback: string, allowAbsence = false, absenceLabel = 'No supplied passage establishes this rule'): LabExerciseTask {
  const options: LabExerciseOption[] = sources.map((source, index) => ({ value: source.id, label: `Passage ${String.fromCharCode(65 + index)}` }))
  if (allowAbsence) options.push({ value: ABSENT, label: absenceLabel })
  const selected = sources.find(({ id }) => id === accepted)
  return { id, prompt, options: shuffle(options, `${lab.id}:${id}`), acceptedValues: [accepted], wrongFeedback,
    evidence: explanation, evidenceQuotes: selected ? [selected.text] : [] }
}

function interpretation(lab: LabDefinition, prompt: string, labels: readonly [string, string, string], explanation: string, wrongFeedback: string): LabExerciseTask {
  return { id: 'practice-interpretation', prompt,
    options: shuffle(labels.map((label, index) => ({ value: `meaning:${index}`, label })), `${lab.id}:interpretation`), acceptedValues: ['meaning:0'], evidence: explanation, wrongFeedback }
}

function unavailable(lab: LabDefinition): LabExercise { return { kind: lab.kind, ready: false, tasks: [] } }

function webhook(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  if (evaluation.queryId !== 'q-009' || evaluation.availability.status !== 'ready') return unavailable(lab)
  const specifications = [
    ['api-webhook-ack', 'A webhook receiver must return a 2xx response within five seconds to mark a delivery acknowledged.'],
    ['api-webhook-retry', RETRY],
    ['api-webhook-signature', 'Webhook deliveries include an HMAC signature in `Brackenpost-Signature` that must be checked against the registered signing secret.'],
  ] as const
  const sources = specifications.flatMap(([docId, sentence]) => {
    const hit = evaluation.hits.find((candidate) => candidate.docId === docId && candidate.text.includes(sentence))
    const source = hit && fromHit(hit, evaluation, bundle, sentence)
    return source ? [source] : []
  })
  if (sources.length !== 3) return unavailable(lab)
  return { kind: lab.kind, ready: true, excerptSources: sources, tasks: [
    sourceTask(lab, sources, 'practice-evidence-1', 'Which passage establishes the retry count and retry window?', sources[1]!.id,
      'This passage answers both how many retries occur and how long delivery is retried.',
      'A response deadline or signature check describes a different webhook responsibility; compare the count and time window.'),
    interpretation(lab, 'Why is the retry passage a better match for this question?', [
      'It answers the requested retry count and window, while the other passages cover different webhook tasks.',
      'Every passage mentioning webhooks answers the retry question equally well.',
      'Its higher score proves that a generated answer will follow the retry rule.',
    ], 'The stored query-passage scores separate related webhook topics here. They are precomputed scores, not a new live model call or proof of answer correctness.',
    'Compare what each passage answers. A shared topic or a high score alone does not establish the requested rule.'),
  ] }
}

function shortExcerpt(text: string, documentText?: string): string {
  // Chunk text can flatten Markdown headings onto the first body sentence.
  // Find an exact body sentence from the original document before falling back.
  const bodySentence = documentText?.split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith('#'))
    .flatMap((line) => line.match(/[^.!?]+[.!?]+/g) ?? [])
    .map((sentence) => sentence.trim())
    .find((sentence) => sentence.length > 25 && text.includes(sentence))
  if (bodySentence) return bodySentence
  const paragraph = text.split('\n\n').find((part) => part.trim() && !part.trim().startsWith('#')) ?? text
  return paragraph.match(/^[\s\S]*?[.!?](?:\s|$)/)?.[0].trim() ?? paragraph
}

function recordedContext(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const record = evaluation.answer && bundle.recordedAnswers.get(evaluation.answer.recordId)
  const query = bundle.queries.get('q-075')
  if (evaluation.availability.status !== 'ready' || evaluation.queryId !== 'q-075' || !record || record.queryId !== 'q-075' || !query || query.goldAnchors.length !== 2) return unavailable(lab)
  const supplied = record.input.context ?? []
  const sources: Excerpt[] = supplied.map((source) => ({
    id: `saved:${record.id}:${source.docId}`, title: source.title,
    text: query.goldAnchors.find((anchor) => source.text.includes(anchor)) ?? shortExcerpt(source.text, bundle.documents.get(source.docId)?.text), fullText: source.text,
    provenance: `Saved input · ${record.id} · ${source.docId}${source.version ? ` · Version ${source.version}` : ''}${source.updatedAt ? ` · Updated ${source.updatedAt}` : ''} · ${record.provenance.provider} · ${record.provenance.model} · ${record.provenance.date}`,
  }))
  const closed = record.task === 'closed_book' && supplied.length === 0
  if (!closed && !query.goldAnchors.every((anchor) => supplied.some(({ text }) => text.includes(anchor)))) return unavailable(lab)
  const candidates = evaluation.hits.filter(({ docId }) => closed ? query.goldDocIds.includes(docId) : !supplied.some((source) => source.docId === docId))
  for (const hit of candidates) {
    if (sources.length >= (closed ? 2 : 3)) break
    const source = fromHit(hit, evaluation, bundle, query.goldAnchors.find((anchor) => hit.text.includes(anchor)) ?? shortExcerpt(hit.text, bundle.documents.get(hit.docId)?.text))
    if (source) sources.push({ ...source, provenance: `Search preview only; not supplied to this recording · ${source.provenance}` })
  }
  if (sources.length !== (closed ? 2 : 3)) return unavailable(lab)
  const eligibility = closed ? ABSENT : sources.find(({ fullText, id }) => id.startsWith('saved:') && fullText.includes(query.goldAnchors[0]!))!.id
  const schedule = closed ? ABSENT : sources.find(({ fullText, id }) => id.startsWith('saved:') && fullText.includes(query.goldAnchors[1]!))!.id
  return { kind: lab.kind, ready: true, excerptSources: sources, tasks: [
    sourceTask(lab, sources, 'practice-evidence-1', 'Which excerpt was supplied to this saved answer and establishes the enrollment requirements?', eligibility,
      closed ? 'No context was supplied to this recording. A source in the search preview is not evidence of what the recorded answer received.' : 'This enrollment passage belongs to the saved input. Enrollment and approval remain separate.',
      'Check the saved input as well as the excerpt. A passage about timing or a source appearing only in the preview does not establish the supplied enrollment rule.', closed),
    sourceTask(lab, sources, 'practice-evidence-2', 'Which excerpt was supplied to this saved answer and establishes when approved balances are sent?', schedule,
      closed ? 'No context was supplied to this recording, even though the separate search preview finds a schedule.' : 'The supplied schedule sets transfer start, including the next-business-day exception; it does not promise bank posting time.',
      'Compare the date rule with this recording’s actual input. Enrollment requirements and current search results are separate evidence.', closed),
    interpretation(lab, 'What establishes which sources this recorded answer received?', [
      'Its saved input establishes supplied context; the separate search preview can contain other sources.',
      'Every source currently found by search was automatically supplied to the recorded answer.',
      'Choosing a passage now regenerates the saved answer with that source.',
    ], 'The recording has a fixed input and output. These selections inspect it; they do not rerun generation.',
    'Compare the saved input with the preview. Changing a local choice does not change the recorded generation call.'),
  ] }
}

function policySnapshot(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise {
  const query = bundle.queries.get('q-021')
  if (evaluation.availability.status !== 'ready' || evaluation.queryId !== 'q-021' || !query?.goldAnchors[0]) return unavailable(lab)
  const old = evaluation.hits.find(({ docId }) => docId === 'creator-payout-policy-v2')
  const current = evaluation.hits.find(({ docId, text }) => docId === 'creator-payout-policy-v3' && text.includes(query.goldAnchors[0]!))
  if (!old) return unavailable(lab)
  const oldRule = fromHit(old, evaluation, bundle, 'Version 2 set the minimum withdrawal at $50 and released approved balances 30 days after each month ended.')
  const other = current
    ? fromHit(current, evaluation, bundle, query.goldAnchors[0])
    : fromHit(old, evaluation, bundle, 'This historical version remains available for comparison with old statements.', ':historical')
  if (!oldRule || !other) return unavailable(lab)
  const sources = [oldRule, other]
  return { kind: lab.kind, ready: true, excerptSources: sources, tasks: [
    sourceTask(lab, sources, 'practice-evidence-1', 'Which returned excerpt establishes the minimum for a current payout request?', current ? other.id : ABSENT,
      current ? 'Version 3 explicitly replaces the old threshold. The retained version-2 source explains historical statements.' : 'Only the historical version is returned by this snapshot; its $50 threshold does not establish the current minimum.',
      'Compare the policy’s effective version with the request. A historical rule can explain an old statement without governing a current request.',
      true, 'No returned passage establishes the current minimum'),
    interpretation(lab, 'Why can a source-backed $50 answer still be wrong for this current request?', [
      'The answer can match the old source while applying a policy that has been superseded.',
      'A statement copied accurately from any returned policy must be current.',
      'Returning both versions automatically changes the historical rule into the current rule.',
    ], 'Version 3 replaces version 2. Source support and whether a policy applies now are different checks; these snapshots are constructed subsets of real documents.',
    'Inspect which policy version applies to the request. Accurate use of an archived rule does not make that rule current.'),
  ] }
}

/** Exact excerpts are selected from loaded artifacts; no text is generated or semantically graded. */
export function getIntroRecordPracticeExercise(lab: LabDefinition, evaluation: LabEvaluation, bundle: CorpusBundle): LabExercise | null {
  if (lab.activityMode !== 'evidencePractice') return null
  if (lab.id === 'reranking.d2.lab') return webhook(lab, evaluation, bundle)
  if (lab.id === 'context-eng.d1.lab') return recordedContext(lab, evaluation, bundle)
  if (lab.id === 'production.d2.lab') return policySnapshot(lab, evaluation, bundle)
  return null
}
