import type { LabDefinition, LabPrimitive } from '../../content/labs/types'
import type { CorpusBundle } from '../../game/data/corpusStore'
import type { IntroDemo, IntroDemoStepId } from '../../game/engine/labs/intro-demo'
import type { LabControlValues, LabEvaluation } from '../../game/engine/labs/types'

const SOURCE_SENTENCE = 'ERR-2041 means the request body failed schema validation, and the response identifies the first invalid field in `field`'

function ConnectedText({ text }: { text: string }) {
  const index = text.indexOf(SOURCE_SENTENCE)
  if (index < 0) return <>{text}</>
  return <>{text.slice(0, index)}<mark className="bg-retrieval/15 text-hi">{SOURCE_SENTENCE}</mark>{text.slice(index + SOURCE_SENTENCE.length)}</>
}

/** Two actual artifacts teach a contrast; viewing them does not establish mastery. */
export function IntroLabDemonstration({ lab, demo, stepId, corpus, controls, evaluation, locked, onStep, onControl }: {
  lab: LabDefinition
  demo: IntroDemo
  stepId: IntroDemoStepId
  corpus: CorpusBundle
  controls: LabControlValues
  evaluation: LabEvaluation | null
  locked: boolean
  onStep: (id: IntroDemoStepId) => void
  onControl: (id: string, value: LabPrimitive) => void
}) {
  const step = demo.steps.find(({ id }) => id === stepId)!
  const answer = step.evaluation.answer
  const record = answer && corpus.recordedAnswers.get(answer.recordId)
  const baseline = demo.steps[0].evaluation
  const changed = demo.steps[1].evaluation
  const target = step.evaluation.hits.find((hit) => hit.docId === 'api-posts-endpoint-v2')
  const beforeRank = target ? baseline.hits.findIndex((hit) => hit.id === target.id) + 1 : 0
  const afterRank = target ? changed.hits.findIndex((hit) => hit.id === target.id) + 1 : 0
  return <section aria-label="Guided demonstration" className="mx-auto grid max-w-3xl gap-5">
    <header>
      <p className="font-code text-xs text-mid">Real-data lab · Guided demonstration</p>
      <h2 className="mt-2 font-display text-2xl font-extrabold text-hi">{lab.title}</h2>
      <p className="mt-2 font-ui text-sm leading-relaxed text-mid">{lab.brief}</p>
      <p className="mt-3 font-ui text-sm text-mid">Inspect both steps, then continue. This demonstration shows one saved example; it does not grade your understanding.</p>
    </header>
    <nav aria-label="Demonstration steps" className="flex flex-wrap gap-2">
      {demo.steps.map((item, index) => <button key={item.id} type="button" disabled={locked || (item.id === 'changed' && !demo.steps[0].ready)} aria-pressed={stepId === item.id} onClick={() => onStep(item.id)} className="press min-h-11 border border-line px-3 font-ui text-sm text-hi disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">{index + 1}. {item.label}</button>)}
    </nav>
    <h3 className="font-display text-lg font-bold text-hi">{step.label}</h3>
    {!step.ready ? <p role="alert" className="font-ui text-sm text-danger">This demonstration artifact is unavailable. Both actual steps are required before continuing.</p> : answer ? <>
      <section aria-label="Demonstration answer" className="border-y border-line py-4">
        <h4 className="font-ui text-sm font-semibold text-hi">Recorded answer</h4>
        <p className="mt-2 whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-hi"><ConnectedText text={answer.text} /></p>
        <p className="mt-2 font-ui text-xs text-mid">{answer.provenance.provider} · {answer.provenance.model} · {answer.provenance.date}</p>
      </section>
      <section aria-label="Demonstration source" className="grid gap-3">
        <h4 className="font-ui text-sm font-semibold text-hi">Sources supplied to this answer ({record?.input.context?.length ?? 0})</h4>
        {record?.input.context?.length ? record.input.context.map((source) => <article key={source.docId}>
          <p className="font-ui text-sm font-semibold text-hi">{source.title}</p>
          <p className="mt-2 font-ui text-sm leading-relaxed text-hi"><ConnectedText text={source.text.includes(SOURCE_SENTENCE) ? `${SOURCE_SENTENCE}.` : source.text} /></p>
          <details className="mt-2"><summary className="min-h-11 cursor-pointer py-3 font-ui text-sm text-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Full source and provenance</summary><p className="font-ui text-xs text-mid">{source.docId} · Version {source.version} · Updated {source.updatedAt}</p><p className="mt-2 whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-hi">{source.text}</p></details>
        </article>) : <p className="font-ui text-sm text-mid">No retrieved passages were supplied to this answer.</p>}
        {stepId === 'changed' && <p className="font-ui text-sm leading-relaxed text-mid">The highlighted source sentence appears in the saved answer. Supplying a source gives generation evidence; it does not guarantee that every answer will use it accurately.</p>}
      </section>
    </> : <section aria-label="Demonstration ranking" className="grid gap-3">
      {target && <p className="font-ui text-sm leading-relaxed text-hi">{target.title}: {stepId === 'changed' ? <>Rank {beforeRank} → Rank {afterRank}</> : <>Rank {beforeRank} before reranking</>}.</p>}
      {target && <section aria-label="Demonstration source" className="border-y border-line py-3">
        <h4 className="font-ui text-sm font-semibold text-hi">Same candidate passage</h4>
        <p className="mt-2 whitespace-pre-wrap font-ui text-sm leading-relaxed text-hi">{corpus.queries.get('q-010')?.goldAnchors.find((anchor) => target.text.includes(anchor))}</p>
        <details className="mt-2"><summary className="min-h-11 cursor-pointer py-3 font-ui text-sm text-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Full candidate and provenance</summary><p className="font-ui text-xs text-mid">{target.docId} · Version {target.version} · Updated {target.updatedAt} · {corpus.configId}</p><p className="mt-2 whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-hi">{target.text}</p></details>
      </section>}
      <ol className="grid gap-2">{step.evaluation.hits.map((hit, index) => <li key={hit.id} className="min-w-0 border-t border-line pt-2">
        <details><summary className="min-h-11 cursor-pointer py-3 font-ui text-sm text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">{index + 1}. {hit.title}</summary><p className="whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-mid">{hit.text}</p></details>
      </li>)}</ol>
      <p className="font-ui text-sm leading-relaxed text-mid">These are the same retrieved candidates. Reranking uses precomputed query-passage scores to change their order; it cannot add a source that was not retrieved.</p>
    </section>}
    {stepId === 'baseline' && <button type="button" disabled={locked || !step.ready} onClick={() => onStep('changed')} className="press min-h-11 justify-self-start border border-retrieval px-4 font-ui text-sm font-semibold text-hi disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Next demonstration step</button>}
    <details className="border-t border-line">
      <summary className="min-h-11 cursor-pointer py-3 font-ui text-sm text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Explore the original control</summary>
      <p className="font-ui text-sm text-mid">Optional exploration updates this result immediately.</p>
      <section aria-label="Lab controls">{lab.controls.map((control) => <div key={control.id} role="radiogroup" aria-label={control.label} className="mt-3 grid gap-2">{control.options.map((option) => <label key={String(option.value)} className="flex min-h-11 items-center gap-3 border border-line p-3 font-ui text-sm text-hi"><input type="radio" name={`demo-explore-${control.id}`} checked={controls[control.id] === option.value} disabled={locked} onChange={() => onControl(control.id, option.value)} className="accent-[var(--rq-retrieval)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval" />{option.label}</label>)}</div>)}</section>
      {evaluation?.answer ? <p className="mt-3 whitespace-pre-wrap font-ui text-sm leading-relaxed text-hi">{evaluation.answer.text}</p> : <ol className="mt-3 grid gap-2 font-ui text-sm text-hi">{evaluation?.hits.map((hit, index) => <li key={hit.id}>{index + 1}. {hit.title}</li>)}</ol>}
    </details>
    {locked && <div role="status" className="border-t border-line pt-4"><p className="font-ui text-sm font-semibold text-hi">Demonstration complete.</p><p className="mt-2 font-ui text-sm text-mid">{lab.successCopy}</p></div>}
  </section>
}
