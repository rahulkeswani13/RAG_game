export function LookNearbyVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Walk everyone</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare the question to every stored page. Exact. Slow once the pile is large.</p>
        <p className="mt-2 font-code text-[10px] text-mid">More pages, more compares.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Nearby first</p>
        <div className="mt-2 flex items-center gap-3" aria-hidden>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-retrieval font-code text-[10px] text-on-accent">Q</span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-retrieval bg-retrieval/30 font-code text-[10px] text-hi">1</span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-retrieval bg-retrieval/20 font-code text-[10px] text-hi">2</span>
          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-line font-code text-[10px] text-mid">X</span>
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Start at the question. Keep the closest pages.</p>
      </div>
    </div>
  )
}

export function NameNeighborsVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Nearest neighbors</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">The closest stored pages to the question. How many you keep is k.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Same idea as a full walk. You stop after the nearest k.</p>
    </div>
  )
}

export function FullScanVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Flat scan</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-danger/30" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Every page is compared. Twice the pile, twice the wait.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Need a map</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Organize the points first so search can skip most pages.</p>
        <p className="mt-2 font-code text-[10px] text-mid">That map is an index.</p>
      </div>
    </div>
  )
}

export function TwoIndexesVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Neighbor graph</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Each point remembers nearby points. The query hops closer.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Skip distant neighborhoods in a few hops.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cluster buckets</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Group similar pages. Open only the promising groups.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A flat store still means check everyone.</p>
      </div>
    </div>
  )
}

export function SkipCanMissVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Exact scan</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare everyone. The true nearest pages always arrive.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Ground truth. The wait grows with the pile.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">A skip can miss</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">An index that skips pages can drop a real neighbor.</p>
        <p className="mt-2 font-code text-[10px] text-mid">That miss is the cost of speed.</p>
      </div>
    </div>
  )
}

export function NameAnnVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">ANN</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Approximate nearest neighbors. Fast, not exact.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Recall@k: did the needed page make the cut?</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Widen, then pin</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Look farther through the index until your questions clear. Then lock that width.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Faithfulness: did the write stay on those pages?</p>
      </div>
    </div>
  )
}

export function FilterFirstVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Filter first</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Apply tenant, region, date, or who-may-see before you trust the shortlist.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Illegal pages never enter the write.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Hope the write hides it</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A global search plus a polite prompt still leaked the other tenant’s page.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Hard rules belong in the search.</p>
      </div>
    </div>
  )
}

export function PostfilterStarveVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Shortlist after the drop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Take the nearest ten, drop the ones that fail the rule, and two remain — or none.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Legal neighbors existed. They never made the ten.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Constrain, then search</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Filter first, or scan just the allowed set. Over-fetch then drop is a workaround.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A tiny allowed set can just be scanned.</p>
      </div>
    </div>
  )
}

export function HnswVsIvfVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">HNSW</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Neighbor-graph hops. High recall. Extra RAM for links.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Widen the hop search to buy Recall@k.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">IVF</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Cluster buckets. Search a few groups. Cheaper memory.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Visit more groups to buy Recall@k.</p>
      </div>
    </div>
  )
}

export function ScaleChoiceVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Small or tiny-filtered</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Hundreds of pages, or a handful that pass a hard rule: scan exactly those.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Approximation buys nothing here.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Pick the scan</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Millions: ANN. Extreme tenants: their own indexes. Measure your questions when you change the width.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Size and filters pick the index.</p>
      </div>
    </div>
  )
}
