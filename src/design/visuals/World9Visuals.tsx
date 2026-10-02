export function StayOnPagesVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Supported claim</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A 30-day refund claim matches the policy passage supplied to generation.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare each factual claim with source text.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Unsupported extra</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The answer adds a courtesy credit absent from the source.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Plausible is not supported.</p>
      </div>
    </div>
  )
}

export function NameGroundedVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Supported vs relevant</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Support checks source text; relevance checks the user’s question.</p>
        <p className="mt-2 font-code text-[10px] text-mid">An answer needs both checks.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Irrelevant fact</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Warehouse hours may be true but do not answer a refund-window question.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Source support alone does not answer the user.</p>
      </div>
    </div>
  )
}

export function CiteSpanVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Citation check</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Claim: 30-day window</p>
        <p>Span: “Returns accepted within 30 days.”</p>
        <p>Check: identifier resolves to that passage</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Compare the claim with the cited text.</p>
    </div>
  )
}

export function NameCiteClaimVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Claim and citation</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The citation points to a real passage that states the claim.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check each factual claim separately.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Invented citation</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A plausible URL without a matching source record is not evidence.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Remove the unsupported claim.</p>
      </div>
    </div>
  )
}

export function TwoHallucinationsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Contradiction or absence</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A claim can conflict with or be absent from supplied source text.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Both lack source support.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Context-bounded</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A true fact still needs support in the text supplied to generation.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check the source supplied to this answer.</p>
      </div>
    </div>
  )
}

export function NameFaithScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k checks evidence found; Faithfulness checks claims supported.</p>
        <p className="mt-2 font-code text-[10px] text-mid">An answer can pass one and fail the other.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Answer relevance</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A supported statement can still miss the user’s question.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check whether the answer addresses the request.</p>
      </div>
    </div>
  )
}

export function JudgeRubricVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Judge on a rubric</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Source text</span>
        <span className="text-mid">+</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Claims</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-evalmint px-2 py-2 font-code text-[10px] text-on-accent">Support?</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Review model judgments against human-labeled examples.</p>
    </div>
  )
}

export function JudgeBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Sample the judge</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A model-based check adds response time and may add cost.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure those costs on the current system.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Citation validation</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Check source identifiers and cited text on every answer.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Sample model judgments for deeper review.</p>
      </div>
    </div>
  )
}

export function CiteOrStopGuardVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Decline unsupported claims</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">No supporting passage means no factual answer from this corpus.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Explain that the evidence is insufficient.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Judge score is not evidence</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Even a high score needs a source passage that supports the claim.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Revise or decline the unsupported claim.</p>
      </div>
    </div>
  )
}

export function GuardStackVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Layered checks</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-evalmint/50" />
          <span className="font-code text-[10px] text-hi">Answer or decline</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-5/6 rounded-sm bg-evalmint/70" />
          <span className="font-code text-[10px] text-hi">Validate citations</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-1/2 rounded-sm bg-evalmint" />
          <span className="font-code text-[10px] text-on-accent">Sample model review</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Track errors in each check and refine the guard.</p>
    </div>
  )
}
