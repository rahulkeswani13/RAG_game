import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PUBLISHED_WEIGHTS, X_SOURCE, xSourceUrl, type PublishedWeight } from '../content/in-the-wild'
import { scorePublishedActions } from '../game/engine/published-score'
import { ReportLink } from '../design/ReportLink'
import { XFeedMiniLab } from '../design/widgets/XFeedMiniLab'

const PIPELINE_STAGES = [
  {
    title: 'Candidate sources',
    detail: 'Gather recent posts from followed accounts and discover nearby posts.',
    rag: 'Retrieve from more than one source.',
  },
  {
    title: 'Eligibility filters',
    detail: 'Remove posts that are old, already seen, or unavailable to the viewer.',
    rag: 'Check freshness and access before ranking.',
  },
  {
    title: 'Scoring',
    detail: 'Estimate how likely a viewer is to take different actions on each post.',
    rag: 'Rerank retrieved passages for a query.',
  },
  {
    title: 'Diversity',
    detail: 'Reorder selected posts to reduce repetition.',
    rag: 'Use MMR to select varied context.',
  },
  {
    title: 'Top-k selection',
    detail: 'Choose a limited set of posts for the feed.',
    rag: 'Fit evidence within the context budget.',
  },
] as const

type CandidateKey = 'a' | 'b'
type CandidatePrediction = CandidateKey | 'tie'
type ExerciseWeightId = 'favorite' | 'shareViaCopyLink'
type CandidateProbabilities = Record<CandidateKey, Record<ExerciseWeightId, number>>

const EXERCISE_WEIGHT_IDS: readonly ExerciseWeightId[] = ['shareViaCopyLink', 'favorite']

function isExerciseWeight(weight: PublishedWeight): weight is PublishedWeight & { id: ExerciseWeightId } {
  return weight.id === 'favorite' || weight.id === 'shareViaCopyLink'
}

function coefficient(weight: number): string {
  return Number.isInteger(weight) ? String(weight) : weight.toFixed(1)
}

function subtotalText(value: number): string {
  return value.toFixed(2)
}

function SourceAttribution({ href }: { href: string }) {
  return (
    <p className="mt-2 font-code text-[10px] leading-relaxed text-mid">
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">
        {X_SOURCE.attribution}
      </a>
    </p>
  )
}

