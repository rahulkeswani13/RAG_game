export function TwoJobsScoreVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Retrieval</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the needed source chunk reach the model?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Record evidence found separately.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Answer support</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Are the answer’s claims supported by retrieved chunks?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Record claim support separately.</p>
      </div>
    </div>
  )
}

export function NameScoreAnswersVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Separate outcomes</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">A single quality number can hide a retrieval miss or an unsupported claim.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Check source evidence and expected answers.</p>
    </div>
  )
}

export function GoldCardVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Labeled question</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Query: refund fee cap</p>
        <p>Relevant chunk: refund exception</p>
        <p>Supported claim: stated dollar cap</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Record the source and expected result.</p>
    </div>
  )
}

export function NameGoldSetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Gold set</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A fixed set of queries, relevant chunks, and expected checks.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Include varied and difficult cases.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Anecdote</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A remembered interaction lacks a repeatable query and labels.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep documented cases.</p>
      </div>
    </div>
  )
}

export function OfflineRunVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Offline run</p>
      <div className="mt-2 flex items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Gold set</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-evalmint/30 px-2 py-2 font-code text-[10px] text-hi">System</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-evalmint px-2 py-2 font-code text-[10px] text-on-accent">Scores</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Compare current and proposed versions on the same cases.</p>
    </div>
  )
}

export function NameOfflineScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did relevant labeled evidence reach the first k results?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Higher is better.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Are answer claims supported by retrieved context?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Higher is better; report separately.</p>
      </div>
    </div>
  )
}

export function LiveSignalsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Live signals</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Retries, wrong-answer reports, and abandoned requests reveal new cases.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Inspect and label suspected failures.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">One signal only</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A thumbs-up count cannot identify retrieval or latency failures.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Combine signals with sampled answer review.</p>
      </div>
    </div>
  )
}

export function OnlineBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure live response latency, including slow failures. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare with the current system’s baseline.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure cost per request while answer quality holds.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare with the current system’s baseline.</p>
      </div>
    </div>
  )
}

export function GateBarVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Gate</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-danger/50" />
          <span className="font-code text-[10px] text-danger">Quality drop → investigate</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-evalmint/50" />
          <span className="font-code text-[10px] text-hi">Gates pass → canary</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-1/3 rounded-sm bg-retrieval" />
          <span className="font-code text-[10px] text-hi">Live degradation → rollback</span>
        </div>
      </div>
    </div>
  )
}

export function ShipOrStopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Offline gate fails</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Retrieval coverage fell below its release threshold.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Investigate before release.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Separate gates</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Check retrieval coverage and claim support independently.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A combined average can conceal a failure.</p>
      </div>
    </div>
  )
}
