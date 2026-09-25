export function SecondPassVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">First-stage retrieval</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Forty candidate chunks arrive; the useful one is ranked twelfth.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The useful chunk may miss the final context.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Second pass</p>
        <div className="mt-2 flex items-center gap-2" aria-hidden>
          <span className="grid h-9 w-9 place-items-center rounded-sm bg-line font-code text-[10px] text-mid">12</span>
          <span className="text-mid">→</span>
          <span className="grid h-9 w-9 place-items-center rounded-sm bg-retrieval font-code text-[10px] text-on-accent">1</span>
          <span className="grid h-9 w-9 place-items-center rounded-sm border border-retrieval bg-retrieval/30 font-code text-[10px] text-hi">2</span>
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Score the candidates again and move the useful chunk upward.</p>
      </div>
    </div>
  )
}

export function NameRerankVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Rerank</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">A second score changes the order of retrieved chunks for this query.</p>
      <p className="mt-2 font-code text-[10px] text-mid">A chunk outside the candidate set remains absent.</p>
    </div>
  )
}

export function PairScoreVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Separate vectors</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A vector comparison may miss the crucial word “not.”</p>
        <p className="mt-2 font-code text-[10px] text-mid">The query and chunk were encoded separately.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Read together</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The scorer reads the query and candidate together.</p>
        <p className="mt-2 font-code text-[10px] text-mid">It can inspect wording within that pair.</p>
      </div>
    </div>
  )
}

export function NameCrossVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Bi-encoder</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Query and chunk get separate reusable vectors.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Useful for first-stage retrieval.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cross-encoder</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Query and chunk are read together for one relevance score.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Score each candidate pair at query time.</p>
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
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Five times as many pairs as a 40-candidate pass.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">40 pairs → 5</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-retrieval" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Measure quality and wait with a smaller candidate set.</p>
      </div>
    </div>
  )
}

export function NameRerankScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did relevant evidence reach the candidate set?</p>
        <p className="mt-2 font-code text-[10px] text-mid">A reranker cannot recover an absent chunk.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Are generated claims supported by retrieved text?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Better ranking does not guarantee support.</p>
      </div>
    </div>
  )
}

export function WhenSkipVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Skip</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Exact identifier lookup already ranks the correct chunk first.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Test whether a second scorer adds useful quality.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Keep</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Near-match candidates put the relevant policy chunk low.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Reranking may improve the final order.</p>
      </div>
    </div>
  )
}

export function SkipBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure response time with and without pair scoring. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The current bot’s measured wait is the baseline.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">If pair scoring is billed, measure its added cost. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The current bot’s measured cost is the baseline.</p>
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
          <span className="font-code text-[10px] text-mid">400 retrieved</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-retrieval/60" />
          <span className="font-code text-[10px] text-mid">40 after cheap rank</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-1/4 rounded-sm bg-retrieval" />
          <span className="font-code text-[10px] text-hi">Score 40, keep 5</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] leading-snug text-mid">Check coverage after every cut.</p>
    </div>
  )
}

export function SpendFewVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Large model on 80</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">If quality stops improving, extra pair scores add work.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Confirm the plateau on labeled queries.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Large model on 25</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Score enough survivors to retain relevant chunks.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure final quality, wait, and cost.</p>
      </div>
    </div>
  )
}