function PublishedWeightExercise() {
  const [probabilities, setProbabilities] = useState<CandidateProbabilities>({
    a: { shareViaCopyLink: 2, favorite: 40 },
    b: { shareViaCopyLink: 0.5, favorite: 70 },
  })
  const [prediction, setPrediction] = useState<CandidatePrediction | null>(null)
  const [revealed, setRevealed] = useState(false)

  const weights = useMemo(
    () => EXERCISE_WEIGHT_IDS.flatMap((id) => {
      const entry = PUBLISHED_WEIGHTS.find((weight) => weight.id === id)
      return entry && isExerciseWeight(entry) ? [entry] : []
    }),
    [],
  )

  const candidateScores = useMemo(() => {
    const scoreFor = (candidate: CandidateKey) => scorePublishedActions(
      weights.map((weight) => ({
        action: weight.id,
        probability: probabilities[candidate][weight.id] / 100,
        weight: weight.weight,
      })),
    )
    return { a: scoreFor('a'), b: scoreFor('b') }
  }, [probabilities, weights])

  const winner = candidateScores.a.subtotal === candidateScores.b.subtotal
    ? 'The two subtotals are equal.'
    : candidateScores.a.subtotal > candidateScores.b.subtotal
      ? 'Candidate A has the higher two-action subtotal.'
      : 'Candidate B has the higher two-action subtotal.'

  function updateProbability(candidate: CandidateKey, action: ExerciseWeightId, value: number) {
    if (!Number.isFinite(value)) return
    const next = Math.max(0, Math.min(100, value))
    setPrediction(null)
    setRevealed(false)
    setProbabilities((current) => ({
      ...current,
      [candidate]: { ...current[candidate], [action]: next },
    }))
  }

  const formulaUrl = xSourceUrl('xai-value-model/scoring.rs')
  const paramsUrl = xSourceUrl('home-mixer/params/param.rs')

  return (
    <section aria-labelledby="published-score-title" className="border-t border-line pt-8 sm:pt-10">
      <h2 id="published-score-title" className="max-w-3xl font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
        A weight multiplies a predicted action probability
      </h2>
      <p className="mt-3 max-w-3xl font-ui text-base leading-relaxed text-mid">
        The published scoring code combines weighted predictions. These coefficients are not counts of actual likes or shares, and this exercise is not a full feed score.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)] lg:items-start">
        <div className="min-w-0">
          <h3 className="font-code text-xs font-bold uppercase tracking-widest text-mid">Published defaults used here</h3>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {weights.map((weight) => (
              <div key={weight.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <dt className="font-ui text-sm text-hi">{weight.label}</dt>
                <dd className="font-code text-sm tabular-nums text-hi">{coefficient(weight.weight)}</dd>
              </div>
            ))}
          </dl>
          <a
            href={paramsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center font-code text-xs text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
          >
            Open the pinned parameter file
          </a>
          <SourceAttribution href={paramsUrl} />
        </div>

        <div className="border-y border-line py-3 lg:border-y-0 lg:border-l lg:pl-5">
          <p className="font-code text-xs font-bold uppercase tracking-widest text-mid">The limited calculation</p>
          <p className="mt-2 font-ui text-sm leading-relaxed text-hi">
            For each candidate, add <span className="font-code">weight × P(action)</span> for Like and Copy-link share only.
          </p>
          <a
            href={formulaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center font-code text-xs text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
          >
            Read the pinned scoring arithmetic
          </a>
          <SourceAttribution href={formulaUrl} />
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-display text-xl font-bold">Set exercise probabilities</h3>
          <span className="font-code text-[10px] uppercase tracking-widest text-generation">Hypothetical inputs</span>
        </div>
        <p className="mt-1 max-w-3xl font-ui text-sm leading-relaxed text-mid">
          Start with the sample predictions below, then change any value. The subtotal is calculated directly from your inputs and the pinned defaults.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(['a', 'b'] as const).map((candidate) => (
            <fieldset key={candidate} className="min-w-0 border-t border-line pt-3">
              <legend className="font-code text-xs font-bold uppercase tracking-widest text-hi">Candidate {candidate.toUpperCase()}</legend>
              <div className="mt-2 grid gap-3">
                {weights.map((weight) => (
                  <label key={weight.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_6rem] items-center gap-3">
                    <span className="font-ui text-sm leading-snug text-mid">
                      Predicted {weight.label.toLowerCase()} probability
                    </span>
                    <span className="relative">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.5}
                        inputMode="decimal"
                        aria-label={`Candidate ${candidate.toUpperCase()} predicted ${weight.label.toLowerCase()} probability, percent`}
                        value={probabilities[candidate][weight.id]}
                        onChange={(event) => updateProbability(candidate, weight.id, Number(event.currentTarget.value))}
                        className="min-h-11 w-full rounded-sm border border-line bg-base py-2 pl-2 pr-8 font-code text-sm tabular-nums text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
                      />
                      <span aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-code text-xs text-mid">%</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        <fieldset className="mt-5 border-y border-line py-3">
          <legend className="font-code text-xs font-bold uppercase tracking-widest text-hi">Which candidate has the higher two-action subtotal?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {([
              ['a', 'Candidate A'],
              ['b', 'Candidate B'],
              ['tie', 'Tie'],
            ] as const).map(([value, label]) => (
              <label key={value} className="press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-line px-3 font-ui text-sm text-mid hover:border-retrieval has-[:checked]:border-retrieval has-[:checked]:text-hi">
                <input
                  type="radio"
                  name="published-score-prediction"
                  value={value}
                  checked={prediction === value}
                  onChange={() => { setPrediction(value); setRevealed(false) }}
                  className="h-4 w-4 accent-[var(--rq-retrieval)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
                />
                {label}
              </label>
            ))}
            <button
              type="button"
              disabled={prediction === null}
              onClick={() => setRevealed(true)}
              className="press inline-flex min-h-11 items-center rounded-sm border border-retrieval bg-retrieval px-3 font-code text-xs font-bold text-on-accent hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval disabled:cursor-not-allowed disabled:opacity-50"
            >
              Check calculation
            </button>
          </div>
        </fieldset>

        {revealed && (
          <div className="mt-4 overflow-hidden border-y border-line">
            <p aria-live="polite" className={`py-2 font-ui text-sm font-semibold ${
              (prediction === 'a' && candidateScores.a.subtotal > candidateScores.b.subtotal) ||
              (prediction === 'b' && candidateScores.b.subtotal > candidateScores.a.subtotal) ||
              (prediction === 'tie' && candidateScores.a.subtotal === candidateScores.b.subtotal)
                ? 'text-evalmint' : 'text-generation'
            }`}>
              {winner} {prediction === (candidateScores.a.subtotal === candidateScores.b.subtotal ? 'tie' : candidateScores.a.subtotal > candidateScores.b.subtotal ? 'a' : 'b') ? 'Your prediction is correct.' : 'Compare your prediction with the arithmetic below.'}
            </p>
            <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 py-2 font-code text-[10px] uppercase tracking-widest text-mid">
              <span>Contribution</span>
              <span>Candidate A</span>
              <span>Candidate B</span>
            </div>
            <dl className="divide-y divide-line">
              {weights.map((weight, index) => {
                const aContribution = candidateScores.a.contributions[index]?.value ?? 0
                const bContribution = candidateScores.b.contributions[index]?.value ?? 0
                return (
                  <div key={weight.id} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 py-2.5">
                    <dt className="font-ui text-xs leading-snug text-hi">{weight.label}</dt>
                    <dd className="font-code text-xs tabular-nums text-mid">
                      {coefficient(weight.weight)} × {probabilities.a[weight.id]}% = <b className="text-hi">{subtotalText(aContribution)}</b>
                    </dd>
                    <dd className="font-code text-xs tabular-nums text-mid">
                      {coefficient(weight.weight)} × {probabilities.b[weight.id]}% = <b className="text-hi">{subtotalText(bContribution)}</b>
                    </dd>
                  </div>
                )
              })}
            </dl>
            <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 border-t border-line py-3">
              <span className="font-code text-xs font-bold uppercase tracking-widest text-mid">Subtotal</span>
              <output aria-label="Candidate A calculated subtotal" className="font-code text-sm font-bold tabular-nums text-hi">{subtotalText(candidateScores.a.subtotal)}</output>
              <output aria-label="Candidate B calculated subtotal" className="font-code text-sm font-bold tabular-nums text-hi">{subtotalText(candidateScores.b.subtotal)}</output>
            </div>
          </div>
        )}
        <p className="mt-1 max-w-3xl font-ui text-xs leading-relaxed text-mid">
          This arithmetic omits other model outputs, filters, diversity, runtime settings, and later ranking stages. It says nothing about observed actions or measured reach.
        </p>
        <SourceAttribution href={formulaUrl} />

        <details className="mt-5 border-t border-line pt-3">
          <summary className="press flex min-h-11 cursor-pointer items-center font-code text-xs font-bold text-retrieval underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">
            See the other published default coefficients
          </summary>
          <div className="mt-2">
            <p className="font-ui text-sm leading-relaxed text-mid">
              The full published parameter list includes additional positive and negative terms. Each row links to the pinned source line.
            </p>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {PUBLISHED_WEIGHTS.map((weight) => (
                <li key={weight.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2">
                  <span className="font-ui text-sm text-hi">{weight.label}</span>
                  <span className="flex items-center gap-3">
                    <b className="font-code text-xs tabular-nums text-hi">{coefficient(weight.weight)}</b>
                    <a href={weight.url} target="_blank" rel="noopener noreferrer" aria-label={`Source for ${weight.label} weight`} className="inline-flex min-h-11 items-center font-code text-[10px] text-retrieval underline underline-offset-2 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">Source</a>
                  </span>
                </li>
              ))}
            </ul>
            <SourceAttribution href={paramsUrl} />
          </div>
        </details>
      </div>
      <ReportLink id="x-feed.weights" worldId="x-feed" depth="case-study" />
    </section>
  )
}

export default function XFeedCaseStudy() {
  const readmeUrl = xSourceUrl('README.md')

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="pt-5">
        <Link to="/" className="press inline-flex min-h-11 items-center gap-2 rounded-sm pr-3 font-code text-xs font-bold text-mid underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
            <path d="m10 3.5-5 4.5 5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Map
        </Link>
      </nav>

      <header className="mt-6 max-w-4xl">
        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          How a feed retrieves and ranks posts
        </h1>
        <p className="mt-4 max-w-3xl font-ui text-base leading-relaxed text-mid sm:text-lg">
          X&apos;s For You feed is a recommender, not RAG. It has no generation step: it retrieves and ranks posts for predicted engagement, while RAG retrieves evidence to support an answer.
        </p>
        <p className="mt-2 font-code text-[11px] leading-relaxed text-mid">
          Architecture and coefficients from the {X_SOURCE.checkedAt} source snapshot · commit <span className="select-all">{X_SOURCE.sha}</span>
        </p>
      </header>

      <section aria-labelledby="feed-pipeline-title" className="mt-9 border-t border-line pt-8 sm:mt-12 sm:pt-10">
        <div className="max-w-3xl">
          <h2 id="feed-pipeline-title" className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            The feed pipeline has five stages
          </h2>
          <p className="mt-3 font-ui text-sm leading-relaxed text-mid sm:text-base">
            The diagram below is an original summary of the pinned architecture. Its RAG labels compare each stage&apos;s role; they do not mean the systems share an objective.
          </p>
        </div>

        <ol aria-label="Feed stages and their RAG analogies" className="x-feed-pipeline mt-6">
          {PIPELINE_STAGES.map((stage, index) => (
            <li key={stage.title} className="x-feed-pipeline-step">
              <span aria-hidden="true" className="font-code text-[10px] font-bold tabular-nums text-retrieval">0{index + 1}</span>
              <h3 className="mt-1 font-display text-base font-bold leading-snug text-hi">{stage.title}</h3>
              <p className="mt-1 font-ui text-sm leading-relaxed text-mid">{stage.detail}</p>
              <p className="mt-2 font-ui text-xs leading-relaxed text-hi"><span className="font-semibold text-retrieval">RAG role:</span> {stage.rag}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-3xl font-ui text-sm leading-relaxed text-mid">
          Source: <a href={readmeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">{X_SOURCE.repo} README at {X_SOURCE.sha.slice(0, 7)}</a>. {X_SOURCE.attribution}
        </p>
        <ReportLink id="x-feed.pipeline" worldId="x-feed" depth="case-study" />
      </section>

      <PublishedWeightExercise />

      <XFeedMiniLab />

      <section aria-labelledby="feed-difference-title" className="border-t border-line pt-8 sm:pt-10">
        <h2 id="feed-difference-title" className="max-w-3xl font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          What changes when the goal changes?
        </h2>
        <p className="mt-3 max-w-3xl font-ui text-sm leading-relaxed text-mid sm:text-base">
          A feed can share retrieval mechanics with RAG while optimizing for a different outcome.
        </p>
        <dl className="mt-5 divide-y divide-line border-y border-line">
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="font-code text-xs font-bold uppercase tracking-widest text-agentic">Generation</dt>
            <dd className="font-ui text-sm leading-relaxed text-hi">The feed selects posts; it does not generate an answer. RAG passes retrieved evidence to a generator.</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="font-code text-xs font-bold uppercase tracking-widest text-agentic">Objective</dt>
            <dd className="font-ui text-sm leading-relaxed text-hi">The published scorer combines predicted engagement signals. RAG checks whether an answer is supported by its evidence.</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="font-code text-xs font-bold uppercase tracking-widest text-agentic">Freshness</dt>
            <dd className="font-ui text-sm leading-relaxed text-hi">A feed often relies on recent posts. RAG freshness depends on how current the indexed source needs to be.</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="font-code text-xs font-bold uppercase tracking-widest text-agentic">Filters</dt>
            <dd className="font-ui text-sm leading-relaxed text-hi">Eligibility filters decide whether a post may appear. Relevance scoring orders eligible posts; it does not grant access.</dd>
          </div>
        </dl>
        <ReportLink id="x-feed.compare" worldId="x-feed" depth="case-study" />
      </section>

      <footer className="mt-9 border-t border-line pt-4">
        <p className="max-w-3xl font-ui text-sm leading-relaxed text-mid">{X_SOURCE.disclaimer}</p>
        <p className="mt-1 font-code text-[10px] leading-relaxed text-mid">
          {X_SOURCE.attribution} Snapshot checked {X_SOURCE.checkedAt}; every source link is pinned to commit {X_SOURCE.sha.slice(0, 7)}.
        </p>
      </footer>
    </main>
  )
}
