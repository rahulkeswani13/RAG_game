export function MeaningNearbyVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Shared words</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Vacation plants” never meets “holiday watering.” The page is right. The words are not.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keyword lookup misses the paraphrase.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Nearby meaning</p>
        <div className="mt-2 flex items-center gap-3" aria-hidden>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-retrieval font-code text-[10px] text-on-accent">Q</span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-retrieval bg-retrieval/30 font-code text-[10px] text-hi">A</span>
          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-line font-code text-[10px] text-mid">X</span>
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Same idea sits close. Unrelated pages sit far.</p>
      </div>
    </div>
  )
}

export function NameEmbeddingVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Embedding</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">An embedding is a numerical representation of text. Related text can have nearby vectors even when its words differ.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Refund and money-back should sit near each other.</p>
    </div>
  )
}

export function SameEmbedderVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">One embedder</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Pages and the question are placed by the same tool. Distances mean something.</p>
        <p className="mt-2 font-code text-[10px] text-mid">One map. Fair comparison.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Query and pages</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The stored points and the live question must come from that same embedder.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Upgrade both, or upgrade neither.</p>
      </div>
    </div>
  )
}

export function MixedSpacesVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Two maps</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Half the library sits on map A. The question lands on map B. Nearby is noise.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Adding a constant does not translate the maps.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Rebuild once</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Place every page again with the current embedder. Then ask.</p>
        <p className="mt-2 font-code text-[10px] text-mid">One space, then compare.</p>
      </div>
    </div>
  )
}

export function AngleNotLengthVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Raw length</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A long page can win because the list is huge, not because the idea matches.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Magnitude is not meaning.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Angle</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare the direction of the two lists. Same heading, close meaning.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Or make every list the same length first.</p>
      </div>
    </div>
  )
}

export function NameCosineVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Vector</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The embedding as a list of numbers. A point you can compare.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Recall@k: did the needed page make the cut?</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cosine</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The angle between two vectors. Closer angle, closer meaning.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Faithfulness: did the write stay on those pages?</p>
      </div>
    </div>
  )
}

export function DimsCostVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Short list</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-retrieval/40" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Fewer numbers. Faster and cheaper. May blur close ideas.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Long list</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="h-9 flex-1 rounded-sm bg-retrieval" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">More numbers can separate more. Wait and cost rise.</p>
      </div>
    </div>
  )
}

export function DimsWasteVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Pay for leftovers</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Quality stopped rising. You still store and scan a much longer list on every question.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Extra dimensions are not free.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Measure first</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Score your own questions. Keep the shorter list if the bars hold.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not delete random columns to “save RAM.”</p>
      </div>
    </div>
  )
}

export function OneSpaceVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Mixed leftover</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">New questions sit on the new map. Old pages stay on the old one. Lookup quietly rots.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A swap without a rebuild is two spaces.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Freeze, then rebuild</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Pick one embedder. Place every page again. Lock the version until the next planned swap.</p>
        <p className="mt-2 font-code text-[10px] text-mid">One space in production.</p>
      </div>
    </div>
  )
}

export function YourEvalsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Public board</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A leaderboard is a starting guess on other people’s tasks. It is not your case law or your notes.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Use it to shortlist, not to ship.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Your questions</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Label real queries. Score candidates there. Domain jargon may need a model that saw that language.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Your labeled set decides.</p>
      </div>
    </div>
  )
}
