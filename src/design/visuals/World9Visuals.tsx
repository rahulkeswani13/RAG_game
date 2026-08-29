export function StayOnPagesVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Claim on pages</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Every sentence sits on a retrieved page. If the pile is silent, stop.</p>
        <p className="mt-2 font-code text-[10px] text-mid">On the pages, or do not ship it.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Fluent extra</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A courtesy credit the pages never named still leaves the pile.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Relevant is not enough.</p>
      </div>
    </div>
  )
}

export function NameGroundedVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Grounded vs on-ask</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Grounded means the pages support the claim. On-ask means it answers the question.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Two jobs. Do both.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Off-ask recitation</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Warehouse hours from the same page can be fully supported and still miss “how long.”</p>
        <p className="mt-2 font-code text-[10px] text-mid">Supported is not useful by itself.</p>
      </div>
    </div>
  )
}

export function CiteSpanVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Pointer must support</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Claim: 30-day window</p>
        <p>Span: “Returns accepted within 30 days.”</p>
        <p>Ship: pointer resolves and states it</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A footnote that points at the wrong line still fails.</p>
    </div>
  )
}

export function NameCiteClaimVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cite or invent</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A real stored id that supports the claim. Decorative footnotes and invented paths fail.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Pointer plus support, or drop it.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Pretty 404</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A URL that looks official but is not in your map is still an invented path.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Users cannot open fiction.</p>
      </div>
    </div>
  )
}

export function TwoHallucinationsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Contradiction vs absence</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A contradiction fights a present page. An unsupported claim is simply missing from the pile.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Both fail Faithfulness.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Pile-bounded</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">World-true is not enough. If the retrieved pages do not hold it, it is still unsupported.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Absence is enough.</p>
      </div>
    </div>
  )
}

export function NameFaithScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k asks whether the needed page arrived. Faithfulness asks whether the write stayed on that pile.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not blend the two.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Off-ask is other</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A fully supported recitation that misses the question is not a Faithfulness fail.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Different job. Different score.</p>
      </div>
    </div>
  )
}

export function JudgeRubricVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Judge on a rubric</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Pages</span>
        <span className="text-mid">+</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Claims</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-evalmint px-2 py-2 font-code text-[10px] text-on-accent">Support?</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A second model. Yes or no per claim. Not a vibe score.</p>
    </div>
  )
}

export function JudgeBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Sample the judge</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Wait and bill rise with every pair you score. Sample the expensive pass.</p>
        <p className="mt-2 font-code text-[10px] text-mid">0.9s and $1.00 are the bot right now.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Always-on cheap</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Citation resolve-and-support is cheap. Run it on every request.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Shuffle order. Keep stable verdicts.</p>
      </div>
    </div>
  )
}

export function CiteOrStopGuardVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Refuse empty pages</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">No retrieved page means no claim. Ship the stop, not a fluent window.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Empty pile → refuse.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Score is not a pointer</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A 0.94 judge score does not replace a citation that resolves and supports.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Block the ship.</p>
      </div>
    </div>
  )
}

export function GuardStackVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cheap then judge</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-evalmint/50" />
          <span className="font-code text-[10px] text-hi">Write or refuse</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-5/6 rounded-sm bg-evalmint/70" />
          <span className="font-code text-[10px] text-hi">Cite check always</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-1/2 rounded-sm bg-evalmint" />
          <span className="font-code text-[10px] text-on-accent">Sample a judge</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Any layer fail blocks. Charm is not a gate.</p>
    </div>
  )
}
