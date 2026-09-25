export function PackFewVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Relevant context</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Select source chunks that answer the current query.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep source identifiers with the chunks.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Every result</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Unrelated results take prompt space and can obscure an exception.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Inspect what reaches the final prompt.</p>
      </div>
    </div>
  )
}

export function NamePackVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Assemble context</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Choose relevant chunks for the generator; remove duplicates.</p>
      <p className="mt-2 font-code text-[10px] text-mid">The final prompt decides what evidence the model sees.</p>
    </div>
  )
}

export function LostMiddleVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Position effect</p>
      <div className="mt-2 flex items-end gap-1" aria-hidden>
        <span className="h-12 w-8 rounded-sm bg-agentic" />
        <span className="h-6 w-8 rounded-sm bg-line" />
        <span className="h-4 w-8 rounded-sm bg-danger/50" />
        <span className="h-6 w-8 rounded-sm bg-line" />
        <span className="h-12 w-8 rounded-sm bg-agentic" />
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">In long inputs, middle evidence may be used less reliably.</p>
    </div>
  )
}

export function NameUShapeVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Lost in the middle</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A relevant chunk in the middle of a long prompt may be overlooked.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check the model’s answer on your own cases.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Avoid unnecessary padding</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Extra chunks can make a short useful prompt harder to use.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Test before changing prompt length.</p>
      </div>
    </div>
  )
}

export function TokenBudgetVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Context-window limit</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-agentic/60" />
          <span className="font-code text-[10px] text-hi">Fits</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-danger/40" />
          <span className="font-code text-[10px] text-danger">Cut — unseen</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Check which evidence actually reaches the model.</p>
    </div>
  )
}

export function NameBudgetScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k checks retrieval; inspect context assembly separately.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Faithfulness checks whether output claims have support.</p>
      </div>
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Reserve useful space</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Leave room for instructions and the query; avoid unrelated text.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Inspect the final token count.</p>
      </div>
    </div>
  )
}

export function OrderEdgesVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Test evidence order</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-agentic px-2 py-2 font-code text-[10px] text-on-accent">Relevant chunk</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Other chunks</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Other chunks</span>
        <span className="rounded-sm bg-agentic px-2 py-2 font-code text-[10px] text-on-accent">Query</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Compare the same evidence in different positions.</p>
    </div>
  )
}

export function OrderBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Reorder or trim</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure answer quality after reordering the same chunks.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Track time to first output and input-token cost.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Unmeasured order</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Document order may not put key evidence where it is used.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare layouts on labeled questions.</p>
      </div>
    </div>
  )
}

export function PolicyCardVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Select / order / trim</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Select: chunks relevant to the query</p>
        <p>Order: test key evidence positions</p>
        <p>Trim: duplicates and unrelated chunks first</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Apply the same documented rule to each request.</p>
    </div>
  )
}

export function PolicyDropVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">When the budget is tight</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Remove lower-value context before needed evidence.</p>
        <p className="mt-2 font-code text-[10px] text-mid">If support cannot fit, decline the claim.</p>
      </div>
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Preserve source links</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Retained claims need their supporting passages and identifiers.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check support after trimming.</p>
      </div>
    </div>
  )
}
