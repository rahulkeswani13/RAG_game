export function LookNearbyVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Different words</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Money back” in the query; “returns accepted” in a policy chunk.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The wording differs.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Nearby vectors</p>
        <div className="mt-2 flex items-center gap-3" aria-hidden>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-retrieval font-code text-[10px] text-on-accent">Q</span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-retrieval bg-retrieval/30 font-code text-[10px] text-hi">1</span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-retrieval bg-retrieval/20 font-code text-[10px] text-hi">2</span>
          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-line font-code text-[10px] text-mid">X</span>
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">The query vector is near the relevant chunk vectors.</p>
      </div>
    </div>
  )
}

export function NameNeighborsVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Nearest neighbors</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">The closest stored chunk vectors to the query vector. Choose k results.</p>
      <p className="mt-2 font-code text-[10px] text-mid">k = 3 means return three neighbors.</p>
    </div>
  )
}

export function FullScanVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Exact flat scan</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-danger/30" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Compare every stored vector with the query vector.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Build an index</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Organize vectors so search can examine fewer candidates.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Fewer comparisons can reduce wait.</p>
      </div>
    </div>
  )
}

export function TwoIndexesVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Neighbor graph</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Nearby vectors have links. Search follows links toward the query.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Search does not compare every vector.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Vector clusters</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Group nearby vectors. Search the groups closest to the query.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A shortcut can miss a neighbor.</p>
      </div>
    </div>
  )
}

export function SkipCanMissVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Exact scan</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare every vector and find the exact nearest neighbors.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Use these results as a reference.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">A skip can miss</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">An index that skips candidates can miss an exact neighbor.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Wider search checks more candidates.</p>
      </div>
    </div>
  )
}

export function NameAnnVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">ANN</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Approximate nearest neighbor search can miss an exact top-k vector.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Neighbor recall: how many exact neighbors were found?</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Separate checks</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">RAG Recall@k checks relevant evidence; faithfulness checks answer support.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure query time alongside recall.</p>
      </div>
    </div>
  )
}

export function FilterFirstVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Filter during search</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A French query searches chunks labeled French.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Rank eligible chunks by vector distance.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Filter after top k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A global top ten can contain mostly other languages.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Removing those leaves few results.</p>
      </div>
    </div>
  )
}

export function PostfilterStarveVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Shortlist after the drop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Take ten global neighbors, drop eight in other languages, and only two remain.</p>
        <p className="mt-2 font-code text-[10px] text-mid">More French chunks may sit just below the global top ten.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Search eligible chunks</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Apply the language filter during search, then rank nearby vectors.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure coverage and response time.</p>
      </div>
    </div>
  )
}

export function HnswVsIvfVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">HNSW</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Graph links add memory; wider search can improve neighbor recall.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure recall, memory, and query time.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">IVF</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Clustered groups need training; search selected groups.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Visit more groups to improve neighbor recall.</p>
      </div>
    </div>
  )
}

export function ScaleChoiceVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Small eligible set</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A few hundred vectors: test an exact scan first.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The simpler method may be fast enough.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Larger collection</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare HNSW and IVF using your queries, filters, and memory budget.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Choose with measured recall and query time.</p>
      </div>
    </div>
  )
}
