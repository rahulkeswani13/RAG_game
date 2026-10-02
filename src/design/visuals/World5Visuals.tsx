export function TwoListsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-medal/50 bg-medal/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-medal">Keyword list</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Matches query terms. Often finds an exact part number; may miss a paraphrase.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Uses terms rather than embedding proximity.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Vector list</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compares embeddings. Can find a paraphrase; may miss a rare code.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Uses vector proximity rather than exact tokens.</p>
      </div>
    </div>
  )
}

export function NameHybridVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Hybrid</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Combine keyword and vector retrieval into one ranked list.</p>
      <p className="mt-2 font-code text-[10px] text-mid">A chunk may appear in one list or both.</p>
    </div>
  )
}

export function RankNotScoreVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Add the scores</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A keyword score of 12.4 and vector score of 0.83 use different scales.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Adding them without calibration can skew the ranking.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Use the rank</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Use each chunk’s position in each list to compute a fusion score.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Ranks avoid mixing uncalibrated score scales.</p>
      </div>
    </div>
  )
}

export function NameRrfVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">RRF</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Each list contributes 1 / (60 + rank). A missing chunk contributes zero.</p>
      <p className="mt-2 font-code text-[10px] text-mid">The contribution from both lists is summed.</p>
    </div>
  )
}

export function WeightKnobsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-medal/50 bg-medal/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-medal">Keyword weight</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Test more keyword weight for exact codes or identifiers.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare results on labeled queries.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Vector weight</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Test more vector weight for paraphrased queries.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check exact identifiers still arrive.</p>
      </div>
    </div>
  )
}

export function NamedScoresHybridVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">BM25</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A keyword ranker that weighs term matches and frequency.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Recall@k: did relevant evidence reach the top k?</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Two scores</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k checks retrieval; faithfulness checks answer support.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Higher is better for both scores.</p>
      </div>
    </div>
  )
}

export function FuseFailVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Bad mix</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Add uncalibrated scores or invent a rank for an absent chunk.</p>
        <p className="mt-2 font-code text-[10px] text-mid">These changes can distort the ranking.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Correct RRF</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Absent chunk adds zero. Use the rank constant chosen and tested.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare k = 60 with any proposed change.</p>
      </div>
    </div>
  )
}

export function DualRetrieveVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Parallel retrieval still waits for the slower of two searches.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Lower is better.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure the retrieval service and generation costs in your setup.</p>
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
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Weights copied from another corpus may not fit your queries.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Test a held-out labeled query set.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Your labeled queries</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare keyword-only, vector-only, and fused rankings at the same k.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure recall and response time.</p>
      </div>
    </div>
  )
}

export function LeanMixVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-medal/50 bg-medal/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-medal">Exact codes</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Test higher keyword weight for missed codes and identifiers.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Confirm paraphrase retrieval on held-out queries.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Paraphrases</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Test higher vector weight for missed paraphrases.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Confirm that other query types do not degrade.</p>
      </div>
    </div>
  )
}
