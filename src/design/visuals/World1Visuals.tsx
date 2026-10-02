export function TwoJobsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval/50 bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Missed page</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The source with the answer never arrived. The model had no evidence to use.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Improve retrieval. More confident prose will not help.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Invented claim</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The right source is present, but the model adds a claim it never supports.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Constrain the answer. Fetching more unrelated text will not help.</p>
      </div>
    </div>
  )
}

export function TwoScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the needed page make the cut?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Higher is better. A miss means lookup failed.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the answer stay within those sources?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Higher is better. Unsupported claims lower this score.</p>
      </div>
    </div>
  )
}

export function TrimCiteVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Twenty noisy pages</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={`h-9 flex-1 rounded-sm ${i === 1 ? 'bg-retrieval' : 'bg-line'}`} />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">The useful line is buried. Slow, costly, easy to invent extras.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Few pages, then cite</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          <span className="h-9 w-1/4 rounded-sm bg-retrieval" />
          <span className="h-9 w-1/4 rounded-sm bg-evalmint" />
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Keep the ranked sources the model needs. Point each claim to a source.</p>
      </div>
    </div>
  )
}

export function SpeedCostVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Time before the first word. Longer input can take more time to process.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Lower wait is better.</p>
      </div>
      <div className="rounded-sm border border-medal/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Input tokens add to the request cost. Unneeded passages raise the bill.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Lower bill is better.</p>
      </div>
    </div>
  )
}

export function CiteOrStopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cite or stop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A factual claim with a citation to its source, or an honest “I do not know.”</p>
        <p className="mt-2 font-code text-[10px] text-mid">You can check the source.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Unsupported claim</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A confident claim with no source support remains unsupported.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not invent a source.</p>
      </div>
    </div>
  )
}

export function ThreeLeversVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Index</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Keep changing facts in the index and refresh it as sources change.</p>
      </div>
      <div className="rounded-sm border border-generation/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Weights</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Fine-tuning changes response style, not current source facts.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Long window</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Use a fitting document for one request; retrieve across a recurring collection.</p>
      </div>
    </div>
  )
}
