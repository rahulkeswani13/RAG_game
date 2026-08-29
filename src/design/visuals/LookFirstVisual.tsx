export function LookFirstVisual() {
  const steps = [
    { k: 'ask', label: 'Question', sub: 'Someone asks a fact' },
    { k: 'look', label: 'Look up pages', sub: 'Open the real source' },
    { k: 'write', label: 'Write from those pages', sub: 'Answer only what you found' },
  ]
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <div className="flex items-stretch gap-1.5">
        {steps.map((s, i) => (
          <div key={s.k} className="flex min-w-0 flex-1 items-stretch gap-1.5">
            <div className="flex flex-1 flex-col items-center justify-center rounded-sm border border-retrieval bg-retrieval/10 px-2 py-3 text-center">
              <span className="font-code text-[10px] font-bold tracking-widest text-hi">{s.label}</span>
              <span className="mt-1 font-code text-[10px] leading-snug text-mid">{s.sub}</span>
            </div>
            {i < steps.length - 1 && (
              <span className="self-center font-code text-mid" aria-hidden>
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ClosedOpenVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Closed book</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Answers from memory. Invents a fluent line when the fact is missing.</p>
        <p className="mt-2 font-code text-[10px] text-mid">No page to check.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Open book</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Opens the handbook, then writes from that page.</p>
        <p className="mt-2 font-code text-[10px] text-mid">You can point at the source.</p>
      </div>
    </div>
  )
}

export function FewPagesVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Whole pile</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-line" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Every page at once. Slow, muddy, easy to mix up.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">A few pages</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          <span className="h-9 w-1/4 rounded-sm bg-retrieval" />
          <span className="h-9 w-1/4 rounded-sm bg-evalmint" />
          <span className="h-9 w-1/4 rounded-sm bg-line" />
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Only the pages that mention this question.</p>
      </div>
    </div>
  )
}
