export function RestatedAskVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">User query</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Plan A return fee?” names the plan and the policy topic.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The query has enough information to preserve.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Search query</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Plan A return fee policy” keeps the same request.</p>
        <p className="mt-2 font-code text-[10px] text-mid">No product or restriction was invented.</p>
      </div>
    </div>
  )
}

export function NameRewriteVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Rewrite</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Restate the query while preserving intent, identifiers, and supplied constraints.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Search input first; evidence comes from retrieved chunks.</p>
    </div>
  )
}

export function FakePassageVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Short question</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A short question may not resemble source passage wording.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A hypothetical passage can supply retrieval wording.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Hypothetical passage</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Embed the generated probe to retrieve real chunks.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The probe is not answer evidence.</p>
      </div>
    </div>
  )
}

export function NameHydeVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">HyDE</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Generate a hypothetical passage, embed it, and retrieve real documents.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Cite retrieved source chunks, never the probe.</p>
    </div>
  )
}

export function SeveralAsksVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Multiple query views</p>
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
      <p className="mt-2 font-code text-[10px] leading-snug text-mid">Search distinct views and merge retrieved chunks.</p>
    </div>
  )
}

export function NameMultiScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did relevant evidence reach the merged top k?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check whether extra queries improve coverage.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Are generated claims supported by source chunks?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Query count alone cannot guarantee support.</p>
      </div>
    </div>
  )
}

export function DanglingThatVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Raw follow-up</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Earlier turn: refund policy. Follow-up: “Does that apply to annual plans?”</p>
        <p className="mt-2 font-code text-[10px] text-mid">The raw follow-up omits its subject.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Follow-up</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Refund policy for annual plans” uses the supplied earlier subject.</p>
        <p className="mt-2 font-code text-[10px] text-mid">If the reference is unclear, ask rather than guess.</p>
      </div>
    </div>
  )
}

export function FollowupBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure response time including the rewrite step. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare with the current bot’s measured wait.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure charges for rewriting and retrieval. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare with the current bot’s measured cost.</p>
      </div>
    </div>
  )
}

export function RewriteVsRawVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Raw vs rewrite</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Use the same labeled queries for raw and rewritten retrieval.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Score relevant chunks found at k.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Style-only choice</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A fluent rewrite drops an identifier and loses its target chunk.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Evaluate retrieval outcomes.</p>
      </div>
    </div>
  )
}

export function KeepIdsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Dropped identifier</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A rewrite drops ERR-2041 and the ticket chunk disappears.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Preserve the exact code.</p>
      </div>
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Keep IDs</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Keep ERR-2041 or bypass rewriting for that query.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check a held-out labeled query set.</p>
      </div>
    </div>
  )
}
