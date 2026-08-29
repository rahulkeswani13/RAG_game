export function LookThenCheckVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Look then check</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-retrieval px-2 py-2 font-code text-[10px] text-on-accent">Look</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Write</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-retrieval/50 px-2 py-2 font-code text-[10px] text-hi">Check</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">If a gap remains, look again. If the check passed, stop.</p>
    </div>
  )
}

export function NameToolLoopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Tool loop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The writer can return for a missing page instead of shipping the first miss.</p>
        <p className="mt-2 font-code text-[10px] text-mid">One-shot RAG cannot go back.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Write first</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A memory draft with later footnotes is still ungrounded. Look first.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not decorate a guess.</p>
      </div>
    </div>
  )
}

export function NextLookFirstVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Next look first</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Hop 1: studio name</p>
        <p>Hop 2: owner of that studio</p>
        <p>Then call hop 1</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Write the next string, then run it. A plan on paper is theater.</p>
    </div>
  )
}

export function NamePlanActVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Plan then act</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Name the next look, then call that look. Do not repeat a vague string, and do not wander.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The plan steers the same loop.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Wander</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A weather search mid-loop steals hop 2. Stay on the next planned call.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Curiosity is not a plan.</p>
      </div>
    </div>
  )
}

export function ChainOfLooksVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Chain of looks</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-retrieval px-2 py-2 font-code text-[10px] text-on-accent">Studio</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-retrieval/70 px-2 py-2 font-code text-[10px] text-hi">Owner</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Write</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Hop 2 cannot be written until hop 1 returns a name.</p>
    </div>
  )
}

export function NameMultiHopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Multi hop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A later look that needs an earlier fact. Reusing the original ask is still one hop.</p>
        <p className="mt-2 font-code text-[10px] text-mid">New string. Real dependence.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k drops if hop 2 never runs. Faithfulness drops if two true hops are stitched false.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not blend the two.</p>
      </div>
    </div>
  )
}

export function PassCapRefuseVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Pass, cap, refuse</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Check passed → write</p>
        <p>Hop cap, still no page → report the gap</p>
        <p>Pages cannot help → refuse the claim</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Do not invent a hop to exit the loop.</p>
    </div>
  )
}

export function StopBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Wait and bill</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Each extra look raises wait and cost. Lower is better. 0.9s and $1.00 are the bot now.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A coverage hop after a pass is a bill.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Unbounded</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The same miss on repeat is not a strategy. Cap the hops, then stop.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Luck is not a stop rule.</p>
      </div>
    </div>
  )
}

export function PathNotLastLineVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Path not last line</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A grounded ending with four dummy hops still fails. Score useful looks and the stop.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Last-line-only hides the bill.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Hop count</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Rewarding length teaches dummy looks. Count reasons, not hops.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Effort is not quality.</p>
      </div>
    </div>
  )
}

export function NameAgentEvalVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Agent eval</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Each look had a reason</p>
        <p>The stop was lawful</p>
        <p>The write stayed on those pages</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Same ending, better path wins.</p>
    </div>
  )
}
