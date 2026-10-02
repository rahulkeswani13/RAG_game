import { pipelineOrder, type QuizItem } from '../../content/schema'
import type { Response } from '../../game/engine/scoring'

function answerMap(value: Response | null): Record<string, unknown> {
  return value != null && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

function Correction({ label, submitted, answer }: { label: string; submitted: string; answer: string }) {
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <dt className="font-ui text-sm font-semibold text-hi">{label}</dt>
      <dd className="mt-1 font-code text-xs leading-relaxed text-mid">Your answer: {submitted}</dd>
      <dd className="mt-1 font-code text-xs leading-relaxed text-evalmint">Correct answer: {answer}</dd>
    </div>
  )
}

/** Explicit solutions accompany submitted answers; never use this in delayed-feedback Screen mode. */
export function QuizSolution({ item, value }: { item: QuizItem; value: Response | null }) {
  const submitted = answerMap(value)
  const indices = Array.isArray(value) ? value : []
  let heading = 'Correct answer'
  let content: React.ReactNode
  switch (item.format) {
    case 'mcq':
    case 'multi':
    case 'hunt':
    case 'judge':
      return null // These formats label the correct choice in place.
    case 'matching':
      content = <dl className="grid gap-2">{item.pairs.map((pair, index) => (
        <Correction key={index} label={pair.left}
          submitted={typeof submitted[index] === 'number' ? item.pairs[submitted[index] as number]?.right ?? 'Not paired' : 'Not paired'}
          answer={pair.right} />
      ))}</dl>
      break
    case 'buckets':
      content = <dl className="grid gap-2">{item.chips.map((chip, index) => (
        <Correction key={index} label={chip.label}
          submitted={typeof submitted[index] === 'number' ? item.buckets[submitted[index] as number]?.label ?? 'Not placed' : 'Not placed'}
          answer={item.buckets[chip.to]?.label ?? 'Unavailable'} />
      ))}</dl>
      break
    case 'cloze':
      content = <>
        <p className="font-ui text-sm leading-relaxed text-hi">{item.template.split('___').map((part, index) => (
          <span key={index}>{part}{index < item.answers.length && <strong className="text-evalmint">{item.options[item.answers[index]!]}</strong>}</span>
        ))}</p>
        <dl className="mt-2 grid gap-2">{item.answers.map((answer, index) => (
          <Correction key={index} label={`Blank ${index + 1}`}
            submitted={typeof indices[index] === 'number' ? item.options[indices[index]!] ?? 'Not filled' : 'Not filled'}
            answer={item.options[answer] ?? 'Unavailable'} />
        ))}</dl>
      </>
      break
    case 'numeric':
      content = <>
        <p className="font-code text-sm text-evalmint">{item.answer}{item.unit ? ` ${item.unit}` : ''}</p>
        {(item.tolerance ?? 0) > 0 && <p className="mt-1 font-code text-xs text-mid">Accepted range: {item.answer - item.tolerance!}–{item.answer + item.tolerance!}{item.unit ? ` ${item.unit}` : ''}.</p>}
      </>
      break
    case 'ordering':
    case 'stages': {
      heading = 'Correct order'
      const steps = item.format === 'ordering' ? item.correctOrder.map((index) => item.steps[index]) : pipelineOrder(item)
      content = <ol className="grid list-inside list-decimal gap-2 font-ui text-sm text-evalmint">{steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
      break
    }
    case 'querylab':
      heading = 'One valid rewrite'
      content = <>
        <p className="font-code text-sm text-evalmint">{item.goldTerms.join(' ')}</p>
        <p className="mt-2 font-ui text-xs leading-relaxed text-mid">Other wording can work. Include at least {item.minCoverage} of the required concepts shown above{item.antiTerms?.length ? ` and avoid ${item.antiTerms.map((term) => `“${term}”`).join(', ')}` : ''}.</p>
      </>
      break
    case 'scatter':
      heading = 'Example valid arrangement'
      content = <>
        <ol aria-label="Example map positions" className="grid grid-cols-8 grid-rows-6 gap-1 rounded-sm border border-line bg-base p-2">
          {item.chips.map((chip, index) => (
            <li key={index} aria-label={`${chip.label}: column ${chip.gx + 1}, row ${chip.gy + 1}`}
              style={{ gridColumn: chip.gx + 1, gridRow: chip.gy + 1 }}
              className="flex min-h-8 items-center justify-center rounded-sm border border-evalmint/60 bg-evalmint/10 font-code text-xs font-bold text-evalmint">
              {String.fromCharCode(65 + index)}
            </li>
          ))}
        </ol>
        <ul className="mt-2 grid gap-1 font-ui text-xs text-hi">{item.chips.map((chip, index) => <li key={index}>{String.fromCharCode(65 + index)}: {chip.label}</li>)}</ul>
        <p className="mt-2 font-ui text-xs leading-relaxed text-mid">Nearby means at most {Math.max(1, item.tolerance + 1)} cells apart in each direction. Other arrangements work if the same items stay nearby and the unrelated items stay apart.</p>
      </>
      break
  }
  return (
    <section aria-label="Correct solution" className="mt-4 border-t border-line pt-3">
      <h3 className="font-ui text-sm font-semibold text-hi">{heading}</h3>
      <div className="mt-2">{content}</div>
    </section>
  )
}
