export function SecondPassVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">First grab</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Forty maybe-right pages, fast. The needed line sits at twelve. The writer reads the top few.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Needed line at twelve. Writer reads the top few.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Second pass</p>
        <div className="mt-2 flex items-center gap-2" aria-hidden>
          <span className="grid h-9 w-9 place-items-center rounded-sm bg-line font-code text-[10px] text-mid">12</span>
          <span className="text-mid">→</span>
          <span className="grid h-9 w-9 place-items-center rounded-sm bg-retrieval font-code text-[10px] text-on-accent">1</span>
          <span className="grid h-9 w-9 place-items-center rounded-sm border border-retrieval bg-retrieval/30 font-code text-[10px] text-hi">2</span>
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Re-score the shortlist. Put the best pages first.</p>
      </div>
    </div>
  )
}

export function NameRerankVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Rerank</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">A second pass that re-orders a shortlist for this question. It cannot invent a page the first grab missed.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Miss outside the list stays a miss.</p>
    </div>
  )
}

export function PairScoreVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Separate lists</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Causes nausea” sits near “treatment for nausea.” The two lists never met.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Bi-encoder: encode alone, then compare.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Read together</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Question and page as one input. Negation and conditions stay visible.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Cross-encoder: one score per pair.</p>
      </div>
    </div>
  )
}

export function NameCrossVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Bi-encoder</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Question and page get their own lists. Page lists can be stored and reused.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Cheap first grab.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cross-encoder</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Question plus page in one pass. Nothing useful to precompute. Too costly for the whole library.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Careful second pass on the shortlist.</p>
      </div>
    </div>
  )
}

export function PairWaitVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">200 pairs</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-danger/40" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Wait and bill keep climbing. Quality often has already flattened.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">40 pairs → 5</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-retrieval" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Score fewer pairs. Protect first-grab coverage.</p>
      </div>
    </div>
  )
}

export function NameRerankScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the needed page make the first-grab cut? Rerank cannot add a miss.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Coverage is the ceiling.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the write stay on the re-ordered pages? Better top slots help this bar.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Order is the usual win.</p>
      </div>
    </div>
  )
}

export function WhenSkipVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Skip</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Ticket 1842 is already exact. Typeahead cannot pay a tenth of a second.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Exact match or a tiny wait budget.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Keep</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The policy assistant only sees five pages. Near-matches still fool the first grab.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Order decides the write.</p>
      </div>
    </div>
  )
}

export function SkipBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Wait before the first word. Pair scoring raises it. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">0.9s is the bot right now.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">What you paid to score those pairs. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">$1.00 is the bot right now.</p>
      </div>
    </div>
  )
}

export function CascadeFunnelVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cascade</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-retrieval/30" />
          <span className="font-code text-[10px] text-mid">400 grab</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-retrieval/60" />
          <span className="font-code text-[10px] text-mid">40 cheap</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-1/4 rounded-sm bg-retrieval" />
          <span className="font-code text-[10px] text-hi">5 expensive</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] leading-snug text-mid">Do not starve the first grab. A miss cannot be recovered.</p>
    </div>
  )
}

export function SpendFewVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Large model on 80</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Quality already flattened. Extra expensive pairs are a bill.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Past the plateau is waste.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Large model on 25</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Spend the costly pass on the fewest survivors that still hold precision.</p>
        <p className="mt-2 font-code text-[10px] text-mid">That is the cascade rule.</p>
      </div>
    </div>
  )
}
