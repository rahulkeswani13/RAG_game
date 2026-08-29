export function TwoListsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-medal/50 bg-medal/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-medal">Keyword list</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Needs the same words. Nails a part number. Misses a paraphrase.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Exact string. Blind to other wording.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Meaning list</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Needs the same idea. Nails a reworded ask. Misses a rare code.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Nearby meaning. Weak on exact tokens.</p>
      </div>
    </div>
  )
}

export function NameHybridVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Hybrid</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Run both lookups. Merge into one ranking. Neither list is the whole system.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Keep both doors open. The merge comes next.</p>
    </div>
  )
}

export function RankNotScoreVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Add the scores</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">12.4 plus 0.83 is not a fair vote. The scales never matched.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Raw scores do not share units.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Use the place</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">First, second, third. Add those place-votes. The numbers on each list can stay private.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Rank is comparable. Score is not.</p>
      </div>
    </div>
  )
}

export function NameRrfVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">RRF</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Each list gives 1 / (60 + rank). Sum those votes. A missing list adds nothing.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Agreement from both lists lifts the page.</p>
    </div>
  )
}

export function WeightKnobsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-medal/50 bg-medal/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-medal">Keyword weight</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Raise it when the ask is a code, SKU, or statute cite.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not mute the meaning list.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Meaning weight</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Raise it when users reword the same request.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not mute the keyword list.</p>
      </div>
    </div>
  )
}

export function NamedScoresHybridVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">BM25</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The keyword ranker. Rare exact terms count more than filler.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Recall@k: did the needed page make the cut?</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Two scores</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k asks if the page arrived. Faithfulness asks if the write stayed on it.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Faithfulness: did the write stay on those pages?</p>
      </div>
    </div>
  )
}

export function FuseFailVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Bad mix</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Add raw scores. Invent a first place for an empty list. Drop the smoother to 0.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Any of these can bury the hit.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Honest fuse</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Missing list adds zero. Smoother stays near 60. Votes stay ranks, not raw scores.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Empty list means no vote, not a fake win.</p>
      </div>
    </div>
  )
}

export function DualRetrieveVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Wait before the first word. Two lookups raise it. The slower list sets the floor.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Lower is better.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">You pay to query both indexes and to read the merged pages.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Lower is better.</p>
      </div>
    </div>
  )
}

export function MeasureMixVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Copied mix</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Someone else’s weights are a starting guess. Their corpus is not yours.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not ship a blog default as proof.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Your labeled asks</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Score keyword-only, meaning-only, and the fused mix on the same questions.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep the mix that moves your bars.</p>
      </div>
    </div>
  )
}

export function LeanMixVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-medal/50 bg-medal/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-medal">Codes lean keyword</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">SKUs, error codes, and cites want more keyword weight.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep a meaning vote so paraphrases still land.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Rewords lean meaning</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Support asks that change wording want more meaning weight.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Freeze the mix until the next measured change.</p>
      </div>
    </div>
  )
}
