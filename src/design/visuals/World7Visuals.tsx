export function RestatedAskVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Messy ask</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“that fee thing from last week.” Lookup returns shipping FAQs.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The index never saw the policy name.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Standalone ask</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Refund fee cap for last week’s order. The policy page can match.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Same intent. Words lookup can use.</p>
      </div>
    </div>
  )
}

export function NameRewriteVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Rewrite</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Restate the ask so lookup can match. Keep codes. Do not invent filters. This is not the answer.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Search string in. Pages still come from the index.</p>
    </div>
  )
}

export function FakePassageVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Short question</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“How do heat pumps work?” Pages say vapor-compression. The neighborhoods miss.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Question words ≠ page words.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Fake passage</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A written probe sits nearer real pages. Retrieve those pages. Never cite the probe.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Search hint, not a source.</p>
      </div>
    </div>
  )
}

export function NameHydeVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">HyDE</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Write a hypothetical document, embed it, retrieve real neighbors. Skip it on exact part numbers.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Passage-shaped probe. Real pages only.</p>
    </div>
  )
}

export function SeveralAsksVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">3 asks</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-generation/40" />
          <span className="font-code text-[10px] text-mid">cheap laptop</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-generation/70" />
          <span className="font-code text-[10px] text-mid">light laptop</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-generation" />
          <span className="font-code text-[10px] text-hi">merge</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] leading-snug text-mid">Rival readings get their own lookup. Then one pile.</p>
    </div>
  )
}

export function NameMultiScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the needed page make any of the merged cuts?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Coverage is the ceiling.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the write stay inside those merged pages?</p>
        <p className="mt-2 font-code text-[10px] text-mid">A miss cannot be cited later.</p>
      </div>
    </div>
  )
}

export function DanglingThatVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Raw follow-up</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Does that apply to annual plans?” The index has no idea what that is.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Last turn never entered the query.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Follow-up</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Refund SLA on annual plans. The missing noun is copied in.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Standalone string. Then lookup.</p>
      </div>
    </div>
  )
}

export function FollowupBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Wait before the first word, including the rewrite call. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">0.9s is the bot right now.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">What you paid to rewrite and search. Skip thanks. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">$1.00 is the bot right now.</p>
      </div>
    </div>
  )
}

export function RewriteVsRawVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Raw vs rewrite</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Same labeled asks. Which path still lands the gold page?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Pages found, not prettier sentences.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Taste ship</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Fluent prose, dropped identifier, missed page.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not promote on vibes.</p>
      </div>
    </div>
  )
}

export function KeepIdsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Paraphrased id</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">ERR-2041 became “the late payment case.” The ticket page vanished.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The key left the query.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Keep IDs</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Bypass the rewriter on id-shaped asks. Measure the rest.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Codes survive. Then shadow the winner.</p>
      </div>
    </div>
  )
}
